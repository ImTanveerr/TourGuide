"use client";

import { RouteGuard } from "@/components/auth/RouteGuard";

// Other roles are redirected to their own dashboard instead of seeing a page
// whose API calls would all be refused.
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <RouteGuard allowedRoles={["ADMIN"]}>{children}</RouteGuard>;
}
