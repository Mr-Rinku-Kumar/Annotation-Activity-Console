# Frontend Developer Assessment - Decisions

This document covers the key architectural decisions, tradeoffs, and implementation strategies for the Annotation Activity Console. It addresses all the required sections from Part 3 of the assignment.

---

## 1. Key Decisions & Tradeoffs

### RTK Query vs Thunks

**Decision:** Used `createAsyncThunk` over RTK Query.

**Rationale:**
- The application requires a "cache-first, revalidate-second" strategy with IndexedDB
- Thunks provide fine-grained control over the data fetching lifecycle
- Easier to implement custom caching logic and error handling
- More transparent data flow for debugging and interviews

**Tradeoff:** More manual state management code compared to RTK Query's auto-caching, but clearer visibility into the data path.

### Normalization Approach

**Decision:** Implemented a dedicated normalization pipeline in `lib/normalize.ts`.

**Approach:**
1. Each field is validated and transformed independently
2. Unknown values map to `'unknown'` rather than throwing errors
3. Discriminated union for task types (`type Task = ImageTask | AudioTask | ...`)
4. Normalized status enum (`type TaskStatus = 'todo' | 'in_progress' | ...`)

**Why:** The mock server intentionally sends inconsistent data (mixed casing, types, formats). Centralizing normalization ensures the rest of the application works with predictable, typed data.

**Tradeoff:** More initial code, but prevents runtime crashes from malformed data.

### Real-Time Merge Strategy

**Decision:** WebSocket events are dispatched directly to Redux, which updates the normalized state.

**Strategy:**
- Events check if the task exists in state before updating
- If task exists → update it (status, assignee, annotation count)
- If task doesn't exist → ignore (it's on another page)
- Reconnection attempts with exponential backoff

**Why:** Prevents errors from events about tasks not loaded in current view. The reconnection logic ensures the app stays connected after network interruptions.

**Tradeoff:** Messages during reconnection are lost, but we mitigate by revalidating on page load.

### Typing the Messy Data

**Decision:** Used TypeScript discriminated unions with strict type guards.

```typescript
// Discriminated union pattern
type Task = ImageTask | AudioTask | TextTask | VideoTask | UnknownTask;

// Type guard for narrowing
function normalizeTask(raw: RawTask): Task {
  const type = normalizeType(raw.type);
  // ... validation
  return { ...base, type } as Task;
}
Tradeoff: More verbose types, but complete type safety with no any usage.

2. Secure Markdown Rendering
Sanitization Strategy
Location: lib/sanitize.ts → called before rendering in TaskDetail.

Implementation:

typescript
export function sanitizeHtml(html: string): string {
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: ['p', 'strong', 'em', 'code', 'pre', 'h1', 'h2', 'h3', 'ul', 'ol', 'li', 'blockquote', 'a', 'img'],
    FORBID_TAGS: ['script', 'style', 'iframe', 'object', 'embed'],
    FORBID_ATTR: ['onerror', 'onload', 'onclick', 'onmouseover', 'onfocus'],
  });
}
Why This Is Safe:

DOMPurify removes dangerous tags (<script>) and attributes (onerror=)

ReactMarkdown components are overridden for img and a tags

The sanitized HTML is then passed to react-markdown which renders it safely

No dangerouslySetInnerHTML is used

Security Chain:

text
Untrusted Stream → Sanitize (DOMPurify) → ReactMarkdown → Safe DOM
3. IndexedDB Caching Approach
What We Cache
Task list items (for the current page)

Pagination metadata (page, pageSize, total)

Cache timestamp for freshness tracking

When We Revalidate
On every page load: Show cached data immediately, then fetch fresh data

On filter change: Clear cache and fetch new data

On manual refresh: Force revalidation

Avoiding Stale Data Bugs
Strategy:

Show cached data with a "loading" indicator overlay

Always fetch fresh data from server after cache load

Cache is updated with fresh data after successful fetch

WebSocket events keep displayed data up-to-date

Implementation:

typescript
// Page load flow
const cached = await getCachedTasks();
if (cached) {
  // Show cached data immediately
  dispatch(setTasks(cached));
}
// Always revalidate
const fresh = await dispatch(fetchTasks()).unwrap();
await cacheTasks(fresh);
Tradeoff: Users see cached data briefly, but get fresh data within 200-1200ms.

4. Messy & Edge Data Handling
What We Handled
Issue	Handling
Mixed status casing ("InProgress" vs "in_progress")	Normalized to lowercase
String annotation counts ("5" vs 5)	Parsed to number, default 0
Mixed timestamp formats	Normalized to epoch milliseconds
Unknown task types ("video" not in types)	Mapped to 'unknown'
Null assignees	Displayed as "Unassigned"
WebSocket events for unloaded tasks	Ignored gracefully
Slow responses (1200ms delay)	Loading states with spinners
Stream errors	Error boundary with retry
What We Deliberately Didn't Handle
Offline support: The app requires network for fresh data

Message queuing: Lost WebSocket messages during reconnection

Automatic retry for failed fetches: User-initiated retry instead

Data versioning: No conflict resolution for stale data

Why: These were out of scope for the two-day assignment and would introduce complexity without significant user value.

5. Future Improvements
With more time, I would implement:

Optimistic Updates: "Assign to Me" action with rollback

Summary Caching: Cache streamed summaries in IndexedDB

Virtualization: For lists > 500 items

redux-persist: For filter and UI state persistence

Metrics Chart: Tasks per status visualization

Error Boundaries: Graceful component-level error handling

E2E Tests: Cypress/Playwright for full user flows

Accessibility: ARIA labels, keyboard navigation

6. Bug Hunt: TaskTicker.tsx Issues
Bug 1: Stale Closure in setTick
Root Cause: setTick(tick + 1) captures the tick value from the initial render. Even as tick updates, the interval callback never sees the new value.

Fix: Use functional update: setTick(t => t + 1)

Bug 2: Direct Array Mutation
Root Cause: prev.push(t) mutates the previous state array directly, which can cause React to miss updates.

Fix: Return a new array: [...prev, t]

Bug 3: In-Place Sort Mutating State
Root Cause: tasks.sort() mutates the original array and doesn't trigger a re-render.

Fix: Create a new sorted array: [...tasks].sort(...)

Bug 4: Index as Key Prop
Root Cause: key={i} uses the array index, which causes incorrect re-rendering when items are added/removed.

Fix: Use stable identifier: key={t.id}

Additional Bugs Found:
Bug 5: No AbortController for fetch requests → potential memory leaks and race conditions
Bug 6: No error handling for failed fetches → silent failures
Bug 7: No loading state → empty UI during fetch

7. AI Usage & Verification
What AI Was Used For
Generating initial component structure and boilerplate

Drafting TypeScript type definitions

Creating test boilerplate

Suggesting DOMPurify configuration

How AI Output Was Verified
Manual Testing: Every feature was tested with edge cases

TypeScript Strict Mode: Ensured no any types slipped through

Unit Tests: Normalizer, selectors, component interactions

Step-by-Step Debugging: Data flow traced for WebSocket and SSE

Code Review: Each AI-generated section was reviewed and modified where needed

Key Principle: AI is a productivity tool, not a replacement for understanding. Every line of code was reviewed, understood, and justified.

8. Summary
The architecture balances robustness, security, and developer experience:

Normalization ensures data integrity

WebSocket provides real-time updates

DOMPurify protects against XSS

IndexedDB enables fast initial load

TypeScript guarantees type safety

The decisions prioritize correctness and reliability over flashy features, aligning with the assignment's emphasis on the data path and reasoning.