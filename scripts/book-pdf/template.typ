// 6 x 9 in academic book; no network fonts or Typst packages.
#set document(
  title: "The Open System (The Unclosed): A Philosophy of the Open System — v42",
  author: "Hadi Servat",
  description: "Fractal Resonance Cognition (Philosophy Register). Complete v42 book, including Appendices A and B.",
  keywords: ("philosophy", "open systems", "Fractal Resonance Cognition", "v42"),
  date: datetime(year: 2026, month: 12, day: 7),
)
#set page(width: 6in, height: 9in, margin: (inside: 0.72in, outside: 0.65in, top: 0.65in, bottom: 0.7in))
#set text(font: "Libertinus Serif", size: 10.5pt, lang: "en", ligatures: false, hyphenate: false)
#set par(justify: true, leading: 0.64em, spacing: 0.7em)
#set heading(numbering: none)
#show link: set text(fill: rgb("292929"))
#show heading.where(level: 1): it => {
  pagebreak(weak: true)
  v(0.3in)
  block(above: 0pt, below: 1.5em, text(size: 19pt, weight: "bold", it.body))
}
#show heading.where(level: 2): set text(size: 12pt)
#show heading.where(level: 3): set text(size: 10.5pt)
#set block(breakable: true)
#align(center)[
  #v(1.35in)
  #text(size: 28pt, weight: "bold")[THE OPEN SYSTEM]
  #v(0.15in)
  #text(size: 18pt)[The Unclosed]
  #v(0.3in)
  #text(size: 13pt)[A Philosophy of the Open System]
  #v(0.65in)
  #text(size: 15pt)[Hadi Servat]
  #v(1fr)
  Edition v42 · December 2026
]
#pagebreak()
#set text(size: 9pt)
#v(0.2in)
#strong[Edition & AI Typesetting Disclosure]

Edition v42 (December 2026) · Author: Hadi Servat (ORCID 0009-0004-7412-5129) · Canonical web edition: #link("https://fractalresonance.com/en/books/the-open-system")[https://fractalresonance.com/en/books/the-open-system] · Typesetting & verification assisted by Codex (gpt-6.1-sol) and River on Antigravity (Gemini 4 Carbon High) under author stewardship.

Coordinator runtime/model as supplied in the dispatch: River on Antigravity (Gemini 4 Carbon (High)). Builder model ID gpt-6.1-sol was read from the Codex harness turn_context for this worktree, not inferred from a display name.

#v(0.15in)
#strong[Two-Register / Philosophy Register Notice]

Fractal Resonance Cognition (Philosophy Register). Philosophical argument and #box[world-model] synthesis; distinct from falsifiable physical claims in the Fractal Resonance Coherence physics corpus, which remain governed by #box[status-labeled] papers and empirical falsification gates.

#v(0.15in)
Copyright © 2026 Hadi Servat. The canonical web edition declares CC BY-NC-ND 4.0. An AI language model was used during drafting and editorial refinement, as disclosed in the manuscript's closing note. This PDF preserves all 17 reading sections and 55 numbered objections; only presentation and internal link targets have been adapted for print.

#pagebreak()
#set text(size: 10.5pt)
#outline(title: [Contents], depth: 1)
#pagebreak()
#counter(page).update(1)
#set page(
  header: context if calc.odd(counter(page).get().first()) { align(right, text(size: 8pt)[The Open System · v42]) } else { text(size: 8pt)[Hadi Servat] },
  footer: context align(center, text(size: 9pt, counter(page).display("1"))),
)
