import React from "react";
import { createRoute, Outlet } from "@tanstack/react-router";
import { rootRoute } from "./__root";

import { LenisProvider } from "../components/motion/LenisProvider";
import { LazyMotionRoot } from "../components/motion/LazyMotionRoot";
import { RouteTransition } from "../components/motion/RouteTransition";
import { SkipLink, Navbar, Footer } from "../components/layout";
import { BasketProvider, useBasket } from "@/features/basket/BasketContext";
import { BasketDrawer } from "@/features/basket/BasketDrawer";

export const siteRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: "site",
  component: SiteLayout,
});

function SiteLayout(): React.JSX.Element {
  return (
    <BasketProvider>
      <LenisProvider>
        <LazyMotionRoot>
          <SiteLayoutContent />
        </LazyMotionRoot>
      </LenisProvider>
    </BasketProvider>
  );
}

function SiteLayoutContent(): React.JSX.Element {
  const { summary, openDrawer } = useBasket();

  return (
    <div
      data-theme="site"
      className="min-h-screen flex flex-col bg-[var(--canvas)] text-[var(--text-primary)]"
    >
      {/* Accessible Skip Link for keyboard navigation */}
      <SkipLink targetId="main-content" />

      {/* Morphing Calibrated Navbar with MegaMenu and reactive RFQ status */}
      <Navbar basketCount={summary.totalUnits} onOpenBasket={openDrawer} />

      {/* Universal Slide-Over Basket Drawer */}
      <BasketDrawer />

      {/* Main Landmark Area */}
      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        <RouteTransition>
          <Outlet />
        </RouteTransition>
      </main>

      {/* Calibrated Dual-Location Footer */}
      <Footer />
    </div>
  );
}
