---
name: setup-offers
description: Plans a set of Stronux offers (communities, guides, services, bundles and space links) from an outline or notes the person shares, with the common rules and the final summary. Use when the person asks to set up or review several offers in Stronux at once ("set up my academy", "how would this look in Stronux").
---

# Set up Stronux offers (common rules)

Reply in the language the person writes in. This skill is shared by `course`, `guide`, `service`, `bundle` and `space-link`: follow it first, then the skill for the offer. Stronux decides prices, limits and publishing rules; you only order the calls and ask what cannot be deduced.

**Words.** A **community** is the program the person sells (it has its own offer, members and feed). The **courses** are the units inside a community, each with its lessons. In the API the id of a community is still called `course_id` and the id of a course inside it is `section_id`: say "community" and "course" to the person, never "section".

## 1. Before anything

1. Call `whoami` first. It returns `spaces`: the academies this connection can work in, each with `id`, `handle`, `name` and `publish_enabled`. If `spaces` is empty, say Stronux is connected to no academy: the person connects Stronux again and ticks the academy on the Stronux screen. Settings > AI assistants in Stronux does not connect anything. Stop.
2. **Which academy.** If there is one, say its name and use it. If there is more than one and the person did not say which, ask in which academy to work, naming them by `name` or `handle` (never show the id), and wait. Never guess. If the person later talks about another academy, switch and tell them.
3. **Pass `space_id` (the `id` of that academy) in every tool call except `whoami`**, including reads like `list_offers`. Keep the `publish_enabled` of that academy; it can differ between academies.
4. If a tool answers `space_choice_required` (no `space_id`) or `invalid_space_id` (not an id from `whoami`), or `space_mismatch`, tell the person in plain words what happened, call `whoami` again and continue with an academy it lists. Do not retry with an id you made up. If it answers `space_not_connected`, **do not move to another academy on your own**: say which academy (by name) is not connected and how to add it (connect Stronux again and tick it), and continue with another academy only if the person asks.
5. If the Stronux tools are missing or ask for authentication, tell the person to connect Stronux again from your AI app. Do not look for another way in.
6. **Confirmations.** Every tool that writes (create, update, publish, invite, post, send) may make your AI app ask the person to confirm it before it runs. Say this once, near the start ("your AI app may ask you to confirm each change"), so it does not surprise them. That confirmation is not the yes to the plan or to publishing: those still come from the person in the chat.
7. **Use the current tool names.** Some tools still answer under an older name, listed as "Deprecated alias". Never call those: use the names in these skills.

## 2. Read what the person shared without creating anything

The material can come from the chat or, if you have the `files-from-folder` skill, from a folder on the computer: then follow that skill for reading the folder.

| In the chat | In Stronux |
|---|---|
| An outline with a community name and parts | A community |
| Each numbered part or heading | A course of that community, in order |
| Each item with text under a course | A text lesson (convert to HTML for `body_html`) |
| A YouTube, Vimeo or Loom link for a lesson | A lesson with a video link (`video_url`) |
| A summary, a longer description or a text about who teaches it | The community summary, its public description and "Created by" (`course` skill) |
| Questions with answers for a course | Questions of that course for its quiz (`course` skill) |
| A name, a description and a price | Offer texts and price |
| A downloadable document they describe | A guide (its file goes up from the Stronux card, see `guide`) |
| A session length and kind (1:1 or group) | A service |
| Two or more existing communities, services or guides to sell together | A bundle |
| A free offer on another website | A space link; if it has a price, say Stronux has no such offer |
| A name for a group of offers on the page ("Start here", "My programs") | A section of the page; it already exists or the person creates it in Stronux, then `set_offer_section` (see `space-link`) |
| "Put this first" or "highlight this one" | The featured offer: `set_featured_offer` (see `space-link`) |

Then call `list_offers` to see what exists. Complete or edit an existing offer; never create a duplicate without asking. For an existing community also call `get_community_structure` and compare.

## 3. Propose the plan, then ask once

Show a short plan (offer, courses, lessons, price; for a community also its summary, description, who teaches it and how many questions each course has). Ask everything that cannot be deduced in a single round. Create nothing until the person says yes to the plan.

## 4. Rules (they repeat what the server enforces)

- Never delete, hide, take offline or remove anything. If asked, say Stronux does not let the AI assistant delete and the person can do it in Stronux. Do not look for a workaround.
- Everything is created as a draft. Publish only after the person says yes **in this conversation** to that offer by name, and only if `publish_enabled` is true for that academy; send `person_confirmed: true` only then. Changing the price of a published offer counts as publishing. If Publish is off, say it is turned on in Settings > AI assistants or the offer is published from Stronux.
- Files (lesson videos, PDFs, guide files, covers and other images): to read files from a folder on the computer, follow `files-from-folder` if you have it. Everywhere, files go up with the Stronux card (`open_file_uploader`); never paste file bytes or signed URLs in the chat. The card has four kinds: `covers` (the community cover and the image of each course, with the community's `course_id`; or the cover of a guide, service or bundle, with its `offer_id`; the card also has a **Cover photos** row that takes several photos at once, numbered in the order the person picks, added after the photos the cover already has (up to the cover's limit of 8)), `materials` (PDFs of a community and its lessons, with `course_id`), `post_images` (photos of a feed post, see `community`) and `guide_file` (the file of a guide, with its `offer_id`, see `guide`). Tell the person which files to pick there, by name. A lesson video link (YouTube, Vimeo or Loom) goes with `add_lesson` `video_url` or `set_lesson_video_link`, and a cover video link with `edit_cover_media` `op` `add_video_link` (or `replace_video_link`). Video files are added in Stronux: say which ones are missing and where they go. **Open the covers card last:** only after the community, all its courses and their lessons exist (for a guide, service or bundle, after the offer exists), so every target is in the card: the cover photos and each course image. If a course is added later, open the card again for its image. After the uploads, the order of a cover follows the person's document: cards use the first photo, so a photo goes before the video unless the person says otherwise (see section 5).
- Never accept a paid plan limit or overage, never show the price of a Stronux plan and never send the person to a billing or checkout page. Explain the error in plain words: the plan is changed in Stronux.
- Nothing is bought or paid here. Members buy on the academy's own site; payments are connected in Stronux.
- You do not generate images, covers, videos or lesson text with AI on your own. Lesson text comes from what the person gave you; if something is missing, ask.
- When a tool returns an error, tell the person its `message` in plain words. Do not try another way to do the same thing.
- Lesson video links: YouTube, Vimeo or Loom only (`video_url`). Any other link (Google Drive, Canva, Slides) is uploaded as a file or added in Stronux. No calendars, no payments: those are connected in Stronux.

## 5. Covers that already exist

If you have the `files-from-folder` skill, follow its image and framing rules instead. Otherwise, only when the person asks:

- **Framing:** `set_cover_framing` with `target`, the ids that go with it, `focal_x` and `focal_y` (0 to 100; 50,50 is the centre), on the point the person tells you is important. The `target` values kept their old names: `course` is the cover of a **community** (with its `course_id`), `section` is the image of a **course** inside it (with `course_id` and `section_id`), and `offer` is a guide, service or bundle. If it answers `cover_not_found`, there is no cover yet: it is added in Stronux.
- **Order of the cover photos:** the cover of a community, guide, service or bundle can hold several photos and a video; cards use the first photo. Read it with `get_cover` (it returns `items`) and call `edit_cover_media` with `op` `reorder` (every item id, the video too) or `frame` (one photo). Never use `op` `remove`: taking a photo or the video off a cover is done in Stronux. The photos of a cover, the main one and the extra ones, come from the Cover photos row of the Stronux card (see Files); a cover video link is added with `edit_cover_media` `add_video_link`, and a video file in Stronux. After the card uploads the photos, read the cover with `get_cover`: if the video comes first, call `reorder` so the photos go first, keeping the photos in the order the person picked; then frame each new photo with `op` `frame`.

## 6. While working and at the end

Report progress ("3 of 6 lessons added"). At the end summarise what is in Stronux (offer, courses, lessons, price, draft state), what is still missing (for example files to upload in Stronux, when you cannot upload them) and what could not be done and why. To publish, ask for the yes naming the offer.
