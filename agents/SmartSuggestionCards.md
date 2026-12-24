### Task: Add "Smart Suggestion Cards" for EMI Tenure Reduction & Update Project Docs

Analyze the existing codebase (components, EMI calculation logic, and any agent/project `.md` files) and implement **3 automatic Smart Suggestion Cards** rendered directly below the EMI calculation result.

---

#### 1. Calculation Logic Requirements
Create or extend the loan simulation utility (e.g., `simulateLoan` / amortization helper) using the current loan inputs (`principal`, `annualRate`, `tenureMonths`, `baseEmi`). Run all simulations against the baseline schedule assuming extra payments reduce **tenure** (not EMI).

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