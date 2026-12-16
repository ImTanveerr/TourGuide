"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

import { guideApi, type PublicGuideProfile } from "@/lib/api/guide";
import { getListings, type Listing } from "@/lib/api/listing";
import { reviewApi, type FeaturedReview } from "@/lib/api/review";

export interface Destination {
  city: string;
  country: string;
  tours: number;
  image: string | null;
}

interface LandingData {
  loading: boolean;
  /** Active tours, best rated first (at most 100). */
  listings: Listing[];
  guides: PublicGuideProfile[];
  reviews: FeaturedReview[];
  destinations: Destination[];
  stats: {
    tours: number | null;
    guides: number | null;
    cities: number | null;
    rating: number | null;
  };
}

const LandingDataContext = createContext<LandingData | null>(null);

/**
 * Loads the homepage's live data once (tours, guides and reviews) and shares it with
 * every section, so the page makes three API calls instead of one per section.
 */
export function LandingDataProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [listings, setListings] = useState<Listing[]>([]);
  const [totalTours, setTotalTours] = useState<number | null>(null);
  const [guides, setGuides] = useState<PublicGuideProfile[]>([]);
  const [totalGuides, setTotalGuides] = useState<number | null>(null);
  const [reviews, setReviews] = useState<FeaturedReview[]>([]);

  useEffect(() => {
    let cancelled = false;
    Promise.allSettled([
      getListings({ limit: 100, sortBy: "avgRating", sortOrder: "desc" }),
      guideApi.getGuides({ limit: 12 }),
      reviewApi.getFeaturedReviews(6),
    ]).then(([listingResult, guideResult, reviewResult]) => {
      if (cancelled) return;
      if (listingResult.status === "fulfilled") {
        const rows = listingResult.value.data.listings ?? [];
        setListings(rows);
        setTotalTours(listingResult.value.meta?.total ?? rows.length);
      }
      if (guideResult.status === "fulfilled") {
        const rows = guideResult.value.data.guides ?? [];
        setGuides(
          [...rows].sort(
            (a, b) =>
              b.stats.averageRating - a.stats.averageRating ||
              b.stats.totalReviews - a.stats.totalReviews
          )
        );
        setTotalGuides(guideResult.value.meta?.total ?? rows.length);
      }
      if (reviewResult.status === "fulfilled") {
        setReviews(reviewResult.value.data.reviews ?? []);
      }
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const value = useMemo<LandingData>(() => {
    const byCity = new Map<string, Destination>();
    for (const listing of listings) {
      const current = byCity.get(listing.city);
      if (current) {
        current.tours += 1;
        current.image ??= listing.images[0]?.url ?? null;
      } else {
        byCity.set(listing.city, {
          city: listing.city,
          country: listing.country,
          tours: 1,
          image: listing.images[0]?.url ?? null,
        });
      }
    }
    const destinations = [...byCity.values()].sort((a, b) => b.tours - a.tours);

    const rated = listings.filter((l) => l.totalReviews > 0);
    const rating = rated.length
      ? rated.reduce((sum, l) => sum + l.avgRating, 0) / rated.length
      : null;

    return {
      loading,
      listings,
      guides,
      reviews,
      destinations,
      stats: {
        tours: totalTours,
        guides: totalGuides,
        cities: loading ? null : destinations.length,
        rating,
      },
    };
  }, [loading, listings, guides, reviews, totalTours, totalGuides]);

  return (
    <LandingDataContext.Provider value={value}>{children}</LandingDataContext.Provider>
  );
}

export function useLandingData() {
  const context = useContext(LandingDataContext);
  if (!context) {
    throw new Error("useLandingData must be used inside <LandingDataProvider>");
  }
  return context;
}
