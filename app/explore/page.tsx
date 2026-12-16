"use client";

import { Compass, Search, SlidersHorizontal, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { TourCard, TourCardSkeleton } from "@/components/tours/TourCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import {
  getListings,
  type GetListingsQuery,
  type ListingCategory,
  type Listing,
} from "@/lib/api/listing";
import { listingCategoryOptions } from "@/lib/validation/listing";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 12;

const SORTS = {
  newest: { label: "Newest", sortBy: "createdAt", sortOrder: "desc" },
  rating: { label: "Top rated", sortBy: "avgRating", sortOrder: "desc" },
  "price-asc": { label: "Price: low to high", sortBy: "tourFee", sortOrder: "asc" },
  "price-desc": { label: "Price: high to low", sortBy: "tourFee", sortOrder: "desc" },
} as const;
type SortKey = keyof typeof SORTS;

const TEXT_FILTERS = ["city", "country", "minPrice", "maxPrice"] as const;
type TextFilter = (typeof TEXT_FILTERS)[number];

const FILTER_LABELS: Record<TextFilter | "search" | "category", string> = {
  search: "Search",
  category: "Category",
  city: "City",
  country: "Country",
  minPrice: "Min $",
  maxPrice: "Max $",
};

function formatCategory(value: string) {
  return value.charAt(0) + value.slice(1).toLowerCase();
}

/**
 * All filters live in the URL (?search=&category=&city=...), so results can be
 * shared or bookmarked and links from the homepage open the right view.
 */
function useExploreParams() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const setParams = useCallback(
    (changes: Record<string, string | null>, resetPage = true) => {
      const next = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(changes)) {
        if (value === null || value === "") next.delete(key);
        else next.set(key, value);
      }
      if (resetPage) next.delete("page");
      const query = next.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  return { searchParams, setParams };
}

/** A text field that writes to the URL a moment after the user stops typing. */
function useDebouncedParam(
  name: string,
  value: string,
  setParams: (changes: Record<string, string | null>) => void
) {
  const [draft, setDraft] = useState(value);
  // What this field last wrote to the URL, so our own update isn't mistaken
  // for an outside change (which would overwrite what the user is typing)
  const written = useRef(value);

  // The URL changed from elsewhere (chip removed, "clear all", a link): follow it
  useEffect(() => {
    if (value !== written.current) {
      written.current = value;
      // Syncing with an outside source (the URL) is what this effect is for
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setDraft(value);
    }
  }, [value]);

  useEffect(() => {
    const next = draft.trim();
    if (next === written.current) return;
    const timer = setTimeout(() => {
      written.current = next;
      setParams({ [name]: next || null });
    }, 400);
    return () => clearTimeout(timer);
  }, [draft, name, setParams]);

  return [draft, setDraft] as const;
}

function FilterPanel({
  searchParams,
  setParams,
}: ReturnType<typeof useExploreParams>) {
  const [city, setCity] = useDebouncedParam("city", searchParams.get("city") ?? "", setParams);
  const [country, setCountry] = useDebouncedParam("country", searchParams.get("country") ?? "", setParams);
  const [minPrice, setMinPrice] = useDebouncedParam("minPrice", searchParams.get("minPrice") ?? "", setParams);
  const [maxPrice, setMaxPrice] = useDebouncedParam("maxPrice", searchParams.get("maxPrice") ?? "", setParams);

  const fieldClass = "h-10 rounded-xl bg-background dark:bg-input/30";

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-foreground">Location</h3>
        <Input
          aria-label="City"
          placeholder="City, e.g. Lisbon"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          className={fieldClass}
        />
        <Input
          aria-label="Country"
          placeholder="Country, e.g. Japan"
          value={country}
          onChange={(e) => setCountry(e.target.value)}
          className={fieldClass}
        />
      </div>

      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-foreground">Price (USD)</h3>
        <div className="grid grid-cols-2 gap-2">
          <Input
            type="number"
            min={0}
            aria-label="Minimum price"
            placeholder="Min"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            className={fieldClass}
          />
          <Input
            type="number"
            min={0}
            aria-label="Maximum price"
            placeholder="Max"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className={fieldClass}
          />
        </div>
      </div>

      <Button
        variant="outline"
        className="w-full rounded-xl"
        onClick={() =>
          setParams({ search: null, category: null, city: null, country: null, minPrice: null, maxPrice: null })
        }
      >
        Clear all filters
      </Button>
    </div>
  );
}

function Pagination({
  page,
  totalPages,
  onChange,
}: {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}) {
  if (totalPages <= 1) return null;
  // Show first, last, and two pages either side of the current one
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === totalPages || Math.abs(p - page) <= 2
  );

  return (
    <nav className="mt-12 flex items-center justify-center gap-2" aria-label="Pagination">
      <Button variant="outline" className="rounded-xl" disabled={page <= 1} onClick={() => onChange(page - 1)}>
        Previous
      </Button>
      {pages.map((p, i) => (
        <span key={p} className="flex items-center gap-2">
          {i > 0 && p - pages[i - 1] > 1 && <span className="text-muted-foreground">…</span>}
          <Button
            variant={p === page ? "default" : "ghost"}
            className="h-10 w-10 rounded-xl p-0"
            aria-current={p === page ? "page" : undefined}
            onClick={() => onChange(p)}
          >
            {p}
          </Button>
        </span>
      ))}
      <Button
        variant="outline"
        className="rounded-xl"
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
      >
        Next
      </Button>
    </nav>
  );
}

function ExploreContent() {
  const params = useExploreParams();
  const { searchParams, setParams } = params;

  const category = searchParams.get("category") ?? "";
  const sortKey: SortKey = (searchParams.get("sort") as SortKey) in SORTS ? (searchParams.get("sort") as SortKey) : "newest";
  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const [search, setSearch] = useDebouncedParam("search", searchParams.get("search") ?? "", setParams);

  const [listings, setListings] = useState<Listing[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const queryKey = searchParams.toString();

  useEffect(() => {
    let cancelled = false;
    const sort = SORTS[sortKey];
    const query: GetListingsQuery = {
      page,
      limit: PAGE_SIZE,
      sortBy: sort.sortBy,
      sortOrder: sort.sortOrder,
    };
    const search = searchParams.get("search");
    if (search) query.search = search;
    if (category) query.category = category as ListingCategory;
    for (const key of TEXT_FILTERS) {
      const value = searchParams.get(key);
      if (!value) continue;
      if (key === "minPrice" || key === "maxPrice") query[key] = Number(value);
      else query[key] = value;
    }

    setLoading(true);
    getListings(query)
      .then((response) => {
        if (cancelled) return;
        setListings(response.data.listings);
        setTotal(response.meta?.total ?? response.data.listings.length);
        setTotalPages(response.meta?.totalPage ?? 1);
      })
      .catch(() => {
        if (!cancelled) toast.error("Couldn't load tours. Please try again.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
    // queryKey captures every filter in the URL
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryKey]);

  const activeFilters = (["search", "category", ...TEXT_FILTERS] as const)
    .map((key) => ({ key, value: searchParams.get(key) }))
    .filter((f): f is { key: (typeof f)["key"]; value: string } => !!f.value);

  const filterCount = activeFilters.filter((f) => f.key !== "search" && f.key !== "category").length;

  return (
    <div className="min-h-screen bg-background">
      {/* Header with search */}
      <section className="relative overflow-hidden border-b border-border bg-gradient-to-b from-primary/10 via-primary/5 to-background pb-10 pt-32 dark:from-primary/15">
        <div
          className="pointer-events-none absolute -right-24 top-10 h-72 w-72 rounded-full bg-accent/15 blur-3xl"
          aria-hidden
        />
        <div className="container relative mx-auto px-4">
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-accent">
            <Compass className="h-4 w-4" /> Explore
          </span>
          <h1 className="mt-3 text-4xl font-bold tracking-tight text-foreground md:text-5xl">
            Find your next experience
          </h1>
          <p className="mt-3 max-w-xl text-lg text-muted-foreground">
            Tours hosted by locals, from food walks to night photography.
          </p>

          <div className="relative mt-8 max-w-2xl">
            <Search className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
            <Input
              aria-label="Search tours"
              placeholder="Search by tour, city or keyword"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-14 rounded-2xl border-border bg-card pl-14 pr-12 text-base shadow-lg shadow-black/5 dark:bg-card dark:shadow-black/30"
            />
            {search && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearch("")}
                className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Category chips */}
          <div className="-mx-4 mt-6 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
            {["", ...listingCategoryOptions].map((value) => {
              const active = category === value;
              return (
                <button
                  key={value || "all"}
                  type="button"
                  onClick={() => setParams({ category: value || null })}
                  className={cn(
                    "shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition",
                    active
                      ? "border-primary bg-primary text-primary-foreground shadow-md shadow-primary/25"
                      : "border-border bg-card text-foreground hover:border-primary/50 hover:text-primary"
                  )}
                >
                  {value ? formatCategory(value) : "All tours"}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <div className="container mx-auto grid gap-8 px-4 py-10 lg:grid-cols-[260px_1fr]">
        {/* Filters (desktop) */}
        <aside className="hidden lg:block">
          <div className="sticky top-28 rounded-3xl border border-border bg-card p-6">
            <h2 className="mb-5 flex items-center gap-2 font-semibold text-foreground">
              <SlidersHorizontal className="h-4 w-4" /> Filters
            </h2>
            <FilterPanel {...params} />
          </div>
        </aside>

        <div>
          {/* Toolbar */}
          <div className="mb-6 flex flex-wrap items-center gap-3">
            <div className="mr-auto text-sm text-muted-foreground" aria-live="polite">
              {loading ? (
                <Skeleton className="h-5 w-28" />
              ) : (
                <>
                  <span className="font-semibold text-foreground">{total}</span>{" "}
                  {total === 1 ? "tour" : "tours"} found
                </>
              )}
            </div>

            {/* Filters (mobile) */}
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" className="rounded-xl lg:hidden">
                  <SlidersHorizontal className="mr-2 h-4 w-4" />
                  Filters
                  {filterCount > 0 && (
                    <span className="ml-2 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
                      {filterCount}
                    </span>
                  )}
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[300px]">
                <SheetHeader>
                  <SheetTitle>Filters</SheetTitle>
                </SheetHeader>
                <div className="px-4">
                  <FilterPanel {...params} />
                </div>
              </SheetContent>
            </Sheet>

            <Select value={sortKey} onValueChange={(value) => setParams({ sort: value === "newest" ? null : value })}>
              <SelectTrigger className="w-[190px] rounded-xl" aria-label="Sort tours">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.keys(SORTS) as SortKey[]).map((key) => (
                  <SelectItem key={key} value={key}>
                    {SORTS[key].label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Active filters */}
          {activeFilters.length > 0 && (
            <div className="mb-6 flex flex-wrap gap-2">
              {activeFilters.map(({ key, value }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setParams({ [key]: null })}
                  className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1.5 text-sm font-medium text-primary transition hover:bg-primary/20"
                >
                  <span className="text-primary/70">{FILTER_LABELS[key]}:</span>
                  {key === "category" ? formatCategory(value) : value}
                  <X className="h-3.5 w-3.5" />
                  <span className="sr-only">Remove filter</span>
                </button>
              ))}
            </div>
          )}

          {/* Results */}
          {loading ? (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <TourCardSkeleton key={i} />
              ))}
            </div>
          ) : listings.length === 0 ? (
            <div className="flex flex-col items-center rounded-3xl border border-dashed border-border bg-muted/30 px-6 py-20 text-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Compass className="h-8 w-8" />
              </span>
              <h2 className="mt-6 text-xl font-semibold text-foreground">No tours match these filters</h2>
              <p className="mt-2 max-w-sm text-muted-foreground">
                Try a different city or category, or clear the filters to see everything.
              </p>
              {activeFilters.length > 0 && (
                <Button
                  className="mt-6 rounded-xl"
                  onClick={() =>
                    setParams({ search: null, category: null, city: null, country: null, minPrice: null, maxPrice: null })
                  }
                >
                  Clear all filters
                </Button>
              )}
            </div>
          ) : (
            <>
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {listings.map((tour) => (
                  <TourCard key={tour.id} tour={tour} />
                ))}
              </div>
              <Pagination
                page={page}
                totalPages={totalPages}
                onChange={(next) => {
                  setParams({ page: next > 1 ? String(next) : null }, false);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ExplorePage() {
  return (
    <Suspense
      fallback={
        <div className="container mx-auto grid gap-6 px-4 pb-10 pt-32 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <TourCardSkeleton key={i} />
          ))}
        </div>
      }
    >
      <ExploreContent />
    </Suspense>
  );
}
