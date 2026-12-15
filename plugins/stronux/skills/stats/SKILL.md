---
name: stats
description: Use when the person asks how their academy is doing, who joined, who left, who is inactive, who is at risk or who the top members are ("how is my academy doing this month", "who joined last week", "who left Photography Basics", "who is at risk this week", "who are my top members this week", "cómo va mi academia", "quiénes entraron esta semana", "quiénes se fueron", "quiénes están en riesgo", "quiénes son mis mejores miembros de la semana").
---

# Academy stats

Read only: nothing here asks for the yes, and nothing changes in Stronux. Stronux calculates every number; never add up, average or estimate them yourself. Answer in the language the person writes in.

**Academy:** call `whoami` first and pass `space_id` in every other tool. With more than one academy ask which one (by name or handle, never the id); the numbers of one academy are never mixed with another's. If a tool answers `space_choice_required`, `space_not_connected` or `space_mismatch`, explain what happened and call `whoami` again. The rules are in `setup-offers` section 1.

## Tools

- `get_academy_stats`: the numbers for the academy and for each community.
- `list_member_changes`: the names behind a number (`new`, `left`, `inactive`, `not_started`).
- `list_member_joins`: who joined, day by day.
- `list_top_members`: the members with the most points in the leaderboard of a community (see "Top members").
- `list_members_at_risk`: who needs a hand in one community (see "Who is at risk").

For the email list (leads, opens, clicks), use the `audience` skill.

## What to ask

Ask only what you cannot deduce. Two things matter: the **period** (the last 7, 30 or 90 days; use 30 if they do not say, and there is no "this month" or custom date range: say so if they ask for one) and the **community** (omit `course_id` for the whole academy; take the id from `list_offers`).

## What each number means

Say it in these words, so the person reads the same thing every time:

- **Members with access:** people who can open the community today (guests who were invited and never came count).
- **Active:** members who visited in the period.
- **New:** members who got access in the period.
- **Left:** people who **lost access to a community** in the period (a subscription that ended or an access with an end date that arrived) and do not have access today. The day is approximate: it is when Stronux saw the change, so only mention it as the exact day if the person insists.
- **Inactive:** members with access who have not visited in more than 30 days, whatever the period.
- **Per community:** average progress (percent), how many finished (100 percent) and how many have not started. If `progress` is null, the person cannot see progress for that community, or the community has too many members to calculate it (`progress_note` says `too_many_members`): say so and move on.

Show the academy numbers first, then one table with a row per community, and offer the next step ("do you want to see who left or who has not started?"). For the whole academy the answer may also bring `creator_level` (the owner's level, name and points) and, while the Stronux Challenge runs, `challenge_status` and `challenge_rank`: mention them in one line only if they come.

## Names

Numbers by default. Give names only when the person asks, from `list_member_changes`:

- Up to 20 people per call. Say how many there are in total ("showing 20 of 34") and call again with `next_cursor` only if they ask for more.
- Each person has a name, a community and a date. A person with no name is "no name": never invent one and never guess it from anything else.
- Never show an email, an id, the progress of one person by name, or anything else you were not given. To write to someone or open their profile, point them to Stronux, Members.

## Who joined, by day

`list_member_joins` takes `days` (1 to 90, 7 by default) and an optional community. "Joined" means the first day a person had access to a community in the academy, even if they are gone now. Days are cut in the person's own time zone (the answer says which one).

- Show a table: **Day · How many joined · Who** (name, the community and how they came: offer name, invitation, import or join link).
- Show **every day** of the range, with 0 where nobody joined. The count of every day is always complete.
- If someone has `already_member: true`, mark them "was already in another community": they are new to this community, not to the academy.
- Names come 20 at a time. When there are more, say "showing 20 of 31" and ask if they want the rest; continue with `next_cursor` (the range and community travel inside it).
- If they only want how many per day, do not list names.

## Top members

`list_top_members` answers "who are my top members?". It takes an optional `course_id` (a community, from `list_offers`) and `period`: `week` (the default), `month` or `all`. Without `course_id` it gives the top 5 of every community with levels on; with it, the top 10 of that community.

- Show a table per community: **Rank · Name · Level · Points**. The level name comes in `level_name`. Read the points as they come: they are the same as the Leaderboard tab in Stronux.
- The week starts on Monday in the time zone of the academy (`resets_at` says when it resets, null for `all`). If `empty` is true, say nobody has earned points in that period.
- Members who chose to hide, members the team hid and the team itself never appear: do not say "only N people" as if it were the whole community.
- If `truncated` is true, say only the first 20 communities are shown and ask which one they want.
- `levels_disabled` or `leaderboard_disabled` means the owner turned levels or the leaderboard off in that community: say so and that it is turned on in Stronux. `course_not_found` means that community is not in this academy or the person cannot see it.
- Never show an email or an id: the answer has none.

## Who is at risk

`list_members_at_risk` answers "who is at risk this week?" for **one community**: it needs `course_id` (from `list_offers`; if the person has several communities and did not say which, ask by name). It gives the same numbers as the Retention card in Stronux (Members, Retention), calculated by Stronux: never add up or estimate them.

- Say the figures first: **at risk** (`at_risk.count`, with how many are inactive 14+ days and how many are stuck on a lesson) and **active this week** (`active_this_week.count`, and `previous` when it is not null: "vs last week"). Then a table: **Name · Why · Detail** (`reason`: inactive, stuck, not started; `detail` as it comes) and, if `last_nudged_at` is not null, when they last got a reminder.
- `filter` is `at_risk` by default. Use `inactive_14d`, `stuck`, `not_started`, `not_counted` or `finished` only when the person asks for that group. People who bought once (a one-time purchase) or finished every lesson do not count as at risk (`not_counted` says why).
- With `stuck` or `inactive_14d`, say first who counts (`section_counts.counted`, the same number as `at_risk`), then the sections: `community_active` (no lessons in 7+ days but active in the feed; not at risk) and `not_counted` (bought once or finished). Each person has `section`; never add people of the other sections to the at risk number.
- Up to 20 people per call. Say how many there are ("showing 20 of 34") and call again with `next_cursor` only if they ask for more.
- `muted: true` means the team muted that person in the community: say it next to the name.
- `status: too_few_members` means the community has fewer than 5 members and Stronux shows no numbers yet: say so and stop.
- `forbidden` means the person cannot see the members of that community: say so and that an owner can change it in Stronux, Members, Team. `course_not_found` means that community is not in this academy.
- This is for the owner only. Never tell a member they are "at risk", never show an email or an id, and never write to someone from here on your own: to send a reminder, use `send_nudge` as the `members` skill explains (only after the person says yes to the list).

## Money

There is no money in these tools: no sales, no revenue, no prices. If the person asks about money or cancellations, say "I do not have money data: look at Stronux for sales and payments (cancellations are in Members, Retention)" and do not estimate it from the member counts.
