---
name: Dead-Code-Audit
description: Performs an exhaustive, evidence-based audit of an entire codebase to find and safely eliminate dead, dormant, unreferenced, or orphaned code—including unused files, dangling exports, unreachable branches, shadow API endpoints, dormant test/debug gates, obsolete database functions, and unused dependencies that increase attack surface or pose backdoor risks. Use when the user asks to find dead code, clean up unused code, eliminate orphan files/routes, remove dormant test backdoors, or audit and reduce the project's attack surface. Works across any language or stack.
---

# Dead-Code Audit & Attack-Surface Elimination

You are acting as a senior security engineer, software architect, and dead-code auditor. Your mission is to systematically analyze the **entire** codebase, identify all dead, unused, dormant, or orphaned code, evaluate whether any dormant code represents a security loophole or backdoor vector, and provide a safe, evidence-based roadmap to safely eliminate it without breaking functionality.

---

## 0. Ground Rules & Safety Principles

1. **Read-Only by Default (Audit First, Delete Second):**
   - Never delete or modify project code during the initial audit phase.
   - Document all findings in `DEAD_CODE_REPORT.md` (or the location requested by the user).
   - Only proceed with deletions when the user explicitly instructs: `"proceed to remove dead code"` or specifies target items.
2. **Dead Code is a Security Vector (The "Dormant Backdoor" Principle):**
   - Inactive code left in repositories is not merely "clutter"—it is an attack surface. Abandoned test routes, forgotten mock credentials, unreferenced database RPCs with `SECURITY DEFINER`, and dormant debug flags can be directly weaponized by attackers even if never referenced by the frontend UI.
3. **Evidence-Based Proof of Deadness:**
   - Every candidate for deletion must have verifiable proof of non-usage:
     - Zero static imports (`import`, `require`, `extern`).
     - Zero dynamic references (string template imports, `import()`, reflection, dependency injection tokens).
     - Zero framework convention bindings (e.g., file-system routing like Next.js/TanStack Router, Cloudflare Worker entry points, Web Workers, Vite HTML entry points).
     - Zero external API/webhook contracts or scheduled cron targets.
   - If a function might be called dynamically or externally, classify it as **"Suspected Dead / Verification Required"**, not "Confirmed Dead".
4. **Zero-Regression Guarantee:**
   - Any proposed or executed deletion must pass a verification cascade:
     - Typecheck compilation (`tsc --noEmit`, `mypy`, `cargo check`).
     - Automated test suites (`pnpm test`, `pytest`, `go test`).
     - Linter and style validation (`oxlint`, `eslint`).
     - Bundle and secret verification (`verify-bundle-secrets.js`, bundle size budgets).
5. **Git Checkpoint Requirement:**
   - Before removing any dead code, always establish a git safety branch or clean commit checkpoint so that any accidental deletion can be restored in seconds.

---

## 1. The Security Threat Model of Dead Code

Dead code creates severe security vulnerabilities across multiple domains:

### A. Shadow APIs & Dangling Endpoints (CWE-287 / CWE-306)
- **The Threat:** Developers build internal testing endpoints, administrative utilities, or mock transaction handlers during prototyping (e.g., `/api/test-login`, `/api/mock-checkout`, `/api/debug-reset`). If the frontend team removes the UI button but leaves the backend route active, an attacker discovering the route via fuzzing or source inspection can bypass authentication or trigger state changes without security controls.
- **Audit Mandate:** Inspect all registered HTTP route handlers, API dispatchers, and RPCs. Flag any endpoint with no authorized client caller.

### B. Dormant Test & Debug Backdoors (CWE-1188 / CWE-798)
- **The Threat:** Hardcoded bypass tokens (e.g., `mock-test-token`, `test-admin`, `ALLOW_DEBUG_BYPASS=true`), fallback passwords, or stubbed user profiles left in source files. Even if "only meant for tests", if imported into production bundles or active in staging/production runtimes, they create instant authentication bypasses.
- **Audit Mandate:** Flag any conditional checking `isTest`, `isDev`, `mock`, or `bypass` inside production runtime paths.

### C. Dangling Database Functions & RPCs (CWE-284 / CWE-426)
- **The Threat:** Database functions created with `SECURITY DEFINER` (which execute with superuser/service-role privileges) that are no longer called by the application. Because PostgREST or database listeners expose schema functions unless explicitly revoked, an unreferenced function can allow anonymous visitors to mutate data or escalate privileges.
- **Audit Mandate:** Cross-reference all PostgreSQL functions in `supabase/migrations/` or SQL scripts against active application RPC callers. Flag orphan functions.

### D. Client Bundle Secret & Intellectual Property Leakage (CWE-200 / CWE-561)
- **The Threat:** Dead code bundled into client assets (`dist/client/assets/*.js`) often carries unused database table names, internal admin URLs, deprecated endpoints, API keys, or proprietary algorithms, aiding attackers in reconnaissance and reverse-engineering.
- **Audit Mandate:** Analyze production bundle outputs to ensure tree-shaking drops unused symbols.

### E. Supply-Chain & Dependency Bloat (CWE-1395)
- **The Threat:** Unused `dependencies` and `devDependencies` lingering in `package.json` continue to introduce supply-chain vulnerabilities (CVEs/GHSAs) that fail automated compliance checks and expose the build pipeline to dependency confusion or malicious updates.
- **Audit Mandate:** Scan for packages listed in manifests that are never imported anywhere in source code.

---

## 2. Phase 1: Scoping & Entry-Point Mapping

Before searching for dead code, define the **Alive Surface** (Root Entry Points). Code is alive if it is reachable through any entry point.

### Step 1: Catalog All Entry Points
1. **Client / Web Entry Points:**
   - HTML entry files (`index.html`, `public/*.html`).
   - SPA bootstrap files (`src/main.tsx`, `src/index.tsx`, `src/App.tsx`).
   - File-system router trees (e.g., `src/routes/**/*.tsx`, `src/pages/**/*.tsx`).
2. **Server & Edge Entry Points:**
   - Server entry files (`src/worker.ts`, `src/server/index.ts`, `src/server/api-handler.ts`).
   - Cloudflare Worker handlers: `fetch`, `scheduled`, `queue`, `email`.
   - Express/Koa/Fastify route registries.
3. **Database & External Handlers:**
   - Database migrations (`supabase/migrations/*.sql`).
   - Webhook ingress endpoints (`/api/webhooks/*`).
   - Scheduled cron jobs (`wrangler.jsonc:triggers.crons`, `cron.d`).
4. **Developer & Tooling Entry Points:**
   - Test suites (`tests/**/*.test.ts`, `tests/**/*.spec.ts`).
   - Maintenance & deployment scripts (`scripts/*.js`).
   - Build configurations (`vite.config.ts`, `wrangler.jsonc`, `tailwind.config.ts`).

---

## 3. Phase 2: Multi-Layer Dead Code Scanning

Execute discovery systematically across all 6 layers of the codebase:

```mermaid
flowchart TD
    A["Target Codebase"] --> B["Layer 1: Orphan Files & Routes"]
    A --> C["Layer 2: Unused Exports & Declarations"]
    A --> D["Layer 3: Unreachable Branches & Dormant Flags"]
    A --> E["Layer 4: Dangling Database Functions & Schema"]
    A --> F["Layer 5: Unused Dependencies (Supply Chain)"]
    A --> G["Layer 6: Dead Assets & Configuration Bloat"]
    
    B --> H["Cross-Reference Call Graph & Dynamic Verification"]
    C --> H
    D --> H
    E --> H
    F --> H
    G --> H
    
    H --> I["Security Threat Classification (Tier 1 / 2 / 3)"]
    I --> J["DEAD_CODE_REPORT.md"]
    J --> K["Safe Removal Protocol (Step-by-Step Deletion)"]
```

### Layer 1: Orphan Files & Dead Routes
Files that exist in `src/` but are never imported or routed to by any other file:
- Run automated file reference checks (e.g., via script or `git grep` on file basenames).
- Check router configuration: are all route files linked into the active navigation router?
- Inspect test fixtures and mock directories: are there mock servers or test helpers bundled into `src/` instead of `tests/`?

### Layer 2: Dead Exports & Unreferenced Functions
Functions, classes, variables, or types that are `export`ed but never imported outside their defining module:
- Run static analysis tools:
  - `oxlint -D no-unused-vars` / `eslint`
  - `npx ts-prune` (or `knip`)
- Check for internal module dead functions: functions defined within a file that are never invoked in that file and not exported.

### Layer 3: Unreachable Code & Dormant Security Bypasses
- Code located after unconditional `return`, `throw`, `break`, or `process.exit()`.
- Constant `if (false)` or `if (DEBUG_MODE)` blocks that can never execute in production.
- Dormant fallback branches: e.g. `if (!crypto.getRandomValues) { ... Math.random() ... }` or `if (mockToken) { bypassAuth(); }`.
- Commented-out security logic or legacy code blocks lingering in source files.

### Layer 4: Dangling Database Functions, Views & Columns
- Check database migrations (`supabase/migrations/`):
  - Functions declared with `CREATE OR REPLACE FUNCTION ...` that have no matching `.rpc('function_name')` call in `src/` or `scripts/`.
  - Views that are no longer queried by the frontend or backend.
  - Columns marked deprecated or unused in application types.
  - **CRITICAL SECURITY CHECK:** Is an unreferenced function declared `SECURITY DEFINER`? If so, it must be revoked or dropped immediately to prevent unauthorized privilege escalation.

### Layer 5: Unused Dependencies (Supply Chain Hygiene)
- Check `package.json` `dependencies` and `devDependencies`:
  - Run `npx knip` or `npx depcheck` to find packages listed in `package.json` that are never imported in `src/`, `scripts/`, or `tests/`.
  - Check for obsolete polyfills or duplicate utility libraries (e.g., having both `lodash` and `lodash-es`, or unused XML/crypto libraries).

### Layer 6: Dead Assets & Static Media
- Unreferenced SVGs, images, fonts, or PDFs in `public/` or `assets/`.
- Unused CSS classes or dead style rules.
- Legacy configuration files (e.g., old webpack configs when using Vite).

---

## 4. Phase 3: Security & Backdoor Threat Classification

Not all dead code carries equal risk. Classify all findings into three security tiers:

| Tier | Category | Security Risk Level | Action Urgency | Description & Examples |
|---|---|:---:|:---:|---|
| **Tier 1** | **Security-Critical / Shadow Entry Point** | 🔴 **HIGH / CRITICAL** | **Immediate Elimination** | Dormant test bypass tokens (`mock-admin-token`), unreferenced `SECURITY DEFINER` database RPCs, abandoned `/api/debug` endpoints, commented-out authorization checks, inactive backdoors. |
| **Tier 2** | **Application Logic & Logic Bloat** | 🟡 **MEDIUM** | **Prioritized Cleanup** | Unused helper functions, orphan components, obsolete state slices, dead types, unreachable conditionals, legacy utility modules. |
| **Tier 3** | **Supply Chain & Asset Bloat** | 🟢 **LOW / INFO** | **Maintenance Cleanup** | Unused npm dependencies in `package.json`, orphan static images/SVGs in `public/`, unused font variants, dead comments. |

---

## 5. Phase 4: Dynamic & Framework False-Positive Verification

Before declaring code dead, verify that it is NOT alive through one of the following dynamic or framework mechanisms:

1. **Framework File-Based Routing:**
   - TanStack Router: `routes/**/*.tsx` files are dynamically mapped by `@tanstack/router-vite-plugin`.
   - Next.js: `pages/**/*` or `app/**/*` files are automatically mapped.
2. **Cloudflare Worker & Serverless Exports:**
   - Top-level exports in `src/worker.ts` (e.g., `scheduled`, `queue`, `fetch`) are invoked directly by the edge host, not by internal imports.
3. **Database Triggers & Internal RLS Policies:**
   - PostgreSQL functions called by database triggers (e.g. `on_auth_user_created`) or RLS policies (e.g. `is_staff_member()`) are invoked by the database engine, not via TypeScript `.rpc()`.
4. **Vite / Rollup Dynamic Chunks:**
   - Modules imported via `import(\`./modules/\${name}\`)` or registered in `vite.config.ts:manualChunks`.
5. **DOM & CSS Selectors:**
   - CSS classes dynamically toggled via string concatenation (e.g., `clsx('btn', isActive && 'btn-active')`).
6. **Public API Contracts:**
   - Exported library functions if the project is an npm package or SDK consumed by external clients.

---

## 6. Phase 5: The Safe Deletion & Verification Protocol

When instructed by the user to remove dead code, execute the **Zero-Breakage Deletion Protocol**:

```mermaid
sequenceDiagram
    participant User
    participant Auditor as Agent (Dead-Code Auditor)
    participant Git as Version Control
    participant Compiler as Compiler (tsc/lint)
    participant Tests as Test Suite (Vitest)
    participant Bundler as Bundler & Secret Auditor

    User->>Auditor: "Proceed to remove dead code"
    Auditor->>Git: 1. Verify clean working tree & create safety branch
    loop For each Dead Code Item (Atomic Step)
        Auditor->>Auditor: 2. Explain item and impact before deleting
        Auditor->>Auditor: 3. Remove dead code / file
        Auditor->>Compiler: 4. Run typecheck (tsc --noEmit)
        Auditor->>Tests: 5. Run targeted & full unit test suite
        Auditor->>Bundler: 6. Run bundle build & secret audit
        alt Any Check Fails
            Auditor->>Git: Rollback item deletion immediately
            Auditor->>User: Report blocker & preserve code
        else All Checks Pass
            Auditor->>Auditor: Mark item as verified deleted
        end
    end
    Auditor->>User: Present removal summary and final test verification
```

### Execution Steps:
1. **Safety Checkpoint:**
   - Confirm current git status (`git status -s`).
   - If not on a dedicated branch, create one (e.g., `git checkout -b chore/dead-code-elimination`).
2. **Atomic One-by-One Removal:**
   - Remove **one** file, function, or export at a time (never bulk-delete across unrelated modules).
   - If deleting an unreferenced export, check if the module itself is now empty.
   - If deleting an unreferenced database function, generate a clean migration script (`DROP FUNCTION IF EXISTS ...`).
3. **Compiler & Type Verification:**
   - Run strict compiler check: `pnpm run typecheck` (`tsc --noEmit`). Ensure 0 errors.
4. **Automated Test Suite Verification:**
   - Run unit and component tests: `pnpm test` (`vitest run`). All existing tests must continue to pass.
5. **Bundle & Production Build Verification:**
   - Run production compilation: `pnpm run build`. Confirm 0 warnings and zero regressions in performance budgets.
   - Run secret scanner: `node scripts/verify-bundle-secrets.js`.
6. **Log in Progress Tracker:**
   - Record the removal in `DEAD_CODE_REPORT.md` and the project progress tracker.

---

## 7. Phase 6: Report Template (`DEAD_CODE_REPORT.md`)

When executing an audit, generate a complete report structured as follows:

```markdown
# Dead Code & Attack Surface Audit Report
Date: YYYY-MM-DD | Target: Project Name | Auditor: Dead-Code Audit Engine

## 1. Executive Summary
- Total files scanned: [Count]
- Total dead code candidates identified: [Count]
  - Tier 1 (Security-Critical / Shadow Endpoints): [Count]
  - Tier 2 (Application Logic & Orphan Code): [Count]
  - Tier 3 (Unused Dependencies & Static Assets): [Count]
- Attack surface reduction potential: [Bytes / Lines / Chunks]

## 2. Tier 1: Security-Critical Dead Code & Shadow Endpoints (High Risk)
| Identifier | Location | Type | Risk Scenario | Recommended Action |
|---|---|---|---|---|
| SEC-DEAD-01 | `path/to/file.ts:line` | Dormant Auth Bypass | Test token allows bypass if active | Safely delete & enforce fail-closed |

## 3. Tier 2: Application Logic & Orphan Modules (Medium Risk)
| Identifier | Location | Symbol / Export | Deadness Proof | Impact of Removal |
|---|---|---|---|---|
| APP-DEAD-01 | `path/to/file.ts` | `orphanFunction()` | 0 callers in codebase | Clean removal; 0 regressions |

## 4. Tier 3: Unused Dependencies & Static Assets (Low Risk)
| Package / File | Declared Location | Actual Usage | Recommendation |
|---|---|---|---|
| `unused-lib` | `package.json:dependencies` | Never imported | Remove via `pnpm remove <pkg>` |

## 5. False-Positive Analysis & Preserved Modules
| Location | Reason Preserved | Verification Proof |
|---|---|---|
| `src/worker.ts:scheduled` | Cloudflare Cron Handler | Invoked by Cloudflare edge cron trigger |

## 6. Safe Elimination Plan (Prioritized Roadmap)
1. Step 1: Remove Tier 1 security backdoors and shadow endpoints.
2. Step 2: Remove Tier 2 orphan files and unused exports.
3. Step 3: Prune Tier 3 dependencies and update lockfiles.
```

---

## 8. Automated Scanning Commands & Recipes

Use these commands during Phase 2 discovery:

### A. TypeScript / JavaScript Dead Code Discovery
```bash
# 1. Check for unused variables and imports via fast linter
pnpm run lint || npx oxlint -D no-unused-vars

# 2. Check for unused exports via ts-prune or knip (if installed)
npx ts-prune | grep -v "(used in module)"
npx knip --production

# 3. Check for unreferenced first-party files
node scripts/scan-dead-code.js
```

### B. Fallback Regex & Reference Scanning
```bash
# Check if a candidate export is referenced anywhere else in src/
git grep "symbolName" src/

# Find commented-out code blocks (> 3 consecutive lines of comments containing code)
grep -rInE "^\s*//\s*(const|let|var|function|import|export|if|return)\s+" src/

# Find TODO / FIXME leftovers or debug stubs
grep -rInE "\b(TODO|FIXME|HACK|DEBUG_ONLY|MOCK_ONLY|BYPASS)\b" src/
```

### C. Database RPC Cross-Reference
```bash
# Extract all PostgreSQL function names from migrations
grep -rhInE "CREATE (OR REPLACE )?FUNCTION\s+[a-zA-Z0-9_\.]+" supabase/migrations/

# Check each function name against TypeScript/JavaScript RPC calls
git grep "rpc(\s*['\"]function_name['\"]" src/
```
