import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { SearchCommandModal } from "@/components/layout/SearchCommandModal";
import { Navbar } from "@/components/layout/Navbar";

describe("<SearchCommandModal /> (P4 Navbar Search Bug Fix)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("does not render when isOpen is false", () => {
    render(<SearchCommandModal isOpen={false} onClose={vi.fn()} />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("renders accessible dialog and search input when isOpen is true", () => {
    render(<SearchCommandModal isOpen={true} onClose={vi.fn()} />);

    expect(
      screen.getByRole("dialog", {
        name: /Search catalog and clinical documentation/i,
      })
    ).toBeInTheDocument();

    const input = screen.getByLabelText(/Search query/i);
    expect(input).toBeInTheDocument();
    expect(input).toHaveAttribute("placeholder", expect.stringContaining("Search 28 specialties"));
  });

  it("renders default suggestions and quick corridors when query is empty", () => {
    render(<SearchCommandModal isOpen={true} onClose={vi.fn()} />);

    expect(
      screen.getByText(/Suggested Clinical Specialties & Quick Corridors/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/RFQ Dossier & Direct Quote Intake/i)).toBeInTheDocument();
    expect(screen.getByText(/Pakistani Domestic COD Orders/i)).toBeInTheDocument();
  });

  it("filters items dynamically as the user types a query", async () => {
    render(<SearchCommandModal isOpen={true} onClose={vi.fn()} />);
    const input = screen.getByLabelText(/Search query/i);

    // Search for scissors
    fireEvent.change(input, { target: { value: "scissors" } });

    await waitFor(() => {
      expect(screen.getByText(/Results/i)).toBeInTheDocument();
      expect(screen.getByText(/Scissors & Shears/i)).toBeInTheDocument();
      expect(screen.queryByText(/Needle Holders/i)).not.toBeInTheDocument();
    });
  });

  it("finds clinical guides by title or code", async () => {
    render(<SearchCommandModal isOpen={true} onClose={vi.fn()} />);
    const input = screen.getByLabelText(/Search query/i);

    fireEvent.change(input, { target: { value: "REF-GUIDE-01" } });

    await waitFor(() => {
      expect(
        screen.getByText(/Care & Sterilization Protocol for Reusable Surgical Instruments/i)
      ).toBeInTheDocument();
      expect(screen.getByText("REF-GUIDE-01")).toBeInTheDocument();
    });
  });

  it("calls onClose when Escape key is pressed", () => {
    const handleClose = vi.fn();
    render(<SearchCommandModal isOpen={true} onClose={handleClose} />);

    fireEvent.keyDown(window, { key: "Escape" });
    expect(handleClose).toHaveBeenCalledTimes(1);
  });

  it("opens SearchCommandModal when search button in Navbar is clicked without external onOpenSearch", () => {
    render(<Navbar />);

    // Initially modal is not open
    expect(
      screen.queryByRole("dialog", {
        name: /Search catalog and clinical documentation/i,
      })
    ).not.toBeInTheDocument();

    // Click search trigger in navbar
    const searchBtn = screen.getByLabelText(/Search catalog/i);
    fireEvent.click(searchBtn);

    // Search modal is now open!
    expect(
      screen.getByRole("dialog", {
        name: /Search catalog and clinical documentation/i,
      })
    ).toBeInTheDocument();
  });

  it("opens SearchCommandModal when pressing ⌘K or Ctrl+K", () => {
    render(<Navbar />);

    // Press Ctrl+K
    fireEvent.keyDown(window, { key: "k", ctrlKey: true });

    expect(
      screen.getByRole("dialog", {
        name: /Search catalog and clinical documentation/i,
      })
    ).toBeInTheDocument();
  });
});
