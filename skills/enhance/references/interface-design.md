# Interface craft for Enhance

Adapted from the user's supplied Gemini Frontend Design reference, attributed in
that reference to Google Gemini, version 1.0.0, Apache-2.0.
Read this only for interface mockups or requested interactive previews.
It does not turn a canvas enhancement into permission to build or publish a site.
Explicit requests and an existing product's design system take precedence over
these defaults. Apply implementation guidance only when editing a live interface
or preview is within the request and supported by the active tools.

## Match the opening to the task
Identify what the visitor should understand or do first.
Dashboards, tools, documentation, news, search, and directories should open into
their content or workspace. Do not hide useful controls behind a marketing hero.
For a brand, product, event, portfolio, or story that benefits from a hero, choose
a deliberate composition: monumental type over a wide stage, full-bleed imagery,
layered foreground depth, or a graphic poster treatment.
Avoid automatically repeating a half-width headline beside a boxed image.
Keep hero support to one or two short lines, preferably 25 words or fewer, with
one clear primary action. Retain secondary actions when the actual workflow needs them.
Do not append decorative KPI strips or fabricated claims.
Keep desktop navigation compact, with a stronger brand presence than menu links.
Use a continuous top surface when it serves a hero; give sticky headers sufficient
separation on scroll to keep content and navigation readable.
Sustain the opening's craft across subsequent sections instead of reverting to
repeated generic card rows. Vary composition according to content and purpose.

## Color and typography
Reuse established tokens. In a new interface, define roles for background,
secondary surface, primary and muted text, and a deliberate accent; reserve
additional status colors for genuine meaning.
Target WCAG AA contrast: at least 4.5:1 for normal text and 3:1 for large text.
Choose typefaces for the subject's character, using one versatile family or a
purposeful pair. Use tabular numerals for aligned counts rather than adding a
third monospace family, except where code or terminal content needs it.
For a new interface, start with three body size roles: heading, body, and small.
A dense table or dashboard may justify an additional compact role. Primary hero
type and the brand wordmark can have their own scale.
Keep prose and its lists at one body size. Prefer sentence-case labels, readable
line lengths around 65 characters or less, and weight/spacing over extra size steps.
Avoid tiny text in the opening viewport; aim for at least 13 CSS pixels for
supporting text in rendered interfaces. This is not a canvas-coordinate limit.
Let display type have presence without clipping words at smaller widths.

## Purposeful imagery and uncluttered controls
Use images when they explain the subject or establish the intended character.
Dense workspaces rarely benefit from decorative photography among controls.
Match aspect ratios, lighting, and palette across assets. Compose negative space
for overlaid text and verify contrast against the actual image.
Use available user assets, native artwork, or suitable image tools. Do not invent
asset URLs, claim an asset was generated when it was not, or flatten editable
canvas work without authorization.
In code deliverables, use project-relative asset paths rather than machine-local paths.
Start sections directly with useful headings. Omit decorative eyebrow labels,
badges, arbitrary numbering, fake LIVE indicators, and scroll cues.
Preserve genuine categories, semantic statuses, and actual sequence numbers.
Use spacing, dividers, or surface changes before nesting bordered cards.
Prefer tabs, radio groups, switches, or selects for choices rather than button walls.
Give content sections one primary action unless the task requires multiple actions.
Write direct, concrete copy; avoid filler claims and commentary about the design.
Keep headlines intact rather than forcing ornamental line breaks or italic fragments.
For newly written interface copy, prefer plain punctuation over decorative dashes;
preserve user-provided text unless its editing is requested.

## Motion in interactive previews
Use motion to explain state changes or content, keeping utility scrolling native.
For ordinary feedback, start around 140-240 ms with an ease-out curve.
Name the transitioned properties; prefer transform and opacity when suitable.
Avoid transition-all, idle bobbing, and effects that obscure controls.
Honor prefers-reduced-motion and leave text and controls visible at rest.
Do not add animation to a static canvas mockup merely to satisfy this reference.

## Verify the complete interface
For a static canvas mockup, inspect its full bounds, readable working scale, and
critical details. Do not claim responsive behavior or keyboard interaction was tested.
For an implemented preview, run the existing local preview workflow when available
so real fonts and assets load. Inspect the desktop opening and scrolled sections,
then a mobile viewport such as 390 x 844. Adapt to supplied target devices.
Check header behavior, text contrast, unclipped headings, horizontal overflow,
consistent type hierarchy, image crops, and quality through the final section.
Exercise relevant controls and keyboard focus; check reduced-motion behavior.
Make a focused correction pass and inspect affected views again.
Report concrete tool or verification limitations rather than implying checks passed.
