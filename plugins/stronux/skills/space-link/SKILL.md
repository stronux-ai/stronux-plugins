---
name: space-link
description: Adds a card to the person's Stronux academy page that links to a free offer on another website, and arranges the page by moving offers into its named sections and choosing the featured offer. Use when they ask to add an outside link to their Stronux academy ("add this link to my academy") or to organize their page ("move my course to My programs", "feature this offer").
---

# Space link

Follow the `setup-offers` skill first (plan, rules, including `whoami` and `space_id` on every call). Then:

- Only for a **free** offer on another website. An external link with a price does not exist in Stronux: say so and create nothing.
- A card has a title and an https URL. It has no description or date: tell the person those do not fit. An image for the card: To upload files from a folder on the computer, follow `files-from-folder` if you have it; otherwise the person uploads them in Stronux.
- A link is visible the moment it is created (no draft). Show the title and URL and ask for the yes first, then call `create_space_link` with `person_confirmed: true`.
- **Sections.** The page can have named sections (the groups of links). Offers go in them too. To put an offer in a section, call `list_offers` (it returns `sections`, and each offer's `section_id`), then `set_offer_section` with the offer and the section, or with `section_id` null to take it out of its section. To show one offer big and first, call `set_featured_offer` (offer_id null removes it). Only a published offer is shown: if the answer says `published` is false, tell the person it will not show until it is published. Neither tool publishes anything and neither needs the yes. Sections are created, renamed and ordered in Stronux, not here: if the section does not exist, say so and ask the person to create it on their page first.
- The AI assistant only creates links. Editing or removing them (at most 24) is done in Stronux.
