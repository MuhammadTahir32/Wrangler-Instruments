import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Reveal } from "@/components/motion/Reveal";

describe("<Reveal /> Component", () => {
  it("renders children cleanly into the DOM", () => {
    render(
      <Reveal variant="up">
        <p>Medical Grade SUSI Instruments</p>
      </Reveal>
    );

    expect(screen.getByText("Medical Grade SUSI Instruments")).toBeInTheDocument();
  });

  it("applies custom class names to wrapper", () => {
    const { container } = render(
      <Reveal className="custom-reveal-class" variant="fade">
        <span>ISO 13485:2016</span>
      </Reveal>
    );

    const el = container.querySelector(".custom-reveal-class");
    expect(el).toBeInTheDocument();
  });
});
