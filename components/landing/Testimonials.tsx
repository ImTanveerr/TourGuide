"use client";

import { Quote, Star } from "lucide-react";
import Link from "next/link";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";

import { useLandingData } from "./LandingData";
import { SectionHeading } from "./SectionHeading";

const avatarTints = [
  "bg-primary/15 text-primary",
  "bg-accent/15 text-accent",
  "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
];

/** Real 4-5 star reviews from completed tours (GET /reviews/featured). */
export function Testimonials() {
  const { loading, reviews } = useLandingData();
  const items = reviews.slice(0, 3);

  // No reviews yet (or the API is unreachable): leave the section out
  if (!loading && items.length === 0) return null;

  return (
    <section className="bg-muted/40 py-24 dark:bg-muted/20">
      <div className="container mx-auto px-4">
        <SectionHeading
          eyebrow="Stories"
          title="What travelers say"
          description="Reviews from people who completed a tour with a local."
        />

        <div className="grid gap-6 md:grid-cols-3">
          {loading
            ? Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="space-y-4 rounded-3xl border border-border bg-card p-7">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-16 w-full" />
                  <Skeleton className="h-10 w-40" />
                </div>
              ))
            : items.map((review, index) => (
                <figure
                  key={review.id}
                  className="relative flex flex-col rounded-3xl border border-border bg-card p-7 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl dark:hover:shadow-black/40"
                >
                  <Quote className="absolute right-6 top-6 h-10 w-10 text-primary/10" aria-hidden />
                  <div className="flex gap-0.5" aria-label={`${review.rating} out of 5 stars`}>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={
                          i < review.rating
                            ? "h-4 w-4 fill-amber-400 text-amber-400"
                            : "h-4 w-4 text-muted-foreground/30"
                        }
                      />
                    ))}
                  </div>
                  {review.title && (
                    <p className="mt-4 font-semibold text-foreground">{review.title}</p>
                  )}
                  <blockquote className="mt-2 flex-1 leading-relaxed text-foreground/85">
                    &ldquo;{review.comment}&rdquo;
                  </blockquote>
                  <figcaption className="mt-6 flex items-center gap-3 border-t border-border pt-5">
                    <Avatar className="h-11 w-11">
                      {review.tourist.avatarUrl && (
                        <AvatarImage src={review.tourist.avatarUrl} alt="" className="object-cover" />
                      )}
                      <AvatarFallback
                        className={`font-semibold ${avatarTints[index % avatarTints.length]}`}
                      >
                        {review.tourist.name[0]}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <div className="font-semibold text-foreground">
                        {review.tourist.name}
                        {review.tourist.location && (
                          <span className="font-normal text-muted-foreground">
                            {" "}
                            · {review.tourist.location}
                          </span>
                        )}
                      </div>
                      <Link
                        href={`/tours/${review.listing.id}`}
                        className="block truncate text-sm text-primary hover:underline"
                      >
                        {review.listing.title}
                      </Link>
                    </div>
                  </figcaption>
                </figure>
              ))}
        </div>
      </div>
    </section>
  );
}
