# AI Account Health Dashboard

A sector-adaptive customer health scoring tool for account managers and CSMs, built to demonstrate how AI can be layered on top of rule-based business logic — not replace it.

## What it does

- Tracks a fictional portfolio of accounts across three tech sectors: **Fintech/Payments**, **SaaS Product**, and **Enterprise IT/ITSM**.
- Calculates a 0–100 health score per account using a transparent, weighted formula — the weights are chosen per sector based on what actually predicts churn in that business (e.g. payment authorization rate in fintech, feature adoption in SaaS, SLA compliance in ITSM).
- Generates a live AI executive summary and recommended next action per account via the Claude API, grounded in that account's real metrics and notes.

## Why rule-based scoring + AI insight, not AI scoring

The health score itself is calculated with an explicit, auditable formula — the same approach real customer success platforms (Gainsight, ChurnZero) use. The AI is used only for the qualitative layer: turning structured data into a clear, readable summary and a concrete next step. This mirrors how AI is actually deployed in production CS tooling: augmenting judgment, not replacing the underlying logic.

## Tech

- React + Vite
- Anthropic Claude API for live insight generation
- No backend — all account data is fictional and stored client-side for demo purposes

## Note on the live AI feature

The "Generate insight" button calls the Anthropic API directly from the browser. This works when embedded in Claude.ai (which proxies the request). In a standalone deployment, the call will not have API access, so the app gracefully falls back to a pre-written example insight, clearly labeled as such, so the demo remains fully functional.

## Run locally

```bash
npm install
npm run dev
```

---

*All account names, companies, and figures in this project are fictional, created for portfolio demonstration purposes.*
