import { CalendarCheck, CreditCard, MessageCircle, Search, type LucideIcon } from "lucide-react";

import { SectionHeading } from "./SectionHeading";

const steps: { icon: LucideIcon; title: string; description: string }[] = [
  {
    icon: Search,
    title: "Find a tour",
    description: "Browse by city or theme and read honest reviews from past travelers.",
  },
  {
    icon: CalendarCheck,
    title: "Request a date",
    description: "Pick a day and your group size. Your guide accepts the request.",
  },
  {
    icon: CreditCard,
    title: "Pay securely",
    description: "Once accepted, pay through Stripe. Your card details never touch our servers.",
  },
  {
    icon: MessageCircle,
    title: "Meet your local",
    description: "Chat with your guide before the day, then explore the city like a local.",
  },
];

export function HowItWorks() {
  return (
    <section className="relative overflow-hidden bg-muted/40 py-24 dark:bg-muted/20">
      <div className="container mx-auto px-4">
        <SectionHeading
          eyebrow="How it works"
          title="From idea to adventure in four steps"
        />

        <ol className="relative grid gap-10 md:grid-cols-4 md:gap-6">
          {/* Connecting line behind the step icons (desktop) */}
          <div
            className="absolute left-[12.5%] right-[12.5%] top-8 hidden h-px bg-gradient-to-r from-transparent via-border to-transparent md:block"
            aria-hidden
          />
          {steps.map(({ icon: Icon, title, description }, index) => (
            <li key={title} className="relative flex flex-col items-center text-center">
              <div className="relative">
                <span className="flex h-16 w-16 items-center justify-center rounded-2xl border border-border bg-card text-primary shadow-sm">
                  <Icon className="h-7 w-7" strokeWidth={1.75} />
                </span>
                <span className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-accent text-xs font-bold text-accent-foreground ring-4 ring-background">
                  {index + 1}
                </span>
              </div>
              <h3 className="mt-6 text-lg font-semibold text-foreground">{title}</h3>
              <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted-foreground">
                {description}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
