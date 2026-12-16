"use client";

import Link from "next/link";
import { AuthLayout } from "./_components/AuthLayout";
import { LoginForm } from "./_components/LoginForm";

export default function LoginPage() {
  return (
    <AuthLayout
      imageSrc="/images/login-background.png"
      imageAlt="Beautiful destination"
      title="Welcome back"
      subtitle="Sign in to manage your bookings and keep exploring."
      imageTitle="Your next adventure is waiting"
      imageDescription="Pick up where you left off: chat with your guide, check your bookings and find the next city to explore."
      footer={
        <>
          Don&apos;t have an account?{" "}
          <Link
            href="/register"
            className="font-medium text-primary hover:text-primary/90"
          >
            Create account
          </Link>
        </>
      }
    >
      <LoginForm />
    </AuthLayout>
  );
}
