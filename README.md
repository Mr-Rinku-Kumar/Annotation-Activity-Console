# Annotation Activity Console

A Next.js + React + Redux Toolkit console for browsing normalized annotation tasks, applying live WebSocket updates, and rendering streamed AI summaries safely.

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ (tested on Node.js 22)
- npm or yarn

### Installation & Setup

```bash
# 1. Clone the repository
git clone https://github.com/Mr-Rinku-Kumar/Annotation-Activity-Console.git
cd Annotation-Activity-Console

# 2. Install app dependencies
npm install

# 3. Install mock server dependencies (in a separate terminal)
cd mock-server
npm install
Running the Application
bash
# Terminal 1: Start the mock server
cd mock-server
npm run mock
# → mock on http://localhost:4000 (ws://localhost:4000/ws)

# Terminal 2: Start the Next.js app (from project root)
npm run dev
# → http://localhost:3000
✨ Features
Core Functionality
Feature	Description
Task List	Browse tasks with filtering, search, sorting, and pagination
Real-Time Updates	Live WebSocket updates for status, assignments, annotations
AI Summaries	Streamed markdown summaries with incremental rendering
Client Caching	IndexedDB cache for fast initial load + server revalidation
Security
XSS Protection: All untrusted content sanitized with DOMPurify

Strict TypeScript: No any types, discriminated unions for safety

Safe Rendering: ReactMarkdown with custom components for additional security

Performance
Memoized Selectors: Efficient derived data with createSelector

Component Memoization: React.memo for optimal rendering

Lazy Loading: Dynamic imports for heavy components

🛠️ Tech Stack
Technology	Version	Purpose
Next.js	14.2.0	Framework (App Router)
React	18.2.0	UI Library
TypeScript	5.3.0	Type Safety (Strict Mode)
Redux Toolkit	2.2.0	State Management + Entity Adapter
Tailwind CSS	3.4.0	Styling
localforage	1.10.0	IndexedDB Caching
DOMPurify	3.0.6	XSS Sanitization
Jest	29.7.0	Testing Framework
React Testing Library	14.2.0	Component Testing
📁 Project Structure
text
annotation-console/
├── app/                          # Next.js App Router
│   ├── store/                    # Redux store, slices, selectors
│   │   ├── index.ts              # Store configuration
│   │   ├── tasksSlice.ts         # Tasks slice + thunks
│   │   └── selectors.ts          # Memoized selectors
│   ├── layout.tsx                # Root layout (Redux Provider)
│   ├── page.tsx                  # Main console page
│   ├── providers.tsx             # Redux provider wrapper
│   └── globals.css               # Global styles + animations
├── components/                   # Reusable UI components
│   ├── TaskDetail/               # Detail panel with streaming summary
│   │   └── index.tsx
│   ├── TaskFilters/              # Filtering and search UI
│   │   └── index.tsx
│   ├── TaskList/                 # Task table with pagination
│   │   └── index.tsx
│   └── TaskTicker.tsx (fixed)    # Fixed buggy component
├── hooks/                        # Custom React hooks
│   ├── useSummaryStream.ts       # SSE connection for AI summaries
│   └── useTaskFeed.ts            # WebSocket connection for real-time
├── lib/                          # Utility functions
│   ├── cache.ts                  # IndexedDB operations
│   ├── normalize.ts              # Data normalization pipeline
│   └── sanitize.ts               # XSS sanitization logic
├── mock-server/                  # Standalone mock server
│   ├── server.js                 # REST, WebSocket, SSE endpoints
│   └── package.json
├── tests/                        # Test files
│   ├── normalize.test.ts         # Normalization unit tests
│   └── taskFlow.test.tsx         # Integration tests
├── types/                        # TypeScript type definitions
│   └── task.ts                   # Task types + discriminated union
├── .env.local                    # Environment variables
├── DECISIONS.md                  # Architectural decisions (Part 3)
└── README.md                     # This file
🔧 Configuration
Environment Variables
Create .env.local:

env
NEXT_PUBLIC_API_URL=http://localhost:4000
NEXT_PUBLIC_WS_URL=ws://localhost:4000/ws
Mock Server Details
The mock server runs on http://localhost:4000 and provides:

Endpoint	Method	Description
/api/tasks	GET	Paginated tasks with messy data
/api/tasks/:id	GET	Single task
/api/tasks/:id/summary	GET	Streamed markdown (SSE)
/ws	WebSocket	Real-time events
Mock Server Features:

137 tasks with mixed data types (intentional inconsistencies)

Slow responses (1200ms on every 3rd page)

WebSocket events every 2 seconds

Untrusted content in summaries (XSS payloads)

🧪 Testing
Run Tests
bash
# Run all tests
npm test

# Run in watch mode
npm test -- --watch

# Run with coverage
npm test -- --coverage
Test Coverage
Normalization Tests (normalize.test.ts)

Handles messy data (mixed casing, types, formats)

Edge cases (null, undefined, unknown)

Type safety

Integration Tests (taskFlow.test.tsx)

Filtering updates visible rows

Task selection opens detail

Redux state updates

Component interactions

📋 Available Scripts
Command	Description
npm run dev	Start Next.js dev server (Turbopack)
npm run build	Build for production
npm start	Run production build
npm run lint	Run ESLint
npm test	Run Jest tests
npm run mock	Start mock server (from mock-server/)
🎯 Implementation Highlights
Data Normalization
typescript
// Handles messy API data
const raw = {
  status: "InProgress",          // Mixed casing
  annotationCount: "5",          // String or number
  updatedAt: "2024-01-01",       // ISO or epoch
  assignee: null                 // Nullable
}

// Normalized to clean internal model
const normalized = {
  status: "in_progress",
  annotationCount: 5,
  updatedAt: 1704067200000,
  assignee: null
}
Real-Time Updates
typescript
// WebSocket events dispatched to Redux
ws.onmessage = (event) => {
  const data = JSON.parse(event.data);
  switch(data.kind) {
    case 'task.updated':
      dispatch(taskUpdated(data.payload));
      break;
    case 'task.assigned':
      dispatch(taskAssigned(data.payload));
      break;
  }
}
Secure Streaming
typescript
// Markdown sanitized before rendering
const sanitized = DOMPurify.sanitize(html, {
  ALLOWED_TAGS: ['p', 'strong', 'code', ...],
  FORBID_TAGS: ['script', 'style'],
  FORBID_ATTR: ['onerror', 'onload']
});
📝 Assignment Requirements Checklist
Part 1: Build (70%)
Type the API with discriminated unions

Normalize.ts for messy data

Redux Toolkit with entity adapter

Memoized selectors

Custom WebSocket hook with reconnection

UI: list with sort, filter, search, pagination

Detail panel for selected task

Loading, error, empty states

Streamed AI summary with markdown

XSS sanitization with DOMPurify

IndexedDB caching with localforage

Tests: normalizer, selector, component

Part 2: Bug Hunt (15%)
Fixed TaskTicker.tsx bugs (5+ bugs found)

Documented in DECISIONS.md

Part 3: Decisions (15%)
Key decisions and tradeoffs

Markdown sanitization details

IndexedDB caching strategy

Messy data handling

Future improvements

AI usage verification

🐛 Known Issues & Limitations
WebSocket Reconnection: Messages sent during reconnection are lost (revalidate on page load mitigates)

No Offline Support: IndexedDB caches tasks, but app still requires network for fresh data

Mobile Responsiveness: Works but could be further optimized for touch interactions

🚀 Future Enhancements
Optimistic Updates: "Assign to Me" with rollback on failure

Summary Caching: Cache streamed summaries in IndexedDB

Virtualization: For lists > 500 items

Visualization: Tasks per status chart with Recharts

Error Boundary: Graceful component-level error handling

E2E Tests: Cypress/Playwright for full user flows

Accessibility: ARIA labels, keyboard navigation

👤 Author
Rinku Kumar

GitHub: Mr-Rinku-Kumar

🙏 Acknowledgments
Predusk Technology Pvt. Ltd. for the assignment

Next.js, Redux Toolkit, and React teams

📄 License
For demonstration purposes only.

Built with ❤️ and TypeScript