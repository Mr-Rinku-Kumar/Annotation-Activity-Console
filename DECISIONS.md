# Frontend Developer Assessment - Decisions

## Key decisions

- I used Redux Toolkit with an entity adapter for task state because the UI needs frequent incremental updates from the live feed and the adapter makes those updates predictable and efficient.
- I chose thunks over RTK Query because the app needs explicit cached-first behavior and background revalidation, which is easier to control with custom async logic.
- The data layer normalizes hostile backend payloads into a strict internal model so the UI can rely on stable types, even when the server returns mixed casing, stringified counts, mixed timestamps, null assignees, or unknown task types.

## Safe streamed markdown rendering

- The streamed summary is rendered with React Markdown, but untrusted HTML is sanitized before it reaches the renderer.
- The sanitization boundary lives in [lib/sanitize.ts](lib/sanitize.ts), where DOMPurify removes dangerous tags and attributes such as scripts, styles, iframes, and inline event handlers while preserving safe markdown formatting.
- The stream is also cancellable via an `AbortController`, so switching tasks mid-stream does not leave stale content behind.

## IndexedDB caching approach

- The app caches the most recent task page in IndexedDB so the UI can show data immediately on reload and then revalidate from the server in the background.
- Only the task list and pagination metadata are cached, not the full UI state, because the task feed and filters can change independently and the server remains the source of truth.

## Messy data and edge cases handled

- Mixed status casing and misspellings are normalized to the internal enum.
- Mixed timestamp formats and string-based annotation counts are coerced into numbers.
- Null or malformed assignee payloads become `null` instead of breaking the UI.
- Unknown task types are preserved as the `unknown` branch.
- The UI uses the mock server pagination metadata and resets to the first page when filters change.

## TaskTicker fixes

- The interval state update used a stale closure; it now uses a functional state update.
- The component was mutating arrays in place and using array indexes as keys; it now creates a new array and uses stable task IDs as keys.
- The fetch path could race across selection changes; it now uses an abortable request and ignores stale results.
- The empty state and relative time formatting are now handled explicitly.

## What I would do next with more time

- Add optimistic assignment actions with rollback.
- Cache streamed summaries in IndexedDB for instant revisit.
- Add a small task-status chart and richer empty/error states.

## Verification

- I verified the implementation by running the Jest suite and the production build.
- The local mock server is required for live updates and streamed summaries.
