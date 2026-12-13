# DactyloVox technical audit (Phase 1, 2026-12-13)

Scope read: README, app.py, backend/llm.py, backend/tts.py, public/core.mjs, public/app.js (first 120 lines), index.html (deps/meta),
tools/synth.py (first 60 lines), config files. **Not yet read in depth:** backend/rooms*.py, public/room-ui.js, roomclient.mjs, CSS, tests' internals.
The live deployment was not exercised. Baseline: 45 tests pass, 1 skipped (real-Postgres test needs TEST_DATABASE_URL).

## What genuinely works
- On-device MediaPipe hand landmarks -> 63-d wrist-centred, palm-scaled, roll-normalised features -> weighted k-NN with rule fallback.
- Few-shot personal teaching, stored in the browser (localStorage), export/import.
- Groq sentence polish, smart replies, translate, coach, Whisper fallback; every call has a rule-based fallback.
- Two-phone rooms on Neon Postgres (hashed tokens, rate limits, 12 h expiry, cron cleanup), SOS flow, EN/UR with RTL.

## What is simulated or overstated
- `public/seed.json` = 840 SYNTHETIC samples from a parametric hand model. Labels such as Water, Doctor, Food, Help are arbitrary hand
  shapes, not Pakistan Sign Language signs. The ~99% figure is synthetic-vs-synthetic and says nothing about real signers.
- `rules()` maps finger counts to words (open hand = "Hello"): a demo heuristic, not PSL.
- Static, single-hand only. No pose, face or motion, so no dynamic signs and no non-manual markers.
- "Speech to sign" does not exist: hearing speech becomes captions + suggested text replies only. No PSL output of any kind.
- LLM polishing is English/Urdu sentence generation, not sign translation.

## Risks to fix
1. MediaPipe code/model load from cdn.jsdelivr.net at runtime: first load needs internet; self-host with a service worker for offline/PWA.
2. Rate limiter trusts `x-forwarded-for` (spoofable) and is per warm instance; use a shared store or Vercel's client IP.
3. edge-tts is an unofficial endpoint; treat as best-effort (already falls back to browser voice).
4. `index.html` carries a static `lang="en"`; verify it and `dir` switch with the UI language for screen readers.
5. Rooms: poll-based, ~1 s latency, text visible to DB owner for up to 12 h (already disclosed). Security review of rooms_api still pending.

## Dataset findings (verified from source pages, 2026-12-13)
See `training/sources.py`. Summary: UAlpha40 CC BY 4.0 (36 static + 4 dynamic); Open Data Pakistan set public-domain (alphabet + 12 words, 9 subjects,
contains synthesised variants); HF dynamic PSL Apache-2.0 (60+ words, hands-only landmarks, no signer IDs); PkSLMNM CC BY 4.0 (affect, not vocabulary);
PSL dictionary scraper: MIT for CODE only, content not licensed; WLASL: licence not yet verified, separate ASL track.
**This sandbox cannot reach Mendeley, Hugging Face, opendata.com.pk or the MediaPipe CDN, so no data has been downloaded and no model has been trained.**

## Plan
1. Phase 3 (needs a networked machine or Colab): fetch sources, build manifest with `training/manifest.py`, train static + sequence models, report real metrics.
2. Phase 2: Obsidian Teal redesign, built on the existing modules so rooms/SOS keep working (existing jsdom smoke tests guard this).
3. Phase 4-5: holistic landmarks, sequence model; speech-to-sign via verified video retrieval, which requires a licensed PSL video set and a PSL expert for gloss rules.
