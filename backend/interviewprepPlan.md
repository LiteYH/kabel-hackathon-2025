1) Question Bank (CS-only, web-scraped + curated)

Goal: “LeetCode for interviews”—clear subcategories with explainable expected points.

What to ship:

Taxonomy (MVP)

Full-Stack → Frameworks, API/Endpoints, Database/SQL, DevOps, System Design

Backend → API design, Microservices, Security, Testing/Obs

Data/ML → SQL, Metrics, Validation/Leakage, Model Explain

Question card: prompt, expected_points[] (3–6 bullets), difficulty, time_hint.

**Web-scrape plan (read-only): crawl reputable public pages (company engineering blogs, interview Q&A posts), then moderate into your schema. Store local JSON.

Personalization: default persona = “Keith: hackathon-heavy CS student (HMM, zkLogin, agent workflows)” → surface more system design/API/SQL prompts and seed “expected points” with metrics/examples aligned to your story (e.g., idempotency keys, backtesting metrics, latency p95, gas/nonce handling).

Quality bar: every prompt must include expected points so the scorer can anchor feedback.

2) Anxiety Coaching (micro-exercises that actually work)

Goal: reduce pre-interview arousal and boost perceived control in <2 minutes.

Ship these four tiles (all English-only):

Breathing (default) — choose exhale-weighted “cyclic sigh” or 4-7-8

Why: randomized/controlled studies show brief structured breathwork improves mood and reduces state anxiety, often outperforming unguided mindfulness; meta-analyses also find small-to-moderate effects on stress/anxiety. 
PMC
+1

4-7-8 specifically shows anxiety reduction and autonomic changes (HRV/parasympathetic increases). 
PubMed
+1

UI: 60–120s animation with soft haptics; option A: Inhale 4 – Hold 7 – Exhale 8; option B: 1–2 min exhale-emphasized cyclic sigh. Quick safety tip for users with respiratory/heart issues. 
Cleveland Clinic

Visualization (success rehearsal)

Scripted 45-second mental rehearsal: “walk into the room… first question… you pause, structure with STAR…”

Rationale: mental rehearsal/visualization improves non-technical performance and reduces stress reactivity in high-stakes tasks. 
PMC

Positive Self-Affirmation (two lines max)

Prompt user to affirm core values/strengths (“I lead integrations under pressure; I turn constraints into features”).

Evidence links self-affirmation to better problem-solving under stress and stress-buffering neural effects. 
PMC
+1

Quick Tips

3 tiny behaviors that down-regulate anxiety: label the emotion (“I notice nerves”), slow first sentence (“pace the opener”), and answer outline first (STAR bullets) before full answer.

Completion widget: “Exercises completed 0/4” with small streaks; never penalize missing days.

3) Answer & Feedback (manual text input → 1 LLM)

Goal: let you paste/type answers; get a /10 with concrete, role-aware edits.

What to ship:

Scoring rubric (0–2 each → /10 total)
Relevance • STAR structure • Specificity (metrics/examples) • Technical accuracy • Clarity/conciseness.
Always output:

3 Strengths (quote transcript phrases)

3 Improvements (one-line, actionable)

Rewrite (bullets): a tighter version in your voice (seed with your profile)

Keith persona hooks: scorer is primed with your story summary (HMM trading, zkLogin, agent workflows) so rewrites insert authentic examples (e.g., “idempotency for /orders”, “slush wallet threat model”).

Safety: PII scrub (email/phone/IC) before storing; warn if detected.

4) History, Versions, and Session Summary

Goal: track growth; make it obvious what improved.

Ship:

Attempt timeline per question: version_n, total score + 5 subscores, time-to-answer, word count, filler ratio (if later), createdAt.

Session summary (per day): number of questions, session average, best question, common weak dimension.

Compare view: choose any two attempts → diff the bullet points (what new evidence/metrics you added).

Unique twist to stand out:
“Evidence Heatmap” — highlight every concrete evidence token (numbers, metrics, APIs, tables, endpoints, error codes) in the answer; show count per attempt and a tiny heatmap over time. It’s a confidence builder and nudges users toward measurable results (which interviewers love).

UX writing (microcopy)

Breathing tile: “2-minute calm: science-backed breathing to settle nerves before you answer.”

Visualization: “Picture the first 10 seconds: breathe, smile, structure.”

Scoring card openers: “What you did well →”, “One thing to sharpen →”.

Data model (no database yet)

Client-only (IndexedDB via Dexie)

attempts → { id, userId: "keith-demo", questionId, version, answerText, scores:{rel,star,spec,acc,clar,total}, evidenceCount, durationSec, createdAt }

sessions → { id, date, attemptsIds[], sessionAvg, bestAttemptId, weakDimension }

questions → local JSON seeded from your scraper.

profile → { id:"keith-demo", summary, tags[] }

Export/Import: allow “Download my data (.json)” and “Import” for cross-device demo.

APIs (optional, if you go serverless later)

POST /score → {answerText, questionMeta, persona} → returns rubric scores + strengths/improvements + rewrite.

POST /pii-scan → returns redaction spans.

GET /resources → static list (see below).

Acceptance criteria (MVP)

Can select role/subcategory → get prompt with expected points.

Paste/type an answer → receive /10 + strengths + 3 improvements + rewrite bullets.

Click Anxiety: Breathing → 60–120s guided cycle; completion logged.

History lists all attempts; comparing v1 vs v3 highlights what changed and shows Evidence Heatmap deltas.

Session summary shows average score and weakest dimension.

Success metrics (what to show judges)

Practice activation: % users who complete ≥1 anxiety exercise before answering.

Learning loop: avg score delta from first to third attempt on same prompt.

Evidence gain: median increase in “evidence tokens” per attempt.

Stickiness: median attempts/user/session.

Interview Resources (curated, free)

Group these into three cards inside your “Interview Resources” section:

STAR Method Guide

One-pager with template and real examples (engineering flavored).

Checklist: Situation ≤2 lines • Task 1 line • Action 3 bullets • Result w/ metric.

Common Questions (CS roles)

10 Behavioral: failure, conflict, leadership, tight deadline, measuring impact, etc.

10 Technical “explain it” prompts: REST vs GraphQL tradeoffs; idempotency; ACID vs BASE; caching layers; indexing; rate-limits; OAuth vs API keys; queues vs cron; monitoring (p95, error budget); testing pyramid.

Quick Tools

Timer (60–120s) + STAR outline field

Metric finder: small helper that suggests plausible metrics to attach (e.g., “reduced p95 latency from 800ms→320ms”).

Voice warm-up script (if you later add mic): 20-second articulation + posture cue.

Why your Anxiety Coaching is credible

Breathwork (especially exhale-weighted or structured cycles) shows RCT-level benefits for mood and state anxiety; meta-analysis supports stress/anxiety improvements. 
PMC
+1

4-7-8 has studies showing reduced anxiety and HRV shifts toward parasympathetic dominance; box/slow breathing is widely recommended by major health orgs. 
PubMed
+2
PMC
+2

Self-affirmation improves problem-solving under stress and buffers stress responses neurally—great as a 30-second pre-answer step. 
PMC
+1

Visualization/mental rehearsal has supportive evidence for performance in complex tasks; keep it short and specific. 
PMC