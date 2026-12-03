# Matchday BD

A Premier League fixture and broadcaster finder for Bangladesh. It shows upcoming kickoffs in Bangladesh time and lets you filter by club.

[Open the public demo](https://matchday-bd.thankfulglade8.chatgpt.site)

## What the site does

- Fetches the Premier League fixture feed from [OpenFootball](https://github.com/openfootball/football.json) and shows scheduled matches in the next 14 days.
- Converts kickoff times from London time to Bangladesh time, accounting for UK daylight saving changes.
- Links to Toffee's live page for viewers in Bangladesh. An EPL Pass may be required.

Matchday BD does not host video or provide confirmed free-stream links. The demo directs viewers to the provider's live page.

## Run locally

Use Node.js 22 or newer. Build the Worker, then run it locally with Wrangler:

```sh
node build.mjs
npx wrangler dev dist/server/index.js
```

Open the URL shown by Wrangler. The fixture endpoint requires network access to the OpenFootball feed. Kickoff times are subject to schedule changes.
