# Site memory

<!-- site-memory/1 -->

What this site's agents (the engineer, its repairs, the designer and the maker) decided and learned, so a mistake fixed once stays fixed.
Every build, repair and design run reads it first. It is your file: edit, add or delete any line, and add sections of your own.
One line per entry: `- date · what — why: reason (from where)`.
An owner decision that relays your words reads `- date · intent — owner's words: "…" — examples, not rules: … — why: …`: your words kept verbatim, the intent in one sentence, and what you named only as an example.

## Owner decisions
_(none yet)_

## Never do
_(none yet)_

## Product decisions
- 2026-12-10 · 本站域名定为 audio-visualizer.app（关键词原词加连字符，.app 后缀）；备选 audio-visualizer.co、audiovisualizertool.com 当时也未注册。域名在 Cloudflare 买下后由平台自动接上。 — why: 站长要求按关键词另找一个没人注册的域名并定为网站域名；2026-12-10 查询时 audio-visualizer.app 可注册，已在上线清单里选定。 (from dijiang:turn_0c8f160c467f40d8a95d)
- 2026-12-10 · Maker chose build: Start the working copy (the repository kevinzrzgg/audio-visualizer now exists and is bound; the earlier refusal latch must not be taken as a product fault) and — why: The build never started: the build check's only line is agent_session_not_started:repository_not_bound, and the engineer's report shows every run_command refused after it had created and bound the repository. That is a platform latch, not a (from run_6f404e3f-de7)

## Open issues
- 2026-12-10 · The working copy arrived with an empty components/native/registry.tsx: no page was ever written, so `npm run build` fails with native_route_missing:/pricing until "/" and "/pricing/" are registered there. — why: The earlier engineer's run was refused (repository_not_bound) before any page was authored; the tree holds only the starter. (from run_96dc2473-0cb)

## Lessons
- 2026-12-10 · This site launches free first on purpose: no sign-in, no checkout, no /login or /account. The build check's "launches free first" line is expected every round and must not trigger a re-plan or switching payments on. — why: PRD, pricing contract and done criteria all state the free-first launch; the engineer's build never started only because the working copy was refused (repository_not_bound) before the repository was bound. (from run_6f404e3f-de7)
- 2026-12-10 · 首页放映窗高度必须封顶（桌面约 420px、手机约 190px），标题最多两行、手机隐藏照片，否则播放键掉出首屏。 — why: 首页首屏渲染实测：按 16:9 自然比例撑开的画布把播放键挤到 1440×900 首屏之下，标题折成三行。 (from run_4922d7f9-0fe-design)
