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
- 2026-12-13 · QA keeps finding: route-2:no unlimited claims:"Unlimited" in text in <li> "…the finished video file. Choose how often you release Free $0 forever Unlimited plays in the browser All 12 styles and 6 color sets 16 9, 9 16 a — why: it blocked 2 QA rounds; fix its cause, and check an earlier fix did not bring it back [seen 2×] (from run_4d8add0f-17c)
- 2026-12-13 · QA keeps finding: honest-selling:price-shown-not-charged: /pricing/: "Pro $12 per month Everything in Free" shows Pro at $12 a month, but the approved plan, and the price checkout charges, is $7.99 or $1 a month. A visit — why: it blocked 3 QA rounds; fix its cause, and check an earlier fix did not bring it back [seen 3×] (from run_4d8add0f-17c)
- 2026-12-13 · visualizer 的 pause-and-resume 验收样本最后一步期望 resume 后 data-state=""，这是冻结样本的笔误：resume 后工具正确显示 "playing"（与样本自己第一段的 wait-for "playing" 及按钮文案一致）。工具不要为它改成空状态，按 key 在 self_review 里回答即可。 — why: 2026-12-13 构建检查线 /:tool-sample-failing:visualizer/pause-and-resume：同一播放里 pause→"" 和按钮回到 "Play" 都通过，只有最后 resume→期望 "" 失败，观察到的是 "playing"。 (from run_c1dc84b0-e0f)
- 2026-12-13 · audio-visualizer.app 的 Cloudflare zone 已建（5a8e0a66c20df7f9192dc507d969d7cd，pending），但站长的 API token 没有 Domain Registration 权限，registrar 购买接口返回 code 10000 authentication error——注册这一步只能站长在 Cloudflare 面板里买（或先授权限），不要在 repair  — why: 2026-12-13 实测 POST /accounts/{id}/registrar/domains 被拒；RDAP/dig 当时显示域名未注册，zone 建立后 status=pending、activation_failure_reason=unresolvable，等注册后自动激活。 (from run_c1dc84b0-e0f)
- 2026-12-10 · The working copy arrived with an empty components/native/registry.tsx: no page was ever written, so `npm run build` fails with native_route_missing:/pricing until "/" and "/pricing/" are registered there. — why: The earlier engineer's run was refused (repository_not_bound) before any page was authored; the tree holds only the starter. (from run_96dc2473-0cb)

## Lessons
- 2026-12-13 · check_design 的 prose 参数必须传完整正文文本,不能传 read_output 的摘录 id——传 id 会把存储的中文正文整个覆盖成那行字,导致 components/中文检查全部回退,必须整篇重写。 — why: run_4922d7f9 后续设计轮:prose:"[read earlier...]" 被当作字面文本存入,check 立即报 0 汉字;重发全文才恢复。 (from run_61d5b9f1-3e9-design)
- 2026-12-10 · This site launches free first on purpose: no sign-in, no checkout, no /login or /account. The build check's "launches free first" line is expected every round and must not trigger a re-plan or switching payments on. — why: PRD, pricing contract and done criteria all state the free-first launch; the engineer's build never started only because the working copy was refused (repository_not_bound) before the repository was bound. (from run_6f404e3f-de7)
- 2026-12-10 · 首页放映窗高度必须封顶（桌面约 420px、手机约 190px），标题最多两行、手机隐藏照片，否则播放键掉出首屏。 — why: 首页首屏渲染实测：按 16:9 自然比例撑开的画布把播放键挤到 1440×900 首屏之下，标题折成三行。 (from run_4922d7f9-0fe-design)
