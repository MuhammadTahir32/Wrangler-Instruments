/**
 * RFC-4180 Compliant CSV Export Utility
 * Wrangler Surgical Instruments · P6-02
 * Strict TypeScript: Zero `any` policy
 */

export interface CsvColumn<T> {
  header: string;
  accessor: keyof T | ((row: T) => string | number | boolean | null | undefined);
}

/**
 * Escapes an individual field according to RFC-4180:
 * - Null / undefined become empty string
 * - If value contains comma, quotation mark, or newline, wrap in quotes and escape internal quotes by doubling them
 */
export function escapeCsvField(value: unknown): string {
  if (value === null || value === undefined) {
    return "";
  }

  const str = String(value);

  if (str.includes('"') || str.includes(",") || str.includes("\n") || str.includes("\r")) {
    return `"${str.replace(/"/g, '""')}"`;
  }

  return str;
}

/**
 * Serializes an array of records into a valid UTF-8 CSV string with BOM
 */
export function serializeToCsv<T>(data: T[], columns: CsvColumn<T>[]): string {
  const headerRow = columns.map((col) => escapeCsvField(col.header)).join(",");

  const rows = data.map((row) =>
    columns
      .map((col) => {
        const val =
          typeof col.accessor === "function"
            ? col.accessor(row)
            : row[col.accessor];
        return escapeCsvField(val);
      })
      .join(","),
  );

  return [headerRow, ...rows].join("\r\n");
}

/**
 * Generates and triggers client-side download of a CSV file
 */
export function downloadCsv<T>(
  data: T[],
  columns: CsvColumn<T>[],
  baseFilename: string,
): void {
  const csvContent = serializeToCsv(data, columns);
  // Prepend UTF-8 BOM (\uFEFF) for optimal Excel compatibility
  const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" });

  const dateStamp = new Date().toISOString().split("T")[0];
  const filename = `${baseFilename}-${dateStamp}.csv`;

  if (typeof window !== "undefined") {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", filename);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
}
