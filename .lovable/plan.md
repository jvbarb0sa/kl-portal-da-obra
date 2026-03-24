

## Audio Recording Fix Plan

### Problem Analysis

There are two likely issues causing the audio error:

1. **`getUserMedia` permission denied or not available** — on mobile browsers or certain contexts, the permission prompt may fail silently. The current `catch` block just calls `onCancel()` without any user feedback, so the user sees the recording UI flash and disappear with no explanation.

2. **`MediaRecorder` `onstop` race condition** — In `handleConfirm`, the code reassigns `recorder.onstop` to create the blob and call `onRecorded`. But if the recorder was already stopped (e.g., by the cleanup function or a timing issue), the new `onstop` never fires and the blob is never sent.

3. **No error handling on the insert** — `handleSendAudio` in `InternalChat.tsx` does `await supabase.from('messages').insert(...)` but never checks the result for errors, so failures are silent.

### Changes

#### 1. Fix `AudioRecorder.tsx` — Robust recording and error feedback

- Add a toast/alert when `getUserMedia` fails (permission denied, no mic) instead of silently cancelling
- Fix the `handleConfirm` flow: use `requestData()` before stopping, and handle the case where the recorder is already inactive by building the blob from existing chunks
- Add `timeslice` to `recorder.start(1000)` so chunks accumulate continuously rather than only on stop

#### 2. Fix `InternalChat.tsx` — Error handling for audio upload and insert

- Add error checking on the `messages.insert()` call
- Show a toast on upload or insert failure so the user knows what went wrong

#### 3. Minor: Content type header for upload

- Pass `{ contentType: 'audio/webm' }` to the storage upload call to ensure the file is stored with the correct MIME type (some browsers may not set it automatically from the Blob)

### Files to modify

- `src/components/chat/AudioRecorder.tsx` — fix recording lifecycle, add error feedback
- `src/pages/internal/InternalChat.tsx` — add error handling with toast on audio send failure

