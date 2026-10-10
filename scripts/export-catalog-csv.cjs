const fs = require("node:fs");
const path = require("node:path");

const catalog = require("../data/sample-catalog.json");
const headers = [
  "sku", "name", "slug", "category_slug", "length_mm", "length_inch",
  "family", "application", "style", "tip_style", "tip_type", "brand",
  "grade", "material", "sterility", "price_mode", "price_pkr",
  "cod_eligible", "moq", "pack_size", "lead_time_days"
];

function escapeCsv(val) {
  if (val === null || val === undefined) return "";
  const str = String(val);
  if (str.includes(",") || str.includes("\"") || str.includes("\n")) {
    return "\"" + str.replace(/"/g, "\"\"") + "\"";
  }
  return str;
}

const rows = [headers.join(",")];
for (const item of catalog) {
  const row = headers.map((h) => escapeCsv(item[h]));
  rows.push(row.join(","));
}

const outPath = path.resolve(__dirname, "../data/products-export-template.csv");
fs.writeFileSync(outPath, rows.join("\n"), "utf-8");
console.log("Successfully exported " + catalog.length + " products to " + outPath);
