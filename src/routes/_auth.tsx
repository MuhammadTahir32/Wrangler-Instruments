import React from "react";
import { createRoute, Outlet } from "@tanstack/react-router";
import { rootRoute } from "./__root";

export const authRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "auth",
  head: () => ({
    meta: [
      { title: "Authentication | Wrangler Surgical Instruments" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AuthLayout,
});

function AuthLayout(): React.JSX.Element {
  return (
    <div data-theme="site" className="min-h-screen bg-[var(--color-steel-100)] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border border-[var(--border-default)] rounded-lg shadow-xl p-8">
        <div className="flex justify-center mb-6">
          <img
            src="/brand/wrangler-logo.png"
            alt="Wrangler Surgical"
            className="h-10 w-auto object-contain"
          />
        </div>
        <Outlet />
      </div>
      <div className="mt-6 text-xs text-[var(--text-muted)] text-center">
        ISO 13485:2016 Certified Facility · Sialkot, Pakistan
      </div>
    </div>
  );
}
