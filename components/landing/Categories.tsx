import {
  Camera,
  Landmark,
  Moon,
  Mountain,
  Palette,
  ShoppingBag,
  Trees,
  Utensils,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";

import { SectionHeading } from "./SectionHeading";

const categories: { name: string; slug: string; icon: LucideIcon; tint: string }[] = [
  { name: "Food & Drink", slug: "FOOD", icon: Utensils, tint: "from-orange-500/15 text-orange-600 dark:text-orange-400" },
  { name: "History", slug: "HISTORY", icon: Landmark, tint: "from-amber-500/15 text-amber-600 dark:text-amber-400" },
  { name: "Culture", slug: "CULTURE", icon: Palette, tint: "from-fuchsia-500/15 text-fuchsia-600 dark:text-fuchsia-400" },
  { name: "Adventure", slug: "ADVENTURE", icon: Mountain, tint: "from-emerald-500/15 text-emerald-600 dark:text-emerald-400" },
  { name: "Nature", slug: "NATURE", icon: Trees, tint: "from-green-500/15 text-green-600 dark:text-green-400" },
  { name: "Photography", slug: "PHOTOGRAPHY", icon: Camera, tint: "from-sky-500/15 text-sky-600 dark:text-sky-400" },
  { name: "Nightlife", slug: "NIGHTLIFE", icon: Moon, tint: "from-indigo-500/15 text-indigo-600 dark:text-indigo-400" },
  { name: "Shopping", slug: "SHOPPING", icon: ShoppingBag, tint: "from-rose-500/15 text-rose-600 dark:text-rose-400" },
];

export function Categories() {
  return (
    <section className="py-24">
      <div className="container mx-auto px-4">
        <SectionHeading
          eyebrow="Find your vibe"
          title="What do you feel like doing?"
          description="Pick a theme and we'll show you tours that match it."
        />

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {categories.map(({ name, slug, icon: Icon, tint }) => (
            <Link
              key={slug}
              href={`/explore?category=${slug}`}
              className="group relative flex items-center gap-4 overflow-hidden rounded-2xl border border-border bg-card p-4 transition duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5 md:p-5"
            >
              <span
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br to-transparent ${tint} transition-transform duration-300 group-hover:scale-110`}
              >
                <Icon className="h-6 w-6" strokeWidth={1.75} />
              </span>
              <span className="font-semibold text-foreground">{name}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
