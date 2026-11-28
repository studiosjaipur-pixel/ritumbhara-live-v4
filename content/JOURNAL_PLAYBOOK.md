# Journal playbook

Rules for the scheduled task that publishes a new post to /journal every Tuesday, Wednesday, Friday and Saturday.
Shivam can edit this file to change topics, tone or rules; the task reads it fresh on every run.

## Schedule and topic rotation

| Day (IST) | Pillar | `destinationTag` |
|---|---|---|
| Tuesday | Travel guide: Jaipur, Alwar or Sariska (things to do, food, markets, day trips, seasons, getting around) | Jaipur / Alwar / Sariska |
| Wednesday | Stay guide: where to stay, long stays, families, work trips, groups. Links to real property pages | the destination it covers |
| Friday | Events & festivals: something coming up in the next 2–8 weeks in Jaipur, Alwar or Sariska | the destination it covers |
| Saturday | Hosting & industry: hospitality, short-term rentals, property management, for owners and partners | Hosting |

Rotate destinations so the same city isn't covered twice in a row within a pillar.

## Before writing

1. Read `lib/journal-posts.ts`. Never repeat a slug or a topic already covered; pick a new angle.
2. Facts about Ritumbhara come only from this repo (`config/*.ts`, `lib/llms.ts`, existing pages). Never invent prices, ratings, awards, distances, guest counts, amenities or reviews.
3. Facts about places, events and festivals: verify with a web search. Event dates must come from an official or reliable source found that day. If a date can't be confirmed, write "usually in <month>" and say to check before travelling, or pick a different event.
4. Alwar-named rooms other than Apartment 813 and Studio 807 have no verified city: don't claim where they are (see `config/locations.config.ts`).

## Writing

- Voice: calm, specific, warm. Short sentences. No hype, no superlatives ("best ever", "hidden gem", "unforgettable"), no em-dash chains, no "In conclusion".
- Length: 600–900 words. `readingMinutes` = words ÷ 200, rounded up.
- Structure: opening paragraph that answers the reader's question directly, then 3–5 `heading` sections, at least one `list`. Plain text only, no markdown inside strings.
- Hosting & industry posts speak to property owners and partners, in Shivam's founder voice ("we"), drawing on how Ritumbhara actually operates (The Ritumbhara Standard). No client names, no figures that aren't public.
- Every guest-facing post ends with a short section linking where to stay, using real `relatedLinks` (property pages, `/serviced-apartments-jaipur`, `/studios-in-alwar`, `/stays-in-sariska`, `/destinations/...`).

## Fields

- `slug`: lowercase-hyphenated, keyword-led, under 60 characters.
- `title`: under 60 characters (the site adds " | Ritumbhara").
- `metaDescription`: 120–155 characters, says what the reader gets.
- `excerpt`: 1–2 sentences.
- `publishedAt`: the run's date in IST, `YYYY-MM-DD`.
- `heroImage`: reuse a URL that already appears in `config/properties.config.ts` or `lib/journal-posts.ts` and fits the topic (e.g. a property photo for a stay guide). Never use images from the web.
- `relatedDestinationSlugs`: only `jaipur`, `alwar`, `sariska`, `agra`.
- Add the new post at the **top** of the `journalPosts` array.

## Publish

1. `node --import ./tests/helpers/register-ts.mjs --test "tests/**/*.test.mjs"` and `npm run build` must both pass. If either fails, fix the post; if it still fails, don't publish.
2. Commit to `main` as "Journal: <title>" and push. Vercel deploys it.
3. Confirm the post URL returns the new title once the deploy finishes.
