/**
 * Case-study PDFs in public/docs/<slug>.pdf.
 *
 * Built from the same content as the project pages by `npm run docs`, so a
 * project without a document uploaded in /admin still has one to read and
 * download. Run the script again after changing a project, and add its slug
 * here when it is new.
 */
export const CASE_STUDY_DOCS: ReadonlySet<string> = new Set([
  "estate-ulagam",
  "vaaram-magazine",
  "anibakes",
  "aarrkkaa-international",
  "suganniya-construction",
  "through-vacations",
  "s1-dash",
  "mahout",
  "nutristride",
  "trio",
  "devpilot",
  "velocity",
  "jobtrail",
  "miss-minutes",
  "jlab-buds-linux",
  "plasma-desktop-toolkit",
  "tamil-ner-summarizer",
  "centac-android-app",
  "clinical-dental-care",
]);

/**
 * Files the database still points at but storage no longer has (they answer
 * 400/404). Skipped so the site does not offer a dead document. Uploading a
 * replacement in /admin writes a new path, which is not listed here.
 */
export const LOST_FILES: ReadonlySet<string> = new Set([
  "anibakes/docs/1785842886364-Documentation.pdf",
  "anibakes/slides/1785842858178-Ani-Bakes.pptx",
  "aarrkkaa-international/docs/1785842823674-Documentation.pdf",
  "aarrkkaa-international/slides/1785842797871-Aarrkkaa-International.pptx",
  "velocity/docs/1785672384784-Untitled_Document.pdf",
  "tamil-ner-summarizer/docs/1785839578693-Documentation.pdf",
  "tamil-ner-summarizer/slides/1785839554005-Tamil-Text-Summarization.pptx",
]);
