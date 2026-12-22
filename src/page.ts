import { SUPPORTED_LANGUAGES, type SupportedLanguage } from "./domain/language.js";
import { t } from "./i18n/index.js";

export const REPO_URL = "https://github.com/Grifwl/ifs-passcode-relay";
/** Whoever runs this instance, as HTML. */
export const OWNER_LINK = '<a href="https://grifwl.blue">Grifwl</a>';

/** The text of the footer's links. */
const FOOTER_LINKS: Record<SupportedLanguage, { privacy: string; source: string }> = {
  en: { privacy: "Privacy", source: "Source code" },
  ca: { privacy: "Privacitat", source: "Codi font" },
  es: { privacy: "Privacidad", source: "Código fuente" },
  fr: { privacy: "Confidentialité", source: "Code source" },
  gl: { privacy: "Privacidade", source: "Código fonte" },
  eu: { privacy: "Pribatutasuna", source: "Iturburu-kodea" },
  pt: { privacy: "Privacidade", source: "Código-fonte" },
  it: { privacy: "Privacy", source: "Codice sorgente" },
  de: { privacy: "Datenschutz", source: "Quellcode" },
};

/**
 * For each display language, the name of every supported language as it
 * reads inside that language's own footer sentence (see
 * `FOOTER_LANGUAGES_TEXT` below) — case and, for `eu`, grammatical suffix
 * included, since these strings are reused verbatim as link text.
 */
const LANGUAGE_NAMES: Record<SupportedLanguage, Record<SupportedLanguage, string>> = {
  en: { en: "English", ca: "Català", es: "Castellano", fr: "Français", gl: "Galego", eu: "Euskara", pt: "Português", it: "Italiano", de: "Deutsch" },
  ca: { ca: "català", en: "anglès", es: "castellà", fr: "francès", gl: "gallec", eu: "basc", pt: "portuguès", it: "italià", de: "alemany" },
  es: { es: "español", en: "inglés", ca: "catalán", fr: "francés", gl: "gallego", eu: "euskera", pt: "portugués", it: "italiano", de: "alemán" },
  fr: { fr: "français", en: "anglais", ca: "catalan", es: "espagnol", gl: "galicien", eu: "basque", pt: "portugais", it: "italien", de: "allemand" },
  gl: { gl: "galego", en: "inglés", ca: "catalán", es: "castelán", fr: "francés", eu: "éuscaro", pt: "portugués", it: "italiano", de: "alemán" },
  eu: { eu: "Euskaraz", en: "ingelesez", ca: "katalanez", es: "gaztelaniaz", fr: "frantsesez", gl: "galizieraz", pt: "portugesez", it: "italieraz", de: "alemanez" },
  pt: { pt: "português", en: "inglês", ca: "catalão", es: "castelhano", fr: "francês", gl: "galego", eu: "basco", it: "italiano", de: "alemão" },
  it: { it: "italiano", en: "inglese", ca: "catalano", es: "spagnolo", fr: "francese", gl: "galiziano", eu: "basco", pt: "portoghese", de: "tedesco" },
  de: { de: "Deutsch", en: "Englisch", ca: "Katalanisch", es: "Spanisch", fr: "Französisch", gl: "Galicisch", eu: "Baskisch", pt: "Portugiesisch", it: "Italienisch" },
};

/**
 * The fixed sentence wrapped around the language-name links in the
 * footer, per display language: `lead` + comma-joined links + `conjunction`
 * + final link + `trail`. `eu` has no `lead` since Basque's verb ("available")
 * comes at the very end of the sentence instead of the start.
 */
const FOOTER_LANGUAGES_TEXT: Record<SupportedLanguage, { lead: string; conjunction: string; trail: string }> = {
  en: { lead: "Available in ", conjunction: " and ", trail: "." },
  ca: { lead: "Disponible en ", conjunction: " i ", trail: "." },
  es: { lead: "Disponible en ", conjunction: " y ", trail: "." },
  fr: { lead: "Disponible en ", conjunction: " et ", trail: "." },
  gl: { lead: "Dispoñible en ", conjunction: " e ", trail: "." },
  eu: { lead: "", conjunction: " eta ", trail: " eskuragarri." },
  pt: { lead: "Disponível em ", conjunction: " e ", trail: "." },
  it: { lead: "Disponibile in ", conjunction: " e ", trail: "." },
  de: { lead: "Verfügbar auf ", conjunction: " und ", trail: "." },
};

/** Escapes text for use in HTML content and quoted attributes. */
export function escapeHtml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/**
 * Renders the footer's language-availability sentence with every language
 * name — other than the one currently displayed — as a `?lang=<code>`
 * link, so a visitor whose browser reports a generic Accept-Language (and
 * who is therefore not seeing the page in their actual language)
 * can switch with a single click, the same way `/language` lets them do
 * in the bot itself. The current language's own name is shown but left
 * unlinked, mirroring the bot's language-switch keyboard (see
 * `domain/shareText.ts`), which never offers a button for the language a
 * message is already written in.
 */
function renderFooterLanguages(lang: SupportedLanguage): string {
  const { lead, conjunction, trail } = FOOTER_LANGUAGES_TEXT[lang];
  const names = LANGUAGE_NAMES[lang];
  const order: SupportedLanguage[] = [lang, ...SUPPORTED_LANGUAGES.filter((code) => code !== lang)];
  const links = order.map((code) => {
    const name = escapeHtml(names[code]);
    return code === lang ? name : `<a class="lang-link" href="?lang=${code}" hreflang="${code}">${name}</a>`;
  });
  const head = links.slice(0, -1).join(", ");
  const last = links[links.length - 1];
  return `${escapeHtml(lead)}${head}${escapeHtml(conjunction)}${last}${escapeHtml(trail)}`;
}

/**
 * Renders the footer of every public page. The link in the middle leads to
 * the privacy page unless another one is given, as that page itself does.
 */
export function renderFooter(
  lang: SupportedLanguage,
  link = { href: `/privacy?lang=${lang}`, text: FOOTER_LINKS[lang].privacy }
): string {
  return `<footer>
      <p>© 2026 ${OWNER_LINK} ·
        <a href="${link.href}">${escapeHtml(link.text)}</a> ·
        <a href="${REPO_URL}">${escapeHtml(FOOTER_LINKS[lang].source)}</a></p>
      <p>${escapeHtml(t(lang, "notice.trademark"))}</p>
      <p>${renderFooterLanguages(lang)}</p>
    </footer>`;
}

/** Wraps a page's content in the layout and styles shared by every public page. `body` is HTML; the rest is plain text. */
export function renderPage(page: { lang: SupportedLanguage; title: string; description: string; body: string }): string {
  return `<!doctype html>
<html lang="${page.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(page.title)}</title>
<meta name="description" content="${escapeHtml(page.description)}">
<link rel="icon" type="image/png" href="/logo.png">
<style>
  :root {
    --bg: #f7f5f2;
    --bg-alt: #ffffff;
    --text: #1c1a17;
    --text-muted: #63594d;
    --accent: #0f7a5c;
    --accent-contrast: #ffffff;
    --border: #e4ddd3;
    --code-bg: #efe9e0;
    --shadow: 0 1px 3px rgba(28, 26, 23, 0.06), 0 8px 24px rgba(28, 26, 23, 0.05);
    --font-sans: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    --font-mono: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace;
  }
  @media (prefers-color-scheme: dark) {
    :root {
      --bg: #171512;
      --bg-alt: #201d19;
      --text: #f3efe9;
      --text-muted: #ab9f8e;
      --accent: #35c990;
      --accent-contrast: #0c1512;
      --border: #332e28;
      --code-bg: #2a251f;
      --shadow: 0 1px 3px rgba(0, 0, 0, 0.3), 0 8px 24px rgba(0, 0, 0, 0.35);
    }
  }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    background: var(--bg);
    color: var(--text);
    font-family: var(--font-sans);
    line-height: 1.6;
  }
  a { color: var(--accent); }
  .wrap { max-width: 760px; margin: 0 auto; padding: 0 20px; }
  header.hero {
    padding: 64px 0 48px;
    text-align: center;
  }
  header.hero img.logo {
    width: 96px;
    height: 96px;
    border-radius: 24px;
    box-shadow: var(--shadow);
    margin-bottom: 20px;
  }
  .eyebrow {
    text-transform: uppercase;
    letter-spacing: 0.08em;
    font-size: 0.8rem;
    font-weight: 600;
    color: var(--accent);
    margin: 0 0 8px;
  }
  h1 {
    font-size: clamp(1.8rem, 4vw, 2.6rem);
    margin: 0 0 12px;
    letter-spacing: -0.01em;
  }
  .tagline {
    font-size: 1.15rem;
    color: var(--text-muted);
    max-width: 46ch;
    margin: 0 auto 28px;
  }
  .cta {
    display: inline-block;
    background: var(--accent);
    color: var(--accent-contrast);
    text-decoration: none;
    font-weight: 600;
    padding: 12px 24px;
    border-radius: 999px;
    box-shadow: var(--shadow);
  }
  nav.toc {
    display: flex;
    justify-content: center;
    gap: 24px;
    padding: 8px 0 40px;
    font-size: 0.95rem;
  }
  nav.toc a { text-decoration: none; color: var(--text-muted); }
  nav.toc a:hover { color: var(--accent); }
  section { padding: 40px 0; border-top: 1px solid var(--border); }
  section h2 { font-size: 1.5rem; margin: 0 0 20px; }
  .steps { list-style: none; margin: 0; padding: 0; display: grid; gap: 16px; }
  .steps > li {
    display: grid;
    grid-template-columns: 32px 1fr;
    gap: 14px;
    align-items: start;
    background: var(--bg-alt);
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 14px 16px;
    box-shadow: var(--shadow);
  }
  .step-num {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    border-radius: 50%;
    background: var(--accent);
    color: var(--accent-contrast);
    font-weight: 700;
    font-size: 0.9rem;
  }
  .substeps {
    list-style: disc;
    margin: 10px 0 0;
    padding-left: 20px;
    display: grid;
    gap: 6px;
    color: var(--text-muted);
    font-size: 0.95rem;
  }
  .commands-intro { color: var(--text-muted); margin-top: -8px; }
  .command-group { margin-top: 28px; }
  .command-group h3 {
    font-size: 0.85rem;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--text-muted);
    margin: 0 0 12px;
  }
  .command-group dl { margin: 0; }
  .command-row {
    display: grid;
    grid-template-columns: minmax(140px, 260px) 1fr;
    gap: 12px 20px;
    padding: 10px 0;
    border-top: 1px solid var(--border);
  }
  .command-row:first-of-type { border-top: none; }
  .command-row dt, .command-row dd { margin: 0; }
  .command-row code {
    font-family: var(--font-mono);
    background: var(--code-bg);
    padding: 2px 8px;
    border-radius: 6px;
    font-size: 0.85rem;
    white-space: nowrap;
  }
  .command-row dd { color: var(--text-muted); }
  @media (max-width: 520px) {
    .command-row { grid-template-columns: 1fr; }
    .command-row code { white-space: normal; }
  }
  .unofficial {
    margin: -16px 0 28px;
    color: var(--text-muted);
    font-size: 0.9rem;
  }
  .updated { color: var(--text-muted); margin: 0; }
  footer {
    padding: 12px 0 24px;
    border-top: 1px solid var(--border);
    text-align: center;
    color: var(--text-muted);
    font-size: 0.8rem;
  }
  footer p { margin: 2px 0; }
  footer a { color: var(--text-muted); }
  .lang-link { text-decoration: none; }
  .lang-link:hover { text-decoration: underline; }
</style>
</head>
<body>
  <div class="wrap">${page.body}
  </div>
</body>
</html>`;
}
