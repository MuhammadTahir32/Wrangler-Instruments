import React from "react";
import { ExportSection } from "./ExportSection";
import { OemSection } from "./OemSection";

export { EXPORT_CORRIDORS } from "./ExportSection";
export { OEM_WORKFLOW } from "./OemSection";

/**
 * Legacy Combined Export & OEM Section Component
 * Preserved for backward-compatibility with tests.
 * Renders the clean split <ExportSection /> and <OemSection />.
 */
export function ExportOemSection(): React.JSX.Element {
  return (
    <>
      <ExportSection />
      <OemSection />
    </>
  );
}
