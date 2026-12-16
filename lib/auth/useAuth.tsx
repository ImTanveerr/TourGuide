"use client";

import { createContext, useContext, useEffect, useState } from "react";

import {
  apiFetch,
  refreshAccessToken,
  SESSION_EXPIRED_EVENT,
} from "@/lib/api/client";
import { getMyProfile } from "@/lib/api/user";
import { clearTokens, getTokens, saveTokens } from "@/lib/auth/tokenStorage";

export type UserRole = "TOURIST" | "GUIDE" | "ADMIN" | null;

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
} | null;

type RegisterPayload = {
  name: string;
  email: string;
  password: string;
  role?: "TOURIST" | "GUIDE";
};

type RegisterResponse = {
  success: boolean;
  message: string;
  data: {
    user: {
      id: string;
      name: string;
      email: string;
      role: UserRole;
      isApproved: boolean;
      isEmailVerified: boolean;
    };
  };
};

type SessionResponse = {
  success: boolean;
  data: {
    accessToken: string;
    expiresIn: string;
  };
};

type VerifyOTPResponse = {
  success: boolean;
  message: string;
  data: { accessToken: string; expiresIn: string } | { needsApproval: true };
};

type VerifyOTPResult = {
  success: boolean;
  needsApproval?: boolean;
  message?: string;
};

type AuthContextValue = {
  user: AuthUser;
  /** True only while the session is restored on page load. */
  isLoading: boolean;
  /** True while a login/register/verify/resend request is in flight. */
  isSubmitting: boolean;
  isAuthenticated: boolean;
  role: UserRole;
  login: (payload: { email: string; password: string }) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<RegisterResponse["data"]>;
  verifyOTP: (payload: {
    email: string;
    otp: string;
  }) => Promise<VerifyOTPResult>;
  resendOTP: (email: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  // Kept separate from isLoading: route guards hide the page while isLoading
  // is true, so toggling it during e.g. a re-login would unmount the page.
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const loadProfile = async () => {
    const profile = await getMyProfile();
    setUser({
      id: profile.id,
      name: profile.name,
      email: profile.email,
      role: profile.role,
    });
  };

  useEffect(() => {
    // Restore the session on page load. With no stored access token we still
    // try the refresh cookie, so users stay signed in for its whole lifetime
    // (7 days) instead of being logged out when the 15-minute token expires.
    const restoreSession = async () => {
      try {
        if (!getTokens()) {
          const accessToken = await refreshAccessToken();
          if (!accessToken) return;
        }
        // apiFetch renews an expired access token automatically.
        await loadProfile();
      } catch (error) {
        console.warn("[useAuth] Could not restore session:", error);
        clearTokens();
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    restoreSession();

    // apiFetch fires this when a session can no longer be renewed.
    const onSessionExpired = () => setUser(null);
    window.addEventListener(SESSION_EXPIRED_EVENT, onSessionExpired);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, onSessionExpired);
  }, []);

  const login = async (payload: { email: string; password: string }) => {
    setIsSubmitting(true);
    try {
      const response = await apiFetch<SessionResponse>("/auth/login", {
        method: "POST",
        body: payload,
      });

      saveTokens({ accessToken: response.data.accessToken });
      await loadProfile();
    } finally {
      setIsSubmitting(false);
    }
  };

  const register = async (payload: RegisterPayload) => {
    setIsSubmitting(true);
    try {
      const response = await apiFetch<RegisterResponse>("/auth/register", {
        method: "POST",
        body: payload,
      });

      // Registration successful - the user must now verify the emailed code
      return response.data;
    } finally {
      setIsSubmitting(false);
    }
  };

  const verifyOTP = async (payload: {
    email: string;
    otp: string;
  }): Promise<VerifyOTPResult> => {
    setIsSubmitting(true);
    try {
      const response = await apiFetch<VerifyOTPResponse>("/auth/verify-otp", {
        method: "POST",
        body: payload,
      });

      // Guides are verified but must wait for an administrator's approval.
      if ("needsApproval" in response.data) {
        return {
          success: true,
          needsApproval: true,
          message:
            "Your email has been verified! Your account is pending approval by an administrator. You will be notified once approved.",
        };
      }

      saveTokens({ accessToken: response.data.accessToken });
      await loadProfile();
      return { success: true };
    } catch (error) {
      clearTokens();
      const message =
        error instanceof Error ? error.message : "Verification failed. Please try again.";
      throw new Error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const resendOTP = async (email: string) => {
    setIsSubmitting(true);
    try {
      await apiFetch<{ success: boolean; message: string }>("/auth/resend-otp", {
        method: "POST",
        body: { email },
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const logout = async () => {
    try {
      // Revokes the refresh token server-side and clears the cookie
      await apiFetch("/auth/logout", { method: "POST" });
    } catch {
      // Log out locally even if the server is unreachable
    }
    clearTokens();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isSubmitting,
        isAuthenticated: !!user,
        role: user?.role ?? null,
        login,
        register,
        verifyOTP,
        resendOTP,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
