

# Chat Enhancement Plan — Reference-Inspired Features

Based on the uploaded reference images (Clinic Up chat), this plan adds 6 features to the existing chat module: Reply to messages, Emoji reactions, Improved empty state, Pin messages, Audio recording, and Multi-file attachments.

---

## 1. Database Changes

**New table: `message_reactions`**
- `id` (uuid, PK)
- `message_id` (uuid, FK to messages)
- `user_id` (uuid)
- `emoji` (text) — e.g. "👍", "😂", "❤️"
- `created_at` (timestamptz)
- Unique constraint on (message_id, user_id, emoji)
- RLS: authenticated members of the conversation can read/insert/delete own

**Add column to `messages` table:**
- `reply_to_id` (uuid, nullable, FK to messages) — for reply threading

**Add column to `messages` table:**
- `is_pinned` (boolean, default false)

**Add `audio` to `message_type` enum** — for voice messages

**Enable realtime on `message_reactions`:**
```sql
ALTER PUBLICATION supabase_realtime ADD TABLE public.message_reactions;
```

---

## 2. Reply to Messages

**Files:** `MessageBubble.tsx`, `ChatArea.tsx`, `ChatInput.tsx`, `useChatData.ts`

- The existing hover toolbar already has a Reply button (non-functional). Wire it up.
- `ChatArea` gets a `replyingTo` state. When user clicks Reply on a message, set it.
- `ChatInput` receives an optional `replyingTo` prop — shows a compact preview bar above the textarea with the quoted message content and an X to cancel.
- On send, include `reply_to_id` in the message insert.
- `MessageBubble` renders a reply quote block above the bubble content when `reply_to_id` is present (fetched via a lookup map passed from ChatArea).

---

## 3. Emoji Reactions

**Files:** `MessageBubble.tsx`, `useChatData.ts` (new reaction hooks)

- The hover toolbar Smile button opens an emoji quick-picker (6 common emojis + "+" for more): 👍 😂 😮 ❤️ 🎉 ✅
- Clicking an emoji inserts into `message_reactions` (or removes if already reacted).
- Below each message bubble, render a row of reaction pills showing emoji + count. Clicking a pill toggles the user's reaction.
- Fetch reactions alongside messages in `useChatMessages` using a join/separate query.

---

## 4. Pin Messages in Conversation

**Files:** `MessageBubble.tsx`, `ChatArea.tsx`, `ChatInfoPanel.tsx`, `useChatData.ts`

- The hover toolbar Pin button toggles `is_pinned` on the message.
- `ChatArea` header gets a Pin icon button (like reference) that opens a dropdown/panel showing pinned messages for the conversation.
- `ChatInfoPanel` details tab shows pinned messages section.

---

## 5. Audio Recording

**Files:** `ChatInput.tsx`, `useChatData.ts`

- Add a Microphone button to ChatInput (beside the Send button, like the reference).
- Uses `MediaRecorder` API to record audio.
- While recording: replace input area with a recording UI showing elapsed time, waveform animation, cancel (X) and confirm (checkmark) buttons — matching the reference's recording overlay.
- On confirm: upload the audio blob to `chat-files` storage bucket, insert message with `type: 'audio'`.
- `MessageBubble` renders audio messages with a play/pause button + duration + simple waveform visualization (CSS-based).
- Add `'audio'` to the `message_type` enum in DB.

---

## 6. Improved Empty State

**Files:** `ChatEmptyState.tsx`, `ConversationList.tsx`

- `no-selection` state: larger, more polished illustration with the dual-bubble icon, clearer CTA hierarchy.
- `no-messages` state: warmer illustration, personalized text like "Inicie a conversa com {name}".
- Conversation list empty state when no conversations exist: premium empty state with illustration and "Iniciar conversa" CTA.

---

## 7. Multi-File Attachments in ChatInput

**Files:** `ChatInput.tsx`

- Allow selecting multiple files at once (add `multiple` to file input).
- Show a horizontal scrollable preview row of all pending files (like reference image showing 2 PDFs).
- Each file chip shows icon + name + size + X to remove.
- On send, upload and send each file as a separate message (or batch).

---

## Summary of Files to Create/Edit

| File | Action |
|------|--------|
| DB migration | Create `message_reactions` table, add `reply_to_id` and `is_pinned` to messages, add `audio` to enum |
| `src/hooks/useChatData.ts` | Add reactions fetch, reply data, pin toggle, audio message support |
| `src/components/chat/MessageBubble.tsx` | Reply quote, reaction pills, audio player, pin indicator |
| `src/components/chat/ChatInput.tsx` | Reply preview bar, multi-file, audio recording UI |
| `src/components/chat/ChatArea.tsx` | Reply state management, pinned messages panel |
| `src/components/chat/ChatEmptyState.tsx` | Redesign all empty states |
| `src/components/chat/ChatInfoPanel.tsx` | Pinned messages section |
| `src/components/chat/EmojiPicker.tsx` | New — quick emoji picker popover |
| `src/components/chat/AudioRecorder.tsx` | New — recording UI component |
| `src/components/chat/ReplyPreview.tsx` | New — reply quote preview in input area |

