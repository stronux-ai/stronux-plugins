---
name: setup-offers
description: Use first whenever the person wants to set up, build or review offers in Stronux from a folder or files ("read this folder and tell me how it would look in Stronux", "lee la carpeta y dime cómo quedaría", "set up my academy", "sube mi contenido a Stronux"). Common rules, folder reading, plan and final summary for communities, guides, services, bundles and space links.
---

# Set up Stronux offers (common rules)

Reply in the language the person writes in. This skill is shared by `course`, `guide`, `service`, `bundle` and `space-link`: follow it first, then the skill for the offer. Stronux decides prices, limits and publishing rules; you only order the calls and ask what cannot be deduced.

**Words.** A **community** is the program the person sells (it has its own offer, members and feed). The **courses** are the units inside a community, each with its lessons. In the API the id of a community is still called `course_id` and the id of a course inside it is `section_id`: say "community" and "course" to the person, never "section".

## 1. Before anything

1. Call `whoami` first. It returns `spaces`: the academies this connection can work in, each with `id`, `handle`, `name` and `publish_enabled`. If `spaces` is empty, say Claude is not connected to any academy. Settings > AI assistants in Stronux does not connect anything: the person connects Stronux again from Claude (in Claude Code, `/mcp`) and ticks the academy. Stop.
2. **Which academy.** If there is one, say its name and use it. If there is more than one and the person did not say which, ask in which academy to work, naming them by `name` or `handle` (never show the id), and wait. Never guess. If the person later talks about another academy, switch and tell them.
3. **Pass `space_id` (the `id` of that academy) in every tool call except `whoami`**, including reads like `list_offers`. Keep the `publish_enabled` of that academy; it can differ between academies.
4. If a tool answers `space_choice_required` (no `space_id`) or `invalid_space_id` (not an id from `whoami`), or `space_mismatch` (the academy does not match the address Claude is connected to), tell the person in plain words what happened, call `whoami` again and continue with an academy it lists. Do not retry with an id you made up. If it answers `space_not_connected`, **do not move to another academy on your own**: say which academy (by name) is not connected and how to add it (point 1: connect Stronux again from Claude and tick it), and continue with another academy only if the person asks.
5. If the Stronux tools are missing or ask for authentication, tell the person to open `/mcp` and authenticate `stronux`. Do not look for another way in.
6. **Permission prompts.** Every tool that writes (create, update, upload, publish, invite, post, send) may make the app ask the person to allow it before it runs. Say this once, near the start ("the app may ask you to allow each change"), so it does not surprise them. That prompt is not the yes of the plan or of publishing: those still come from the person in the chat.
7. **Use the current tool names.** Some tools still answer under an older name, listed as "Deprecated alias". Never call those: use the names in these skills.

## 2. Read the folder without creating anything

| In the folder | In Stronux |
|---|---|
| Folder with `curso.md`/`course.md`/`community.md` or lesson subfolders | A community |
| Numbered subfolder | A course of that community, in number order |
| Numbered `.md`/`.txt` | A text lesson (convert to HTML for `body_html`) |
| `.mp4`, `.mov`, `.m4v` | A lesson with an uploaded video |
| `.url.txt`, or `.md` with only a YouTube link | A lesson with a video link (YouTube only) |
| `.pdf` inside a numbered subfolder | Material of the lesson with the same number, or the previous one; if unclear, ask |
| `.pdf` at the community root | Community material |
| Image named `portada`/`cover` | The cover; if there are several, ask which (a community cover can also hold more photos, see section 5) |
| `.md` with name, description, price | Offer texts and price |
| Folder with a `.pdf` and a guide `.md` | A guide |
| `.md` for a service (length, type) | A service |
| `.md` for a bundle naming communities | A bundle |
| `.md` with an external link | A space link if free; if it has a price, say Stronux has no such offer |

Then call `list_offers` to see what exists. Complete or edit an existing offer; never create a duplicate without asking. For an existing community also call `get_community_structure` and compare.

## 3. Propose the plan, then ask once

Show a short plan (offer, courses, lessons, what gets uploaded, price). Ask everything that cannot be deduced in a single round. Create nothing until the person says yes to the plan.

## 4. Rules (they repeat what the server enforces)

- Never delete, hide, take offline or remove anything. If asked, say Stronux does not let Claude delete and the person can do it in Stronux. Do not look for a workaround.
- Everything is created as a draft. Publish only after the person says yes **in this conversation** to that offer by name, and only if `publish_enabled` is true for that academy; send `person_confirmed: true` only then. Changing the price of a published offer counts as publishing. If Publish is off, say it is turned on in Settings > AI assistants or the offer is published from Stronux.
- Put a video only in lessons that have none; add a guide file only to a guide that has none. If the tool says it already has one, tell the person it is changed in Stronux.
- Upload files with `curl -X PUT` to the `upload_url` the tool returns, one at a time. Never paste file bytes or signed URLs in the chat.
- Never accept a paid plan limit or overage, and never show an upgrade link or the price of a Stronux plan. Explain the error: it is accepted in Stronux.
- You do not generate images, covers, videos or lesson text with AI. If something is missing, ask for the file. You may make a simple image with code (for example a plain-colour cover with the title) only if the person asks for it.
- When a tool returns an error, tell the person its `message` in plain words. Do not try another way to do the same thing.
- Videos: YouTube links only. No calendars, no Stripe: those are connected in Stronux.

## 5. Images

Every image (covers, link cards, photos of a feed post) goes by signed URL, never as text inside a tool argument:

1. `prepare_image_upload` with `content_type` (image/jpeg, image/png or image/webp), `byte_size` (up to 1.5 MB; resize first if larger) and, when the image is for a community or one of its courses, that community's `course_id`. It returns `upload_id`, `upload_url` (valid 15 minutes) and `content_type`.
2. `curl -X PUT -H "Content-Type: <content_type>" --upload-file "<file>" "<upload_url>"`. One image at a time.
3. Call the tool that sets the image with the `upload_id`: `set_community_cover` (a community), `set_course_image` (a course of a community, with its `section_id` from `get_community_structure`), `set_offer_cover` (a guide, service or bundle), `create_space_link` or `create_feed_post`.

If the `upload_id` is unknown or expired (`upload_not_found`), prepare a new upload. If the person has no image you may make a simple one with code (for example a PNG with the title); never generate images with AI.

**Where you cannot run `curl`** (claude.ai, Cowork, the phone), do not try it and do not read folders: open the Stronux card with `open_file_uploader` (`kind` `covers` or `materials` with the community's `course_id`, or `covers` with the `offer_id` of a guide, service or bundle). The person picks the files there. Give the person the `upload_page_url` in one line in case the card does not show; when it is null, send them to that offer in Stronux. After the card reports cover uploads, frame each one as below.

### Cover photos

The cover of a community, guide, service or bundle can hold several photos and a video, shown as a carousel; cards use the first photo. `set_community_cover` and `set_offer_cover` replace only the first photo. To add more photos, replace one, change their order or frame one of them, read the cover with `get_cover` (it returns `items` and `limits`) and call `edit_cover_media` with `op` `add_image`, `replace_image`, `reorder` (every item id, the video too) or `frame`. A video cannot be uploaded from here, only moved. Never use `op` `remove`: taking a photo or the video off a cover is done in Stronux. A course inside a community has a single image (`set_course_image`).

### Cover framing

A cover is cropped differently on each screen, so after every `set_community_cover`, `set_course_image` or `set_offer_cover` you set its focal point:

1. Look at the image (the file you uploaded, or the one you download with `curl -o` to a temporary folder when you use `get_cover`). Do not show its URL in the chat.
2. Pick the focal point yourself, on the important part: the centre of the text, or of the subject (a face, the main object). The two numbers go from 0 to 100; 0,0 is the top-left corner and 50,50 the centre. Do not ask first.
3. Call `set_cover_framing` with `target`, the ids that go with it, `focal_x` and `focal_y`. The `target` values kept their old names: `course` is the cover of a **community** (with its `course_id`), `section` is the image of a **course** inside it (with `course_id` and `section_id`), and `offer` is a guide, service or bundle (never a community). If it answers `cover_not_found`, the cover has no image yet: upload it first.
4. In the final summary say what you chose and how to change it: "I framed the cover at X/Y; you can move it with Frame cover in Stronux."

You may also reframe a cover that already exists, even one you did not upload: read it with `get_cover`, look at it and call `set_cover_framing`. This only changes the framing; it never replaces or removes the image.

Frames by screen, so you know what gets cropped: the card of a course is 16:10; the community cover is 16:7 on desktop and 4:3 on mobile; Explore and the public home are 16:9; My spaces is 4:3.

**Safe zone when you make an image with code:** make it 1200x675 and keep everything that matters (text, icon) inside the central rectangle of 900x525. The edges may hold only background, because the narrowest frames crop them. Then set the focal point at the centre of the text.

## 6. While working and at the end

Report progress ("uploading 3 videos, 1 ready"). At the end summarise what is in Stronux (offer, courses, lessons, files, price, draft state) and what could not be done and why. To publish, ask for the yes naming the offer.
