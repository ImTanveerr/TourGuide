"use client";

import { RouteGuard } from "@/components/auth/RouteGuard";

// Other roles are redirected to their own dashboard instead of seeing a page
// whose API calls would all be refused.
export default function TouristLayout({ children }: { children: React.ReactNode }) {
  return <RouteGuard allowedRoles={["TOURIST"]}>{children}</RouteGuard>;
}
