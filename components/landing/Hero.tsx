"use client";

import { ArrowRight, MapPin, Search, ShieldCheck, Sparkles, Star, Users } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { useLandingData } from "./LandingData";

const POPULAR = ["Lisbon", "Kyoto", "Paris", "Marrakech"];

function formatCount(value: number | null) {
  if (value === null) return "—";
  return value >= 1000 ? `${(value / 1000).toFixed(1)}k` : String(value);
}

export function Hero() {
  const router = useRouter();
  const { stats } = useLandingData();
  const [query, setQuery] = useState("");

  const search = (term: string) => {
    const value = term.trim();
    router.push(value ? `/explore?search=${encodeURIComponent(value)}` : "/explore");
  };

  const statItems = [
    { label: "Tours to book", value: formatCount(stats.tours), icon: Sparkles },
    { label: "Local guides", value: formatCount(stats.guides), icon: Users },
    { label: "Cities", value: formatCount(stats.cities), icon: MapPin },
    {
      label: "Average rating",
      value: stats.rating === null ? "—" : stats.rating.toFixed(1),
      icon: Star,
    },
  ];

  return (
    <section className="relative isolate overflow-hidden">
      {/* Background photo, darkened so white text reads in both themes, fading into the page */}
      <div className="absolute inset-0 -z-10">
        <Image
          src="/images/herobackground.png"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/45 to-black/70" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-background to-transparent" />
      </div>

      <div className="container mx-auto flex min-h-[92vh] flex-col items-center justify-center px-4 pb-32 pt-36 text-center">
        <span className="inline-flex animate-in fade-in slide-in-from-bottom-2 items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-sm font-medium text-white backdrop-blur-md duration-700">
          <ShieldCheck className="h-4 w-4 text-amber-300" />
          Every guide is approved by our team
        </span>

        <h1 className="mt-6 max-w-4xl animate-in fade-in slide-in-from-bottom-4 text-5xl font-extrabold leading-[1.05] tracking-tight text-white duration-700 md:text-7xl">
          Don&apos;t just visit.{" "}
          <span className="bg-gradient-to-r from-amber-300 via-orange-400 to-rose-400 bg-clip-text text-transparent">
            Live it.
          </span>
        </h1>

        <p className="mt-6 max-w-2xl animate-in fade-in slide-in-from-bottom-4 text-lg leading-relaxed text-white/85 duration-1000 md:text-xl">
          Small-group tours hosted by people who call the city home. Food walks, hidden
          streets and stories you won&apos;t find in a guidebook.
        </p>

        {/* Search */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            search(query);
          }}
          className="mt-10 flex w-full max-w-2xl animate-in fade-in slide-in-from-bottom-6 items-center gap-2 rounded-2xl border border-border/60 bg-background/95 p-2 shadow-2xl shadow-black/30 backdrop-blur-xl duration-1000"
          role="search"
        >
          <div className="flex flex-1 items-center gap-3 px-3">
            <MapPin className="h-5 w-5 shrink-0 text-primary" aria-hidden />
            <label htmlFor="hero-search" className="sr-only">
              Where are you going?
            </label>
            <input
              id="hero-search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Where are you going?"
              className="h-12 w-full bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground"
            />
          </div>
          <button
            type="submit"
            className="inline-flex h-12 items-center gap-2 rounded-xl bg-primary px-5 font-semibold text-primary-foreground shadow-lg shadow-primary/30 transition hover:brightness-110 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <Search className="h-4 w-4" />
            <span className="hidden sm:inline">Search</span>
          </button>
        </form>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-sm text-white/80">
          <span>Popular:</span>
          {POPULAR.map((city) => (
            <button
              key={city}
              type="button"
              onClick={() => search(city)}
              className="rounded-full border border-white/20 bg-white/10 px-3 py-1 font-medium text-white backdrop-blur transition hover:bg-white/25"
            >
              {city}
            </button>
          ))}
          <Link
            href="/explore"
            className="inline-flex items-center gap-1 px-2 font-semibold text-amber-300 hover:text-amber-200"
          >
            All tours <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Live numbers, overlapping the bottom of the hero */}
      <div className="container relative mx-auto -mt-20 px-4">
        <dl className="mx-auto grid max-w-4xl grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border shadow-xl shadow-black/5 md:grid-cols-4 dark:shadow-black/40">
          {statItems.map(({ label, value, icon: Icon }) => (
            <div key={label} className="flex items-center gap-3 bg-card px-5 py-5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Icon className="h-5 w-5" />
              </span>
              <div className="text-left">
                <dd className="text-2xl font-bold tabular-nums text-foreground">{value}</dd>
                <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
              </div>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
