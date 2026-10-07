import fs from "node:fs";
import path from "node:path";

/**
 * Wrangler Surgical Instruments — Client Bundle Security Scanner
 * Inspects all client-side JavaScript and CSS bundles in dist/client/
 * to guarantee that zero server-only secrets or service-role keys are leaked.
 */

const DIST_DIR = path.resolve(process.cwd(), "dist/client");

// Suspicious patterns that must NEVER appear in public client bundles
const FORBIDDEN_PATTERNS = [
  /SUPABASE_SERVICE_ROLE_KEY/i,
  /service_role/i,
  /CLOUDFLARE_TURNSTILE_SECRET_KEY/i,
  /SESSION_SECRET/i,
  /RESEND_API_KEY/i,
];

function scanDirectory(dir) {
  if (!fs.existsSync(dir)) {
    console.error(`❌ Build directory does not exist: ${dir}`);
    console.error("Run 'pnpm run build' before running this verification.");
    process.exit(1);
  }

  const files = fs.readdirSync(dir, { recursive: true });
  let violationsFound = 0;
  let totalFilesScanned = 0;

  console.log("====================================================================");
  console.log(" 🛡️  WRANGLER SURGICAL — CLIENT BUNDLE SECRETS AUDIT");
  console.log("====================================================================");

  for (const file of files) {
    const fullPath = path.join(dir, file.toString());
    const stat = fs.statSync(fullPath);

    if (stat.isFile() && (file.endsWith(".js") || file.endsWith(".html") || file.endsWith(".css"))) {
      totalFilesScanned++;
      const content = fs.readFileSync(fullPath, "utf-8");

      for (const pattern of FORBIDDEN_PATTERNS) {
        if (pattern.test(content)) {
          console.error(`🚨 CRITICAL SECURITY LEAK: Pattern ${pattern} found in: ${file}`);
          violationsFound++;
        }
      }
    }
  }

  console.log(`✓ Scanned ${totalFilesScanned} public client files in dist/client/`);

  if (violationsFound > 0) {
    console.error(`\n❌ FAILED: ${violationsFound} forbidden secret patterns detected in client bundle!`);
    process.exit(1);
  } else {
    console.log("✅ PASS: Zero server secrets or service-role keys found in client bundles.");
    console.log("====================================================================\n");
  }
}

scanDirectory(DIST_DIR);
