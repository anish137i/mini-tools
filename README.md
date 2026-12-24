# Welcome to your Mini Tools app 👋

This **Mini Tools** project created with [Expo](https://expo.dev)

## Features

Mini Tools bundles everyday calculators built with React Native / Expo:

- **GST Calculator** — Quick GST add/remove calculations
- **EMI Calculator** — Loan EMI summary with automatic **Smart Suggestion Cards** for tenure reduction:
  1. **Monthly Round-Up (*Lowest Effort*):** Rounds `baseEmi` up to the nearest ₹1,000 (if the difference is less than ₹200, rounds up to the next ₹1,000) and pays that extra amount every month.
  2. **1 Extra EMI / Year (*Bonus Strategy*):** Adds `1 × baseEmi` directly toward principal every 12th month (`month % 12 === 0`).
  3. **5% Annual Step-Up (*Salary Growth*):** Increases the recurring monthly EMI by 5% after every 12 months (`currentEmi *= 1.05`).
- **Compound Interest Calculator** — Growth projections over time
- **BMI Calculator** — Body Mass Index calculation

### EMI Simulation Assumptions & Formatting

- All currency values use Indian numbering (`en-IN` locale, e.g., `₹1,25,000`).
- All 3 suggestion strategies run month-by-month against the baseline amortization schedule assuming extra payments reduce **loan tenure** (not EMI).
- Annual strategies (1 Extra EMI / Year and 5% Annual Step-Up) are hidden when loan tenure is under 12 months, and any strategy with no months saved is omitted cleanly.
- The simulation loop is capped at 600 months to prevent infinite loops on invalid inputs.
- Savings estimates exclude lender-specific prepayment charges (which typically apply to fixed-rate loans).

## Get started
0. Create Env

```bash
cp example.env .env
```

1. Install dependencies

   ```bash
   npx expo install
   ```

2. Start dev app

   ```bash
   npx expo start
   ```

## Build for Android

#### check if EAS not installed 

```bash
npx eas -v


```

#### Install EAS
```bash
npm i -g eas-cli

```

#### Check is EAS is login
```bash

npx eas whoami

```

#### Login in EAS (Use Google)

```bash

npx eas login

```

#### Build Android for AAp

```bash
npx eas build --platform android

```
