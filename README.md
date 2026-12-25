# SafeMind

A safe place to talk through an incident and turn it into a signed record. Built at the Lagos Impact Hackathon 2025 (SDG 16).

- **Guardian AI**: a companion that listens, suggests writing a report, and points to emergency help when someone is in danger. Replies come from Google Gemini.
- **Signed reports**: the report text and a SHA-256 fingerprint of the evidence are signed with the reporter's wallet and downloaded as a file.
- **SOS button**: one tap to emergency numbers from every page. No wallet needed.

## What it does not do yet

Reports are not stored, sent to an agency, or written to a blockchain. The agency view shows sample data.

## Run it

```bash
npm install
cp .env.example .env
npx vercel dev   # app and the /api/chat function
```

`npm run dev` runs the interface alone, without chat replies.

| Variable | Where | Purpose |
| --- | --- | --- |
| `GEMINI_API_KEY` | Server only | Guardian AI replies |
| `VITE_WALLETCONNECT_PROJECT_ID` | Public | Mobile wallet connections |

## Stack

React, TypeScript, Vite, Tailwind CSS, wagmi, RainbowKit, and one Vercel function.
