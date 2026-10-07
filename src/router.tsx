import { createRouter } from "@tanstack/react-router";
import { rootRoute } from "./routes/__root";
import { siteRoute } from "./routes/_site";
import { homeRoute } from "./routes/_site/index";
import { aboutRoute } from "./routes/_site/about";
import { solutionsRoute } from "./routes/_site/solutions";
import { singleUseRoute, mdrRedirectRoute } from "./routes/_site/solutions-single-use";
import { qualityRoute } from "./routes/_site/quality";
import { certificationsRoute, qualityCertificationsRoute } from "./routes/_site/quality-certifications";
import { contactRoute } from "./routes/_site/contact";
import { rdRoute, rdLegacyRedirectRoute } from "./routes/_site/quality-rd";
import { adminRoute } from "./routes/_admin";
import { accountRoute } from "./routes/_account";
import { authRoute } from "./routes/_auth";

// Construct the Route Tree
const routeTree = rootRoute.addChildren([
  siteRoute.addChildren([
    homeRoute,
    aboutRoute,
    solutionsRoute,
    singleUseRoute,
    mdrRedirectRoute,
    qualityRoute,
    certificationsRoute,
    qualityCertificationsRoute,
    contactRoute,
    rdRoute,
    rdLegacyRedirectRoute,
  ]),
  adminRoute,
  accountRoute,
  authRoute,
]);

// Create the Router
export const router = createRouter({
  routeTree,
  defaultPreload: "intent",
  scrollRestoration: true,
});

// Register Router for full TypeScript autocompletion
declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
