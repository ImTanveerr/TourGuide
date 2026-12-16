"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { Spinner } from "@/components/ui/spinner";
import { useAuth } from "@/lib/auth/useAuth";
import { registerSchema, type RegisterFormData } from "@/lib/validation/auth";
import { toast } from "sonner";
import { ArrowRight, Check, Compass, Mail, MapPinned, User } from "lucide-react";

import { cn } from "@/lib/utils";
import { authInputClass } from "../../login/_components/authStyles";

const roles = [
  {
    value: "TOURIST",
    title: "Traveler",
    description: "Book tours with local guides",
    icon: Compass,
  },
  {
    value: "GUIDE",
    title: "Local guide",
    description: "Host tours in your city",
    icon: MapPinned,
  },
] as const;

export function RegisterForm() {
  const router = useRouter();
  // "Become a guide" links open this page with ?role=GUIDE
  const initialRole = useSearchParams().get("role")?.toUpperCase() === "GUIDE" ? "GUIDE" : "TOURIST";
  const { register: registerUser, isSubmitting: isLoading } = useAuth();

  const form = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
      role: initialRole,
    },
  });

  const onSubmit = async (data: RegisterFormData) => {
    try {
      // Exclude confirmPassword before sending to API
      const { confirmPassword: _confirmPassword, ...registerData } = data;
      const result = await registerUser(registerData);
      toast.success("Account created! Enter the 6-digit code we emailed you.");
      router.push(`/verify-otp?email=${encodeURIComponent(result.user.email)}`);
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Registration failed. Please try again.";
      toast.error(errorMessage);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
        <FormField
          control={form.control}
          name="role"
          render={({ field }) => (
            <FormItem>
              <FormLabel>I want to join as</FormLabel>
              <div role="radiogroup" className="grid grid-cols-2 gap-3">
                {roles.map(({ value, title, description, icon: Icon }) => {
                  const selected = field.value === value;
                  return (
                    <button
                      key={value}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      disabled={isLoading}
                      onClick={() => field.onChange(value)}
                      className={cn(
                        "relative flex flex-col items-start gap-2 rounded-2xl border p-4 text-left transition",
                        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        selected
                          ? "border-primary bg-primary/5 shadow-md shadow-primary/10 dark:bg-primary/10"
                          : "border-border bg-card hover:border-primary/40"
                      )}
                    >
                      <span
                        className={cn(
                          "flex h-9 w-9 items-center justify-center rounded-xl transition",
                          selected ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                        )}
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="font-semibold text-foreground">{title}</span>
                      <span className="text-xs leading-snug text-muted-foreground">{description}</span>
                      {selected && (
                        <span className="absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                          <Check className="h-3 w-3" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
              {field.value === "GUIDE" && (
                <p className="text-xs text-muted-foreground">
                  Guide accounts are reviewed by our team before you can sign in.
                </p>
              )}
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Full name</FormLabel>
              <FormControl>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    autoComplete="name"
                    placeholder="Your name"
                    {...field}
                    disabled={isLoading}
                    className={`${authInputClass} pl-10`}
                  />
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email address</FormLabel>
              <FormControl>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    {...field}
                    disabled={isLoading}
                    className={`${authInputClass} pl-10`}
                  />
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid gap-5 sm:grid-cols-2 sm:items-start">
          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Password</FormLabel>
                <FormControl>
                  <PasswordInput
                    placeholder="Create a password"
                    {...field}
                    disabled={isLoading}
                    showStrengthIndicator={false}
                    inputClassName={authInputClass}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="confirmPassword"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Confirm password</FormLabel>
                <FormControl>
                  <PasswordInput
                    placeholder="Repeat it"
                    {...field}
                    disabled={isLoading}
                    showStrengthIndicator={false}
                    inputClassName={authInputClass}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <Button
          type="submit"
          size="lg"
          disabled={isLoading}
          className="group h-12 w-full rounded-xl text-base shadow-lg shadow-primary/25"
        >
          {isLoading ? (
            <>
              <Spinner className="mr-2" />
              Creating account
            </>
          ) : (
            <>
              Create account
              <ArrowRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </>
          )}
        </Button>

        <p className="text-center text-xs text-muted-foreground">
          By creating an account you agree to our{" "}
          <Link href="/terms" className="underline underline-offset-2 hover:text-foreground">
            Terms
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="underline underline-offset-2 hover:text-foreground">
            Privacy Policy
          </Link>
          .
        </p>
      </form>
    </Form>
  );
}
