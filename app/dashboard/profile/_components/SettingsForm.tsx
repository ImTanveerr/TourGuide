"use client";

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
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import { apiFetch } from "@/lib/api/client";
import { useAuth } from "@/lib/auth/useAuth";
import {
  changePasswordSchema,
  type ChangePasswordFormData,
} from "@/lib/validation/settings";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

interface SettingsFormProps {
  initialData?: {
    email: string;
  };
  onSuccess?: () => void;
}


export function SettingsForm({ initialData, onSuccess }: SettingsFormProps) {
  const { user, login } = useAuth();
  const [isLoadingPassword, setIsLoadingPassword] = useState(false);

  const passwordForm = useForm<ChangePasswordFormData>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });


  const onSubmitPassword = async (data: ChangePasswordFormData) => {
    setIsLoadingPassword(true);
    try {
      await apiFetch<{ success: boolean; message: string }>(
        "/users/me/change-password",
        {
          method: "PATCH",
          body: {
            currentPassword: data.currentPassword,
            newPassword: data.newPassword,
          },
        }
      );
      // The API signs out every session when the password changes; sign this
      // browser back in with the new password so the user isn't logged out.
      if (user?.email) {
        await login({ email: user.email, password: data.newPassword }).catch(() => undefined);
      }
      toast.success("Password changed. Other devices have been signed out.");
      passwordForm.reset();
      onSuccess?.();
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Failed to change password. Please try again.";
      toast.error(errorMessage);
    } finally {
      setIsLoadingPassword(false);
    }
  };


  return (
    <div className="space-y-6">
      {/* Account Information */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Account Information</h3>
        <div className="space-y-2">
          <label htmlFor="account-email" className="text-sm font-medium">
            Email Address
          </label>
          <Input
            id="account-email"
            type="email"
            value={initialData?.email ?? user?.email ?? ""}
            disabled
            readOnly
            className="bg-muted"
          />
          <p className="text-sm text-muted-foreground">
            Email cannot be changed. Contact support if you need to update your
            email.
          </p>
        </div>
      </div>

      <Separator />

      {/* Change Password */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Change Password</h3>
        <Form {...passwordForm}>
          <form
            onSubmit={passwordForm.handleSubmit(onSubmitPassword)}
            className="space-y-4"
          >
            <FormField
              control={passwordForm.control}
              name="currentPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Current Password</FormLabel>
                  <FormControl>
                    <PasswordInput
                      placeholder="Enter current password"
                      {...field}
                      disabled={isLoadingPassword}
                      showStrengthIndicator={false}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={passwordForm.control}
              name="newPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>New Password</FormLabel>
                  <FormControl>
                    <PasswordInput
                      placeholder="Enter new password"
                      {...field}
                      disabled={isLoadingPassword}
                      showStrengthIndicator={false}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={passwordForm.control}
              name="confirmPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Confirm New Password</FormLabel>
                  <FormControl>
                    <PasswordInput
                      placeholder="Confirm new password"
                      {...field}
                      disabled={isLoadingPassword}
                      showStrengthIndicator={false}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end">
              <Button type="submit" disabled={isLoadingPassword}>
                {isLoadingPassword ? (
                  <>
                    <Spinner className="mr-2" />
                    Changing...
                  </>
                ) : (
                  "Change Password"
                )}
              </Button>
            </div>
          </form>
        </Form>
      </div>

      <Separator />

      {/* Danger Zone */}
      <div>
        <h3 className="text-lg font-semibold mb-4 text-destructive">
          Danger Zone
        </h3>
        <div className="rounded-lg border border-destructive/50 bg-destructive/5 p-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium text-destructive">Delete Account</h4>
              <p className="text-sm text-muted-foreground mt-1">
                To delete your account and its data, contact our support team.
              </p>
            </div>
            {/* Self-service deletion isn't available yet: there is no API
                endpoint for it, and bookings, payments and reviews need a
                retention decision first. */}
            <Button variant="outline" asChild>
              <Link href="/contact">Contact support</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
