# Shift — Design & Engineering Specification (Group 44)

## Product Summary
Shift is a proactive commute companion for University of Birmingham (Edgbaston campus) students:
"Getting to campus reliably, and making the greener way the easy way."

## Core HCI Requirements (Derived from Survey n=25, Interviews P1–P4, Paper Test n=5)
1. Proactive first: Starts from a lock-screen notification, never by asking the user to open the app.
2. Intervenes, not just informs: Every alert includes direct one-tap action buttons ("Start route", "Book Lime", "Snooze 5 min", "Already left", "Not today").
3. Reason first: State the cause before the suggestion (e.g. "Bus 63 is 8 min late" or "Your 08:41 train is cancelled").
4. Time & convenience first, green as an equal: Environment ranked 8th of 8 (journey time 1st). Rank options by arrival time; show CO₂ as a subtle secondary note or last table column. Never guilt-trip or preach.
5. No points, streaks, or leaderboards: Rejected in concept and paper testing ("felt like homework").
6. No maps inside alerts: Rejected in paper testing (4/5 found lock-screen maps unreadable).
7. Nudge budget: User-configurable 0–3 alerts/day (default 2). Silent when the usual journey is unaffected.
8. Plain language & consistent terminology: Always use "journey" (never "trip"). Never expose technical terms like "GBFS" or "API" in user-facing UI (use "Live bus, train and Lime availability").
9. Data freshness: Display live update timestamps on disruptions (e.g. "Live delay · updated 1 min ago").

## Visual Design System
- Font: Plus Jakarta Sans (Google Fonts) — single typeface across the entire app.
- Primary Accent: Deep Forest Green `#154334` (hover `#0F3227`)
- Lock Screen Background: Deep Pine `#0D231B`
- Soft Mint Badge / Tint: `#E6F0EC` with text `#154334`
- Warning / Weather Amber: Border `#D98218`, badge fill `#FCE8C5`, text `#7A4300`
- App Canvas: Off-white `#F7F8F5`
- Card Surface: `#FFFFFF` with `1px solid #D6DDD9`, `rounded-2xl` (`16px`)
- Primary Text: `#111815` (>14:1 contrast)
- Secondary Text: `#4A5550` (>7:1 contrast; never use low-contrast grey)

## Accessibility (WCAG 2.2 AA — NFR4)
- In-app body text minimum `16px` (`text-base`). Badges minimum `14px`.
- Text contrast >= 4.5:1 across all light and dark surfaces.
- Minimum touch target `44px x 44px` (`min-h-[44px] min-w-[44px]`) on every interactive element.
- Never use colour alone to communicate state: pair icons with visible text labels (`WALK`, `RAIL`, `LIME`, `BUS`, `On time`, `10 min late`).
- Full keyboard accessibility, visible focus outlines, and semantic ARIA labels.

## Local UoB Commute Data
- Destination: Arts Building, LR3 (University of Birmingham, Edgbaston)
- Home areas: Selly Oak (B29), Aston, Kings Heath
- Modes:
  - Walk via Bournbrook: 24 min, free, 0 kg CO₂
  - Train (1 stop Selly Oak -> University): 17 min, £3.10, 0.07 kg CO₂
  - Lime e-bike (bay 2 min away at Bournbrook): 12 min, £2.10, 0.03 kg CO₂
  - Bus 63 (Bristol Road): 21 min, £2.00, 0.09 kg CO₂
  - Taxi: 11 min, £7.80, 0.5 kg CO₂