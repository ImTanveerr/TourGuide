"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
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
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { Spinner } from "@/components/ui/spinner";
import { useAuth } from "@/lib/auth/useAuth";
import { verifyOTPSchema, type VerifyOTPFormData } from "@/lib/validation/auth";
import { toast } from "sonner";

interface VerifyOTPFormProps {
  email: string;
}

export function VerifyOTPForm({ email }: VerifyOTPFormProps) {
  const router = useRouter();
  const { verifyOTP, resendOTP, isSubmitting: isLoading } = useAuth();
  const [isResending, setIsResending] = useState(false);

  const form = useForm<VerifyOTPFormData>({
    resolver: zodResolver(verifyOTPSchema),
    defaultValues: {
      email: email,
      otp: "",
    },
  });

  // Update form when email changes
  useEffect(() => {
    if (email) {
      form.setValue("email", email);
    }
  }, [email, form]);

  const onSubmit = async (data: VerifyOTPFormData) => {
    try {
      const result = await verifyOTP(data);
      
      if (result.needsApproval) {
        // Show success message for approval pending
        toast.success(result.message || "Email verified! Your account is pending approval.");
        // Redirect to login after a delay
        setTimeout(() => {
          router.push("/login");
        }, 2000);
      } else {
        // Verified and signed in
        toast.success("Email verified! Welcome to TourGuide.");
        router.push("/dashboard");
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Verification failed. Please try again.";
      toast.error(errorMessage);
      // Clear OTP on error
      form.setValue("otp", "");
    }
  };

  const handleResendOTP = async () => {
    if (!email) {
      toast.error("Email is required");
      return;
    }

    setIsResending(true);
    try {
      await resendOTP(email);
      toast.success("OTP resent successfully! Please check your email.");
      form.setValue("otp", "");
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Failed to resend OTP. Please try again.";
      toast.error(errorMessage);
    } finally {
      setIsResending(false);
    }
  };

  return (
    <>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <FormField
            control={form.control}
            name="otp"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Verification code</FormLabel>
                <FormControl>
                  <InputOTP
                    maxLength={6}
                    {...field}
                    disabled={isLoading}
                    onComplete={(value) => {
                      field.onChange(value);
                      // Auto-submit when OTP is complete
                      form.handleSubmit(onSubmit)();
                    }}
                  >
                    <InputOTPGroup>
                      <InputOTPSlot index={0} className="h-12 w-12 text-lg sm:h-14 sm:w-14" />
                      <InputOTPSlot index={1} className="h-12 w-12 text-lg sm:h-14 sm:w-14" />
                      <InputOTPSlot index={2} className="h-12 w-12 text-lg sm:h-14 sm:w-14" />
                      <InputOTPSlot index={3} className="h-12 w-12 text-lg sm:h-14 sm:w-14" />
                      <InputOTPSlot index={4} className="h-12 w-12 text-lg sm:h-14 sm:w-14" />
                      <InputOTPSlot index={5} className="h-12 w-12 text-lg sm:h-14 sm:w-14" />
                    </InputOTPGroup>
                  </InputOTP>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <input type="hidden" {...form.register("email")} />

          <Button
            type="submit"
            className="h-12 w-full rounded-xl text-base shadow-lg shadow-primary/25"
            size="lg"
            disabled={isLoading || form.watch("otp").length !== 6}
          >
            {isLoading ? (
              <>
                <Spinner className="mr-2" />
                Verifying
              </>
            ) : (
              "Verify email"
            )}
          </Button>
        </form>
      </Form>

      {/* Resend OTP */}
      <div className="mt-6 text-center">
        <p className="text-sm text-muted-foreground">
          Didn&apos;t receive the code?{" "}
          <button
            type="button"
            onClick={handleResendOTP}
            disabled={isResending || !email}
            className="font-medium text-primary hover:text-primary/90 disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center gap-1"
          >
            {isResending && <Spinner className="size-3" />}
            {isResending ? "Resending" : "Send a new code"}
          </button>
        </p>
      </div>
    </>
  );
}

