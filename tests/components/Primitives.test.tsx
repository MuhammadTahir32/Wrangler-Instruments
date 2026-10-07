import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import {
  Eyebrow,
  DimensionCallout,
  RulerEdge,
  Plate,
  SectionFrame,
  PageHeader,
  CertTag,
} from "@/components/patterns";

describe("Section & Pattern Primitives Suite (P4-02)", () => {
  describe("<Eyebrow />", () => {
    it("renders mono index and text with appropriate variant style", () => {
      render(
        <Eyebrow index="01" variant="tungsten">
          SIALKOT, PAKISTAN
        </Eyebrow>
      );
      expect(screen.getByText(/01/)).toBeInTheDocument();
      expect(screen.getByText("SIALKOT, PAKISTAN")).toBeInTheDocument();
    });
  });

  describe("<DimensionCallout />", () => {
    it("renders horizontal dimension ticks and label", () => {
      render(<DimensionCallout dimension="145 mm · 5.7 in" orientation="horizontal" />);
      const callout = screen.getByLabelText(/Dimension measurement: 145 mm · 5.7 in/i);
      expect(callout).toBeInTheDocument();
      expect(screen.getByText("145 mm · 5.7 in")).toBeInTheDocument();
    });

    it("renders vertical orientation when specified", () => {
      render(<DimensionCallout dimension="180 mm" orientation="vertical" />);
      const callout = screen.getByLabelText(/Dimension measurement: 180 mm/i);
      expect(callout).toBeInTheDocument();
    });
  });

  describe("<RulerEdge />", () => {
    it("renders container with calibrated ticks on chosen edge", () => {
      const { container } = render(
        <RulerEdge side="left">
          <span>Calibrated Content</span>
        </RulerEdge>
      );
      expect(screen.getByText("Calibrated Content")).toBeInTheDocument();
      expect(container.firstChild).toHaveClass("ruler-edge");
    });
  });

  describe("<Plate />", () => {
    it("renders 4:5 specimen container with SKU, index number, and dimension", () => {
      render(
        <Plate
          sku="WS-METZ-145"
          indexNumber="01"
          dimension="145 mm"
          aspectRatio="4/5"
        >
          <img src="/sample.png" alt="Metzenbaum Scissor" />
        </Plate>
      );

      expect(screen.getByText("#01")).toBeInTheDocument();
      expect(screen.getByText("WS-METZ-145")).toBeInTheDocument();
      expect(screen.getByAltText("Metzenbaum Scissor")).toBeInTheDocument();
      expect(screen.getByText("145 mm")).toBeInTheDocument();
    });

    it("supports interactive click and keyboard triggers", () => {
      const handleClick = vi.fn();
      render(
        <Plate sku="WS-CLICK-01" onClick={handleClick}>
          <span>Specimen</span>
        </Plate>
      );

      const plate = screen.getByRole("button");
      fireEvent.click(plate);
      expect(handleClick).toHaveBeenCalledTimes(1);

      fireEvent.keyDown(plate, { key: "Enter" });
      expect(handleClick).toHaveBeenCalledTimes(2);
    });

    it("renders loading skeleton state when state=loading", () => {
      render(<Plate state="loading" />);
      expect(screen.getByLabelText(/Loading instrument specimen/i)).toBeInTheDocument();
    });

    it("renders error state when state=error", () => {
      render(<Plate state="error" sku="ERR-SKU" />);
      expect(screen.getByRole("alert")).toBeInTheDocument();
      expect(screen.getByText(/Specimen ERR-SKU Missing/i)).toBeInTheDocument();
    });
  });

  describe("<SectionFrame />", () => {
    it("renders 96svh frame with eyebrow, index, and peek content", () => {
      render(
        <SectionFrame
          indexNumber="01 / 08"
          eyebrow={<span>HERO VIEWPORT</span>}
          surface="dark"
          peek={<div>ISO 13485 TICKER</div>}
        >
          <h1>Hero Title</h1>
        </SectionFrame>
      );

      expect(screen.getByText("FRAME 01 / 08")).toBeInTheDocument();
      expect(screen.getByText("HERO VIEWPORT")).toBeInTheDocument();
      expect(screen.getByText("Hero Title")).toBeInTheDocument();
      expect(screen.getByText("ISO 13485 TICKER")).toBeInTheDocument();
    });
  });

  describe("<PageHeader />", () => {
    it("renders breadcrumbs, title, description, and actions", () => {
      render(
        <PageHeader
          eyebrow="QUALITY & COMPLIANCE"
          title="Verifiable Certifications"
          description="Audited ISO 13485:2016 and CE MDR credentials."
          breadcrumbs={[
            { label: "Home", href: "/" },
            { label: "Certifications" },
          ]}
          actions={<button type="button">Download All PDFs</button>}
        />
      );

      expect(screen.getByText("QUALITY & COMPLIANCE")).toBeInTheDocument();
      expect(
        screen.getByRole("heading", { level: 1, name: "Verifiable Certifications" })
      ).toBeInTheDocument();
      expect(screen.getByText(/Audited ISO 13485:2016/)).toBeInTheDocument();
      expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute("href", "/");
      expect(screen.getByRole("button", { name: "Download All PDFs" })).toBeInTheDocument();
    });
  });

  describe("<CertTag />", () => {
    it("renders credential details, authority badge, and certificate link", () => {
      render(
        <CertTag
          name="ISO 13485:2016"
          authority="TÜV SÜD"
          certificateNumber="MD-782910-PK"
          validUntil="2027"
          status="active"
          documentUrl="/certificates/iso-13485.pdf"
        />
      );

      expect(screen.getByText("TÜV SÜD")).toBeInTheDocument();
      expect(screen.getByText("ISO 13485:2016")).toBeInTheDocument();
      expect(screen.getByText(/Reg: MD-782910-PK/)).toBeInTheDocument();
      expect(screen.getByText(/Active · Valid to 2027/)).toBeInTheDocument();
      expect(
        screen.getByLabelText(/View ISO 13485:2016 certificate document from TÜV SÜD/i)
      ).toHaveAttribute("href", "/certificates/iso-13485.pdf");
    });

    it("renders renewal in progress state properly", () => {
      render(
        <CertTag
          name="UKCA Medical"
          authority="BSI"
          certificateNumber="UK-9921-X"
          status="renewal"
        />
      );

      expect(screen.getByText(/Audit Renewal in Progress/i)).toBeInTheDocument();
    });
  });
});
