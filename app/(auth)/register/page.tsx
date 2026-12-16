"use client";

import Link from "next/link";
import { Suspense } from "react";
import { AuthLayout } from "../login/_components/AuthLayout";
import { RegisterForm } from "./_components/RegisterForm";

export default function RegisterPage() {
  return (
    <AuthLayout
      imageSrc="/images/register-background.png"
      imageAlt="Travel exploration"
      title="Create your account"
      subtitle="Join travelers and local guides exploring the world together. It takes less than a minute."
      imageTitle="Explore like a local, anywhere"
      imageDescription="Meet the people who know their city best and discover the places guidebooks miss."
      footer={
        <>
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-medium text-primary hover:text-primary/90"
          >
            Sign in
          </Link>
        </>
      }
    >
      <Suspense>
        <RegisterForm />
      </Suspense>
    </AuthLayout>
  );
}
