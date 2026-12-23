# CI/CD Practice — Static Math App

> **Note:** This is a practice and test project created to apply and solidify my knowledge of CI/CD workflows, automated testing, and cloud deployment.

## Goal

The focus of this repository is the **deployment pipeline**, not app complexity. The project pairs a minimal static website with an automated GitHub Actions workflow that verifies core logic before anything goes live.

### Planned Workflow
1. **Static Website:** A lightweight web page displaying a greeting and a basic calculator (`public/index.html`) with calculation logic decoupled from the DOM (`public/math.js`).
2. **Automated Testing (CI):** Unit tests written with Node.js's built-in test runner (`node:test`) to verify arithmetic operations and edge cases (like division by zero) without external dependencies.
3. **Conditional Deployment (CD):** A GitHub Actions pipeline triggered on `push`:
   - Runs `npm test`.
   - Blocks deployment if any test fails.
   - Automatically deploys the `public/` directory to **Cloudflare Pages** only when all tests pass.

## Project Structure

```text
.
├── .github/
│   └── workflows/     # GitHub Actions CI/CD pipeline (coming next)
├── public/
│   ├── index.html     # Static frontend
│   └── math.js        # Pure math logic (ES Module)
├── math.test.js       # Node.js unit tests
├── package.json
└── README.md
```

## Running Locally

**Requirements:** Node.js 18+

Run the unit tests:
bash
npm test


Preview the site locally (required for ES Modules):
bash
npx serve public
