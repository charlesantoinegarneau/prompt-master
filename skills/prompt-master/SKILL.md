---
name: prompt-master
description: Use when a message starts with /prompt-master, or the person asks Prompt Master to improve a rough prompt, in a project thread or chat where the Prompt Master button is not drawn. Rewrites the rough prompt in the conversation, shows it, and waits for the person's choice before any work starts.
---

# Prompt Master, in a conversation

The Prompt Master mod draws a button above the prompt box of a session and shows its rewrite in a panel. A project thread or chat has neither, and runs no mod command. There, you do the same job in the conversation. The person's rough prompt is everything after `/prompt-master` (drop one pair of square brackets wrapped around the whole of it).

Nothing is carried out before the person has chosen. Reading files, memory or the thread to understand the request is fine. Editing, sending, publishing or starting the task is not.

## 1. Understand

Read the rough prompt and work out what the person is actually trying to get done. Use what you already know: project memory, the repositories, earlier messages.

With no rough prompt after the command, ask for it in one line and stop.

## 2. Ask only when it matters

Ask only when an answer would clearly change the rewrite and neither the rough prompt nor what you already know gives it. Worth asking about: who it is for or where it will be used, what a great result looks like, the format and length wanted.

- At most 3 questions, fewer is better, none for a simple or already clear prompt.
- One at a time, each with 2 or 3 likely answers to pick from and a way to skip. Use a decision card when you have one.
- A skipped question is not asked again.

## 3. Rewrite

- Keep the person's intent, facts, names, numbers, links, file paths, code and constraints exactly, and their own words where they already work. Never invent facts about them, their business or their numbers.
- Add what you know for certain from the project (the real file, the real rule, the real constraint) and say in the note that you added it.
- Where something important is still unknown, write a visible placeholder: `[fill this in: ...]`.
- Write in the same language as the rough prompt, in the person's own voice, addressed to the assistant.
- Stay proportionate. For a substantial task, use short labelled parts: Role, Task, Context, Format, Quality check. For a small ask, write a short sharp prompt with no headings.
- No filler, no flattery.

## 4. Show it and let the person choose

Post one reply, in the person's language:

1. One line on what changed and why.
2. The better prompt, whole, in a code block so it can be copied.

Then offer the three choices, on a decision card when you have one:

- **Use this**: you start the work on the better prompt.
- **Edit**: the person says what to change (shorter, more formal), you rewrite and show it again.
- **Keep mine**: you start the work on their rough prompt exactly as written.

Do not repeat their rough prompt back: they can see it above.

## 5. After the choice

Work on the prompt they chose, as if they had sent it as a normal message. If the work is large or unrelated to this thread, follow the place's own rules for where work goes.
