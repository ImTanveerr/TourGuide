import { CreditCard, Heart, MessageCircle, ShieldCheck, type LucideIcon } from "lucide-react";
import Image from "next/image";

import { SectionHeading } from "./SectionHeading";

const features: { icon: LucideIcon; title: string; description: string }[] = [
  {
    icon: ShieldCheck,
    title: "Approved guides",
    description: "Every guide is reviewed by our team before they can host a single tour.",
  },
  {
    icon: CreditCard,
    title: "Secure payments",
    description: "You only pay once your guide accepts, through Stripe's secure checkout.",
  },
  {
    icon: MessageCircle,
    title: "Talk before you go",
    description: "Message your guide in the app to plan the day around what you love.",
  },
  {
    icon: Heart,
    title: "Honest reviews",
    description: "Only travelers who completed a tour can review it, so ratings are real.",
  },
];

export function WhyChooseUs() {
  return (
    <section className="relative overflow-hidden py-24">
      {/* Soft brand glow, visible in both themes */}
      <div
        className="pointer-events-none absolute -left-40 top-1/2 -z-10 h-[480px] w-[480px] -translate-y-1/2 rounded-full bg-primary/10 blur-3xl"
        aria-hidden
      />
      <div className="container mx-auto grid items-center gap-16 px-4 lg:grid-cols-2">
        <div>
          <SectionHeading
            align="left"
            className="mb-10"
            eyebrow="Why TourGuide"
            title={
              <>
                Travel the way locals{" "}
                <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                  actually live
                </span>
              </>
            }
            description="We connect you directly with the people who know their city best. No tour buses, no scripts."
          />

          <div className="grid gap-6 sm:grid-cols-2">
            {features.map(({ icon: Icon, title, description }) => (
              <div key={title} className="flex gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-semibold text-foreground">{title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Photo collage */}
        <div className="relative mx-auto grid w-full max-w-lg grid-cols-2 gap-4">
          <div className="relative mt-12 aspect-[3/4] overflow-hidden rounded-3xl shadow-xl">
            <Image
              src="https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?q=80&w=900&auto=format&fit=crop"
              alt="A local guide showing travelers around the city"
              fill
              sizes="(max-width: 1024px) 50vw, 25vw"
              className="object-cover"
            />
          </div>
          <div className="relative aspect-[3/4] overflow-hidden rounded-3xl shadow-xl">
            <Image
              src="https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?q=80&w=900&auto=format&fit=crop"
              alt="Traveler looking out over the mountains"
              fill
              sizes="(max-width: 1024px) 50vw, 25vw"
              className="object-cover"
            />
          </div>
          <div className="absolute -bottom-6 left-1/2 flex -translate-x-1/2 items-center gap-3 rounded-2xl border border-border bg-card/95 px-5 py-4 shadow-xl backdrop-blur">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-semibold text-foreground">Booked with confidence</p>
              <p className="text-xs text-muted-foreground">Secure checkout by Stripe</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
