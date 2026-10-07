import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { SplitHeading } from "@/components/motion/SplitHeading";

describe("<SplitHeading /> Component", () => {
  it("renders heading text with accessible aria-label", () => {
    render(
      <SplitHeading as="h1" className="hero-heading">
        Precision Instruments, Forged for Surgery.
      </SplitHeading>
    );

    const heading = screen.getByRole("heading", { level: 1 });
    expect(heading).toBeInTheDocument();
    expect(heading).toHaveAttribute(
      "aria-label",
      "Precision Instruments, Forged for Surgery."
    );
  });

  it("splits text into span tokens for animation while hiding them from screen readers", () => {
    const { container } = render(
      <SplitHeading as="h2">Sialkot Craftsmanship</SplitHeading>
    );

    const hiddenAriaWrapper = container.querySelector('[aria-hidden="true"]');
    expect(hiddenAriaWrapper).toBeInTheDocument();

    const tokens = container.querySelectorAll(".split-heading-token");
    expect(tokens.length).toBe(2);
    expect(tokens[0]?.textContent).toBe("Sialkot");
    expect(tokens[1]?.textContent).toBe("Craftsmanship");
  });
});
