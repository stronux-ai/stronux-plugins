---
name: files-from-folder
description: Builds Stronux offers from a folder or files the person names on their computer, and tells them which of those files to upload with the Stronux upload card. Use only when the person points to a folder or file on their computer for Stronux ("read this folder and tell me how it would look in Stronux", "set up my course from this folder"). Claude Code and Claude Desktop only. It reads only the paths the person names; the person uploads the files with the Stronux upload card.
---

# Files from a folder (Claude only)

This skill adds to `setup-offers` and to the skill of each offer (`course`, `guide`, `service`, `bundle`, `space-link`) and to `community` for the photos of a post: follow `setup-offers` first (`whoami`, `space_id` on every call, plan, rules), then use this skill wherever those skills say files come from a folder or are uploaded. Reply in the language the person writes in.

## 1. Claude-specific notes

- If `spaces` from `whoami` is empty, say Claude is not connected to any academy. Settings > AI assistants in Stronux does not connect anything: the person connects Stronux again from Claude's connector settings and ticks the academy. Stop.
- If the Stronux tools are missing or ask for authentication, tell the person to sign in to `stronux` again from Claude's connector settings. Do not look for another way in.
- If `space_not_connected` is answered, the way to add the academy is to connect Stronux again from Claude and tick it.
- **Permission prompts.** Every tool that writes (create, update, upload, publish, invite, post, send) may make the app ask the person to allow it before it runs. Say this once, near the start ("the app may ask you to allow each change"), so it does not surprise them. That prompt is not the yes of the plan or of publishing: those still come from the person in the chat.
- Stronux does not let Claude delete anything. If asked, say the person can do it in Stronux. If Publish is off for the academy, it is turned on in Settings > AI assistants or the offer is published from Stronux.
- You do not generate images, covers, videos or lesson text with AI. If something is missing, ask for the file. You may make a simple image with code (for example a plain-colour cover with the title) only if the person asks for it.
- A feed post goes out with no mention of Claude or AI, and the "last time" mark of the feed belongs to Claude: the `community` skill covers both.

## 2. Read the folder without creating anything

| In the folder | In Stronux |
|---|---|
| Folder with `curso.md`/`course.md`/`community.md` or lesson subfolders | A community |
| Numbered subfolder | A course of that community, in number order |
| Numbered `.md`/`.txt` | A text lesson (convert to HTML for `body_html`) |
| `.mp4`, `.mov`, `.m4v` | A lesson with an uploaded video |
| `.url.txt`, or `.md` with only a YouTube, Vimeo or Loom link | A lesson with a video link (`video_url`). Other links (Google Drive, Canva, Slides) are not lesson videos: upload the file, or say it goes in Stronux |
| `resumen.md` / `summary.md` at the community root | The summary under the community name (`description`) |
| `descripcion.md` / `description.md` at the community root | The description on the public page (`long_description`, the markdown as it is) |
| `sobre-mi.md` / `about-me.md` / `creador.md` at the community root | "Created by": the text is `creator_bio`; a first line `Name — Title` gives `creator_name` and `creator_title`. Propose it and ask who teaches it before setting it (`course` skill) |
| `preguntas.md` / `questions.md` / `preguntas.csv` inside a course folder | Questions of that course (`add_questions`, format below) |
| `.pdf` inside a numbered subfolder | Material of the lesson with the same number, or the previous one; if unclear, ask |
| `.pdf` at the community root | Community material |
| Image named `portada`/`cover` | The cover; if there are several, ask which (a cover can also hold more photos, see section 6) |
| `.md` with name, description, price | Offer texts and price |
| Folder with a `.pdf` and a guide `.md` | A guide |
| `.md` for a service (length, type) | A service |
| `.md` for a bundle naming communities | A bundle |
| `.md` with an external link | A space link if free; if it has a price, say Stronux has no such offer |

Then call `list_offers` to see what exists. Complete or edit an existing offer; never create a duplicate without asking. For an existing community also call `get_community_structure` and compare.

**Questions file.** In `preguntas.md` / `questions.md` each question is a block: the question as a `## ` heading, the answers as a `- ` list (2 to 6), the correct one ending with `(correcta)` or `(correct)`, and an optional explanation on one line starting with `Por qué:` or `Why:`. Remove the marker from the answer text. In `preguntas.csv` (the format of the questions import in Stronux: columns `question`, `option_a` to `option_f`, `correct` as a letter, a number or the answer text, optional `explanation`) read each row as one question and send it the same way: there is no import through the tools, only `add_questions`. A block with fewer than 2 answers or not exactly one correct is not sent: tell the person which one. Never add questions that are not in the file.

When you show the plan (`setup-offers`, section 3), include what gets uploaded, which texts were found (summary, description, about the creator) and how many questions each course has, and ask in the same message who teaches it and whether to leave the questions ready for the quiz. Create nothing until the person says yes to the plan.

## 3. Upload rules

- **Claude never uploads files itself.** It reads the folder to build the plan and the texts, and the person uploads the files with the Stronux upload card: `open_file_uploader`. In apps that show cards the card opens in the chat; elsewhere (Claude Code in a terminal) give the person its `upload_page_url` in one line, and when it is null send them to that offer in Stronux.
- Open the card with the `kind` that fits: `covers` with the community's `course_id` (the community cover and the images of its courses) or with the `offer_id` of a guide, service or bundle; `materials` with the community's `course_id` (PDFs of the community and its lessons, up to 4 MB each); `post_images` with the community's `course_id` (up to 4 photos of a feed post); `guide_file` with the `offer_id` of a guide that has no file (up to 50 MB). Tell the person which files from their folder to pick there, by name.
- The card only uploads and reports what it uploaded; it never publishes. A guide that already has a file opens it blocked: tell the person it is changed in Stronux.
- **Lesson videos** are uploaded by the person in Stronux, in each lesson: list the video files and the lesson each one goes to. A lesson video from YouTube, Vimeo or Loom goes with `set_lesson_video_link` and `video_url`, only on a lesson that has no video.
- Never paste file bytes, file contents of images or PDFs, or upload addresses in the chat.
- At the end summarise what is in Stronux (offer, courses, lessons, files, price, draft state), what the person still uploads (videos, files for the card) and what could not be done and why.

## 4. Community files

These come after the text lessons exist (after step 3 of the `course` skill):

1. **Videos:** tell the person which video file goes to which lesson; they upload them in Stronux. Links go with `set_lesson_video_link`.
2. **PDFs:** open the card with `kind` `materials` and the community's `course_id`, and say which PDF goes to which lesson.
3. **Covers:** open the card with `kind` `covers` and the community's `course_id` for the community cover photos (all of them, main and extra, in the Cover photos row, in the order of the folder or the document) and the images of its courses. After the card reports them, frame each one (section 6) and say so in the summary.

## 5. Guide file and covers of other offers

- **Guide file:** open the card with `kind` `guide_file` and the guide's `offer_id`. A guide that already has a file is never replaced: it is changed in Stronux.
- **Guide, service and bundle covers:** open the card with `kind` `covers` and the `offer_id`. Then frame it with `set_cover_framing` (target offer); for a guide, only when the image is a photo or a design with text, not the cover page of the guide file. Say so in the summary.
- **Space link:** show title and https URL and ask for the yes first, then call `create_space_link` with `person_confirmed: true`. Its image is added in Stronux.
- **Photos of a feed post:** open the card with `kind` `post_images` and the community's `course_id`; pass the `upload_id`s it reports, in order, as `image_upload_ids` to `create_feed_post`, after the yes the `community` skill asks for.

## 6. Images

If the person has no image you may make a simple one with code in their folder (for example a PNG with the title, see the safe zone below) and then ask them to pick it in the card; never generate images with AI.

### Cover photos

The cover of a community, guide, service or bundle can hold several photos and a video, shown as a carousel; cards use the first photo. `set_community_cover` and `set_offer_cover` replace only the first photo. To change their order or frame one of them, read the cover with `get_cover` (it returns `items` and `limits`) and call `edit_cover_media` with `op` `reorder` (every item id, the video too) or `frame`. More photos go in the card's Cover photos row, which adds them after the existing ones, up to 8. A video file cannot be uploaded from here; a cover video link (YouTube, Vimeo or Loom) is added with `edit_cover_media` `op` `add_video_link`. The creator photo is also set in Stronux. Never use `op` `remove`: taking a photo or the video off a cover is done in Stronux. A course inside a community has a single image (`set_course_image`).

### Cover framing

A cover is cropped differently on each screen, so after every `set_community_cover`, `set_course_image` or `set_offer_cover` you set its focal point:

1. Look at the image file in the person's folder that they picked in the card. Never fetch an image from the internet: if it is not in their folder, leave the focal point at the centre (50,50) unless the person tells you where the important part is.
2. Pick the focal point yourself, on the important part: the centre of the text, or of the subject (a face, the main object). The two numbers go from 0 to 100; 0,0 is the top-left corner and 50,50 the centre. Do not ask first.
3. Call `set_cover_framing` with `target`, the ids that go with it, `focal_x` and `focal_y`. The `target` values kept their old names: `course` is the cover of a **community** (with its `course_id`), `section` is the image of a **course** inside it (with `course_id` and `section_id`), and `offer` is a guide, service or bundle (never a community). If it answers `cover_not_found`, the cover has no image yet: upload it first.
4. In the final summary say what you chose and how to change it: "I framed the cover at X/Y; you can move it with Frame cover in Stronux."

You may also reframe a cover that already exists, even one you did not upload, when the person tells you what to keep in view: read it with `get_cover` for its ids and call `set_cover_framing`. Do not fetch it from the internet to look at it. This only changes the framing; it never replaces or removes the image.

Frames by screen, so you know what gets cropped: the card of a course is 16:10; the community cover is 16:7 on desktop and 4:3 on mobile; Explore and the public home are 16:9; My spaces is 4:3.

**Safe zone when you make an image with code:** make it 1200x675 and keep everything that matters (text, icon) inside the central rectangle of 900x525. The edges may hold only background, because the narrowest frames crop them. Then set the focal point at the centre of the text.
