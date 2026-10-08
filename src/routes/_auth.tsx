import React from "react";
import { createRoute, Outlet } from "@tanstack/react-router";
import { rootRoute } from "./__root";
import { AuthPage } from "@/features/account";

export const authRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "auth",
  head: () => ({
    meta: [
      { title: "Authentication & Portal Access | Wrangler Surgical Instruments" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AuthLayout,
});

export const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "login",
  head: () => ({
    meta: [
      { title: "Sign In | Wrangler Surgical Instruments" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: () => (
    <div data-theme="site" className="min-h-screen bg-[var(--color-steel-100)] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border border-[var(--border-default)] rounded-lg shadow-xl p-8">
        <div className="flex justify-center mb-6">
          <a href="/">
            <img
              src="/brand/wrangler-logo.png"
              alt="Wrangler Surgical"
              className="h-10 w-auto object-contain"
            />
          </a>
        </div>
        <AuthPage initialMode="login" />
      </div>
      <div className="mt-6 text-xs text-[var(--text-muted)] text-center">
        ISO 13485:2016 Certified Facility · Sialkot, Pakistan
      </div>
    </div>
  ),
});

export const registerRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "register",
  head: () => ({
    meta: [
      { title: "Register Institutional Account | Wrangler Surgical Instruments" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: () => (
    <div data-theme="site" className="min-h-screen bg-[var(--color-steel-100)] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border border-[var(--border-default)] rounded-lg shadow-xl p-8">
        <div className="flex justify-center mb-6">
          <a href="/">
            <img
              src="/brand/wrangler-logo.png"
              alt="Wrangler Surgical"
              className="h-10 w-auto object-contain"
            />
          </a>
        </div>
        <AuthPage initialMode="register" />
      </div>
      <div className="mt-6 text-xs text-[var(--text-muted)] text-center">
        ISO 13485:2016 Certified Facility · Sialkot, Pakistan
      </div>
    </div>
  ),
});

function AuthLayout(): React.JSX.Element {
  return (
    <div data-theme="site" className="min-h-screen bg-[var(--color-steel-100)] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border border-[var(--border-default)] rounded-lg shadow-xl p-8">
        <div className="flex justify-center mb-6">
          <a href="/">
            <img
              src="/brand/wrangler-logo.png"
              alt="Wrangler Surgical"
              className="h-10 w-auto object-contain"
            />
          </a>
        </div>
        <AuthPage />
        <Outlet />
      </div>
      <div className="mt-6 text-xs text-[var(--text-muted)] text-center">
        ISO 13485:2016 Certified Facility · Sialkot, Pakistan
      </div>
    </div>
  );
}
