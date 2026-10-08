import React, { useEffect, useRef, useState } from "react";
import {
  ChevronDown,
  FileSpreadsheet,
  Menu,
  Search,
} from "lucide-react";
import { PRIMARY_NAV_LINKS } from "./nav-data";
import { MegaMenu } from "./MegaMenu";
import { MobileNavSheet } from "./MobileNavSheet";
import { SearchCommandModal } from "./SearchCommandModal";

export interface NavbarProps {
  basketCount?: number;
  onOpenSearch?: () => void;
}

/**
 * Calibrated Navbar
 * Morphs from transparent over dark Hero to solid Industrial Ink (#0A1214) on scroll.
 * Houses the MegaMenu trigger, RFQ Dossier badge, ⌘K search shortcut, and mobile drawer.
 */
export function Navbar({
  basketCount = 0,
  onOpenSearch,
}: NavbarProps): React.JSX.Element {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMegaMenuOpen, setIsMegaMenuOpen] = useState(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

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
        className={`sticky top-0 z-40 w-full transition-all duration-300 bg-[var(--color-ink-950)]/95 backdrop-blur-md border-b border-[var(--color-ink-800)] ${
          isScrolled || isMegaMenuOpen
            ? "shadow-lg py-3"
            : "shadow-sm py-3.5 sm:py-4"
        }`}
      >
        <div className="container-page flex items-center justify-between gap-4">
          {/* Brand Mark Landmark */}
          <div className="flex items-center gap-8">
            <a
              href="/"
              className="flex items-center focus-visible rounded-sm group"
              aria-label="Wrangler Surgical Instruments - Home"
            >
              <img
                src="/brand/wrangler-logo-white.png"
                alt="Wrangler Surgical Instruments"
                className="h-9 sm:h-10 w-auto object-contain transition-transform group-hover:scale-[1.01]"
              />
            </a>

            {/* Desktop Navigation Links */}
            <nav
              aria-label="Primary Navigation"
              className="hidden lg:flex items-center gap-1 xl:gap-2"
            >
              {PRIMARY_NAV_LINKS.map((link) => {
                if (link.hasMegaMenu) {
                  return (
                    <button
                      key={link.label}
                      type="button"
                      aria-expanded={isMegaMenuOpen}
                      aria-haspopup="true"
                      onClick={() => setIsMegaMenuOpen((prev) => !prev)}
                      onMouseEnter={handleOpenMegaMenu}
                      onMouseLeave={handleCloseMegaMenuWithDelay}
                      className={`group inline-flex items-center gap-1.5 px-3 py-2 rounded-sm text-xs font-semibold tracking-wide uppercase transition-colors focus-visible ${
                        isMegaMenuOpen
                          ? "text-[var(--color-petrol-300)] bg-[var(--color-ink-900)] border border-[var(--color-petrol-700)]/60 shadow-sm"
                          : "text-[var(--color-steel-200)] hover:text-[var(--color-petrol-300)] hover:bg-[var(--color-ink-900)]/80"
                      }`}
                    >
                      <span>{link.label}</span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform duration-200 ${
                          isMegaMenuOpen
                            ? "rotate-180 text-[var(--color-petrol-400)]"
                            : "text-[var(--color-steel-400)] group-hover:text-[var(--color-petrol-400)]"
                        }`}
                      />
                    </button>
                  );
                }

                return (
                  <a
                    key={link.label}
                    href={link.href}
                    onMouseEnter={handleImmediateCloseMegaMenu}
                    className="px-3 py-2 rounded-sm text-xs font-semibold tracking-wide uppercase text-[var(--color-steel-200)] hover:text-white hover:bg-[var(--color-ink-900)]/60 transition-colors focus-visible"
                  >
                    {link.label}
                  </a>
                );
              })}
            </nav>
          </div>

          {/* Action Utilities & CTAs */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Quick Search Shortcut Trigger */}
            <button
              type="button"
              onClick={handleSearchClick}
              aria-label="Search catalog (Press ⌘K)"
              className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-sm bg-[var(--color-ink-900)]/80 hover:bg-[var(--color-ink-900)] border border-[var(--color-ink-800)] hover:border-[var(--color-steel-700)] text-xs text-[var(--color-steel-400)] hover:text-white transition-all focus-visible"
            >
              <Search className="w-3.5 h-3.5 text-[var(--color-petrol-400)]" />
              <span className="hidden md:inline font-mono text-[11px]">Search...</span>
              <kbd className="font-mono text-[10px] bg-[var(--color-ink-800)] px-1.5 py-0.5 rounded text-[var(--color-steel-300)] border border-[var(--color-ink-700)]">
                ⌘K
              </kbd>
            </button>

            {/* RFQ Dossier / Basket Trigger */}
            <a
              href="/quote"
              aria-label={`View RFQ dossier with ${basketCount} items`}
              className="relative min-h-[44px] min-w-[44px] p-2 sm:px-3 sm:py-1.5 rounded-sm bg-[var(--color-ink-900)]/80 hover:bg-[var(--color-ink-900)] border border-[var(--color-ink-800)] text-[var(--color-steel-200)] hover:text-white transition-colors flex items-center justify-center gap-2 focus-visible"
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

            {/* Primary Action Button */}
            <a
              href="/quote"
              className="hidden md:inline-flex items-center justify-center px-4 py-2 rounded-sm bg-[var(--color-petrol-600)] hover:bg-[var(--color-petrol-700)] text-white text-xs font-semibold tracking-wider uppercase transition-colors shadow-sm focus-visible"
            >
              Request Quote
            </a>

            {/* Mobile Hamburger Trigger (>= 44px touch target) */}
            <button
              type="button"
              onClick={() => setIsMobileNavOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden min-h-[44px] min-w-[44px] p-2 rounded-sm text-[var(--color-steel-200)] hover:text-white hover:bg-[var(--color-ink-900)] border border-[var(--color-ink-800)] transition-colors flex items-center justify-center focus-visible"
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
