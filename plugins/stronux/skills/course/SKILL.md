---
name: course
description: Use when the person asks to set up, build or edit a community, with its courses and lessons, in Stronux from an outline, text, a folder or files ("turn this outline into a community", "arma una comunidad con este temario", "set up a community with this folder", "add a course to my community", "add a lesson", "rename that course", "put this YouTube video in lesson 2").
---

# Community, its courses and lessons

Follow the `setup-offers` skill first (plan, rules, including `whoami` and `space_id` on every call). A community is the program the person sells; the courses inside it are its units, each with lessons. Then:

1. `create_community` with the name and description, or `update_community` (name, description, tagline, level) if `list_offers` shows it exists. If the name is taken (`slug_taken`) ask for another. If `offer_id` comes back null (`offer_not_created`), tell the person.
2. `add_course` for each part, in order: it takes the community's `course_id` and the name, and returns the new course as `section_id`. `edit_course` renames a course. `reorder_courses` with every course id of the community if the order is wrong (read `get_community_structure` first).
3. `add_lesson` for each lesson, in order: `body_html` for text, `youtube_url` for a YouTube link, `after_lesson_id` to insert in the middle. In a community that is not published the lesson is born visible; in a published one it is born hidden (`hidden: true`), because showing it is publishing. A lesson with no text or ready video comes back `demoted: true`: tell the person. Fix text with `update_lesson_text`; order with `reorder_lessons` (every lesson of that course; `section_has_groups` means it is ordered in Stronux).
4. `set_lesson_video_link` puts a YouTube link only on a lesson that has no video (`has_video` false in `get_community_structure`; `lesson_has_video` otherwise: the video is changed in Stronux).
5. Video files, PDFs and covers: To upload files from a folder on the computer, follow `files-from-folder` if you have it; otherwise the person uploads them in Stronux. List which lessons still need them in the summary. A cover, once uploaded, is framed with `set_cover_framing` as in `setup-offers`.
6. `set_price` (`one_time` in cents, so USD 49 is 4900, `free`, or `subscription` with monthly and/or yearly in cents). With `one_time` the person may limit the time in the community feed with `community_access_months` (1, 3, 6, 12 or 36): the courses stay forever. Ask only if they bring it up. Selling needs a plan that includes it (`plan_feature_locked`: explain it; the plan is changed in Stronux).
7. Summary, in draft.

**Publish** only with the person's yes naming the community and `publish_enabled` true. If some lessons are hidden (`active` false in `get_community_structure`), `show_lessons` with the ones the person wants visible, then `publish_offer`. One yes covers both. Lessons reported as demoted have no text or ready video: tell the person. In a draft community `show_lessons` is a plain edit and needs no yes.

Plan limit errors (`plan_limit_reached`, `EXTRA_COURSE_REQUIRED`): explain; the person accepts an extra community in Stronux.
