# Besties Companion

A calm, privacy-conscious companion app for people managing agoraphobia and related fears.

## Features

- Daily check-in
- Slow-breathing exercise
- 5-4-3-2-1 grounding exercise
- Small-step planning
- Temporary Socket.IO community chat

## Run locally

```powershell
npm install
npm start
```

Open http://localhost:3000.

The app does not store chat messages or personal data. The `/api/token` endpoint generates a temporary random identifier and does not authenticate the chat or verify identity.
