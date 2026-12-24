# Stronux for Claude

This plugin lets Claude set up your Stronux academy from the files you already have. Tell Claude what you want, in your own words, and it builds communities with their courses, guides, services, bundles and space links for you. It also helps you run the academy: what is new in the feed, top members, who needs a hand and emails to your list. Everything it creates starts as a draft. Claude never deletes anything, and it only publishes, posts, invites or emails people when you say yes.

## What is inside

- **The Stronux connection.** A remote MCP server at `https://stronux.com/api/mcp`. You sign in with your Stronux account the first time (OAuth). Only the owner of an academy can connect it.
- **Twelve skills:** `get-started`, `setup-offers`, `files-from-folder`, `course`, `guide`, `service`, `bundle`, `space-link`, `stats`, `members`, `community` and `audience`. They are plain instructions: they tell Claude which Stronux tool to use for each request and what to ask you first.

The plugin has no hooks, no scripts, no local servers and no commands or agents of its own.

## What it reads, sends and where

Everything below happens only when you ask for it.

**What it reads**

- Your academy in Stronux, through the connection above: your offers, the structure of your communities, the feed, your members and your stats.
- Files on your computer, only the folder or files you point Claude to, and only in Claude Code or Claude Desktop where Claude can read files (`files-from-folder` skill). In claude.ai and the mobile app it does not read files: you pick them in the Stronux upload card instead.
- It does not read your chat history, Claude's memory or files you attached to other chats, and it keeps nothing about you outside Stronux.

**What it sends, and where**

- **To Stronux (`https://stronux.com`)**: what you ask Claude to create or change (names, texts, prices, booking hours, posts and replies), and the email addresses of people you ask Claude to invite.
- **Files you ask Claude to upload** (covers, photos, PDFs and guide files): Claude Code uploads each file with `curl -X PUT` to a short-lived signed address that the Stronux connection returns, on `https://stronux.com/claude-uploads/`. In claude.ai and the mobile app, the Stronux upload card sends the file you pick to that same address.
- **Lesson videos you ask Claude to upload**: Stronux hosts lesson videos with Mux, its video provider. Claude Code uploads the video file with `curl -X PUT` straight to the one-time Mux upload address that the Stronux connection returns. Nothing else goes to Mux.
- It sends nothing to any other address, and it never pastes your files or upload addresses in the chat.

**What it sends to people, always after your yes**

- Invitations and access to your communities, courses and services: Claude shows you the list first, up to 50 people at a time.
- Reminders to members who need a hand: Claude shows you who gets it first, up to 200 at a time.
- Emails to your list (everyone who left their email, a waitlist, the members of a community or the buyers of an offer): Claude shows you the email and how many people it reaches, and sends it only after your yes.
- Posts and replies in the feed of your communities, in your name.

Stats never show payment data or member email addresses.

## What you need

A Stronux account that owns an academy. If you own more than one academy, Claude asks which one to use.

## Install

In Claude Code:

```
/plugin marketplace add stronux-ai/stronux-plugins
/plugin install stronux@stronux
```

Then run `/mcp`, pick `stronux` and choose Authenticate.

## Try it

- "What offers do I have in my academy?"
- "Turn the notes in this folder into a draft course."
- "How many members joined this month?"
- "Who needs a hand in my community this week?"

Setup guide: https://stronux.com/claude

Privacy policy: https://stronux.com/privacy-policy. Terms of service: https://stronux.com/terms-of-service. Support: https://stronux.com/contact. License: MIT.
