"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Mail } from "lucide-react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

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
import { loginSchema, type LoginFormData } from "@/lib/validation/auth";

import { authInputClass } from "./authStyles";

export function LoginForm() {
  const router = useRouter();
  const { login, resendOTP, isSubmitting: isLoading } = useAuth();

  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      await login(data);
      toast.success("Welcome back! Redirecting...");
      router.push("/dashboard");
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Login failed. Please check your credentials.";

      // Signed up but never entered the code: send a new one and go verify.
      if (errorMessage.toLowerCase().includes("not verified")) {
        await resendOTP(data.email).catch(() => undefined);
        toast.info("Please verify your email first. We've sent you a new code.");
        router.push(`/verify-otp?email=${encodeURIComponent(data.email)}`);
        return;
      }

      toast.error(errorMessage);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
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

        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Password</FormLabel>
              <FormControl>
                <PasswordInput
                  placeholder="Your password"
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

        <Button
          type="submit"
          size="lg"
          disabled={isLoading}
          className="group h-12 w-full rounded-xl text-base shadow-lg shadow-primary/25"
        >
          {isLoading ? (
            <>
              <Spinner className="mr-2" />
              Signing in
            </>
          ) : (
            <>
              Sign in
              <ArrowRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </>
          )}
        </Button>
      </form>
    </Form>
  );
}
