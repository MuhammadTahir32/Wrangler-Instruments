import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import {
  SkipLink,
  Navbar,
  MegaMenu,
  MobileNavSheet,
  Footer,
} from "@/components/layout";

describe("App Shell Suite (P4-01)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("<SkipLink />", () => {
    it("renders with accessible target link and WCAG-compliant attributes", () => {
      render(<SkipLink targetId="main-content" />);
      const link = screen.getByRole("link", {
        name: /Skip to main clinical content/i,
      });
      expect(link).toBeInTheDocument();
      expect(link).toHaveAttribute("href", "#main-content");
      expect(link).toHaveClass("sr-only");
    });
  });

  describe("<Navbar />", () => {
    it("renders official logo, navigation items, RFQ badge, and search trigger", () => {
      render(<Navbar basketCount={3} />);

      // Official brand link and image
      const brandLink = screen.getByLabelText(/Wrangler Surgical Instruments - Home/i);
      expect(brandLink).toBeInTheDocument();
      expect(screen.getByAltText(/Wrangler Surgical Instruments/i)).toBeInTheDocument();

      // Navigation links
      expect(screen.getByRole("button", { name: /Products/i })).toBeInTheDocument();
      expect(screen.getByRole("link", { name: /Solutions/i })).toBeInTheDocument();
      expect(screen.getByRole("link", { name: /Quality & Certifications/i })).toBeInTheDocument();
      expect(screen.getByRole("link", { name: /Craft & Origin/i })).toBeInTheDocument();
      expect(screen.getByRole("link", { name: /Contact Works/i })).toBeInTheDocument();

      // Basket / RFQ Counter badge
      const badge = screen.getByTestId("basket-count-badge");
      expect(badge).toHaveTextContent("3");

      // Search button
      expect(screen.getByLabelText(/Search catalog/i)).toBeInTheDocument();
    });

    it("toggles MegaMenu visibility when clicking the Products trigger", () => {
      render(<Navbar />);

      const productsBtn = screen.getByRole("button", { name: /Products/i });
      expect(productsBtn).toHaveAttribute("aria-expanded", "false");

      // Click to open
      fireEvent.click(productsBtn);
      expect(productsBtn).toHaveAttribute("aria-expanded", "true");
      expect(
        screen.getByRole("region", { name: /Surgical Product Catalog Mega Menu/i })
      ).toBeInTheDocument();
      // Should use brand Petrol colors when open
      expect(productsBtn.className).toContain("text-[var(--color-petrol-300)]");

      // Click to close
      fireEvent.click(productsBtn);
      expect(productsBtn).toHaveAttribute("aria-expanded", "false");
    });

    it("opens MegaMenu on mouseEnter on Products tab and closes on mouseEnter on another nav link", () => {
      render(<Navbar />);

      const productsBtn = screen.getByRole("button", { name: /Products/i });
      expect(productsBtn).toHaveAttribute("aria-expanded", "false");

      // Hover on Products
      fireEvent.mouseEnter(productsBtn);
      expect(productsBtn).toHaveAttribute("aria-expanded", "true");
      expect(
        screen.getByRole("region", { name: /Surgical Product Catalog Mega Menu/i })
      ).toBeInTheDocument();

      // Hover on another nav link closes MegaMenu immediately
      const solutionsLink = screen.getByRole("link", { name: /Solutions/i });
      fireEvent.mouseEnter(solutionsLink);
      expect(productsBtn).toHaveAttribute("aria-expanded", "false");
    });

    it("triggers onOpenSearch callback when clicking search button", () => {
      const handleOpenSearch = vi.fn();
      render(<Navbar onOpenSearch={handleOpenSearch} />);

      const searchBtn = screen.getByLabelText(/Search catalog/i);
      fireEvent.click(searchBtn);

      expect(handleOpenSearch).toHaveBeenCalledTimes(1);
    });

    it("updates scroll state on window scroll event", () => {
      render(<Navbar />);
      const header = screen.getByRole("banner");

      // Persistent solid backdrop-blur header
      expect(header.className).toContain("bg-[var(--color-ink-950)]/95");
      expect(header.className).toContain("shadow-sm");

      // Scroll past 40px
      Object.defineProperty(window, "scrollY", { value: 100, writable: true });
      fireEvent.scroll(window);

      // Now compact elevated header
      expect(header.className).toContain("shadow-lg");
      expect(header.className).toContain("py-3");
    });
  });

  describe("<MegaMenu />", () => {
    it("renders the 4 clinical specialty columns and featured product lines", () => {
      const handleClose = vi.fn();
      render(<MegaMenu isOpen={true} onClose={handleClose} />);

      // Specialties
      expect(screen.getByText("Cutting & Dissecting")).toBeInTheDocument();
      expect(screen.getByText("Holding & Clamping")).toBeInTheDocument();
      expect(screen.getByText("Exposure & Access")).toBeInTheDocument();
      expect(screen.getByText("Probing & Measuring")).toBeInTheDocument();

      // Categories
      expect(screen.getByText("Scissors & Shears")).toBeInTheDocument();
      expect(screen.getByText("Tissue & Hemostatic Forceps")).toBeInTheDocument();
      expect(screen.getByText("Surgical Retractors")).toBeInTheDocument();
      expect(screen.getByText("Caliper & Measuring Gauges")).toBeInTheDocument();

      // Featured innovations
      expect(screen.getByText("Triple-Forged Reusable Series")).toBeInTheDocument();
      expect(screen.getByText("SUSI Single-Use Sterile Series")).toBeInTheDocument();
      expect(screen.getByText("Cantabra Electrosurgery Series")).toBeInTheDocument();
    });

    it("dismisses upon pressing the Escape key", () => {
      const handleClose = vi.fn();
      render(<MegaMenu isOpen={true} onClose={handleClose} />);

      fireEvent.keyDown(window, { key: "Escape" });
      expect(handleClose).toHaveBeenCalledTimes(1);
    });
  });

  describe("<MobileNavSheet />", () => {
    it("renders accessible dialog with navigation items and direct works contact", () => {
      const handleClose = vi.fn();
      const handleOpenSearch = vi.fn();
      render(
        <MobileNavSheet
          isOpen={true}
          onClose={handleClose}
          onOpenSearch={handleOpenSearch}
        />
      );

      expect(screen.getByRole("dialog", { name: /Mobile Navigation Drawer/i })).toBeInTheDocument();
      expect(screen.getByText(/\+92 52 3550123/i)).toBeInTheDocument();
      expect(screen.getByText(/export@wranglersurgical.com/i)).toBeInTheDocument();
      expect(screen.getByText(/Sambrial Road, Sialkot/i)).toBeInTheDocument();

      // Trigger close
      const closeBtn = screen.getByLabelText(/Close navigation menu/i);
      fireEvent.click(closeBtn);
      expect(handleClose).toHaveBeenCalledTimes(1);
    });
  });

  describe("<Footer />", () => {
    it("renders dual physical operating facilities, compliance seals, and full taxonomy columns", () => {
      render(<Footer />);

      // Dual physical locations
      expect(screen.getByText(/Sambrial Road, Sialkot 51310, Punjab, Pakistan/i)).toBeInTheDocument();
      expect(screen.getByText(/M.M. Alam Road, Gulberg III, Lahore 54660, Pakistan/i)).toBeInTheDocument();

      // Compliance seals
      expect(screen.getByText(/ISO 13485:2016 CERTIFIED/i)).toBeInTheDocument();
      expect(screen.getByText(/CE MDR CLASS Ir \/ Is/i)).toBeInTheDocument();
      expect(screen.getByText(/UKCA COMPLIANT/i)).toBeInTheDocument();
      expect(screen.getByText(/US FDA REGISTERED/i)).toBeInTheDocument();

      // Footer sections
      expect(screen.getByText("Clinical Catalog")).toBeInTheDocument();
      expect(screen.getByText("Compliance & QA")).toBeInTheDocument();
      expect(screen.getByText("OEM & Export Logistics")).toBeInTheDocument();
      expect(screen.getByText("Heritage & Governance")).toBeInTheDocument();

      // Conversion prompt
      expect(screen.getByText(/DIRECT FACTORY PROCUREMENT & RFQ DOSSIER/i)).toBeInTheDocument();
    });
  });
});
