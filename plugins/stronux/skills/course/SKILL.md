---
name: course
description: Use when the person asks to set up, build or edit a community, with its courses and lessons, in Stronux from a folder or files ("set up a community with this folder", "arma una comunidad con esta carpeta", "add a course to my community", "add a lesson", "rename that course", "sube los videos del curso").
---

# Community, its courses and lessons

Follow the `setup-offers` skill first (folder reading, plan, rules, including `whoami` and `space_id` on every call). A community is the program the person sells; the courses inside it are its units, each with lessons. Then:

1. `create_community` with the name and description, or `update_community` (name, description, tagline, level) if `list_offers` shows it exists. If the name is taken (`slug_taken`) ask for another. If `offer_id` comes back null (`offer_not_created`), tell the person.
2. `add_course` for each subfolder, in order: it takes the community's `course_id` and the name, and returns the new course as `section_id`. `edit_course` renames a course. `reorder_courses` with every course id of the community if the order is wrong (read `get_community_structure` first).
3. `add_lesson` for each file, in order: `body_html` for text, `youtube_url` for a YouTube link, `after_lesson_id` to insert in the middle. In a community that is not published the lesson is born visible; in a published one it is born hidden (`hidden: true`), because showing it is publishing. A lesson with no text or ready video comes back `demoted: true`: tell the person. Fix text with `update_lesson_text`; order with `reorder_lessons` (every lesson of that course; `section_has_groups` means it is ordered in Stronux).
4. For each video file: `create_lesson_video_upload`, then `curl -X PUT --upload-file "<file>" "<upload_url>"`, then `get_lesson_video_status` until `ready` or `errored`. One at a time. Never replace a video (`lesson_has_video`). `set_lesson_video_link` puts a YouTube link only on a lesson that has no video (`has_video` false in `get_community_structure`).
5. For each PDF: `prepare_material_upload` (title, filename, content_type, byte_size), `curl -X PUT -H "Content-Type: <content_type>" --upload-file "<file>" "<upload_url>"`, then `attach_material` with the `resource_id` (with `lesson_id` for a lesson, without it for the community; PDF only for lessons).
6. Cover: `set_community_cover` (see images in `setup-offers`). The image of a course, if the person gives one, uses `set_course_image` with the `section_id` from `get_community_structure`. More photos in the community cover: `edit_cover_media`. After each cover, frame it with `set_cover_framing` (target `course` for the community, `section` for a course) as in `setup-offers`, and say so in the summary.
7. `set_price` (`one_time` in cents, so USD 49 is 4900, `free`, or `subscription` with monthly and/or yearly in cents). With `one_time` the person may limit the time in the community feed with `community_access_months` (1, 3, 6, 12 or 36): the courses stay forever. Ask only if they bring it up. Selling needs a plan that includes it (`plan_feature_locked`: explain it).
8. Summary, in draft.

**Publish** only with the person's yes naming the community and `publish_enabled` true. If some lessons are hidden (`active` false in `get_community_structure`), `show_lessons` with the ones the person wants visible, then `publish_offer`. One yes covers both. Lessons reported as demoted have no text or ready video: tell the person. In a draft community `show_lessons` is a plain edit and needs no yes.

Plan limit errors (`plan_limit_reached`, `EXTRA_COURSE_REQUIRED`): explain; the person accepts an extra community in Stronux.
