# Design Brief

## Direction

ThreatPixel AI — Terminal-dashboard cybersecurity platform for pixel-level steganography detection with real-time threat intelligence.

## Tone

Brutalist monochrome with neon-green accents — uncompromising focus on threat clarity without distraction.

## Differentiation

Animated heatmap overlays that visualize anomaly intensity from transparent → yellow → orange → red, paired with pulsing threat-level indicators for immediate threat assessment.

## Color Palette

| Token        | OKLCH             | Role                              |
|--------------|-------------------|-----------------------------------|
| background   | 0.12 0 0          | Near-black canvas                 |
| foreground   | 0.9 0 0           | Terminal-white text               |
| card         | 0.16 0 0          | Elevated surface, minimal contrast |
| primary      | 0.7 0.22 145      | Neon green — threat detected      |
| secondary    | 0.65 0.2 200      | Cyan — analysis highlight         |
| muted        | 0.2 0 0           | Disabled state, low priority      |
| destructive  | 0.65 0.2 25       | High risk indicator               |
| warning      | 0.75 0.18 85      | Medium risk indicator             |
| success      | 0.65 0.18 145     | Low risk / clean state            |
| border       | 0.28 0.03 145     | Subtle green grid                 |

## Typography

- Display: Geist Mono — Terminal monospace for headings, hashes, risk levels
- Body: Figtree — Clean, readable interface labels and metadata
- Scale: Hero `text-4xl font-mono font-bold`, H2 `text-2xl font-mono`, Label `text-xs font-mono uppercase`, Body `text-sm font-body`

## Elevation & Depth

Minimal shadow hierarchy — cards use subtle 2-4px border at `border` token with no drop shadow. Layering via opacity and z-index only.

## Structural Zones

| Zone    | Background        | Border                | Notes                              |
|---------|-------------------|----------------------|-----------------------------------|
| Header  | bg-card           | border-b border-border| Navigation, title, scan status    |
| Sidebar | bg-sidebar        | border-r border-sidebar-border | Detection methods, history logs |
| Content | bg-background     | —                     | Main image analysis, heatmap      |
| Results | bg-card           | border border-border   | Risk card, confidence bar         |
| Footer  | bg-card           | border-t border-border| Mitigation actions, download      |

## Spacing & Rhythm

2px grid baseline. Compact density (8px gutter minimum). Section gaps 24px. Cards 16px internal padding. No breathing room — every pixel intentional.

## Component Patterns

- Buttons: `bg-primary text-primary-foreground px-4 py-2 rounded-sm` — sharp corners, full opacity
- Risk Badge: `font-mono text-xs tracking-widest px-2 py-1` — High (red), Medium (orange), Low (green)
- Cards: `bg-card border border-border rounded-sm` — no shadow
- Progress: `bg-muted h-2` with gradient fill green → orange → red

## Motion

- Entrance: Cards fade-in on load (`animate-scan-fade 0.6s ease-out`)
- Hover: Buttons shift `translate-y-[-1px]` + text glow, links `text-secondary`
- Active Scan: Pulsing glow on risk indicator (`pulse-threat` infinite), heatmap overlay animates on reveal

## Constraints

- No rounded corners except where radii < 4px (sharp brutalism)
- Monospace for all numeric data, hashes, timestamps
- Risk indicators use only three colors (red/orange/green) — no gradients
- Heatmap uses CSS gradient (transparent → yellow → orange → red) overlaid on image canvas
- Terminal-style logs with monospace timestamp, SHA-256 hashes left-aligned

## Signature Detail

Pulsing threat-level badge with neon-green box-shadow glow on High Risk detections — draws eye to danger without overshadowing analysis interface.
