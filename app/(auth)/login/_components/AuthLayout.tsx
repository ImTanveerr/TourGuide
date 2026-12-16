"use client";

import { ArrowLeft, CreditCard, ShieldCheck, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { Logo } from "@/components/common/Logo";
import { ThemeButton } from "@/components/common/theme-button";

interface AuthLayoutProps {
  children: React.ReactNode;
  imageSrc: string;
  imageAlt: string;
  title: string;
  subtitle: React.ReactNode;
  imageTitle: string;
  imageDescription: string;
  footer?: React.ReactNode;
}

const highlights = [
  { icon: ShieldCheck, text: "Every guide approved by our team" },
  { icon: CreditCard, text: "Secure checkout with Stripe" },
  { icon: Star, text: "Reviews only from real travelers" },
];

/** Shared split-screen layout for sign in, sign up and email verification. */
export function AuthLayout({
  children,
  imageSrc,
  imageAlt,
  title,
  subtitle,
  imageTitle,
  imageDescription,
  footer,
}: AuthLayoutProps) {
  return (
    <div className="relative grid min-h-screen bg-background lg:grid-cols-[1.05fr_1fr]">
      {/* Photo panel (desktop) */}
      <aside className="relative hidden p-3 lg:block">
        <div className="relative h-full min-h-[640px] overflow-hidden rounded-[2rem]">
          <Image src={imageSrc} alt={imageAlt} fill priority sizes="50vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/40" />

          <div className="absolute inset-x-0 top-0 p-10">
            <Logo showText size="lg" className="text-white hover:opacity-90" />
          </div>

          <div className="absolute inset-x-0 bottom-0 p-10">
            <h2 className="max-w-md text-4xl font-bold leading-tight text-white">{imageTitle}</h2>
            <p className="mt-4 max-w-md text-lg text-white/80">{imageDescription}</p>
            <ul className="mt-8 grid max-w-md gap-3">
              {highlights.map(({ icon: Icon, text }) => (
                <li
                  key={text}
                  className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-sm font-medium text-white backdrop-blur-md"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/15">
                    <Icon className="h-4 w-4 text-amber-300" />
                  </span>
                  {text}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </aside>

      {/* Form side */}
      <main className="relative flex flex-col overflow-hidden">
        {/* Soft brand glow, visible in both themes */}
        <div
          className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-primary/10 blur-3xl"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -bottom-40 -left-24 h-96 w-96 rounded-full bg-accent/10 blur-3xl"
          aria-hidden
        />

        <header className="relative flex items-center justify-between px-6 py-5 sm:px-10">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to home
          </Link>
          <ThemeButton className="rounded-full" />
        </header>

        <div className="relative flex flex-1 items-center justify-center px-6 pb-12 sm:px-10">
          <div className="w-full max-w-md">
            <div className="mb-8">
              <Logo showText size="lg" className="lg:hidden" />
              <h1 className="mt-6 text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:mt-0">
                {title}
              </h1>
              <div className="mt-3 text-base text-muted-foreground">{subtitle}</div>
            </div>

            {children}

            {footer && (
              <div className="mt-8 border-t border-border pt-6 text-center text-sm text-muted-foreground">
                {footer}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
