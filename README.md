# T2125 Home Office (Canada)

A calm, local-first calculator for Canadian sole proprietors and self-employed workers to estimate eligible **CRA Form T2125 Part 7** (business-use-of-home) deductions across rent, utilities, internet, and optional homeowner expenses — with one-click summary copy, CSV export, and printable worksheet.

> **Beta notice (`v001 · Beta`)**: Currently localized in Canada's two official languages (**English (Canada)** and **Français (Canada)**) for local calculation and verification. Full 18-language UI support will follow before removing the Beta label.
>
> **Disclaimer**: For local estimation only — not formal legal or tax advice. Calculations follow Canada Revenue Agency (CRA) Form T2125 Part 7 rules (Income Tax Act s. 18(12), 168-hour week proration). GST/HST registrants should enter amounts net of recoverable input tax credits (ITCs).

## What it calculates

- **Workspace ratio**: Business area ÷ Total home area (`sq ft` or `m²`, capped at 100%).
- **Room usage**:
  - **Dedicated room** (used solely for business): 100% time factor.
  - **Shared space**: Prorated by `hours per week ÷ 168`.
- **Period factor**: Prorates annual household bills by `months operated ÷ 12`.
- **Eligible expenses (CAD)**:
  - **Rent** (Part 7 · Line 7G Other)
  - **Utilities** (Heat, Hydro/Electricity, Water — Part 7 · 7A/7B)
  - **Internet**: Choose **Same %** (conservative workspace %) or **Custom %** (reasonable business-use %, Line 9220).
  - **Optional Homeowner & Detailed Lines**: Home insurance (7C), Maintenance & repairs (7D), Mortgage interest only (7E), Property taxes (7F).
- **Net business income cap (Line 9945)**: Optionally enter net business income before home office expenses to preview the claimable amount this year and any excess carried forward to future years.
- **Exports**: Copy plain-text summary, download UTF-8 CSV (`t2125-home-office-ca.csv`), or print / save as PDF via the built-in print worksheet layout.

## Privacy & offline use

- **100% local calculation**: All inputs and preferences stay in your browser (`localStorage`). Nothing is uploaded or encoded into URLs.
- **Offline HTML**: Use Ctrl+S, ⌘S, or **? → Download offline HTML** to save a standalone single-file copy that works offline (`file://`) and stays on that fixed version.
- **Page views**: On the official site (`https://peterkuo.github.io/ca-t2125-home/`), [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page views under `/ca-t2125-home/` without user input, URL parameters, or cookies.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

From `../webapp-kit`:

```sh
node tools/stability-lint.mjs ca-t2125-home --strict
node tools/stability-smoke.mjs ca-t2125-home
```

## Author and license

Written under the pen name **TaiOne** (sounds like Taiwan).

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
