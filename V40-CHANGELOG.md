# Waei Yudawi V40.0

Targeted refinement based on V39.0 and the approved mobile carousel preview.

- Five narrative nicotine scenes, based on the campaign's four-stage cycle and an added explanation of adaptation. Five local, distinct transparent WebP illustrations; no external image requests in the live journey. Swipe, two arrows and direct progress indicators. Fixed visual frame with subtle animation; reduced-motion preference respected.
- Dialogue: append only; stable scrollable conversation viewport and choice area, duplicate click guard, pending response protection, removal of whole-container animations. Six transparent character expressions. Recurring character portraits are intentionally reused for the same character/emotion across different conversations, not as unrelated symptom images.
- Each withdrawal symptom has a distinct local illustration; existing clinically relevant advice and breathing tool preserved.
- Calculator: original preset and custom prices, daily/30-day/365-day figures, optional existing goal tool. Removed lengthy explanatory examples, duplicate chart and repeated totals. Transparent glass jar with dynamically increasing coin pile, falling/rising coins, and optional soft synthesized coin sound gated by the existing audio control. Coin pile is illustrative, not a count of individual shekels.
- Restored the header confidential-question shortcut, original home form below FAQ, original team art and V38 integrated layout. No changes to anonymous-question submission or database schema.
- Removed visible V39 source footnotes and unnecessary technical display notes; retained research content and educational video links. Existing three laboratory tabs retained.
- Release and asset cache version updated to 40.0. No external database migration or live deployment performed.

QA: isolated Chromium mobile 390x844, original component markup/styles/renderers and mocked local storage, 34/34 checks passed, no captured page errors. Not an end-to-end test of production Supabase, live CMS values or iOS device audio. Standalone preview does not submit questions.
