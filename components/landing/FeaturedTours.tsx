"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { TourCard, TourCardSkeleton } from "@/components/tours/TourCard";

import { useLandingData } from "./LandingData";
import { SectionHeading } from "./SectionHeading";

export function FeaturedTours() {
  const { loading, listings } = useLandingData();
  const tours = listings.slice(0, 6);

  // Nothing to show (no tours yet, or the API is unreachable): leave the section out
  if (!loading && tours.length === 0) return null;

  return (
    <section className="bg-muted/40 py-24 dark:bg-muted/20">
      <div className="container mx-auto px-4">
        <SectionHeading
          align="left"
          eyebrow="Top rated"
          title="Tours travelers love"
          description="Hand-picked by the people who have already been on them."
        >
          <Link
            href="/explore"
            className="inline-flex shrink-0 items-center gap-2 rounded-full border border-border bg-background px-5 py-2.5 text-sm font-semibold text-foreground transition hover:border-primary hover:text-primary"
          >
            See all tours <ArrowRight className="h-4 w-4" />
          </Link>
        </SectionHeading>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {loading
            ? Array.from({ length: 3 }).map((_, i) => <TourCardSkeleton key={i} />)
            : tours.map((tour) => <TourCard key={tour.id} tour={tour} />)}
        </div>
      </div>
    </section>
  );
}
