import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { WorldMap, WorldMapDemo } from "@/components/ui/world-map";

describe("<WorldMap /> Component Suite", () => {
  const sampleDots = [
    {
      start: { lat: 32.4945, lng: 74.5229, label: "Sialkot (HQ)" },
      end: { lat: 51.5074, lng: -0.1278, label: "London (LHR)" },
    },
    {
      start: { lat: 32.4945, lng: 74.5229 },
      end: { lat: 40.7128, lng: -74.006, label: "New York (JFK)" },
    },
  ];

  it("renders with custom dots and accessible svg role", () => {
    render(<WorldMap dots={sampleDots} lineColor="#3597a6" />);

    const svg = screen.getByRole("img", { name: /world supply corridors map/i });
    expect(svg).toBeInTheDocument();
    expect(screen.getByText("Sialkot (HQ)")).toBeInTheDocument();
    expect(screen.getByText("London (LHR)")).toBeInTheDocument();
    expect(screen.getByText("New York (JFK)")).toBeInTheDocument();
  });

  it("renders dotted-map background image with mask gradient", () => {
    render(<WorldMap dots={sampleDots} />);

    const img = screen.getByAltText("world supply corridors map");
    expect(img).toBeInTheDocument();
    expect(img).toHaveAttribute("src", expect.stringContaining("data:image/svg+xml"));
  });

  it("renders WorldMapDemo with brand headline and corridors", () => {
    render(<WorldMapDemo />);

    expect(screen.getByText(/Global Supply/i)).toBeInTheDocument();
    expect(screen.getByText(/Corridors & Logistics/i)).toBeInTheDocument();
    expect(screen.getByText("Sialkot (HQ)")).toBeInTheDocument();
    expect(screen.getByText("London (LHR)")).toBeInTheDocument();
    expect(screen.getByText("Frankfurt (FRA)")).toBeInTheDocument();
    expect(screen.getByText("New York (JFK)")).toBeInTheDocument();
    expect(screen.getByText("Dubai (DXB)")).toBeInTheDocument();
  });

  it("supports interactive zoom in, zoom out, reset, and expand controls", () => {
    render(<WorldMap dots={sampleDots} />);

    const zoomInBtn = screen.getByTestId("zoom-in");
    const zoomOutBtn = screen.getByTestId("zoom-out");
    const expandBtn = screen.getByTestId("map-expand");

    expect(zoomInBtn).toBeInTheDocument();
    expect(zoomOutBtn).toBeInTheDocument();
    expect(expandBtn).toBeInTheDocument();

    // Zoom In
    fireEvent.click(zoomInBtn);
    expect(screen.getByText("135%")).toBeInTheDocument();
    expect(screen.getByTestId("zoom-reset")).toBeInTheDocument();

    // Reset View
    fireEvent.click(screen.getByTestId("zoom-reset"));
    expect(screen.getByText("100%")).toBeInTheDocument();

    // Toggle expand
    fireEvent.click(expandBtn);
    expect(screen.getByLabelText(/collapse map height/i)).toBeInTheDocument();
  });
});
