import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { NotFoundComponent } from "@/components/patterns/NotFoundComponent";

describe("<NotFoundComponent /> Boundary", () => {
  it("renders the 404 heading and explanatory message", () => {
    render(<NotFoundComponent />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "This Specimen Does Not Exist",
      })
    ).toBeInTheDocument();

    expect(
      screen.getByText(/Error 404 \/ Instrument Not Found/i)
    ).toBeInTheDocument();
  });

  it("provides navigation links to catalog and contact pages", () => {
    render(<NotFoundComponent />);

    const catalogLink = screen.getByRole("link", {
      name: /Browse 28 Clinical Categories/i,
    });
    expect(catalogLink).toHaveAttribute("href", "/products");

    const contactLink = screen.getByRole("link", {
      name: /Contact Sialkot Works/i,
    });
    expect(contactLink).toHaveAttribute("href", "/contact");
  });
});
