/**
 * Admin Feature Module Barrel Export
 * Wrangler Surgical Instruments · P6-01 & P6-02
 * Strict TypeScript: Zero `any` policy
 */

// Auth & Permissions
export {
  useAdminAuth,
  useOptionalAdminAuth,
  AdminAuthProvider,
  checkStaffPermission,
  ROLE_PERMISSIONS_MAP,
  ROLE_TITLES,
  DEFAULT_ADMIN_STAFF,
  ADMIN_AUTH_STORAGE_KEY,
  type StaffRoleName,
  type StaffMemberProfile,
  type AdminAuthContextValue,
  type AdminAuthProviderProps,
} from "./auth/admin-auth-store";

// Navigation & Config
export {
  ADMIN_NAV_SECTIONS,
  DEFAULT_ADMIN_BADGES,
  filterAdminNavSections,
  type AdminNavItem,
  type AdminNavSection,
  type AdminBadgeCounts,
} from "./navigation/admin-nav-config";

// Shell & UI Components
export { AdminShell, type AdminShellProps } from "./components/AdminShell";
export { InkSidebar, type InkSidebarProps } from "./components/InkSidebar";
export { AdminHeader, type AdminHeaderProps } from "./components/AdminHeader";
export {
  AdminCommandModal,
  type AdminCommandModalProps,
} from "./components/AdminCommandModal";
export {
  AdminShortcutSheet,
  type AdminShortcutSheetProps,
} from "./components/AdminShortcutSheet";
export { AdminLoginView } from "./components/AdminLoginView";

// Table Suite (P6-02)
export { DataTable, type DataTableProps } from "./table/DataTable";
export {
  DataTablePagination,
  type DataTablePaginationProps,
} from "./table/DataTablePagination";
export {
  DataTableToolbar,
  type DataTableToolbarProps,
  type DataTableFacet,
} from "./table/DataTableToolbar";
export {
  DataTableBulkBar,
  type DataTableBulkBarProps,
  type BulkBarAction,
} from "./table/DataTableBulkBar";
export {
  useTableUrlState,
  parseSortingFromParam,
  formatSortingToParam,
  type TableUrlStateOptions,
  type UseTableUrlStateReturn,
} from "./table/useTableUrlState";
export {
  useSavedViews,
  loadSavedViewsFromStorage,
  saveViewsToStorage,
  DEFAULT_SYSTEM_VIEW,
  type SavedView,
  type SavedViewFilterState,
  type UseSavedViewsReturn,
} from "./table/saved-views-store";
export {
  escapeCsvField,
  serializeToCsv,
  downloadCsv,
  type CsvColumn,
} from "./table/csv-export";

// Form Kit Suite (P6-02)
export { FormField, type FormFieldProps } from "./forms/FormField";
export {
  AdminInput,
  AdminSelect,
  AdminTextarea,
  AdminToggle,
  type AdminInputProps,
  type AdminSelectProps,
  type AdminSelectOption,
  type AdminTextareaProps,
  type AdminToggleProps,
} from "./forms/FormControls";
export {
  MultiBadgePicker,
  type MultiBadgePickerProps,
} from "./forms/MultiBadgePicker";

// Feedback & Guards (P6-02)
export {
  AdminToastProvider,
  useAdminToast,
  useOptionalAdminToast,
  type ToastType,
  type ToastItem,
  type AdminToastContextValue,
  type AdminToastProviderProps,
} from "./feedback/AdminToastContext";
export {
  DirtyGuardModal,
  type DirtyGuardModalProps,
} from "./feedback/DirtyGuardModal";
export {
  useDirtyGuard,
  type UseDirtyGuardOptions,
  type UseDirtyGuardReturn,
} from "./feedback/useDirtyGuard";

// Products Module (P6-03)
export {
  useAdminProductsStore,
  loadAdminProducts,
  saveAdminProducts,
  createInitialAdminProducts,
  type AdminProduct,
  type AdminProductStatus,
  type AdminProductVariant,
  type AdminProductImage,
  type UseAdminProductsStoreReturn,
} from "./products/admin-products-store";
export { AdminProductsListPage } from "./products/AdminProductsListPage";
export {
  AdminProductEditorPage,
  type AdminProductEditorPageProps,
} from "./products/AdminProductEditorPage";

// Categories & Facets Module (P6-04)
export {
  useAdminCategoriesStore,
  loadCategoriesFromStorage,
  saveCategoriesToStorage,
  loadFacetsFromStorage,
  saveFacetsToStorage,
  createInitialCategories,
  createInitialFacets,
  type AdminCategory,
  type FacetDefinition,
  type UseAdminCategoriesReturn,
} from "./categories/admin-categories-store";
export { AdminCategoriesPage } from "./categories/AdminCategoriesPage";
export {
  CategoryTreePanel,
  type CategoryTreePanelProps,
} from "./categories/CategoryTreePanel";
export {
  CategoryEditorModal,
  type CategoryEditorModalProps,
} from "./categories/CategoryEditorModal";
export {
  FacetMatrixPanel,
  type FacetMatrixPanelProps,
} from "./categories/FacetMatrixPanel";

// Media Library Module (P6-05)
export {
  useAdminMediaStore,
  loadMediaFromStorage,
  saveMediaToStorage,
  createInitialMediaAssets,
  formatBytes,
  type MediaAsset,
  type MediaAssetType,
  type MediaMetrics,
  type DeleteResult,
  type UseAdminMediaStoreReturn,
} from "./media/admin-media-store";
export { AdminMediaPage } from "./media/AdminMediaPage";
export { MediaCard, type MediaCardProps } from "./media/MediaCard";
export {
  MediaUploadDropzone,
  type MediaUploadDropzoneProps,
} from "./media/MediaUploadDropzone";
export {
  MediaDetailDrawer,
  type MediaDetailDrawerProps,
} from "./media/MediaDetailDrawer";

// Orders & COD Module (P6-06)
export {
  useAdminOrdersStore,
  loadAdminOrdersFromStorage,
  saveAdminOrdersToStorage,
  createInitialAdminOrders,
  generateCourierTrackingUrl,
  formatPkr,
  ORDER_STATUS_CONFIG,
  COURIER_PARTNER_CONFIG,
  COD_STATUS_CONFIG,
  ADMIN_ORDERS_STORAGE_KEY,
  type AdminOrder,
  type AdminOrderItem,
  type AdminOrderStatus,
  type CourierPartner,
  type CodPaymentStatus,
  type StaffAuditNote,
  type UseAdminOrdersStoreReturn,
  type ConvertQuoteInput,
} from "./orders/admin-orders-store";
export { AdminOrdersListPage } from "./orders/AdminOrdersListPage";
export {
  AdminOrderDetailPage,
  type AdminOrderDetailPageProps,
} from "./orders/AdminOrderDetailPage";
export {
  OrderPackingSlipModal,
  type OrderPackingSlipModalProps,
} from "./orders/OrderPackingSlipModal";

// Quotes & RFQ Pipeline Module (P6-07)
export {
  useAdminQuotesStore,
  loadAdminQuotesFromStorage,
  saveAdminQuotesToStorage,
  createInitialAdminQuotes,
  computeSlaRemaining,
  formatQuotePrice,
  STAGE_CONFIG,
  CURRENCY_SYMBOLS,
  ADMIN_QUOTES_STORAGE_KEY,
  type AdminQuoteDossier,
  type AdminQuoteLineItem,
  type QuotePipelineStage,
  type QuoteCurrency,
  type AdminIncoterm,
  type QuoteMessage,
  type QuoteInternalAuditNote,
  type UseAdminQuotesStoreReturn,
} from "./quotes/admin-quotes-store";
export { AdminQuotesListPage } from "./quotes/AdminQuotesListPage";
export {
  AdminQuoteDetailPage,
  type AdminQuoteDetailPageProps,
} from "./quotes/AdminQuoteDetailPage";
export {
  ProformaInvoiceModal,
  type ProformaInvoiceModalProps,
} from "./quotes/ProformaInvoiceModal";
export {
  ConvertQuoteToOrderModal,
  type ConvertQuoteToOrderModalProps,
} from "./quotes/ConvertQuoteToOrderModal";

// Certificates & QA Matrix Module (P6-08)
export {
  useAdminCertificatesStore,
  loadAdminCertificatesFromStorage,
  saveAdminCertificatesToStorage,
  createInitialAdminCertificates,
  calculateCertificateExpiry,
  REGION_CONFIG,
  ADMIN_CERTIFICATES_STORAGE_KEY,
  type AdminCertificate,
  type CertificateRegion,
  type CertificateExpiryStatus,
  type ExpiryCalculation,
  type UseAdminCertificatesStoreReturn,
} from "./certificates/admin-certificates-store";
export { AdminCertificatesPage } from "./certificates/AdminCertificatesPage";
export {
  CertificateEditorModal,
  type CertificateEditorModalProps,
} from "./certificates/CertificateEditorModal";

// Store Settings & Governance Module (P6-09)
export {
  AdminSettingsPage,
  useAdminSettingsStore,
  createInitialAdminSettings,
  loadAdminSettingsFromStorage,
  saveAdminSettingsToStorage,
  ADMIN_SETTINGS_STORAGE_KEY,
  type AdminStoreSettings,
  type CompanySettings,
  type CodRulesSettings,
  type DeliveryZoneSetting,
  type QuoteSlaSettings,
  type EmailConfigSettings,
  type SeoDefaultsSettings,
  type UseAdminSettingsStoreReturn,
  type SettingsTabId,
} from "./settings";

// Team & Roles Module (P6-10)
export {
  AdminTeamPage,
  useAdminTeamStore,
  createInitialTeamState,
  loadTeamStateFromStorage,
  saveTeamStateToStorage,
  ADMIN_TEAM_STORAGE_KEY,
  PermissionMatrixView,
  InviteStaffModal,
  EditStaffModal,
  type TeamStaffMember,
  type TeamStaffInvitation,
  type TeamState,
  type InviteStaffInput,
  type UpdateStaffInput,
  type UseAdminTeamStoreReturn,
} from "./team";

// Dashboard Module (P6-11)
export {
  AdminDashboardPage,
  SparklineKpiCard,
  TrendChartWidget,
  DestinationHubsWidget,
  MostRequestedLeaderboard,
  OperationalAlertDesk,
  RecentActivityFeed,
  useAdminDashboardStore,
  generateTrendSeries,
  ADMIN_DASHBOARD_STORAGE_KEY,
  type DashboardDateRange,
  type DashboardKpi,
  type TrendDataPoint,
  type DestinationHub,
  type TopRequestedInstrument,
  type OperationalAlert,
  type DashboardActivityItem,
  type DashboardState,
} from "./dashboard";

// Inventory & Warehouse Module (P6-12)
export {
  AdminInventoryPage,
  StockAdjustmentModal,
  useAdminInventoryStore,
  createInitialInventoryState,
  loadInventoryStateFromStorage,
  saveInventoryStateToStorage,
  computeStockHealth,
  ADMIN_INVENTORY_STORAGE_KEY,
  LOCATION_CONFIG,
  REASON_CONFIG,
  type InventoryItem,
  type InventoryMovement,
  type InventoryLocationCode,
  type StockHealthStatus,
  type MovementReason,
  type InventoryState,
  type AdjustStockInput,
  type StockAdjustmentModalProps,
} from "./inventory";



// Customers & CRM Module (P6-13)
export {
  AdminCustomersPage,
  CustomerDetailDrawer,
  useAdminCustomersStore,
  createInitialCustomers,
  loadCustomersFromStorage,
  saveCustomersToStorage,
  ADMIN_CUSTOMERS_STORAGE_KEY,
  type CustomerRecord,
  type CustomerSegment,
  type CustomerAddress,
  type CustomerCrmNote,
  type CustomerState,
} from "./customers";

// Content & Editorial Module (P6-14)
export {
  AdminContentPage,
  ArticleEditorDrawer,
  PageEditorDrawer,
  SiteBlockModal,
  PromotionModal,
  LocationModal,
  useAdminContentStore,
  createInitialContentState,
  loadContentStateFromStorage,
  saveContentStateToStorage,
  ADMIN_CONTENT_STORAGE_KEY,
  ARTICLE_CATEGORY_CONFIG,
  type ArticleRecord,
  type ArticleCategory,
  type PageRecord,
  type SiteBlockRecord,
  type PromotionRecord,
  type LocationRecord,
  type ContentState,
} from "./content";

// Security Audit Trail Module (P6-15)
export {
  AdminAuditPage,
  AuditDiffModal,
  useAdminAuditLogStore,
  createInitialAuditEntries,
  loadAuditStateFromStorage,
  saveAuditStateToStorage,
  ADMIN_AUDIT_STORAGE_KEY,
  SEVERITY_CONFIG,
  type AuditLogEntry,
  type AuditSeverity,
  type AuditActionCategory,
  type AuditLogState,
} from "./audit";

// PDF Documents Module (P6-16)
export {
  generateProformaPdf,
  generatePackingSlipPdf,
  downloadPdfBlob,
  openPdfBlobInNewTab,
  formatPdfCurrency,
  formatPdfDate,
  sanitizePdfText,
  PDF_COLORS,
  A4_DIMENSIONS,
  type ProformaPdfInput,
  type ProformaPdfItem,
  type PackingSlipPdfInput,
  type PackingSlipPdfItem,
} from "./pdf";

// Data Migration & Importer Module (P7-01)
export {
  AdminImporterPage,
  executeCatalogImport,
  normalizeProductRow,
  parseCsvRows,
  parseRawInput,
  normalizeSurgicalName,
  generateProductSlug,
  extractInstrumentDimensions,
  detectSurgicalFamily,
  resolveOfficialCategory,
  extractProcurementFacets,
  OFFICIAL_CATEGORIES,
  type RawWooCommerceRow,
  type NormalizedProductRecord,
  type ImportIssue,
  type ImportBatchStats,
  type ImportBatchResult,
  type CategoryDefinition,
  type DimensionExtraction,
} from "./migration";

