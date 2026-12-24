---
name: guide
description: Creates or edits a guide (a downloadable file offer) in Stronux, with its name, description, price and file. Use when the person asks for a guide or ebook in Stronux ("make a guide called Weekly Planning Template", "set the price of my ebook").
---

# Guide

Follow the `setup-offers` skill first (plan, rules, including `whoami` and `space_id` on every call). Then:

1. `create_guide` with the name and description. Edit texts later with `update_offer`.
2. The guide file (for example the PDF, up to 50 MB): to upload files from a folder on the computer, follow `files-from-folder` if you have it. Otherwise open the Stronux card with `open_file_uploader` (`kind` `guide_file`, `offer_id` of the guide): the person picks the file there and the card uploads it straight to Stronux. Wait for the card to report it; do not call `prepare_guide_upload` while the card is open, and never ask the person to paste the file in the chat. If the card does not show, tell the person the file is uploaded from the guide in Stronux. Say in the summary whether it has a file: a guide without a file cannot be published. A guide that already has a file is never replaced (`guide_has_file`, the card opens blocked): it is changed in Stronux.
3. A cover, if the person has one, goes by `files-from-folder`; otherwise it is added in Stronux. `set_price`.
4. Summary, in draft.

**Publish** only with the person's yes naming the guide and `publish_enabled` true: `publish_offer`. Never publish a guide that has no file; if `publish_offer` answers that content is missing, tell the person to upload the file in Stronux.

Plan limit errors (`plan_limit_reached`, `overage_required`): explain; the extra is accepted in Stronux.
