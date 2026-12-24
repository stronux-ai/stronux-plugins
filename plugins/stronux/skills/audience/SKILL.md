---
name: audience
description: Shows how the person's Stronux email list is doing and drafts an email to a group of it (everyone who left their email, a waitlist, the members of a community or the buyers of an offer). Use when they ask about their Stronux email list or ask to email one of those groups ("how is my email list doing", "email my waitlist"). It sends only after the person sees the email and how many people it reaches and says yes.
---

# Audience: the email list and emails to a group

The audience is everyone the academy can email: people who left their email (leads), the waitlist of an offer, the members of a community and the buyers of an offer. Answer in the language the person writes in.

**Academy:** call `whoami` first and pass `space_id` in every other tool. With more than one academy ask which one (by name or handle, never the id); the numbers, the draft and the yes belong to that academy. If a tool answers `space_choice_required`, `space_not_connected` or `space_mismatch`, explain what happened and call `whoami` again. The rules are in `setup-offers` section 1.

These tools need the permission to manage people in the academy (`forbidden` otherwise: the person can ask an owner or do it from Stronux).

## Tools

- `get_audience_stats`: how the list is doing this week. Read only.
- `draft_audience_email`: prepares an email and says how many people it reaches. Sends and saves nothing. Read only.
- `send_audience_email`: sends it, now or at a set time. It emails real people and cannot be undone, so it needs the person's yes in the chat and Publish on (your AI app may also ask the person to confirm it: say it once).

## How the list is doing

`get_audience_stats` gives the numbers Stronux calculates, the same as the Audience page: new leads this week and last week, where they came from (`by_source`), how many can be emailed (`reachable`), how many bought in the last 90 days (`buyers_90d`, `buyers_90d_pct`) and the results of the latest emails (sent, open rate, click rate, sales). Show them as they come; never add up or estimate. Opens are an estimate: say so. There are no names or emails here, and you never guess revenue from these numbers.

## Email a group, always in this order

1. **Get the group and the message.** The groups are `{kind: "leads"}`, `{kind: "waitlist", offer_id}`, `{kind: "community_members", community_id}` or `{kind: "buyers", offer_id}`; take the ids from `list_offers` (for a community, its `course_id` there goes in `community_id`). If a name is ambiguous, ask which one. Subject up to 150 characters, plain text body up to 5,000 (`{first name}` and `{academy name}` are filled in per person), and optionally a button (`button_label` up to 40 characters, with `button_offer_id`). Write the text with the person; never invent an offer, a price or a promise they did not give.
2. **Draft first.** Call `draft_audience_email` with the groups and the text. A person in two groups gets one email.
3. **Show the draft:** the groups in plain words, the subject, the text exactly as it will go out, the button, the sender, how many people it reaches (`recipients`), how many were left out (`excluded`) and how many emails are left this month (`quota_left`). If `fits` is false, say it does not fit and that nothing can be sent until there is room; do not offer to buy more.
4. **Ask for the yes** to that email and that group ("Should I send it to the 412 people now?"). If the person wants it later, ask for the date and time and pass it as `scheduled_at` (ISO, UTC, in the future); say the time back in their own time zone. If the group, the text or the time changes, draft again and ask again.
5. **Send.** Only after the yes, call `send_audience_email` with the same groups and text and `person_confirmed: true`. Without it the tool answers `confirmation_required` and sends nothing.
6. **Report from the answer:** sent or scheduled, to how many, and when.

## When it does not work

- `quota_exceeded`: not enough emails left this month (the answer says how many). Nothing was sent.
- `postal_address_required` or `marketing_paused`: the person fixes it in Stronux; you cannot.
- `no_recipients`: nobody in that group can be emailed. Nothing was sent.
- `publish_disabled`: Publish is off. Give the draft as a suggestion and tell the person to send it from Stronux or turn on Publish in Settings > AI assistants. `scope_missing`: the connection has no permission to send; the person connects Stronux again.

## Rules

- **One email per yes.** A yes is for the email and the group of your last draft, not for another one.
- **Nothing is taken back.** You cannot cancel, edit or delete an email that was sent or scheduled: that is done in Stronux, if it can be.
- **No names or emails.** The tools give numbers only; never ask for or list the people's emails.
- **Never write to one member from here.** To remind members of a community who need a hand, use `send_nudge` as the `members` skill explains. To post in a community, use the `community` skill.
