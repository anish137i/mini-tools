### Task: Add "Smart Suggestion Cards" for EMI Tenure Reduction & Update Project Docs

Analyze the existing codebase (components, EMI calculation logic, and any agent/project `.md` files) and implement **3 automatic Smart Suggestion Cards** rendered directly below the EMI calculation result.

---

#### 1. Calculation Logic Requirements
Create or extend the emi.tsx using the current loan inputs (`principal`, `annualRate`, `tenureMonths`, `baseEmi`). Run all simulations against the baseline schedule assuming extra payments reduce **tenure** (not EMI).

Automatically compute these 3 preset strategies:
1. **Card 1 — Monthly Top-Up (Round-Up):**
   - Calculate `extraMonthly` by rounding `baseEmi` up to the nearest ₹1,000 (if the difference is less than ₹200, round up to the next ₹1,000 or use a minimum top-up of 5% of `baseEmi` rounded to nearest ₹500).
   - Display: **"Save X years Y months by paying ₹Z more/month"** + total interest saved (`₹...`).
2. **Card 2 — 1 Extra EMI Per Year:**
   - Simulate adding `1 × baseEmi` directly to the principal every 12th month (`month % 12 === 0`).
   - Display: **"Save A years B months with 1 extra EMI/year"** + total interest saved (`₹...`).
3. **Card 3 — 5% Annual Step-Up:**
   - Simulate increasing `currentEmi` by 5% every 12 months (`currentEmi *= 1.05`).
   - Display: **"Save C years D months with a 5% annual step-up"** + total interest saved (`₹...`).

**Edge cases to handle:**
- If `monthsSaved <= 0` or loan tenure is already very short (e.g., < 12 months for Card 2/3), gracefully hide or disable the card instead of showing "0 years saved".
- Cap the simulation loop (e.g., 600 months) to prevent infinite loops on invalid/zero inputs.
- Format currency using Indian numbering (`en-IN` locale, e.g., `₹1,25,000`).
- Omit "0 years" or "0 months" cleanly in the display string (e.g., show "Save 8 months" instead of "Save 0 years 8 months").

---

#### 2. UI / UX Requirements
- Place a responsive 3-column card grid (stacking cleanly on mobile) directly below the primary EMI result summary.
- Match the existing design system, Tailwind/CSS classes, color tokens, and typography in the project.
- Each card should include:
  - Strategy title / badge (e.g., *Lowest Effort*, *Bonus Strategy*, *Salary Growth*)
  - Headline showing **Time Saved** (`Save X yrs Y mos`)
  - Secondary line showing **Interest Saved** (`Save ₹... in interest`)
  - Brief action detail (e.g., `New EMI: ₹...` or `Extra ₹.../yr`)
  - Optional: Clicking a card should apply/preview that strategy in the calculator or show a subtle active state.
- Add a concise footnote below the cards reminding users that savings assume extra payments go toward **tenure reduction** and exclude any lender-specific prepayment charges (which typically apply to fixed-rate loans).

---

#### 3. Update Agent & Project `.md` Files
After implementing and verifying the feature, locate all existing `.md` files in the project (such as `README.md`, `AGENT.md`, `AGENTS.md`, `ARCHITECTURE.md`, or any docs under `/docs`) and update them accurately:
- **Agent instruction files (`AGENT.md` / `AGENTS.md` / `.agent/*`):** Document the new Smart Suggestion Cards feature, the simulation utility file path, its function signature, edge-case rules, and UI conventions so future agent runs maintain consistency.
- **Project documentation (`README.md` / feature docs):** Add the 3 tenure-reduction strategies under Features and briefly note the formulas/assumptions (Indian locale formatting, tenure reduction vs. EMI reduction).
- Do not overwrite unrelated sections or create redundant `.md` files if existing ones already cover that scope.

---

#### 4. Verification
- Verify calculations with sample values (e.g., ₹27,00,000 principal, 10.5% p.a., 20-year tenure) to confirm accurate months and interest saved.
- Run the project's lint/type-check/build command to ensure zero TypeScript or rendering errors.
- Summarize the files created/modified and the exact `.md` files updated.

---

## Implementation Reference

> Maintained for future agent runs to keep EMI simulation logic and UI conventions consistent.

### File Paths & Exports

- **Simulation utility:** `utils/loanSimulation.ts`
  - Constant: `MAX_SIMULATION_MONTHS = 600`
  - Types: `SmartStrategyId`, `SimulateLoanInput`, `LoanSimulationResult`, `SmartSuggestion`
  - Functions:
    - `formatCurrencyINR(value: number): string` — Rounds and formats using `en-IN` locale with `₹` prefix (`₹1,25,000`).
    - `formatDuration(totalMonths: number, compact?: boolean): string` — Formats months into years/months, omitting zero years or zero months (`"8 months"`, `"2 years"`, `"3 years 4 months"`).
    - `calculateMonthlyTopUp(baseEmi: number): { targetEmi: number; extraMonthly: number }` — Rounds `baseEmi` up to the nearest ₹1,000; if `targetEmi - baseEmi < 200`, adds another ₹1,000.
    - `simulateLoan(input: SimulateLoanInput): LoanSimulationResult` — Month-by-month amortization loop reducing **tenure** (not EMI). Supports `extraMonthly`, `extraEmiEvery12Months` (`month % 12 === 0`), and `annualStepUpRate` (applied starting month 13 via `month > 1 && (month - 1) % 12 === 0`). Loop capped at `min(maxMonths, 600)`.
    - `buildSmartSuggestions(params: { principal: number; annualRate: number; tenureMonths: number; baseEmi: number }): SmartSuggestion[]` — Runs baseline and 3 preset strategies and returns only suggestions with meaningful savings.
- **UI component:** `components/SmartSuggestionCards.tsx`
  - Exports `SmartSuggestionCards` and `SmartSuggestionCardsProps` (`suggestions`, `selectedId`, `onSelect`).
- **Screen integration:** `app/emi.tsx`
  - Sanitizes commas from numeric inputs (`replace(/,/g, '')`), computes integer `tenureMonths = Math.round(years * 12)`, memoizes `suggestions` via `buildSmartSuggestions`, supports tap-to-preview in the `EMI Summary` `ResultCard`, and resets selection if inputs change or hide the active strategy.

### Edge-Case Rules

1. Invalid, zero, or negative inputs return `{ months: 0, totalInterest: 0, totalPaid: 0, remainingBalance: 0, capped: false }` or `[]` without looping infinitely.
2. Simulation loop is always capped at `MAX_SIMULATION_MONTHS` (600 months).
3. Annual strategies (`extra-emi-yearly` and `annual-step-up`) are skipped when `Math.round(tenureMonths) < 12`.
4. Any strategy with `monthsSaved <= 0` or `capped === true` is omitted cleanly (never renders "0 years saved").
5. Durations omit zero units (e.g., `"Save 8 months"`, not `"Save 0 years 8 months"`).
6. Final payment is capped at `balance + interest` so balance never goes negative.

### UI & Styling Conventions

- Uses React Native `StyleSheet` and tokens from `constants/theme.ts` (`Theme.colors`, `Theme.spacing`, `Theme.borderRadius`, `Theme.shadows`) plus `Ionicons` from `@expo/vector-icons` (no Tailwind/NativeWind).
- Responsive layout via `useWindowDimensions()`: 3-column row when `width >= 768`, stacked single column on mobile (`width < 768`).
- Strategy accent tokens: Monthly Round-Up (`Theme.colors.primary`), 1 Extra EMI / Year (`Theme.colors.secondary`), 5% Annual Step-Up (`Theme.colors.success`).
- Clicking a card toggles preview mode in the primary `ResultCard` and shows a subtle tinted active border/background with an `"Applied"` indicator and `"Reset preview"` link.
- Footnote directly below the grid states that savings assume extra payments go toward **tenure reduction** and exclude lender-specific prepayment charges (typically fixed-rate loans).
