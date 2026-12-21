---
name: members
description: Use when the person asks to invite, enroll or give access to people in a community, course or service, with or without an end date ("enroll these 3 people in Portrait", "invita a estas personas a mi comunidad", "dale acceso a ana@example.com por 3 meses", "give Luis access until June 30", "add these members to Photography Basics"), to invite someone to the team as an instructor or admin ("invita a Ana como instructora", "add Luis as an admin", "what can an instructor do"), or to send a reminder to members who need a hand ("send them a nudge", "remind the inactive members", "mándales un recordatorio a los que están inactivos").
---

# Give access to members, invite staff, and send nudges

This sends real emails and uses plan seats, so it only happens after the person says yes to the exact list. Answer in the language the person writes in.

**Academy:** call `whoami` first and pass `space_id` in every other tool. With more than one academy ask which one (by name or handle, never the id); the preview, the list and the yes belong to that academy. If a tool answers `space_choice_required`, `space_not_connected` or `space_mismatch`, explain what happened and call `whoami` again. The rules are in `setup-offers` section 1.

`invite_members`, `invite_staff` and `send_nudge` may make your AI app ask the person to confirm them before they run: say it once. That confirmation does not replace the yes to the list.

To see who is at risk of leaving (read only), use `list_members_at_risk` as the `stats` skill explains. To send them a reminder, see "Nudges" below.

## Tools

- `preview_member_invites`: shows what would happen for each person. Writes nothing and sends nothing.
- `invite_members`: gives access to the approved list (the same as Members > Give access in Stronux). Needs Publish on in Settings > AI assistants (if the answer says Publish is turned off, tell the person to invite from Stronux, Members, or to turn Publish on; do not try again).

## The flow, always in this order

1. **Get the list.** Emails (and names if they have them), what they get and, if the person says so, until when. Take the ids from `list_offers`; if a name is ambiguous, ask which one. Never guess an email or an offer.
   - **With an end date, or for a course or service:** send `offer_id`, the id of ONE individual offer (type `course` or `service` in `list_offers`), and `expires`. Bundles and guides cannot be given: give each community or service of the bundle instead. A draft offer cannot be given (`offer_not_published`): publish it first.
   - **Without an end date:** `course_ids` (the community ids) still works. Each community needs its published individual offer: if it has none, the answer is `offer_required`; tell the person to create the offer first (see `setup-offers`).
   - Never send `offer_id` and `course_ids` together, and never `expires` with `course_ids`.
   - **`expires`** is only what the person asked: `{ "kind": "months", "months": 1 | 3 | 6 | 12 | 36 }` (counted from today), `{ "kind": "date", "ends_on": "YYYY-MM-DD" }` (until the end of that day, in the future) or `{ "kind": "none" }` (no end date). If the person said nothing about an end date, **leave `expires` out**: that never touches an end date someone already has. Only an explicit "no end date" (`none`) removes one: do not send it unless they said so.
2. **Preview first.** Call `preview_member_invites` with the people and `offer_id` + `expires` (or `course_ids`). Never call `invite_members` without a preview of that same list and dates.
3. **Show the whole table**, one row per person: email, community, what happens and which email they get.
   - `will_get_access` + `set_password`: new person, gets an email to create their password.
   - `will_get_access` + `access_added`: already has an account, gets an email saying they have access to a new community.
   - `will_get_access` + `unknown`: Stronux could not tell which email; they can still be invited.
   - `already_has_access`: they already have it. Nothing happens and they get no email. With `offer_id` it carries `expires_at` (their current end date, or none) and, if `reason` is `paid`, they paid for it: it is never touched.
   - `will_update_end_date` (only with `offer_id` and `expires`): they have access given by the owner and the end date would change to `expires_at` (null = no end date). Say it plainly ("Ana's access would now end on June 30 instead of September 1").
   - `keeps_no_end` (`reason`: `no_end_date_kept`): they have access with no end date and keep it. Say so and ask if they want the date on them too: only then send `override_no_end: true`.
   - `cannot_invite` with a `reason`: `offer_required` (the community has no published individual offer: nobody can be invited until the person creates it), `invalid_email` (ask for the right one), `staff_user` (they already work in this academy as staff: they are not invited as a member; to invite someone to the team use `invite_staff`, see the Staff section), `duplicate` (the same email twice).
   - `missing_course_ids`: they have some of the communities; only the missing ones are added.
   - `plan`: if there is a limit, say it ("500 seats, 132 used, 134 after this"). If `after` is above `limit`, the list does not fit: say so ("your plan allows 500 and this would make 503") and offer "I can invite the first N" (N = the seats left, counting only people who would get access, in the order of the list), or say the plan is changed in Stronux. Never accept an overage with a cost; if they pick the first N, preview that shorter list and ask for the yes again.
   - Say when it ends (`expires_at` of the preview, or "it does not end" with no date) and: "This access is free: it is not a payment." and "Emails cannot be taken back once they are sent."
4. **Ask for the yes** to that list ("Should I invite the N people?"). Only after they say yes to it, call `invite_members` with the same people, offer or communities, end date and `person_confirmed: true`. If the list changes in any way, preview again and ask again.
5. **Report what happened**, from the answer and not from the preview: `invited`, `end_date_updated`, `kept_no_end`, `already_has_access`, `already_paid`, `failed` (with `error`) and `not_attempted`. `warning: follow_up_failed` means the access was given but a follow-up step (membership or email) did not finish: say so; do not give it again.

## Rules

- **50 people at a time.** For more, preview, confirm and give access 50 at a time, and say so ("I will do it in 2 rounds of 50").
- **Someone who already has access gets nothing.** Say it in the table; never invite them again to "resend".
- **One person failing does not stop the list.** Report each failure in its own words: `staff_user`, `email_linked_to_other_account`, `invalid_email`, `offer_required`, `invite_failed`.
- **A full plan** (`plan_limit_reached`, with `limit`) leaves out the people it cannot fit (with `course_ids` the list stops there and the next ones come back as `not_attempted`): say who was not given access and that the plan is changed in Stronux. Never show `upgrade_url`, the price of a Stronux plan or any billing or checkout link.
- **Never remove access, import a file or resend an invitation.** Those are done in Stronux, Members. If the person asks, say so. The end date is only set when giving access (`expires`); what someone paid for is never changed.
- **Only emails the person gave you.** Never add a name, an id or anything else about a person that you were not given.

## Staff: invite someone to the team

Members are learners. Staff work in the academy as **Instructor** or **Admin**. This also sends a real email and uses a seat of the plan, so it also needs a yes.

- `describe_staff_roles`: what each role can and cannot do. Writes nothing. Use it whenever the person asks what a role is, and always before the yes.
- `invite_staff`: invites one person to the team with `email`, `role` (`instructor` or `admin`), optional `course_ids` (community ids from `list_offers`) and `person_confirmed`. Needs Publish on, like `invite_members`.

### The flow, always in this order

1. **Get the person and the role.** Email, and instructor or admin. If the person says "so she can edit communities", that is **Admin**, not Instructor: say so. Never guess an email or a role.
2. **Call `describe_staff_roles` and show it.** Before asking for the yes, show the email, the role, the communities (or, if none were given, "all the communities that exist today", not the ones created later) and, in plain words, what that role can and cannot do.
3. **Ask for the yes** to that person and that role. Only then call `invite_staff` with `person_confirmed: true`. One person per yes: for a second person, show and ask again.
4. **Report from the answer.** `invited: true` means a new person got the team email; `invited: false` means they already had an account and now have the role. Tell them they will appear in Members, Team.

### Rules

- **Never the owner.** If the person asks for it ("make her the owner"), do not call anything: ownership is transferred from Stronux and asks for the security code. The tool answers `role_not_allowed` if it is tried.
- **Never remove or change a role.** There is no tool to take someone off the team, change their role, take communities away or transfer the ownership: those are done in Stronux, Members, Team. If the answer is `already_on_team`, say which role they have today and that changing it is done from Stronux.
- **A full plan** (`plan_limit_reached`, with `limit`): say that the plan has no more seats for that role and that the plan is changed in Stronux. Never show `upgrade_url`, the price of a Stronux plan or any billing or checkout link.
- **No permission** (`forbidden`): only people who manage the team can invite staff; the person can ask an owner or do it from Stronux.
- **Publish off** (the answer says Publish is turned off): tell the person to invite from Stronux, Members, Team, or to turn Publish on; do not try again.
- **Only what the person gave you.** Never invent an email, a role or a community.

## Nudges: remind members who need a hand

A nudge is a reminder by email and app notification, the same as Send a nudge in Stronux. It sends real emails, so it only happens after the person says yes to the exact list. It needs Publish on, like `invite_members`, and the permission to invite in that community.

- `list_members_at_risk` (read only) gives the people of one community and their `member_id`.
- `send_nudge`: `course_id` (the community), `member_ids` (1 to 200 from `list_members_at_risk`), optional `message` (1 to 1000 characters; it can use `{first name}`, `{community}` and `{next lesson}`), optional `channels` (`email`, `push`; both by default) and `person_confirmed`.

### The flow, always in this order

1. **Get the list** with `list_members_at_risk` (or the people the person names from it). Never use ids that did not come from that tool.
2. **Show who would get it:** the names, how many, the community and the text if the person wrote one (otherwise "Stronux sends its usual text"). Say that members get at most one nudge every 14 days and those who got one are skipped.
3. **Ask for the yes** to that list. Only after it, call `send_nudge` with `person_confirmed: true`. If the list or the text changes, ask again. Without `person_confirmed` the tool answers `confirmation_required` and sends nothing.
4. **Report from the answer:** `sent_count`, and `skipped` (each with `reason` and `days_ago`, for example "Ana got one 3 days ago").

### Rules

- **All in the 14-day cap** (`all_in_cooldown`): say "Everyone in this list got a nudge in the last 14 days." and that nothing was sent.
- **200 at a time.** For more, confirm and send 200 at a time.
- **Never tell a member they are "at risk".** The word is for the owner; the message is a friendly reminder.
- **No permission** (`forbidden`): the person needs the invite permission in that community; an owner can change it in Stronux, Members, Team. Publish off: tell them to send it from Stronux, Members, Retention, or to turn Publish on; do not try again.
- **No money.** Cancellations and revenue are in Stronux, Members, Retention.
