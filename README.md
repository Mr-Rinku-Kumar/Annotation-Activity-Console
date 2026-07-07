# Annotation Activity Console

This project is a Next.js + React + Redux Toolkit console for browsing normalized annotation tasks, applying live WebSocket updates, and rendering streamed AI summaries safely.

## Requirements

- Node.js 18+ recommended
- The app expects the mock server on http://localhost:4000 and the WebSocket endpoint on ws://localhost:4000/ws

## Run locally

1. Install app dependencies:
   ```bash
   npm install
   ```
2. Start the mock server:
   ```bash
   cd mock-server
   npm install
   npm run mock
   ```
3. In a second terminal, start the Next.js app from the repo root:
   ```bash
   npm run dev
   ```
4. Open http://localhost:3000

## What the app supports

- Task list with filtering, search, sorting, and pagination
- Task detail panel with a streamed AI summary
- Live WebSocket updates for task status, assignment, and annotations
- IndexedDB-backed cache for initial task loading
- Safe rendering of streamed markdown content with sanitization

## Verification

Run the test suite:
```bash
npm test
```

Run a production build:
```bash
npm run build
```

