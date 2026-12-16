"use client";

import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

import { type Destination, useLandingData } from "./LandingData";
import { SectionHeading } from "./SectionHeading";

// Shown while the API has no tours yet, so the section never looks empty
const FALLBACK: Destination[] = [
  { city: "Kyoto", country: "Japan", tours: 0, image: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?q=80&w=1600&auto=format&fit=crop" },
  { city: "Lisbon", country: "Portugal", tours: 0, image: "https://images.unsplash.com/photo-1585208798174-6cedd86e019a?q=80&w=1200&auto=format&fit=crop" },
  { city: "Paris", country: "France", tours: 0, image: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?q=80&w=1200&auto=format&fit=crop" },
  { city: "Marrakech", country: "Morocco", tours: 0, image: "https://images.unsplash.com/photo-1597212618440-806262de4f6b?q=80&w=1200&auto=format&fit=crop" },
  { city: "Barcelona", country: "Spain", tours: 0, image: "https://images.unsplash.com/photo-1583422409516-2895a77efded?q=80&w=1200&auto=format&fit=crop" },
];

// Bento layout: the first city is the big tile
const tileClass = [
  "sm:col-span-2 sm:row-span-2",
  "",
  "",
  "",
  "",
];

export function Destinations() {
  const { loading, destinations } = useLandingData();
  const items = (destinations.length >= 3 ? destinations : FALLBACK).slice(0, 5);

  return (
    <section className="py-24">
      <div className="container mx-auto px-4">
        <SectionHeading
          eyebrow="Where to next"
          title="Trending destinations"
          description="The cities our travelers are booking right now."
        />

        <div className="grid auto-rows-[220px] grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {loading
            ? tileClass.map((cls, i) => <Skeleton key={i} className={cn("rounded-3xl", cls)} />)
            : items.map((dest, i) => (
                <Link
                  key={dest.city}
                  href={`/explore?search=${encodeURIComponent(dest.city)}`}
                  className={cn(
                    "group relative overflow-hidden rounded-3xl bg-muted",
                    tileClass[i]
                  )}
                >
                  {dest.image && (
                    <Image
                      src={dest.image}
                      alt={`${dest.city}, ${dest.country}`}
                      fill
                      unoptimized
                      sizes={i === 0 ? "(max-width: 640px) 100vw, 50vw" : "(max-width: 640px) 100vw, 25vw"}
                      className="object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5 md:p-6">
                    <div>
                      <p className="text-sm font-medium text-white/75">{dest.country}</p>
                      <h3 className={cn("font-bold text-white", i === 0 ? "text-3xl md:text-4xl" : "text-xl")}>
                        {dest.city}
                      </h3>
                      {dest.tours > 0 && (
                        <p className="mt-1 text-sm text-white/80">
                          {dest.tours} {dest.tours === 1 ? "tour" : "tours"}
                        </p>
                      )}
                    </div>
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-md transition group-hover:bg-white group-hover:text-black">
                      <ArrowUpRight className="h-5 w-5" />
                    </span>
                  </div>
                </Link>
              ))}
        </div>
      </div>
    </section>
  );
}
