# MHRA Style & Formatting Checker

A free, independent research utility based on MHRA Style Guide (4th edition, 2024), adapted from the previously developed MHRA Auditor for Google Docs. Optional supplementary Oxford editorial checks can be enabled using the Hart’s Rules toggle. This is not an official or comprehensive implementation of either publication.

## Experience

Upload a Word .docx file (including footnotes/endnotes). Review the reading preview and colour-coded findings with the category filters, click a highlighted selection, and accept or customise a suggested correction. Review alerts without proposed edits can still be manually replaced if the range is safe. Dismiss, restore or undo. Download the edited .docx; the browser never inserts its audit marks into Word XML.

The preview mirrors text, direct and inherited formatting, paragraphs, tables, common embedded raster images and notes but does not reproduce Word's pagination or complex objects exactly. It presents footnotes/endnotes after the body. Native Word files are updated at the XML text or formatting-property level, rather than regenerated from HTML. Unchanged package components are copied through; mixed-format replacements retain unaffected text runs but new text can inherit the first changed run. Protected fields, links, tracked changes and embedded objects require manual editing in Word. Digitally signed or password-protected documents are not suitable for editing. No servers, document storage, API keys or analytics.

The scanner has rule-based heuristics, not semantic proofing: contextual citations, quoted source material, bibliographic details, names, and complex typography need human review. Some alerts deliberately have no automatic replacement. The Hart's Rules toggle adds selected nonconflicting Oxford-style conventions; it is not a reproduction of the handbook. MHRA takes precedence.

## Sources

- Modern Humanities Research Association, *MHRA Style Guide*, 4th edn (2024), <https://www.mhra.org.uk/style/>; doi:10.59860/msg.b47db8a. CC BY-NC 4.0. Independent adaptation for noncommercial use.
- Oxford University Press, [Style and references](https://academic.oup.com/pages/for-authors/books/the-book-publishing-process/writing-and-content-preparation/style-and-references), and public Oxford house-style guidance. Selected complementary checks only.

## Deployment

Static website; GitHub Pages serves index.html. There are no build dependencies. Source modules can be served using a local static HTTP server; index.html in the published site bundles those modules. Run tests/browser.py with Python, python-docx, lxml, and Playwright Chromium installed, serving this folder at localhost:8765.
