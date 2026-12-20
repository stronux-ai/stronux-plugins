---
name: bundle
description: Use when the person asks to group two or more existing communities and/or guides into a bundle in Stronux ("make a bundle with these two communities", "arma un bundle con esta comunidad y esta guía").
---

# Bundle

Follow the `setup-offers` skill first (folder reading, plan, rules, including `whoami` and `space_id` on every call). Then:

1. `list_offers` to find the communities and guides by name. A bundle needs two or more items in total (communities plus guides). If one is missing, build it first with the `course` or `guide` skill or ask the person.
2. A guide can go in a bundle only if it is already published and has a price (`guide_not_ready` otherwise: publish it with the `guide` skill first, with the person's yes naming the guide and a price, then retry).
3. `create_bundle` with name, description, `course_ids` (the community ids; send `[]` for a bundle of only guides) and `guide_ids` (the guide ids, optional). If the name is used (`name_taken`) ask for another.
4. Cover with `set_offer_cover` (see images in `setup-offers`), then frame it with `set_cover_framing` (target offer) and say so in the summary. More photos: `edit_cover_media`. Texts with `update_offer`.
5. `set_price`.
6. Summary, in draft.

Items can only be added to a bundle: `update_bundle_communities` with every community it already has plus the new ones, or `update_offer` with `guide_ids` for guides (it adds, never removes; `guide_ids_bundle_only` if the offer is not a bundle, `not_a_guide` if an id is not a guide). A bundle cannot contain another bundle. If a community would be removed (`course_removal_not_allowed`), say it is done in Stronux.

Whoever buys a bundle with a guide receives the guide's file, as if they had bought the guide. Guides have no community.

**Publish** only with the person's yes naming the bundle and `publish_enabled` true: `publish_offer`.

Plan limit errors (`plan_limit_reached`, `overage_required`): explain; the extra is accepted in Stronux.
