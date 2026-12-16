import { ArrowRight, Compass, Wallet } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

const cards = [
  {
    badge: "For travelers",
    icon: Compass,
    title: "Ready to explore the unknown?",
    text: "Find authentic tours, skip the tourist traps and make memories that last.",
    href: "/explore",
    cta: "Start your journey",
    image: "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?q=80&w=1600&auto=format&fit=crop",
    alt: "Traveler looking at the mountains",
    overlay: "from-primary/85 via-primary/50 to-black/20",
    button: "bg-white text-primary hover:bg-white/90",
  },
  {
    badge: "For locals",
    icon: Wallet,
    title: "Know your city better than anyone?",
    text: "Become a guide, set your own prices and meet people from all over the world.",
    href: "/register?role=GUIDE",
    cta: "Become a guide",
    image: "https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?q=80&w=1600&auto=format&fit=crop",
    alt: "Local guide showing travelers the city",
    overlay: "from-orange-600/85 via-orange-500/45 to-black/20",
    button: "bg-white text-orange-600 hover:bg-white/90",
  },
];

export function CallToAction() {
  return (
    <section className="py-24">
      <div className="container mx-auto grid gap-6 px-4 lg:grid-cols-2">
        {cards.map(({ badge, icon: Icon, title, text, href, cta, image, alt, overlay, button }) => (
          <div
            key={badge}
            className="group relative isolate flex min-h-[420px] flex-col justify-end overflow-hidden rounded-[2rem] p-8 md:p-12"
          >
            <Image
              src={image}
              alt={alt}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="-z-10 object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className={`absolute inset-0 -z-10 bg-gradient-to-tr ${overlay}`} />

            <span className="mb-5 inline-flex w-fit items-center gap-2 rounded-full border border-white/30 bg-white/15 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-white backdrop-blur-md">
              <Icon className="h-4 w-4" />
              {badge}
            </span>
            <h3 className="max-w-md text-3xl font-bold leading-tight text-white md:text-4xl">{title}</h3>
            <p className="mt-4 max-w-md text-lg text-white/90">{text}</p>
            <Link
              href={href}
              className={`mt-8 inline-flex w-fit items-center gap-2 rounded-xl px-7 py-3.5 font-semibold shadow-lg transition ${button}`}
            >
              {cta}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        ))}
      </div>
    </section>
  );
}
