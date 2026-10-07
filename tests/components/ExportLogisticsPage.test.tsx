import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { ExportLogisticsPage } from "@/routes/_site/export-logistics";

describe("OEM & Export Logistics Page Suite", () => {
  it("renders export air/ocean corridors and turnkey OEM pipeline", () => {
    render(<ExportLogisticsPage />);

    expect(
      screen.getByRole("heading", {
        name: /oem contract manufacturing & worldwide export logistics/i,
        level: 1,
      })
    ).toBeInTheDocument();

    // Check corridors
    expect(screen.getByText(/united kingdom & nhs procurement/i)).toBeInTheDocument();
    expect(screen.getByText(/european union & eea/i)).toBeInTheDocument();
    expect(screen.getByText(/north america \(usa & canada\)/i)).toBeInTheDocument();
    expect(screen.getByText(/middle east & gcc countries/i)).toBeInTheDocument();

    // Check OEM timeline
    expect(screen.getByText("FIVE-STAGE CONTRACT MANUFACTURING PIPELINE")).toBeInTheDocument();

    // Check Domestic COD cross-link
    expect(
      screen.getByText(/looking for pakistani domestic delivery instead/i)
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /domestic cod order details/i })).toHaveAttribute(
      "href",
      "/domestic-cod"
    );
  });
});
