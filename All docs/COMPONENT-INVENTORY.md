# Component Inventory & 7-State Matrix
### Wrangler Surgical Instruments · v1.0
**Status:** Completed (`P1-09`)
**Parent PRD:** [`01-PRD.md` (§13.1)](file:///W:/Wrangler/01-PRD.md) · **Brand Theme:** [`02-BRAND-THEME.md` (§8.5)](file:///W:/Wrangler/02-BRAND-THEME.md)

---

## 1. The 7-State Design Law

Per the foundational UI contract defined in [`02-BRAND-THEME.md` (§8.5)](file:///W:/Wrangler/02-BRAND-THEME.md#L221), every single interactive component built for Wrangler Surgical Instruments must explicitly support and document **7 distinct states**:

```
┌───────────────────────────────────────────────────────────────────────────────────────┐
│ 1. DEFAULT       Resting state. Crisp hairline borders, balanced brand contrast.      │
│ 2. HOVER         Pointer over component. 150ms transition, subtle raise or surface wash│
│ 3. FOCUS-VISIBLE Keyboard focus. High-contrast 2px focus ring with 2px offset.        │
│ 4. ACTIVE        Pointer or keyboard press down. Subtle 1px translateY or click depth.│
│ 5. DISABLED      Non-interactive. 40% opacity, cursor-not-allowed, aria-disabled=true.│
│ 6. LOADING       Action in flight. Label stays visible, spinner replaces icon, locked │
│                  dimensions (no layout jump), aria-busy=true.                         │
│ 7. ERROR         Invalid input or system failure. Crimson border, error icon, linked   │
│                  aria-describedby validation message.                                 │
└───────────────────────────────────────────────────────────────────────────────────────┘
```

In addition to these 7 visual states, every component must define its **Keyboard**, **Pointer**, and **Touch** behaviors, alongside explicit **Long-Content / Overflow** and **Empty State** rules.

---

## 2. Universal Input & Accessibility Standards

* **Focus Indicator:** All interactive elements feature a non-negotiable focus ring: `outline: 2px solid var(--color-petrol-500)` with `outline-offset: 2px`. `outline: none` without replacement is strictly forbidden.
* **Touch Target Sizing:** Mobile touch targets are guaranteed a minimum bounding box of `44 × 44 px` (and `48 × 48 px` for primary purchase actions), even if the visual element appears smaller.
* **Zero Layout Shift on Loading:** Buttons and cards maintain exact locked dimensions when entering the `loading` state to prevent cumulative layout shift (CLS).
* **Text Truncation & Overflow:** Text never breaks container bounds. Multi-line descriptions clamp via `line-clamp-2` or `line-clamp-3`; single-line tabular items truncate with text-overflow ellipsis accompanied by native hover tooltips.

---

## 3. Atoms & Form Components

### 3.1 Button (`<Button variant="..." size="..." />`)
* **Variants:** `primary` (Petrol-600), `inverse` (Steel-50 on dark surfaces), `secondary` (Hairline border on light), `ghost` (Toolbar actions), `destructive` (Crimson error solid).
* **Sizes:** `sm` (32px), `md` (40px), `lg` (48px).

| State | Visual Treatment | Accessibility & Interaction Notes |
|---|---|---|
| **Default** | Primary: `bg-[var(--color-petrol-600)] text-white`. Inverse: `bg-[#F5F7F7] text-[#0A1214]`. Secondary: `border 1px solid #D6DDDF text-[#0A1214]`. | `role="button"`, `tabindex="0"`. |
| **Hover** | Primary: `bg-[var(--color-petrol-700)]`. Inverse: `bg-white shadow-sm`. Secondary: `border-[#0A1214] bg-[#FAFBFB]`. | Transition `150ms ease-out`. |
| **Focus-Visible** | 2px solid Petrol-500 ring, 2px offset. | Triggered via `Tab`. Never suppressed. |
| **Active** | `translate-y-[1px]`, background darkens by additional 4%. | Pointer down / `Space` / `Enter`. |
| **Disabled** | `opacity-40 cursor-not-allowed pointer-events-none`. | `aria-disabled="true"`, excluded from tab order. |
| **Loading** | Spinner replaces leading icon. Label remains visible. Fixed width locked. | `aria-busy="true"`, pointer events blocked. |
| **Error** | Red shake animation (`12px` x-axis over 250ms), temporary destructive border. | Resets after 2 seconds. |

* **Keyboard:** `Enter` or `Space` triggers click.
* **Touch:** No hover state stickiness on iOS/Android; responds to touch-down with active feedback.
* **Overflow:** Label text wraps to single line with `truncate`; icon maintains fixed 16/20px dimensions.

---

### 3.2 Input & PhoneInput (`<Input />` & `<PhoneInput />`)
* **Standard Input:** 44px height (site) / 36px height (admin).
* **Phone Input:** Strict Pakistani format mask: `+92 3XX XXXXXXX`.

| State | Visual Treatment | Accessibility & Interaction Notes |
|---|---|---|
| **Default** | `bg-white`, border `1px solid var(--border-subtle)` (`#D6DDDF`), text `text-primary`. | Label always visible above input (no floating placeholder). |
| **Hover** | Border darkens to `var(--color-steel-500)` (`#8F9FA3`). | Cursor text pointer. |
| **Focus-Visible** | Border `2px solid var(--color-petrol-600)`, ring offset `0px`. | `aria-invalid="false"`. |
| **Active** | Same as focus. | User typing. |
| **Disabled** | `bg-[var(--surface-sunken)]` (`#E9EDEE`), `text-muted`, cursor-not-allowed. | `disabled` attribute set. |
| **Loading** | Trailing spinner inside input right margin (e.g. verifying phone or postal code). | `aria-busy="true"`. |
| **Error** | Border `2px solid var(--color-error-solid)` (`#DC2626`), trailing red warning icon. | Linked via `aria-describedby="field-error-id"`. |

* **Keyboard:** Native alphanumeric entry; `Esc` clears search input.
* **Touch:** `inputmode="tel"` for phone, `inputmode="search"` for catalog queries.

---

### 3.3 Checkbox & RadioGroup (`<Checkbox />` & `<RadioGroup />`)
* **Checkbox:** 18 × 18 px square, 2px radius, hairline border.
* **Radio:** 18 × 18 px circle with central solid dot.

| State | Visual Treatment | Accessibility & Interaction Notes |
|---|---|---|
| **Default** | Border `1.5px solid var(--color-steel-400)`, `bg-white`. | `role="checkbox"` / `role="radio"`. |
| **Hover** | Border color shifts to Petrol-600. | Pointer cursor over label and box. |
| **Focus-Visible** | 2px solid Petrol-500 focus outline, 2px offset. | Keyboard arrow nav (Radio), Tab (Checkbox). |
| **Active** | `scale-95` micro-compression. | Click down. |
| **Disabled** | Opacity 40%, background light grey, cursor-not-allowed. | `aria-disabled="true"`. |
| **Loading** | Subtle pulse shimmer on checkbox box. | While bulk table action processes. |
| **Error** | Red border with error message below group. | `aria-invalid="true"`. |

---

### 3.4 Select & Combobox (`<Combobox />`)
* Powered by Radix UI Select & Popover.
* Used for 28 Categories picker, Incoterms 2020 selector, and Pakistani Province/City selector.

| State | Visual Treatment | Accessibility & Interaction Notes |
|---|---|---|
| **Default** | 44px container, right chevron icon, placeholder text in `text-muted`. | `aria-haspopup="listbox"`, `aria-expanded="false"`. |
| **Hover** | Border shifts to Steel-500. | Pointer hover. |
| **Focus-Visible** | 2px Petrol-600 ring. | Keyboard opens listbox on `Enter` / `Space` / `ArrowDown`. |
| **Active (Open)** | Dropdown popover renders with 8px radius, shadow-lg, chevron flips 180°. | Focus trapped within listbox options. |
| **Disabled** | Sunken background, chevron greyed out. | `aria-disabled="true"`. |
| **Loading** | Spinner replaces chevron while fetching dynamic cities. | `aria-busy="true"`. |
| **Error** | 2px red border, error label below. | `aria-describedby` linked. |

---

## 4. Surgical & Commerce Molecules

### 4.1 SpecimenPlateCard (`<SpecimenPlateCard />`)
The core visual representation of an instrument across the catalog.

| State | Visual Treatment | Interaction & Behavior |
|---|---|---|
| **Default** | 4:5 plate container, hairline border (`#E9EDEE`), isolated instrument photo on `#F0F3F4`, SKU top-left, millimeter dimension tick bottom. | Clean static specimen plate. |
| **Hover** | Border transitions to `#111B1E`, card elevates `2px` with shadow-md. Secondary `[ + Add to RFQ ]` button slides in from bottom (`150ms`). | Instrument image performs micro-zoom (`scale: 1.02`). |
| **Focus-Visible** | 2px solid Petrol-600 focus ring encompassing the card. | `Tab` navigates through cards. |
| **Active** | Card compresses by `1px`. | Click / Tap triggers navigation to PDP. |
| **Disabled** | Instrument plate greyed out with an overlay badge: *"Discontinued"*. | Card non-clickable. |
| **Loading** | Skeleton shimmer plate: 4:5 grey pulsing rectangle with placeholder text lines. | Displayed during search queries and filter updates. |
| **Error** | Broken image fallback: Renders clean line-art SVG placeholder of surgical silhouette. | Prevents broken image icons. |

* **Overflow:** Instrument titles clamped to 2 lines (`line-clamp-2`); SKU code strictly single-line mono.

---

### 4.2 ProcurementTableRow (`<ProcurementTableRow />`)
High-density 40px table row for purchasing officers.

| State | Visual Treatment | Interaction & Behavior |
|---|---|---|
| **Default** | Alternating row zebra (`bg-white` / `bg-[#FAFBFB]`), 40px height, hairline bottom divider. | Clean data grid view. |
| **Hover** | Row surface shifts to `bg-[#F0F5F6]` (light Petrol tint) over `100ms`. | Quick-actions menu becomes visible. |
| **Focus-Visible** | 2px outline around active table row or focused cell. | Arrow keys navigate between cells (`ArrowUp/Down/Left/Right`). |
| **Active** | Background shifts to `bg-[#E3EDEF]`. | Checkbox selected or row clicked. |
| **Disabled** | Row text muted, checkbox disabled, stock badge shows `OOS`. | Qty spinner deactivated. |
| **Loading** | Row cells display subtle skeleton shimmer line. | While updating stock or quantity. |
| **Error** | Quantity cell shows red tooltip if requested amount < MOQ. | Red inline warning badge: *"Min MOQ: 10"*. |

---

### 4.3 CertTag (`<CertTag />`)
ID-badge style card representing verifiable legal registrations (ISO 13485, CE MDR, UKCA).

| State | Visual Treatment | Interaction & Behavior |
|---|---|---|
| **Default** | White surface, hairline border (`#D6DDDF`), issuing body logo, certificate number in mono, active green status dot. | Displays credibility seals. |
| **Hover** | Border brightens to Petrol-500, green status dot pulses softly. | Shows *"Click to View PDF"* tooltip. |
| **Focus-Visible** | 2px solid Petrol-500 outline. | Keyboard `Enter` opens PDF datasheet. |
| **Active** | Card depresses 1px. | Click trigger. |
| **Disabled** | Greyed out with label: *"Audit Renewal in Progress"*. | Link non-clickable. |
| **Loading** | Skeleton badge container. | Initial page load. |
| **Error** | Amber warning badge if certificate validity expired. | Alerts compliance officers. |

---

### 4.4 Dropzone (`<Dropzone />`)
File upload zone for CAD drawings, blueprints, and private label logos in Quote Builder.

| State | Visual Treatment | Interaction & Behavior |
|---|---|---|
| **Default** | Dashed 1.5px border (`#8F9FA3`), clean paperclip icon, text: *"Drag & drop PDF, CAD or vector files here (Max 10MB)"*. | Resting file target. |
| **Hover / Drag Over**| Dashed border turns solid Petrol-600 (`#0B6272`), surface tints light Petrol-50 wash, container scales `1.01`. | Native HTML5 drag-and-drop listener. |
| **Focus-Visible** | 2px Petrol-600 outline around container. | `Space` / `Enter` opens OS file picker dialog. |
| **Active (Drop)** | Container drops back to scale `1.0` with instant ripple. | File accepted into staging memory. |
| **Disabled** | Border greyed out, upload icon disabled. | Form in read-only state. |
| **Loading** | Linear progress bar animates from 0% to 100% with file name and size. | Uploading to Supabase `quote-attachments` bucket. |
| **Error** | Border turns red, red error alert below: *"File exceeds 10MB limit. Allowed: .pdf, .dwg, .dxf, .svg, .png"*. | File rejected, allows 1-click retry. |

---

### 4.5 QuantitySpinner (`<QuantitySpinner />`)
Numeric increment/decrement controller for table rows and PDP.

| State | Visual Treatment | Interaction & Behavior |
|---|---|---|
| **Default** | Compact 32px or 40px container: `[ - ] [ 50 ] [ + ]`, mono numeric display. | Standard quantity display. |
| **Hover** | Plus/Minus buttons darken slightly on hover. | Cursor pointer. |
| **Focus-Visible** | Numeric input field receives 2px Petrol-600 focus ring. | User can type exact number directly via keyboard. |
| **Active** | Minus / Plus buttons depress 1px on click. | Increments by MOQ or 1 unit. |
| **Disabled** | Buttons greyed out, input non-editable. | When item is out of stock. |
| **Loading** | Number fades to 50% opacity with mini spinner. | While cart quantity syncs to server. |
| **Error** | Input field turns red if typed number < MOQ or > available stock. | Tooltip: *"Must be at least 10 units"*. |

---

### 4.6 StatusPill (`<StatusPill variant="..." />`)
Strict semantic badge component used across Admin and Commerce.

* **5 Governed Variants:**
  1. `success` (Emerald): *Delivered · Active · In Stock · Approved*
  2. `info` (Sky / Petrol): *Confirmed · Dispatched · Quoted · Live*
  3. `warning` (Amber): *Pending Review · Low Stock · Expiring Soon*
  4. `error` (Rose): *Cancelled · Out of Stock · Declined · Failed*
  5. `neutral` (Slate): *Draft · Archived · Internal*

| State | Visual Treatment | Interaction & Behavior |
|---|---|---|
| **Default** | 24px height pill, 8px font-weight 600, leading dot indicator `●`. | Informational display. |
| **Hover** | Slight background saturation increase (if filterable). | Tooltip explains status definition. |
| **Focus-Visible** | 2px outline (if clickable filter). | Accessible keyboard focus. |
| **Active** | Pill depresses 1px. | Click filters table. |
| **Disabled** | Monochromatic grey pill. | When status inactive. |
| **Loading** | Pulsing dot animation. | Status transition in flight. |
| **Error** | Flashing warning border if transition fails. | Toast error notification triggered. |

---

## 5. Shell & Overlay Organisms

### 5.1 Navbar & MegaMenu (`<Navbar />` & `<MegaMenu />`)
* **Navbar Height:** 72px desktop / 60px mobile.
* **Scroll Morph:** Begins transparent over Hero, morphs smoothly to solid `bg-[var(--surface-inverse)]` (`#0A1214`) after scrolling `40px` with hairline bottom border.
* **MegaMenu:** Drops down on clicking/hovering *"Products"*:
  * 4-column layout grouping the 28 authentic categories by surgical specialty.
  * Right column displays featured surgical instrument of the month with direct link to PDP.

### 5.2 Mobile Drawer (`<MobileDrawer />`)
* Built with `vaul` drawer primitive.
* Used for mobile category navigation, facet filters, and quick basket review.
* Smooth gesture-driven swipe down to dismiss, background blur scrim, and automatic focus trapping.

### 5.3 ModalDialog (`<ModalDialog />`)
* Built with Radix UI Dialog.
* Used for destructive confirmations (deleting an instrument SKU) and quote blueprint previews.
* Scrim: `bg-[#0A1214]/60 backdrop-blur-sm`.
* Escape key dismisses; focus returns to trigger element.

### 5.4 CommandPalette (`<CommandPalette />` / `⌘K`)
* Built with `cmdk` primitive.
* Universal spotlight search for SKUs, categories, customer orders, and admin routes.
* Keyboard navigation: `ArrowUp`, `ArrowDown`, `Enter` to select, `Esc` to close.

### 5.5 Toast Notification (`<Toast />`)
* Built with Sonner / Radix Toast.
* Position: Bottom-right (`bottom-6 right-6`).
* Visual: 1px border, surface matching active context (dark on admin, clean on store).
* Features: 6-second linear progress timer bar for reversible actions with an instant `[ Undo ]` button.

---

## 6. Long-Content & Empty State Rules

### 6.1 Long-Content Guidelines
1. **Instrument Titles:** Max 2 lines. Any text exceeding 2 lines is clamped with `line-clamp-2` and displays full title in a browser-native tooltip on hover.
2. **SKU Codes:** Always single line, `whitespace-nowrap`, rendered in `font-mono`.
3. **Table Cells:** Widths are strictly defined using CSS percentages or fixed pixel constraints (`w-24`, `w-48`). Content that overflows text cells is truncated with ellipsis.
4. **Descriptions:** Product descriptions default to an initial 3-line preview with an accessible `[ Read Full Description ▾ ]` disclosure button.

### 6.2 Universal Empty States
* **Zero Catalog Results:** Clean line-art illustration of an empty surgical tray, clear explanation of failed search term, `[ Reset All Filters ]` button, and an invite to custom R&D forging.
* **Empty Quote Basket:** Specimen plate graphic, text explaining RFQ benefits, and direct link pills to top categories (Forceps, Scissors, Needle Holders).
* **Zero Admin Orders:** Informative card stating no orders match the selected date or status filter, with a button to reset table filters.
