import React from "react";
import { createRoute, Outlet } from "@tanstack/react-router";
import { rootRoute } from "./__root";

import { LenisProvider } from "../components/motion/LenisProvider";
import { LazyMotionRoot } from "../components/motion/LazyMotionRoot";
import { SkipLink, Navbar, Footer } from "../components/layout";

export const siteRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: "site",
  component: SiteLayout,
});

function SiteLayout(): React.JSX.Element {
  return (
    <LenisProvider>
      <LazyMotionRoot>
        <div
          data-theme="site"
          className="min-h-screen flex flex-col bg-[var(--canvas)] text-[var(--text-primary)]"
        >
          {/* Accessible Skip Link for keyboard navigation */}
          <SkipLink targetId="main-content" />

          {/* Morphing Calibrated Navbar with MegaMenu and RFQ status */}
          <Navbar basketCount={0} />

          {/* Main Landmark Area */}
          <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
            <Outlet />
          </main>

          {/* Calibrated Dual-Location Footer */}
          <Footer />
        </div>
      </LazyMotionRoot>
    </LenisProvider>
  );
}
