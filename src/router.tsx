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
import { termsRoute } from "./routes/_site/terms";
import { privacyRoute } from "./routes/_site/privacy";
import { shippingReturnsRoute, shippingRedirectRoute } from "./routes/_site/shipping-returns";
import { cookiesRoute } from "./routes/_site/cookies";
import { privateLabelRoute, solutionsPrivateLabelRoute } from "./routes/_site/private-label";
import { resourcesRoute } from "./routes/_site/resources";
import {
  resourceArticleRoute,
  sustainabilityElectrosurgeryRedirectRoute,
  sustainabilityTypesInstrumentsRedirectRoute,
  sustainabilityCareSterilizationRedirectRoute,
  resourcesCareGuideAliasRedirectRoute,
} from "./routes/_site/resources-article";
import {
  sustainabilityRoute,
  legacySustainabilityRedirectRoute,
} from "./routes/_site/sustainability";
import {
  ethicalManufacturingRoute,
  legacyEthicalManufacturingRedirectRoute,
  childLabourPolicyRoute,
  legacyChildLabourRedirectRoute,
  breastCancerAwarenessRoute,
  legacyBreastCancerRedirectRoute,
} from "./routes/_site/responsibility";
import {
  domesticCodRoute,
  ordersDomesticCodRedirectRoute,
  codRedirectRoute,
  solutionsDomesticCodRedirectRoute,
} from "./routes/_site/domestic-cod";
import {
  exportLogisticsRoute,
  solutionsExportLogisticsRedirectRoute,
  solutionsContractForgingRedirectRoute,
  oemExportLogisticsRedirectRoute,
} from "./routes/_site/export-logistics";
import {
  quoteRoute,
  quoteStatusRoute,
  rfqRedirectRoute,
  requestQuoteRedirectRoute,
} from "./routes/_site/quote";
import {
  productsRoute,
  catalogRedirectRoute,
  categoriesRedirectRoute,
} from "./routes/_site/products";
import {
  categoryRoute,
  productCategoryRedirectRoute,
} from "./routes/_site/categories";
import { searchRoute } from "./routes/_site/search";
import {
  productDetailRoute,
  productLegacyRedirectRoute,
} from "./routes/_site/product-detail";
import {
  basketRoute,
  cartRedirectRoute,
} from "./routes/_site/basket";
import {
  checkoutRoute,
  cartCheckoutRedirectRoute,
  orderConfirmationRoute,
  orderStatusRoute,
} from "./routes/_site/checkout";
import {
  adminRoute,
  adminIndexRoute,
  adminDashboardRoute,
  adminProductsRoute,
  adminCategoriesRoute,
  adminMediaRoute,
  adminOrdersRoute,
  adminQuotesRoute,
  adminCertificatesRoute,
  adminSettingsRoute,
  adminTeamRoute,
  adminInventoryRoute,
  adminCustomersRoute,
  adminContentRoute,
  adminAuditRoute,
  adminImporterRoute,
} from "./routes/_admin";
import { accountRoute } from "./routes/_account";
import { authRoute, loginRoute, registerRoute } from "./routes/_auth";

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
    termsRoute,
    privacyRoute,
    shippingReturnsRoute,
    shippingRedirectRoute,
    cookiesRoute,
    privateLabelRoute,
    solutionsPrivateLabelRoute,
    resourcesRoute,
    resourceArticleRoute,
    sustainabilityElectrosurgeryRedirectRoute,
    sustainabilityTypesInstrumentsRedirectRoute,
    sustainabilityCareSterilizationRedirectRoute,
    resourcesCareGuideAliasRedirectRoute,
    sustainabilityRoute,
    legacySustainabilityRedirectRoute,
    ethicalManufacturingRoute,
    legacyEthicalManufacturingRedirectRoute,
    childLabourPolicyRoute,
    legacyChildLabourRedirectRoute,
    breastCancerAwarenessRoute,
    legacyBreastCancerRedirectRoute,
    domesticCodRoute,
    ordersDomesticCodRedirectRoute,
    codRedirectRoute,
    solutionsDomesticCodRedirectRoute,
    exportLogisticsRoute,
    solutionsExportLogisticsRedirectRoute,
    solutionsContractForgingRedirectRoute,
    oemExportLogisticsRedirectRoute,
    quoteRoute,
    quoteStatusRoute,
    rfqRedirectRoute,
    requestQuoteRedirectRoute,
    productsRoute,
    catalogRedirectRoute,
    categoriesRedirectRoute,
    categoryRoute,
    productCategoryRedirectRoute,
    searchRoute,
    productDetailRoute,
    productLegacyRedirectRoute,
    basketRoute,
    cartRedirectRoute,
    checkoutRoute,
    cartCheckoutRedirectRoute,
    orderConfirmationRoute,
    orderStatusRoute,
  ]),
  adminRoute.addChildren([
    adminIndexRoute,
    adminDashboardRoute,
    adminProductsRoute,
    adminCategoriesRoute,
    adminMediaRoute,
    adminOrdersRoute,
    adminQuotesRoute,
    adminCertificatesRoute,
    adminSettingsRoute,
    adminTeamRoute,
    adminInventoryRoute,
    adminCustomersRoute,
    adminContentRoute,
    adminAuditRoute,
    adminImporterRoute,
  ]),
  accountRoute,
  authRoute,
  loginRoute,
  registerRoute,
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
