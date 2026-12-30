# Stronux plugins (Claude and ChatGPT)

This repo holds the Stronux plugin for Claude Code and Claude Desktop, and the package for the ChatGPT plugin. Both share one `skills/` folder and connect to the same Stronux MCP server.

## Stronux for Claude

A plugin for Claude Code and Claude Desktop that turns the files you already have into offers in your Stronux academy (communities with their courses, guides, services, bundles and space links) and helps you run it: the feed, members, nudges and emails to your list.

- Claude reads your folder, shows you a plan and asks only what it cannot deduce.
- Everything is created as a draft. **Claude never deletes anything** and **only publishes when you say yes**.
- Claude does not generate content or images with AI: it organises and uploads what you already have.

## Install

```
/plugin marketplace add stronux-ai/stronux-plugins
/plugin install stronux@stronux
```

Or from a terminal, which installs directly:

```
claude plugin marketplace add stronux-ai/stronux-plugins
claude plugin install stronux@stronux
```

Full steps for Claude Code and Claude Desktop: [INSTALL.md](INSTALL.md).

The repo used to be called `stronux-ai/stronux-claude`; GitHub redirects the old name, but use `stronux-ai/stronux-plugins` in new commands. The install name `stronux@stronux` does not change.

### For the team: test against another environment

The plugin only ships the production connection. To try another environment, use the URL the team gives you (it is not stored in this repo) and add it by hand, without the plugin:

```
claude mcp add --transport http <name> <url> --scope user
```

Use a `<name>` other than `stronux` so it does not clash with the plugin's server, then `/mcp` -> Authenticate. If that environment asks for its own OAuth client, add `--client-id <client id the team gives you>`. Claude Code can expand `${VAR:-default}` in the `url` of a `.mcp.json`, but its docs do not list `oauth.clientId`, so the plugin does not use an env override.

## New in 1.9.0

- **Sections and a featured offer.** `set_offer_section` moves an offer into one of the named sections of the academy page (or out of any section), and `set_featured_offer` shows one offer big and first. `list_offers` now returns each offer's section, whether it is the featured one, and the sections of the page. Neither tool publishes anything. Sections are created in Stronux. The `space-link` and `setup-offers` skills explain when to use them.
- The MCP now has 71 tools. ChatGPT package 1.3.4.

## Before, in 1.8.0

- **The whole community from one request.** The `course` skill sets the summary under the name and the description on the public page, and asks who teaches it before setting "Created by" (`update_community`). `files-from-folder` reads `resumen.md`, `descripcion.md` and `sobre-mi.md`.
- **Quiz questions.** `add_questions` adds the questions of a course to its bank (from `preguntas.md`, `preguntas.csv` or the chat); Claude never invents them and asks once whether to leave them ready for the quiz.
- **Services in bundles.** The `bundle` skill puts services in a bundle (`service_ids`).
- **Lesson videos from YouTube, Vimeo or Loom** (`video_url`).
- The MCP now has 69 tools. ChatGPT package 1.3.0.

## Before, in 1.7.0

- **Give access with an end date.** The `members` skill gives people a community, course or service for free, with no end date, for 1, 3, 6, 12 or 36 months, or until a date. Claude shows who gets what and until when, and waits for your yes.
- **50 people at a time** (it was 20).
- **Guides in bundles.** The `bundle` skill can include published guides with a price.

## Before, in 1.6.0

- **Communities hold courses.** Stronux now calls the program you sell a **community**, and the units inside it **courses** (they used to be "course" and "section"). The skills use the new tools: `create_community`, `update_community`, `get_community_structure`, `add_course`, `edit_course`, `reorder_courses`, `set_community_cover`, `set_course_image` and `update_bundle_communities`. The old tool names still answer as deprecated aliases, so nothing you saved breaks.
- **Cover photos.** A community, guide, service or bundle cover can hold several photos and a video; the AI adds several photos at once from the Stronux card (Cover photos row), adds a cover video by link, and reorders and frames them (`edit_cover_media`), never removes them.
- **The feed.** The `community` skill now reads and answers the feed of each community (`list_feed_activity`, `get_feed_post`, `mark_feed_seen`, `create_feed_post`, `reply_in_feed`) and says each author's level.
- **Top members and who needs a hand.** The `stats` skill shows the leaderboard (`list_top_members`) and who is at risk in a community (`list_members_at_risk`). The `members` skill sends them a reminder (`send_nudge`) only after you say yes to the list.
- **Your email list.** A new `audience` skill shows how the list is doing (`get_audience_stats`) and emails a group (leads, a waitlist, the members of a community or the buyers of an offer): Claude drafts it (`draft_audience_email`), shows how many people it reaches and sends it (`send_audience_email`) only after your yes.
- **Uploads without a terminal.** Where Claude cannot run `curl` (claude.ai, Cowork, the phone), it opens the Stronux upload card (`open_file_uploader`) for covers, PDFs and photos of a post.
- The MCP now has 68 tools (54 plus 14 deprecated aliases) and the plugin 10 skills. Claude still never deletes, hides or moderates anything, and never shows plan prices or upgrade links.

## Before, in 1.4.0

- **Connects to stronux.com.** The plugin now points to production (`https://stronux.com/api/mcp`). After updating, run `/mcp` -> Authenticate again.
- **Several academies on one connection.** Claude starts by checking which academies you connected. If you have more than one, it asks in which to work (by name or handle, never by id) and does not mix them up. If one is not connected, it tells you how to add it.
- **"What is new" in the community.** Reading never marks anything. When Claude finishes reviewing everything new it can mark it as seen, so next time starts from there; the app may ask you to allow it.
- **Permission prompts.** When Claude changes something, the app may ask you to allow it first; the skills tell you once.
- The MCP now has 45 tools.

## Before, in 1.3.0

- `members` skill: invite people to your courses and to the team. Tools: `preview_member_invites`, `invite_members`, `describe_staff_roles`, `invite_staff`. Invitations send real emails, so Claude shows the list and asks for the yes first.
- `community` skill: see what is new in your communities, read a thread, and post or reply in the name of the owner. Tools: `list_community_activity`, `get_community_post`, `create_community_post`, `reply_in_community`. Posting and replying need your yes on the exact text.
- The MCP now has 44 tools and the plugin 9 skills. Claude still never deletes, hides or moderates anything.


## Stronux for ChatGPT

The same plugin for ChatGPT shares the skills of the Claude one. Its own files live in `chatgpt/`, outside the Claude plugin folder, so the Claude directory only sees Claude's files:

- `chatgpt/plugin.json` and `chatgpt/mcp.json`: the listing (name, descriptions, default prompts, review test cases) and the connection (OAuth with a client ID metadata document, no secrets).
- `chatgpt/assets/logo.png`: the logo.
- `plugins/stronux/skills/`: the same folder Claude uses, written without naming any client. `skills/files-from-folder` is **Claude only** (it reads local folders and uploads files with `curl`) and is listed in `chatgpt/chatgpt-exclude.txt`, so it is not in the ChatGPT ZIP. In ChatGPT the person uploads files in Stronux.

The build script puts `chatgpt/plugin.json`, `chatgpt/mcp.json`, `chatgpt/assets/` and the shared skills together in the ZIP, with the paths ChatGPT expects (`plugin.json`, `mcp.json`, `assets/`, `skills/`).

### New in ChatGPT 1.1.0

Same skills as Claude 1.6.0, in neutral words: communities that hold courses (new tool names; the old ones stay as deprecated aliases), the order and framing of cover photos, the feed of each community, top members and who needs a hand with reminders (`send_nudge`), and the email list (`audience` skill). The review test cases use the new tool names. In ChatGPT files are still uploaded in Stronux.

### Build the ChatGPT ZIP

No dependencies, Node 22 or later:

```
node scripts/build-chatgpt-zip.mjs
```

This validates the package and writes `dist/stronux-chatgpt.zip` (`dist/` is git-ignored) with only `plugin.json`, `mcp.json`, `assets/` (from `chatgpt/`) and `skills/` minus `chatgpt/chatgpt-exclude.txt`. It fails if a JSON file does not parse, a limit is exceeded (display name and short description 30 characters, long description 4000, default prompts 3 of 128, exactly 5 positive and 3 negative test cases), a test case names a tool the MCP does not have, a forbidden key appears (`clientSecret`, `test_credentials`, `reviewer_instructions`, non-empty `headers`, `apps`, hooks) or `review.demo_recording_url` is still `TODO`. While the demo recording does not exist, `--allow-draft` builds anyway (CI uses it); never upload that ZIP. The owner uploads the ZIP in OpenAI's **Upload plugin** screen. Each change to the metadata or the skills is a new ZIP with a new `version` in `chatgpt/plugin.json`.

## What is inside

| Path | What |
|---|---|
| `.claude-plugin/marketplace.json` | The `stronux` marketplace |
| `plugins/stronux/.mcp.json` | Connection to the Stronux MCP server (Claude) |
| `chatgpt/plugin.json`, `mcp.json`, `assets/` | The ChatGPT listing, connection and logo |
| `chatgpt/chatgpt-exclude.txt` | Skills left out of the ChatGPT ZIP |
| `plugins/stronux/skills/` | `get-started`, `setup-offers`, `course`, `guide`, `service`, `bundle`, `space-link`, `stats`, `members`, `community`, `audience` (shared) and `files-from-folder` (Claude only) |
| `scripts/build-chatgpt-zip.mjs` | Validates and builds `dist/stronux-chatgpt.zip` |
| `tests/` | Checks run in CI with `claude plugin validate --strict` |

## Legal

[Privacy policy](https://stronux.com/privacy-policy) · [Terms of service](https://stronux.com/terms-of-service) · MIT, see [LICENSE](LICENSE).
