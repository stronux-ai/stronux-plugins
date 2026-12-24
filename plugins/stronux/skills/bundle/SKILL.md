---
name: bundle
description: Use when the person asks to group two or more existing communities, services and/or guides into a bundle in Stronux ("make a bundle with these two communities", "arma un bundle con esta comunidad y esta guía", "arma un paquete con la comunidad y el servicio 1 a 1").
---

# Bundle

Follow the `setup-offers` skill first (plan, rules, including `whoami` and `space_id` on every call). Then:

1. `list_offers` to find the communities, services (type `service`) and guides by name. A bundle holds communities, services and guides, and needs two or more items in total. If one is missing, build it first with the `course`, `service` or `guide` skill or ask the person.
2. A guide or a service in draft can go in a bundle. Before the bundle is published each guide needs its file and each service must be ready: if `publish_offer` answers `publish_needs_content`, its `blockers` say which item needs what (`guide_no_file`, `service_inactive`, `no_visible_lesson`); tell the person.
3. `create_bundle` with name, description, `course_ids` (the community ids; send `[]` for a bundle with no community), `service_ids` (the ids of offers of type `service`, optional; a draft service can go in) and `guide_ids` (the guide ids, optional). `not_a_service` means that id is not a service: check `list_offers` again. If the name is used (`name_taken`) ask for another.
4. Texts with `update_offer`. Cover: To upload files from a folder on the computer, follow `files-from-folder` if you have it; otherwise the person uploads them in Stronux.
5. `set_price`.
6. Summary, in draft.

Items can only be added to a bundle: `update_bundle_communities` with every community it already has plus the new ones, or `update_offer` with `guide_ids` for guides and `service_ids` for services (it adds, never removes; `guide_ids_bundle_only` or `service_ids_bundle_only` if the offer is not a bundle, `not_a_guide` or `not_a_service` if an id is not one). A bundle cannot contain another bundle. If a community would be removed (`course_removal_not_allowed`), or the person wants a service or guide out, say it is done in Stronux.

Whoever buys a bundle with a guide receives the guide's file, as if they had bought the guide. Guides have no community.

**Publish** only with the person's yes naming the bundle and `publish_enabled` true: `publish_offer`.

Plan limit errors (`plan_limit_reached`, `overage_required`): explain; the extra is accepted in Stronux.
