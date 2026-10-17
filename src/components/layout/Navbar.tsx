import React, { useEffect, useRef, useState } from "react";
import {
  ChevronDown,
  FileSpreadsheet,
  LogIn,
  Menu,
  Package,
  Search,
  ShieldCheck,
  User,
} from "lucide-react";
import { PRIMARY_NAV_LINKS } from "./nav-data";
import { MegaMenu } from "./MegaMenu";
import { MobileNavSheet } from "./MobileNavSheet";
import { SearchCommandModal } from "./SearchCommandModal";

export interface NavbarProps {
  basketCount?: number;
  onOpenSearch?: () => void;
  onOpenBasket?: () => void;
}

/**
 * Calibrated Navbar
 * Morphs from transparent over dark Hero to solid Industrial Ink (#0A1214) on scroll.
 * Houses the MegaMenu trigger, RFQ Dossier badge, ⌘K search shortcut, and mobile drawer.
 */
export function Navbar({
  basketCount = 0,
  onOpenSearch,
  onOpenBasket,
}: NavbarProps): React.JSX.Element {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMegaMenuOpen, setIsMegaMenuOpen] = useState(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);
  const accountMenuRef = useRef<HTMLDivElement>(null);

  // Close account dropdown on outside click or Escape
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent): void => {
      if (
        accountMenuRef.current &&
        !accountMenuRef.current.contains(e.target as Node)
      ) {
        setIsAccountMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent): void => {
      if (e.key === "Escape") {
        setIsAccountMenuOpen(false);
      }
    };

    if (isAccountMenuOpen) {
      document.addEventListener("mousedown", handleOutsideClick);
      document.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isAccountMenuOpen]);

  useEffect(() => {
    const handleScroll = (): void => {
      const scrollY = window.scrollY || document.documentElement.scrollTop;
      setIsScrolled(scrollY > 40);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll(); // Check initial scroll on mount
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // Global ⌘K / Ctrl+K keyboard shortcut listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent): void => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (onOpenSearch) {
          onOpenSearch();
        } else {
          setIsSearchOpen((prev) => !prev);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onOpenSearch]);

  const megaMenuCloseTimerRef = useRef<NodeJS.Timeout | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const productsBtnRef = useRef<HTMLButtonElement>(null);
  const [hoverIndicator, setHoverIndicator] = useState<{
    left: number;
    width: number;
    opacity: number;
  } | null>(null);

  const handleOpenMegaMenu = (): void => {
    if (megaMenuCloseTimerRef.current) {
      clearTimeout(megaMenuCloseTimerRef.current);
      megaMenuCloseTimerRef.current = null;
    }
    setIsMegaMenuOpen(true);
  };

  const handleCloseMegaMenuWithDelay = (): void => {
    if (megaMenuCloseTimerRef.current) {
      clearTimeout(megaMenuCloseTimerRef.current);
    }
    megaMenuCloseTimerRef.current = setTimeout(() => {
      setIsMegaMenuOpen(false);
    }, 200);
  };

  const handleImmediateCloseMegaMenu = (): void => {
    if (megaMenuCloseTimerRef.current) {
      clearTimeout(megaMenuCloseTimerRef.current);
      megaMenuCloseTimerRef.current = null;
    }
    setIsMegaMenuOpen(false);
  };

  const handleTabHover = (e: React.MouseEvent<HTMLElement>): void => {
    const navEl = navRef.current;
    if (!navEl) return;
    const targetRect = e.currentTarget.getBoundingClientRect();
    const navRect = navEl.getBoundingClientRect();
    setHoverIndicator({
      left: targetRect.left - navRect.left,
      width: targetRect.width,
      opacity: 1,
    });
  };

  const handleNavMouseLeave = (): void => {
    if (isMegaMenuOpen && productsBtnRef.current && navRef.current) {
      const btnRect = productsBtnRef.current.getBoundingClientRect();
      const navRect = navRef.current.getBoundingClientRect();
      setHoverIndicator({
        left: btnRect.left - navRect.left,
        width: btnRect.width,
        opacity: 1,
      });
    } else {
      setHoverIndicator((prev) => (prev ? { ...prev, opacity: 0 } : null));
    }
  };

  // Sync following shadow pill with Products tab when MegaMenu opens
  useEffect(() => {
    if (isMegaMenuOpen && productsBtnRef.current && navRef.current) {
      const btnRect = productsBtnRef.current.getBoundingClientRect();
      const navRect = navRef.current.getBoundingClientRect();
      setHoverIndicator({
        left: btnRect.left - navRect.left,
        width: btnRect.width,
        opacity: 1,
      });
    }
  }, [isMegaMenuOpen]);

  // Cleanup hover timer on unmount
  useEffect(() => {
    return () => {
      if (megaMenuCloseTimerRef.current) {
        clearTimeout(megaMenuCloseTimerRef.current);
      }
    };
  }, []);

  const handleSearchClick = (): void => {
    if (onOpenSearch) {
      onOpenSearch();
    } else {
      setIsSearchOpen(true);
    }
  };

  return (
    <>
      <header
        role="banner"
        className={`sticky top-0 z-40 w-full transition-all duration-300 bg-[var(--color-ink-950)]/95 text-[var(--color-steel-200)] backdrop-blur-md border-b border-[var(--color-ink-800)] ${
          isScrolled
            ? "shadow-lg py-3"
            : "shadow-sm py-3.5 sm:py-4"
        }`}
      >
        <div className="container-page flex items-center justify-between gap-4">
          {/* Brand Mark Landmark */}
          <div className="flex items-center gap-4 xl:gap-6 shrink-0">
            <a
              href="/"
              className="flex items-center shrink-0 focus-visible rounded-sm group"
              aria-label="Wrangler Surgical Instruments - Home"
            >
              <img
                src="/brand/wrangler-logo-white.png"
                alt="Wrangler Surgical Instruments"
                width={160}
                height={40}
                className="h-9 sm:h-10 w-auto object-contain transition-transform group-hover:scale-[1.01]"
              />
            </a>

            {/* Desktop Navigation Links with Following Hover Shadow Effect */}
            <nav
              ref={navRef}
              onMouseLeave={handleNavMouseLeave}
              aria-label="Primary Navigation"
              className="relative hidden lg:flex items-center gap-0.5 xl:gap-2 p-0.5 rounded-sm whitespace-nowrap mr-3 lg:mr-4 xl:mr-6"
            >
              {/* Dynamic Following Hover Shadow Pill */}
              <div
                data-testid="nav-hover-shadow-pill"
                className="absolute top-1 bottom-1 rounded-sm pointer-events-none transition-all duration-200 ease-out bg-[var(--color-petrol-800)]/75 border border-[var(--color-petrol-400)]/40 shadow-[0_2px_8px_rgba(0,0,0,0.4),0_0_6px_rgba(53,151,166,0.25)] backdrop-blur-sm"
                style={{
                  left: hoverIndicator ? `${hoverIndicator.left}px` : "0px",
                  width: hoverIndicator ? `${hoverIndicator.width}px` : "0px",
                  opacity: hoverIndicator ? hoverIndicator.opacity : 0,
                  transform:
                    hoverIndicator && hoverIndicator.opacity > 0
                      ? "scale(1)"
                      : "scale(0.95)",
                }}
                aria-hidden="true"
              />

              {PRIMARY_NAV_LINKS.map((link) => {
                if (link.hasMegaMenu) {
                  return (
                    <button
                      key={link.label}
                      ref={productsBtnRef}
                      type="button"
                      aria-expanded={isMegaMenuOpen}
                      aria-haspopup="true"
                      onClick={() => setIsMegaMenuOpen((prev) => !prev)}
                      onMouseEnter={(e) => {
                        handleOpenMegaMenu();
                        handleTabHover(e);
                      }}
                      onMouseLeave={handleCloseMegaMenuWithDelay}
                      className={`group relative z-10 inline-flex items-center gap-1.5 px-2.5 xl:px-3 py-2 rounded-sm text-xs font-semibold tracking-wide uppercase transition-all duration-200 focus-visible whitespace-nowrap shrink-0 ${
                        isMegaMenuOpen
                          ? "text-[var(--color-petrol-300)]"
                          : "text-[var(--color-steel-200)] hover:text-white"
                      }`}
                    >
                      <span
                        className={
                          isMegaMenuOpen
                            ? "text-[var(--color-petrol-300)]"
                            : "text-[var(--color-steel-200)] group-hover:text-white transition-colors"
                        }
                      >
                        {link.label}
                      </span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform duration-200 ${
                          isMegaMenuOpen
                            ? "rotate-180 text-[var(--color-petrol-300)]"
                            : "text-[var(--color-steel-400)] group-hover:text-white"
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  );
                }

                return (
                  <a
                    key={link.label}
                    href={link.href}
                    onMouseEnter={(e) => {
                      handleImmediateCloseMegaMenu();
                      handleTabHover(e);
                    }}
                    className="relative z-10 px-2.5 xl:px-3 py-2 rounded-sm text-xs font-semibold tracking-wide uppercase text-[var(--color-steel-200)] hover:text-white transition-colors focus-visible whitespace-nowrap shrink-0"
                  >
                    {link.label}
                  </a>
                );
              })}
            </nav>
          </div>

          {/* Action Utilities & CTAs */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0 ml-3 lg:ml-4">
            {/* Quick Search Shortcut Trigger */}
            <button
              type="button"
              onClick={handleSearchClick}
              aria-label="Search catalog (Press ⌘K)"
              className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-sm bg-[var(--color-ink-900)]/80 hover:bg-[var(--color-ink-900)] border border-[var(--color-ink-800)] hover:border-[var(--color-petrol-500)]/50 hover:shadow-[0_2px_8px_rgba(53,151,166,0.25)] text-xs text-[var(--color-steel-400)] hover:text-white transition-all focus-visible whitespace-nowrap shrink-0"
            >
              <Search className="w-3.5 h-3.5 text-[var(--color-petrol-400)]" />
              <span className="hidden md:inline font-mono text-[11px]">Search...</span>
              <kbd className="font-mono text-[10px] bg-[var(--color-ink-800)] px-1.5 py-0.5 rounded text-[var(--color-steel-300)] border border-[var(--color-ink-700)]">
                ⌘K
              </kbd>
            </button>

            {/* RFQ Dossier / Basket Trigger */}
            {onOpenBasket ? (
              <button
                type="button"
                onClick={onOpenBasket}
                aria-label={`View RFQ dossier with ${basketCount} items`}
                className="relative min-h-[44px] min-w-[44px] p-2 sm:px-3 sm:py-1.5 rounded-sm bg-[var(--color-ink-900)]/80 hover:bg-[var(--color-ink-900)] border border-[var(--color-ink-800)] hover:border-[var(--color-tungsten-500)]/50 hover:shadow-[0_2px_12px_rgba(210,169,58,0.25)] text-[var(--color-steel-200)] hover:text-white transition-all flex items-center justify-center gap-2 focus-visible cursor-pointer whitespace-nowrap shrink-0"
              >
                <FileSpreadsheet className="w-4 h-4 text-[var(--color-tungsten-400)]" />
                <span className="hidden sm:inline font-mono text-xs uppercase tracking-wider">
                  RFQ
                </span>
                <span
                  data-testid="basket-count-badge"
                  className="inline-flex items-center justify-center min-w-5 h-5 px-1 rounded-full bg-[var(--color-petrol-600)] text-white text-[11px] font-mono font-bold leading-none"
                >
                  {basketCount}
                </span>
              </button>
            ) : (
              <a
                href="/basket"
                aria-label={`View RFQ dossier with ${basketCount} items`}
                className="relative min-h-[44px] min-w-[44px] p-2 sm:px-3 sm:py-1.5 rounded-sm bg-[var(--color-ink-900)]/80 hover:bg-[var(--color-ink-900)] border border-[var(--color-ink-800)] hover:border-[var(--color-tungsten-500)]/50 hover:shadow-[0_2px_12px_rgba(210,169,58,0.25)] text-[var(--color-steel-200)] hover:text-white transition-all flex items-center justify-center gap-2 focus-visible whitespace-nowrap shrink-0"
              >
                <FileSpreadsheet className="w-4 h-4 text-[var(--color-tungsten-400)]" />
                <span className="hidden sm:inline font-mono text-xs uppercase tracking-wider">
                  RFQ
                </span>
                <span
                  data-testid="basket-count-badge"
                  className="inline-flex items-center justify-center min-w-5 h-5 px-1 rounded-full bg-[var(--color-petrol-600)] text-white text-[11px] font-mono font-bold leading-none"
                >
                  {basketCount}
                </span>
              </a>
            )}

            {/* Customer Account Dropdown Trigger & Menu */}
            <div ref={accountMenuRef} className="relative hidden sm:block shrink-0">
              <button
                type="button"
                onClick={() => setIsAccountMenuOpen((prev) => !prev)}
                aria-expanded={isAccountMenuOpen}
                aria-haspopup="menu"
                aria-label="Customer Account and Portals Menu"
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-sm border transition-all focus-visible whitespace-nowrap shrink-0 text-xs ${
                  isAccountMenuOpen
                    ? "bg-[var(--color-ink-900)] border-[var(--color-petrol-500)] text-white shadow-[0_2px_12px_rgba(53,151,166,0.25)]"
                    : "bg-[var(--color-ink-900)]/80 hover:bg-[var(--color-ink-900)] border-[var(--color-ink-800)] hover:border-[var(--color-petrol-500)]/50 text-[var(--color-steel-300)] hover:text-white"
                }`}
              >
                <User className="w-3.5 h-3.5 text-[var(--color-petrol-400)]" />
                <span className="hidden xl:inline font-mono text-[11px] uppercase tracking-wider">Account</span>
                <ChevronDown
                  className={`w-3 h-3 text-[var(--color-steel-400)] transition-transform duration-200 ${
                    isAccountMenuOpen ? "rotate-180 text-[var(--color-petrol-300)]" : ""
                  }`}
                  aria-hidden="true"
                />
              </button>

              {/* Account Dropdown Menu */}
              {isAccountMenuOpen && (
                <div
                  role="menu"
                  aria-label="Account Portals"
                  data-testid="account-dropdown-menu"
                  className="absolute right-0 top-full mt-2 w-48 bg-[var(--color-ink-950)] border border-[var(--color-ink-800)] rounded-sm shadow-2xl p-1.5 z-50 text-xs space-y-1"
                >
                  <a
                    role="menuitem"
                    href="/account"
                    onClick={() => setIsAccountMenuOpen(false)}
                    className="flex items-center gap-2.5 px-2.5 py-2 rounded-xs text-[var(--color-steel-200)] hover:text-white hover:bg-[var(--color-ink-900)] transition-colors focus-visible"
                  >
                    <Package className="w-3.5 h-3.5 text-[var(--color-petrol-400)] shrink-0" />
                    <span className="font-mono text-xs whitespace-nowrap">My Orders</span>
                  </a>

                  <a
                    role="menuitem"
                    href="/admin"
                    onClick={() => setIsAccountMenuOpen(false)}
                    className="flex items-center gap-2.5 px-2.5 py-2 rounded-xs text-[var(--color-steel-200)] hover:text-white hover:bg-[var(--color-ink-900)] transition-colors focus-visible"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-[var(--color-tungsten-400)] shrink-0" />
                    <span className="font-mono text-xs whitespace-nowrap">Admin Panel</span>
                  </a>

                  <div className="border-t border-[var(--color-ink-800)] my-1" />

                  <a
                    role="menuitem"
                    href="/login"
                    onClick={() => setIsAccountMenuOpen(false)}
                    className="flex items-center gap-2.5 px-2.5 py-2 rounded-xs text-[var(--color-steel-200)] hover:text-white hover:bg-[var(--color-ink-900)] transition-colors focus-visible"
                  >
                    <LogIn className="w-3.5 h-3.5 text-[var(--color-steel-400)] shrink-0" />
                    <span className="font-mono text-xs whitespace-nowrap">Login</span>
                  </a>
                </div>
              )}
            </div>

            {/* Primary Action Button */}
            <a
              href="/quote"
              className="hidden md:inline-flex items-center justify-center px-4 py-2 rounded-sm bg-[var(--color-petrol-600)] hover:bg-[var(--color-petrol-700)] hover:shadow-[0_4px_16px_rgba(11,98,114,0.45)] text-white text-xs font-semibold tracking-wider uppercase transition-all shadow-sm focus-visible whitespace-nowrap shrink-0"
            >
              Request Quote
            </a>

            {/* Mobile Hamburger Trigger (>= 44px touch target) */}
            <button
              type="button"
              onClick={() => setIsMobileNavOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden min-h-[44px] min-w-[44px] p-2 rounded-sm text-[var(--color-steel-200)] hover:text-white hover:bg-[var(--color-ink-900)] border border-[var(--color-ink-800)] transition-colors flex items-center justify-center focus-visible shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Desktop Mega-Menu Overlay */}
      <MegaMenu
        isOpen={isMegaMenuOpen}
        onClose={handleImmediateCloseMegaMenu}
        onMouseEnter={handleOpenMegaMenu}
        onMouseLeave={handleCloseMegaMenuWithDelay}
      />

      {/* Mobile Navigation Drawer */}
      <MobileNavSheet
        isOpen={isMobileNavOpen}
        onClose={() => setIsMobileNavOpen(false)}
        onOpenSearch={handleSearchClick}
      />

      {/* Calibrated Command Palette / Catalog Search Modal */}
      <SearchCommandModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
      />
    </>
  );
}
