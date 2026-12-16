"use client";

import { ArrowRight, BadgeCheck, MapPin, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import type { PublicGuideProfile } from "@/lib/api/guide";

import { useLandingData } from "./LandingData";
import { SectionHeading } from "./SectionHeading";

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function GuideCard({ guide }: { guide: PublicGuideProfile }) {
  const cover = guide.listings.find((l) => l.image)?.image;
  const place = [guide.profile?.city, guide.profile?.country].filter(Boolean).join(", ");
  const expertise = guide.guideProfile?.expertise ?? [];
  const verified = guide.guideProfile?.verificationStatus === "VERIFIED";

  return (
    <Link
      href={`/guide/${guide.id}`}
      className="group flex flex-col overflow-hidden rounded-3xl border border-border bg-card transition duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-primary/10 dark:hover:shadow-black/40"
    >
      <div className="relative h-36 bg-gradient-to-br from-primary/30 via-primary/10 to-accent/30">
        {cover && (
          <Image
            src={cover}
            alt=""
            fill
            unoptimized
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover opacity-90 transition-transform duration-700 group-hover:scale-105"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-card via-card/10 to-transparent" />
      </div>

      <div className="relative flex flex-1 flex-col px-6 pb-6">
        <Avatar className="-mt-10 h-20 w-20 border-4 border-card shadow-lg">
          {guide.profile?.avatarUrl && (
            <AvatarImage src={guide.profile.avatarUrl} alt={guide.name} className="object-cover" />
          )}
          <AvatarFallback className="bg-primary text-lg font-semibold text-primary-foreground">
            {initials(guide.name)}
          </AvatarFallback>
        </Avatar>

        <div className="mt-4 flex items-start justify-between gap-3">
          <div>
            <h3 className="flex items-center gap-1.5 text-lg font-semibold text-foreground group-hover:text-primary">
              {guide.name}
              {verified && <BadgeCheck className="h-5 w-5 text-primary" aria-label="Verified guide" />}
            </h3>
            {place && (
              <p className="mt-0.5 flex items-center gap-1 text-sm text-muted-foreground">
                <MapPin className="h-3.5 w-3.5" /> {place}
              </p>
            )}
          </div>
          {guide.stats.totalReviews > 0 && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-500/10 px-2.5 py-1 text-sm font-semibold text-amber-700 dark:text-amber-400">
              <Star className="h-4 w-4 fill-current" />
              {guide.stats.averageRating.toFixed(1)}
            </span>
          )}
        </div>

        {guide.profile?.bio && (
          <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
            {guide.profile.bio}
          </p>
        )}

        {expertise.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {expertise.slice(0, 3).map((item) => (
              <span
                key={item}
                className="rounded-full bg-secondary px-2.5 py-1 text-xs font-medium text-secondary-foreground"
              >
                {item}
              </span>
            ))}
          </div>
        )}

        <div className="mt-auto flex items-center justify-between border-t border-border pt-4 text-sm">
          <span className="text-muted-foreground">
            <span className="font-semibold text-foreground">{guide.stats.totalListings}</span>{" "}
            {guide.stats.totalListings === 1 ? "tour" : "tours"} ·{" "}
            <span className="font-semibold text-foreground">{guide.stats.totalReviews}</span> reviews
          </span>
          <ArrowRight className="h-4 w-4 text-muted-foreground transition group-hover:translate-x-1 group-hover:text-primary" />
        </div>
      </div>
    </Link>
  );
}

export function TopGuides() {
  const { loading, guides } = useLandingData();
  const top = guides.slice(0, 3);

  if (!loading && top.length === 0) return null;

  return (
    <section className="py-24">
      <div className="container mx-auto px-4">
        <SectionHeading
          eyebrow="Meet the locals"
          title="Guides who know every corner"
          description="Real people with a passion for their city, approved by our team before they can host."
        />

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {loading
            ? Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="overflow-hidden rounded-3xl border border-border bg-card">
                  <Skeleton className="h-36 rounded-none" />
                  <div className="space-y-3 p-6">
                    <Skeleton className="-mt-14 h-20 w-20 rounded-full" />
                    <Skeleton className="h-5 w-1/2" />
                    <Skeleton className="h-4 w-full" />
                  </div>
                </div>
              ))
            : top.map((guide) => <GuideCard key={guide.id} guide={guide} />)}
        </div>
      </div>
    </section>
  );
}
