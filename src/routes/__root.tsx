import React from "react";
import { createRootRoute, Outlet, ScrollRestoration } from "@tanstack/react-router";
import { ErrorComponent } from "@/components/patterns/ErrorComponent";
import { NotFoundComponent } from "@/components/patterns/NotFoundComponent";
import { PendingComponent } from "@/components/patterns/PendingComponent";

export const rootRoute = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Wrangler Surgical Instruments | Precision, Forged in Sialkot" },
    ],
    links: [
      { rel: "icon", href: "/brand/wrangler-symbol.png" },
      { rel: "stylesheet", href: "/src/styles/index.css" },
    ],
  }),
  component: RootComponent,
  errorComponent: ErrorComponent,
  notFoundComponent: NotFoundComponent,
  pendingComponent: PendingComponent,
});

function RootComponent(): React.JSX.Element {
  return (
    <html lang="en">
      <head />
      <body>
        <Outlet />
        <ScrollRestoration />
      </body>
    </html>
  );
}
