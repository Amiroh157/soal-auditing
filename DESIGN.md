# Berkas belajar / Laboratorium auditing

## Brief
Indonesian independent study aid for Amiroh: eight supplied slide decks plus researched
PRATON/ATLAS material, organised as ONE course with nine editorial chapters, not nine official
UT modules. Two original 40-question practice exams, 100 minutes each. Public GitHub Pages,
no backend, no original slides published, no official UT identity or implied endorsement.

## Three concepts
| Territory | Idea / anchor | Signature / screenshot | Emotion | Originality / fit / feasibility / portability |
|---|---|---|---|---|
| Professional material | An indexed working-paper file; audit documentation is the subject's actual instrument | A nine-tab file opens into a legible study chapter; deep navy file and gold index | Prepared, precise | 4 / 5 / 5 / 2 |
| Learning process | Evidence becomes an opinion; audit reasoning connects risks and conclusions | An evidence path fills as chapters finish | Curious, analytical | 4 / 5 / 4 / 3 |
| Formal | A 100-minute typographic instrument; actual practice exam duration | Huge clock with a question matrix | Focused, urgent | 3 / 4 / 5 / 4 |

Pick the working-paper file: the visual structure, subject, chapter index and assessment record
share one rule. The timer is functional, not an animated decoration.

## Concept card
Idea: A personal audit file, from the first piece of evidence to a defensible opinion.
Metaphor: Indexed audit documentation, annotation tabs, working paper references.
Signature: The home file diagram aligns nine tabs with the chapter index. Hover/focus selects
one tab and its title on a single index driver. A page settles when a file opens.
Emotion: Calm readiness, not exam anxiety.
Motion verb: Settle and align.
Screenshot: Oversized “Bukti dulu. Opini kemudian.” with a navy indexed working-paper object.

## Stack
Astro static generation + vanilla TypeScript quiz; real HTML for every chapter, tiny client JS,
no server requirement, GitHub Pages subpath support. GSAP + Lenis; no GL, no loader.
This refines the initially proposed hand-written HTML into generated static HTML for reliable
per-chapter metadata and accessible content. No user-facing hosting change.

## System
Palette: ground #0c131c, surface #141f2b, ink #f2f1ec, muted #aeb8c3,
line #354351, accent #dcc08b. Gold comes from brass file labels, blue from bound audit folders.
Typography: Google Newsreader (display 400, italic) + Manrope (body/UI 400/500/600/700).
No Inter/Fraunces reflex. Self-host fonts with swap. Body 17px, 1.6 line-height;
display clamp(3.4rem, 7.1vw, 7rem), tracking -.045em, 1.02 leading.
12 columns, 28px gutters, 1280px content. Mobile 4 columns with 20px margins.
Radius: 5px paper edges. Timings: power3.out, .25s feedback, .55s page settle.
Still at rest by deliberate choice: this is a concentration tool, not a showreel.
The signature responds to focus, pointer and touch; under reduced motion it changes without travel.
No animation of the exam timer; wall-clock deadline persists across reloads.

## Compositions
Home poster:
  [wordmark                              chapter / exam / sources]
  [course ref                    personal study aid]
  [oversized statement x 7 cols] [working paper / 5 cols]
  [read / exam actions]          [nine tabs]
  [9 chapters          80 questions           100 min]
Index:
  [heading + explanation / 4 cols] [nine numbered file rows / 8 cols]
Exam section:
  [large statement / 6 cols] [A paper ticket / B paper ticket / 6 cols]
Sources:
  [source principles] [UT / IAPI / Kemenkeu references]
Footer:
  [large Berkas belajar] [independent aid / privacy / GitHub]
Chapter:
  [breadcrumb] [chapter title / summary]
  [sticky file index / 3 cols] [short summary + detailed sections / 9 cols]
  [case / correction / key terms / source links / complete + next]
Exam:
  [title + native navigation] [instructions / start]
  [one question / 8 cols] [timer + question matrix / 4 cols]
  [confirmation dialog] [score + per-chapter diagnosis + complete explanations]
404:
  [404 file reference] [“Berkas ini tidak ditemukan.” + home]

## Content integrity
All illustrative companies and calculations are labelled fictional teaching examples.
No fake credentials, logos, pass grades or official exam provenance.
Correct inverse materiality/evidence relation. Percentages are examples, never mandatory rules.
Four opinion types; emphasis paragraphs are not a fifth opinion. Going concern uses a separate
material-uncertainty section when appropriate and disclosures adequate, not an automatic disclaimer.
References accessed December 2026. Specific effectiveness depends on audit period and version.

## Genericness test
Replaced uniform nine-card grid with file rows; no gradients, stock photo, floating decorations,
hero eyebrow stack or repeated feature cards. Nine/80/100 are functional true counts.
No explainer figure needed: native text and a small semantic risk/procedure table do the teaching.

## QA
Two production screenshot and functional passes required. Reports and external critic kept in
.shots (not published). No score claims without evidence.

### Review improvements
Independent first evidence-only score: 7.10. Fixed accessible names, aborted view-transition
promise handling, selected-tab feedback. Phone exam is now question-first, with one visible
compact timer and a collapsed question map after the question. Review is collapsible with
chapter/status filters. Chapter 7 includes a decision working paper for applying SA 705.
Removed the non-informative status dot as the final accessory cut. Deliberate idle stillness
remains appropriate for a concentration tool. No award or professional-certification claims.
