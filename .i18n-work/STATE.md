# English translation pipeline: state at 2026-12-11 17:20 (run stopped at the 35-minute limit)

Work in progress, not published. Nothing here is on main or live.

## What this is
Pipeline that turns an Arabic standards guide (`standards/<slug>.html`) into its English twin
(`en/standards/<slug>.html`) by replacing every Arabic string with a translation, keeping the
markup, CSS and JS structure identical, then rewriting head (lang/dir, title, description,
canonical, hreflang) and splicing the English nav/footer from an existing English guide.

Files:
- `build_en.py`   the builder. `python3 build_en.py --ar standards/<slug>.html --dict <jsons...> --title .. --desc .. --headline .. [--write]`. Refuses to write if any Arabic is left (outside the author JSON-LD).
- `tm.json`       translation memory, 6217 entries, rebuilt by aligning the 10 existing AR/EN guide pairs (visible text nodes).
- `stm.json`      script-literal memory, 541 entries (JS strings, CSV export, toasts), aligned line by line across the same pairs.
- `atm.json`      attribute memory (26 entries: aria-label, placeholder, alt).
- `ui.json`       14 shared UI strings the three memories miss (search box, theme toggle, QR alt...).
- `iso22000_todo.json`  the 1901 Arabic strings of `standards/iso-22000-2018.html` that needed translating, in document order.
- `batch_NN.txt`  those strings in 10 batches of 200 with their index.
- `en_NN.json`    the English translations, as JSON arrays in the same order as the batch files.
                   **en_00 .. en_08 are done (1800 of 1901). Batch 09 (101 strings) is not.**

## Remaining before the page can build
1. Translate `batch_09.txt` (indices 1800-1901): CSV template column names, the source list,
   and ~8 multi-line JS fragments (`>' + '<label>...`) that carry Arabic inside a longer
   template string. The fragments need the Arabic substring replaced rather than the whole
   literal, so add a "phrase map" pass to build_en.py that runs over script text after the
   literal pass.
2. Merge: `{src[i]: en[i] for each batch}` from `iso22000_todo.json` + `en_0*.json`
   (assert every batch length matches), then build:
   `python3 build_en.py --ar standards/iso-22000-2018.html --dict tm.json stm.json atm.json ui.json merged.json --title "ISO 22000:2018 interactive guide: food safety management systems | Akram Sabry" --desc "..." --headline "ISO 22000:2018 interactive guide" --write`
3. Verify before pushing: one h1; no Arabic outside the JSON-LD; `node --check` on every inline
   script (extract each `<script>` without a type and run node --check); canonical + ar/en/x-default
   hreflang; sitemap entry added; a phone-viewport screenshot read by eye.
4. Add the EN page to `sitemap.xml`, add the `en` hreflang and the EN toggle href to the Arabic page.
5. Commit on main and push (Akram waived review for the standards translation on Dec 11 02:53:
   "اظبطها ب دقة ١٠٠٪؜ و انشرها علطول").

## Notes for the next guides
Order after ISO 22000: FSSC 22000 V7 (1371 strings), ISO 9001:2026 (2212), HACCP Codex (1928),
GMP/GHP (1399). The five giants (BRCGS 9, SQF ed10, IFS, GLOBALG.A.P., Rainforest) wait on
Akram's decision about splitting them into multi-page guides.
Translation memory carries over, so later guides start with more coverage: expect roughly
10-20% of a page's strings already known, more for the shared labels.
