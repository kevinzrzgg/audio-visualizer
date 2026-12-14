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
- 2026-12-13 · Maker chose build: The built page passes all 6 acceptance samples: (a) backend-manifest.json declares "backendMode": "STATIC_ONLY" (no Worker routes; every tool runs client-side). — why: The build check failed on four lines, all fixable at the build layer with a sharper brief; the plan, samples and copy are correct. (1) sandbox_gate: backend-manifest.json has no "backendMode" — the deploy reads WORKER_REQUIRED or STATIC_ONL (from run_77ee94a8-081)
- 2026-12-13 · Run 77ee94a8-081 后 Maker 选择 build（非上游阶段）：四条失败线全是构建层——backend-manifest.json 缺 "backendMode"（两工具均 client/in-browser，应设 STATIC_ONLY）、mp4-export 按钮被堆叠/覆盖层挡住点不到、visualizer 状态到 success 但结果区未渲染、空状态的运行按钮因 aria-disabled 不可按。计划、样本 — why: build_check 四条线（sandbox_gate / tool-never-ran:mp4-export / tool-sample-floor:load-and-play / tool-sample-failing:live-updates、empty-state）逐条归因后都是工程师可修的构建缺陷，样本期望与 tool-specs.json 一致。 (from run_77ee94a8-081)
- 2026-12-10 · 本站域名定为 audio-visualizer.app（关键词原词加连字符，.app 后缀）；备选 audio-visualizer.co、audiovisualizertool.com 当时也未注册。域名在 Cloudflare 买下后由平台自动接上。 — why: 站长要求按关键词另找一个没人注册的域名并定为网站域名；2026-12-10 查询时 audio-visualizer.app 可注册，已在上线清单里选定。 (from dijiang:turn_0c8f160c467f40d8a95d)
- 2026-12-10 · Maker chose build: Start the working copy (the repository kevinzrzgg/audio-visualizer now exists and is bound; the earlier refusal latch must not be taken as a product fault) and — why: The build never started: the build check's only line is agent_session_not_started:repository_not_bound, and the engineer's report shows every run_command refused after it had created and bound the repository. That is a platform latch, not a (from run_6f404e3f-de7)

## Open issues
- 2026-12-13 · 新计划 tool 样本集：visualizer=load-and-play/live-updates/empty-state，mp4-export=progress/finished-file/estimate-and-fallback；播放中 visualizer 根 data-state 必须 success 或 result（"playing" 被判 working，不算完成）；旧 pause-and-resume 冻结笔误样本已 — why: turn12 full check 仅 load-and-play/live-updates 失败（expected state success, observed working），playing→success 后应过；export 根 data-state="result" 的三个样本已通过。 (from run_77ee94a8-081)
- 2026-12-13 · QA keeps finding: route-2:no unlimited claims:"Unlimited" in text in <li> "…the finished video file. Choose how often you release Free $0 forever Unlimited plays in the browser All 12 styles and 6 color sets 16 9, 9 16 a — why: it blocked 2 QA rounds; fix its cause, and check an earlier fix did not bring it back [seen 2×] (from run_4d8add0f-17c)
- 2026-12-13 · QA keeps finding: honest-selling:price-shown-not-charged: /pricing/: "Pro $12 per month Everything in Free" shows Pro at $12 a month, but the approved plan, and the price checkout charges, is $7.99 or $1 a month. A visit — why: it blocked 3 QA rounds; fix its cause, and check an earlier fix did not bring it back [seen 3×] (from run_4d8add0f-17c)
- 2026-12-13 · visualizer 的 pause-and-resume 验收样本最后一步期望 resume 后 data-state=""，这是冻结样本的笔误：resume 后工具正确显示 "playing"（与样本自己第一段的 wait-for "playing" 及按钮文案一致）。工具不要为它改成空状态，按 key 在 self_review 里回答即可。 — why: 2026-12-13 构建检查线 /:tool-sample-failing:visualizer/pause-and-resume：同一播放里 pause→"" 和按钮回到 "Play" 都通过，只有最后 resume→期望 "" 失败，观察到的是 "playing"。 (from run_c1dc84b0-e0f)
- 2026-12-13 · audio-visualizer.app 的 Cloudflare zone 已建（5a8e0a66c20df7f9192dc507d969d7cd，pending），但站长的 API token 没有 Domain Registration 权限，registrar 购买接口返回 code 10000 authentication error——注册这一步只能站长在 Cloudflare 面板里买（或先授权限），不要在 repair  — why: 2026-12-13 实测 POST /accounts/{id}/registrar/domains 被拒；RDAP/dig 当时显示域名未注册，zone 建立后 status=pending、activation_failure_reason=unresolvable，等注册后自动激活。 (from run_c1dc84b0-e0f)

## Lessons
- 2026-12-13 · visualizer 空状态的运行按钮必须可见且可按（保留 not-ready 降对比外观但去掉 aria-disabled/disabled）；按下后空状态需含 "Choose a song first"、"Drop a song in" 和 "Files stay on your device — nothing uploads"。播放中根 data-state 用 "success"/"result"，视觉上的 playing 样 — why: design-direction.md:97 的 aria-disabled="true" 让 QA 判定按钮"not enabled when pressed"，empty-state 样本无法播放；m54c0v 已记录 "playing" 被判 working。 (from run_77ee94a8-081)
- 2026-12-13 · check_design 的 prose 参数必须传完整正文文本,不能传 read_output 的摘录 id——传 id 会把存储的中文正文整个覆盖成那行字,导致 components/中文检查全部回退,必须整篇重写。 — why: run_4922d7f9 后续设计轮:prose:"[read earlier...]" 被当作字面文本存入,check 立即报 0 汉字;重发全文才恢复。 (from run_61d5b9f1-3e9-design)
- 2026-12-10 · This site launches free first on purpose: no sign-in, no checkout, no /login or /account. The build check's "launches free first" line is expected every round and must not trigger a re-plan or switching payments on. — why: PRD, pricing contract and done criteria all state the free-first launch; the engineer's build never started only because the working copy was refused (repository_not_bound) before the repository was bound. (from run_6f404e3f-de7)
- 2026-12-10 · 首页放映窗高度必须封顶（桌面约 420px、手机约 190px），标题最多两行、手机隐藏照片，否则播放键掉出首屏。 — why: 首页首屏渲染实测：按 16:9 自然比例撑开的画布把播放键挤到 1440×900 首屏之下，标题折成三行。 (from run_4922d7f9-0fe-design)
