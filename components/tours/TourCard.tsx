"use client";

import { ArrowRight, Clock, MapPin, Star, Users } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { Skeleton } from "@/components/ui/skeleton";
import type { Listing } from "@/lib/api/listing";

function formatCategory(category: string) {
  return category.charAt(0) + category.slice(1).toLowerCase();
}

export function TourCard({ tour }: { tour: Listing }) {
  const image = tour.images[0]?.url;
  return (
    <Link
      href={`/tours/${tour.id}`}
      className="group flex flex-col overflow-hidden rounded-3xl border border-border bg-card transition duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-primary/10 dark:hover:shadow-black/40"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        {image && (
          <Image
            src={image}
            alt={tour.title}
            fill
            unoptimized
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover transition-transform duration-700 group-hover:scale-105"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
        <span className="absolute left-4 top-4 rounded-full bg-background/90 px-3 py-1 text-xs font-semibold text-foreground shadow-sm backdrop-blur">
          {formatCategory(tour.category)}
        </span>
        {tour.totalReviews > 0 && (
          <span className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-full bg-black/55 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            {tour.avgRating.toFixed(1)}
            <span className="font-normal text-white/70">({tour.totalReviews})</span>
          </span>
        )}
        <span className="absolute bottom-4 left-4 inline-flex items-center gap-1 text-sm font-medium text-white">
          <MapPin className="h-4 w-4" />
          {tour.city}, {tour.country}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="line-clamp-2 text-lg font-semibold leading-snug text-foreground transition-colors group-hover:text-primary">
          {tour.title}
        </h3>
        <div className="mt-3 flex items-center gap-4 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-4 w-4" />
            {tour.duration} {tour.duration === 1 ? "hour" : "hours"}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Users className="h-4 w-4" />
            Up to {tour.maxGroupSize}
          </span>
        </div>
        <div className="mt-auto flex items-end justify-between pt-5">
          <p className="text-sm text-muted-foreground">
            From{" "}
            <span className="text-2xl font-bold text-foreground">${tour.tourFee}</span>{" "}
            / {tour.feeType === "PER_GROUP" ? "group" : "person"}
          </p>
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary transition group-hover:bg-primary group-hover:text-primary-foreground">
            <ArrowRight className="h-4 w-4" />
          </span>
        </div>
      </div>
    </Link>
  );
}

/** Placeholder with the same shape as a TourCard while tours load. */
export function TourCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-3xl border border-border bg-card">
      <Skeleton className="aspect-[4/3] rounded-none" />
      <div className="space-y-3 p-5">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-8 w-1/3" />
      </div>
    </div>
  );
}
