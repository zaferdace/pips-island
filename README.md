# Pip’s Island 1.0.0

A standalone English and maths practice web app for Year 1 in England. Static ES modules, DOM, CSS, Web Animations and local MP3s. No framework, login, analytics or shared SATs backend.

## Run

Serve this folder over HTTPS or localhost. For example, run `python3 -m http.server 8080 --bind 127.0.0.1` and open http://127.0.0.1:8080/. Allow the service worker to finish caching before going offline. Bump the cache identifier in sw.js whenever publishing changed content.

Run `node test/core.mjs` for generator and review checks. Install Playwright and its WebKit browser for `node test/ui.mjs`. The latter uses an isolated browser and closes its own HTTP server to test offline use. The optional PW environment variable points to an installed Playwright package.

## Profiles and evidence

Four local avatar slots, each with its own queue, partial attempt and history. The Family screen shows started, independently correct and supported totals. Recent logs are capped at 120 per skill. Export downloads JSON only, with no restore UI yet. Clearing site storage can erase all progress. Do not rely on cross-device sync or parent access control. No personal information belongs in this repository.

A set is five tasks. Four unaided first attempts correct schedule two-item checks for days 1, 7 and 30, at least a day apart. Replays are free. A missed check is due again the next day. Levels can also be selected manually. This is an in-app practice signal subject to guessing and repeated content, not a validated mastery measure.

## Scope

See PLAN.md for curriculum mapping, limits and production gates. All illustrations and short synthetic recordings were prepared for this project. Nunito is bundled with its OFL notice. Pip’s Island is a working name.
