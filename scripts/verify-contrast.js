/**
 * ============================================================================
 * Wrangler Surgical Instruments — Automated Token Contrast Verifier
 * Standard: W3C WCAG 2.2 AA Contrast Compliance
 * Math: Relative Luminance (L1 + 0.05) / (L2 + 0.05)
 * ============================================================================
 */

function hexToRgb(hex) {
  const cleanHex = hex.replace('#', '');
  const bigint = parseInt(cleanHex, 16);
  return {
    r: (bigint >> 16) & 255,
    g: (bigint >> 8) & 255,
    b: bigint & 255
  };
}

function channelLuminance(c) {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

function relativeLuminance({ r, g, b }) {
  return (
    0.2126 * channelLuminance(r) +
    0.7152 * channelLuminance(g) +
    0.0722 * channelLuminance(b)
  );
}

function contrastRatio(hex1, hex2) {
  const l1 = relativeLuminance(hexToRgb(hex1));
  const l2 = relativeLuminance(hexToRgb(hex2));
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

// Token pairs from 02-BRAND-THEME.md (§4.3)
const tokenPairs = [
  {
    name: 'Body Text',
    fg: '#111B1E', // Ink-900
    bg: '#F5F7F7', // Steel-50
    role: 'Normal Text',
    minRequired: 4.5
  },
  {
    name: 'Muted Text',
    fg: '#5A696E', // Steel-600
    bg: '#F5F7F7', // Steel-50
    role: 'Normal Text',
    minRequired: 4.5
  },
  {
    name: 'Secondary Text',
    fg: '#4A585D', // Steel-700
    bg: '#F5F7F7', // Steel-50
    role: 'Normal Text',
    minRequired: 4.5
  },
  {
    name: 'Primary Button Text',
    fg: '#FFFFFF', // White
    bg: '#0B6272', // Petrol-600
    role: 'Normal Text',
    minRequired: 4.5
  },
  {
    name: 'Primary Links',
    fg: '#0B6272', // Petrol-600
    bg: '#FFFFFF', // White
    role: 'Normal Text',
    minRequired: 4.5
  },
  {
    name: 'UI Accent & Focus (Large/UI)',
    fg: '#12798A', // Petrol-500
    bg: '#FFFFFF', // White
    role: 'UI Component / Focus Ring',
    minRequired: 3.0
  },
  {
    name: 'Petrol Tinted Badges',
    fg: '#063B45', // Petrol-800
    bg: '#D4EBEE', // Petrol-100
    role: 'Normal Text',
    minRequired: 4.5
  },
  {
    name: 'Dark Canvas Text',
    fg: '#F5F7F7', // Steel-50
    bg: '#0A1214', // Ink-950
    role: 'Normal Text',
    minRequired: 4.5
  },
  {
    name: 'Dark Canvas Muted',
    fg: '#B7C2C5', // Steel-300
    bg: '#0A1214', // Ink-950
    role: 'Normal Text',
    minRequired: 4.5
  },
  {
    name: 'Dark Canvas Links',
    fg: '#72B8C2', // Petrol-300
    bg: '#0A1214', // Ink-950
    role: 'Normal Text',
    minRequired: 4.5
  },
  {
    name: 'Dark Canvas Tungsten Accent',
    fg: '#D2A93A', // Tungsten-400
    bg: '#0A1214', // Ink-950
    role: 'Normal Text',
    minRequired: 4.5
  },
  {
    name: 'Light Canvas Tungsten Text',
    fg: '#7F5F0F', // Tungsten-700
    bg: '#FFFFFF', // White
    role: 'Normal Text',
    minRequired: 4.5
  },
  {
    name: 'Status: Success Tint Text',
    fg: '#17704A', // Success Solid Text
    bg: '#E3F3EA', // Success Tint
    role: 'Normal Text',
    minRequired: 4.5
  },
  {
    name: 'Status: Warning Tint Text',
    fg: '#945A06', // Warning Text
    bg: '#FBF1DC', // Warning Tint
    role: 'Normal Text',
    minRequired: 4.5
  },
  {
    name: 'Status: Error Tint Text',
    fg: '#B3261E', // Error Text
    bg: '#FCEAE8', // Error Tint
    role: 'Normal Text',
    minRequired: 4.5
  },
  {
    name: 'Status: Info Tint Text',
    fg: '#1B6BA8', // Info Text
    bg: '#E4F0F9', // Info Tint
    role: 'Normal Text',
    minRequired: 4.5
  }
];

console.log('\n========================================================================================');
console.log(' WRANGLER SURGICAL INSTRUMENTS — WCAG 2.2 AA TOKEN CONTRAST VERIFICATION');
console.log('========================================================================================\n');

let allPassed = true;
const results = [];

for (const pair of tokenPairs) {
  const ratio = contrastRatio(pair.fg, pair.bg);
  const passed = ratio >= pair.minRequired;
  if (!passed) allPassed = false;

  results.push({
    'Token Pair': pair.name,
    'Foreground': pair.fg,
    'Background': pair.bg,
    'Ratio': ratio.toFixed(2) + ':1',
    'Target': pair.minRequired + ':1',
    'Rating': ratio >= 7.0 ? 'AAA' : ratio >= 4.5 ? 'AA' : ratio >= 3.0 ? 'AA (Large)' : 'FAIL',
    'Status': passed ? 'PASS' : 'FAIL'
  });
}

console.table(results);

if (allPassed) {
  console.log('✅ ALL 16 TOKEN PAIRS MEET OR EXCEED WCAG 2.2 AA REQUIREMENTS.\n');
  process.exit(0);
} else {
  console.error('❌ ONE OR MORE TOKEN PAIRS FAILED WCAG CONTRAST AUDIT.\n');
  process.exit(1);
}
