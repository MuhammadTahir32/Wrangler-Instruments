import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { TextGenerateEffect } from "@/components/ui/text-generate-effect";

describe("<TextGenerateEffect /> Component", () => {
  it("renders text with accessible aria-label on parent container", () => {
    render(
      <TextGenerateEffect
        words="Manufactured from German AISI 420 Martensitic Stainless Steel"
        as="p"
        className="test-paragraph"
      />
    );

    const element = screen.getByLabelText(
      "Manufactured from German AISI 420 Martensitic Stainless Steel"
    );
    expect(element).toBeInTheDocument();
    expect(element.tagName).toBe("P");
    expect(element).toHaveClass("test-paragraph");
  });

  it("splits text into span tokens while hiding animated spans from screen readers", () => {
    const { container } = render(
      <TextGenerateEffect words="Precision Surgical Instruments" as="div" />
    );

    const hiddenAriaWrapper = container.querySelector('[aria-hidden="true"]');
    expect(hiddenAriaWrapper).toBeInTheDocument();

    const tokens = container.querySelectorAll(".split-heading-token");
    expect(tokens.length).toBe(3);
    expect(tokens[0]?.textContent).toBe("Precision");
    expect(tokens[1]?.textContent).toBe("Surgical");
    expect(tokens[2]?.textContent).toBe("Instruments");
  });

  it("applies tokenClassName to individual word tokens", () => {
    const { container } = render(
      <TextGenerateEffect
        words="German Alloy"
        tokenClassName="custom-token-class"
      />
    );

    const tokens = container.querySelectorAll(".custom-token-class");
    expect(tokens.length).toBe(2);
  });
});
