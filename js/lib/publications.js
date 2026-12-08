// Reads config/publications.bib and renders publication cards.
// Used by the Publications page and by "Selected Publications" on the home page.
// BibTeX parsing is done by @retorquere/bibtex-parser (the parser used by Zotero Better BibTeX).
import init, { parse } from 'https://cdn.jsdelivr.net/npm/@retorquere/bibtex-parser@14.0.8/dist/index.js';

const PUBLICATIONS_FILE = 'config/publications.bib';

// Authors with this last name are shown in bold
const OWN_LAST_NAME = 'Ben Sghaier';

const PARSE_OPTIONS = {
    english: [],                                  // keep titles exactly as written (no sentence-casing)
    verbatimFields: ['pdf', 'code', 'slides', 'url', 'doi'],
    applyCrossRef: true
};

// Filter buttons appear in this order; any other category found in the .bib
// file gets a button too, after these.
export const CATEGORY_LABELS = {
    journal: 'Journal',
    conference: 'Conference',
    short: 'Short Paper',
    preprint: 'Preprint',
    thesis: 'Thesis'
};

const CATEGORY_BY_ENTRY_TYPE = {
    article: 'journal',
    inproceedings: 'conference',
    conference: 'conference',
    incollection: 'conference',
    phdthesis: 'thesis',
    mastersthesis: 'thesis',
    thesis: 'thesis',
    misc: 'preprint',
    unpublished: 'preprint',
    techreport: 'preprint',
    online: 'preprint'
};

export const categoryLabel = c => CATEGORY_LABELS[c] || c.charAt(0).toUpperCase() + c.slice(1);

const esc = value => String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

// The parser turns \emph{}, \textbf{}, ^{} etc. into <i>, <b>, <sup>...
// Escape everything, then let only that formatting markup back through.
const richText = value => esc(value)
    .replace(/&lt;(\/?)(i|b|em|strong|sup|sub|sc)&gt;/g, '<$1$2>')
    .replace(/&lt;\/?span[^&]*?(&quot;[^&]*&quot;)?&gt;/g, '');

export async function loadPublications() {
    const [, response] = await Promise.all([init(), fetch(PUBLICATIONS_FILE, { cache: 'no-cache' })]);
    if (!response.ok) throw new Error(`${PUBLICATIONS_FILE}: HTTP ${response.status}`);

    const library = parse(await response.text(), PARSE_OPTIONS);
    library.errors.forEach(error => console.warn(`${PUBLICATIONS_FILE}:`, error));
    return library.entries.map(toPublication);
}

function toPublication(entry) {
    const f = entry.fields;
    const text = value => (Array.isArray(value) ? value.join(', ') : value || '');

    const thesisVenue = entry.type.endsWith('thesis')
        ? [text(f.type) || (entry.type === 'phdthesis' ? 'Ph.D. thesis' : "Master's thesis"), text(f.school)]
            .filter(Boolean).join(', ')
        : '';

    // Google Scholar exports arXiv preprints as @article{..., journal={arXiv preprint ...}}
    const isArxiv = /arxiv/i.test(text(f.journal || f.howpublished || f.eprinttype || f.archiveprefix));

    return {
        id: entry.key.replace(/[^\w-]/g, '-'),
        type: text(f.category || (isArxiv && 'preprint') || CATEGORY_BY_ENTRY_TYPE[entry.type] || 'other').toLowerCase(),
        title: text(f.title),
        authors: f.author || [],
        venue: text(f.venue || f.journal || f.journaltitle || f.booktitle || thesisVenue
            || f.howpublished || f.publisher || f.institution),
        year: text(f.year || (f.date && String(f.date).slice(0, 4))),
        status: text(f.status),
        award: text(f.award),
        note: text(f.note),
        highlight: text(f.highlight),
        abstract: text(f.abstract),
        selected: /^(true|yes|1)$/i.test(text(f.selected)),
        doi: f.doi ? f.doi.replace(/^https?:\/\/(dx\.)?doi\.org\//, '') : '',
        pdf: f.pdf,
        code: f.code,
        slides: f.slides,
        url: f.url
    };
}

// "Jean-Sébastien" -> "J.-S.", "J.S." -> "J.S.", "Ahmed E" -> "A.E."
function initials(firstName) {
    return firstName.split(/\s+/).filter(Boolean).map(word =>
        word.split('-')
            .map(part => part.split('.').filter(Boolean).map(p => [...p][0].toUpperCase() + '.').join(''))
            .filter(Boolean)
            .join('-')
    ).join('');
}

// Display style: "Ben Sghaier, O., Sahraoui, H., & Syriani, E." with your own name in bold.
// A "*" after a name (equal contribution) is kept.
function formatAuthors(names) {
    const formatted = [];
    let etAl = false;
    for (const person of names) {
        if (person.lastName === 'others' && !person.firstName) { etAl = true; continue; }
        if (person.name) { formatted.push(esc(person.name)); continue; }

        const strip = s => (s || '').replace(/\*/g, '').trim().normalize('NFC');
        const marked = [person.prefix, person.lastName, person.firstName, person.suffix].join(' ').includes('*');
        const last = [strip(person.prefix), strip(person.lastName)].filter(Boolean).join(' ');
        const first = initials(strip(person.firstName));
        const suffix = strip(person.suffix);

        const display = esc((first ? `${last}, ${first}` : last) + (suffix ? `, ${suffix}` : '') + (marked ? '*' : ''));
        formatted.push(last === OWN_LAST_NAME ? `<strong>${display}</strong>` : display);
    }

    if (etAl) return `${formatted.join(', ')}, et al.`;
    if (formatted.length <= 1) return formatted.join('');
    if (formatted.length === 2) return `${formatted[0]} &amp; ${formatted[1]}`;
    return `${formatted.slice(0, -1).join(', ')}, &amp; ${formatted[formatted.length - 1]}`;
}

function linkButton(href, icon, label) {
    if (!href) return '';
    return `<a href="${esc(href)}" target="_blank" rel="noopener" class="btn-x sm"><i class="${icon}"></i>${label}</a>`;
}

export function renderPublication(pub) {
    const article = document.createElement('article');
    article.className = 'pub';
    article.dataset.category = pub.type;

    const awardIcon = /sigsoft/i.test(pub.award)
        ? '<img src="assets/images/acm-sigsoft.png" alt="">'
        : '<i class="fa-solid fa-trophy me-1"></i>';

    article.innerHTML = `
        <div class="pub-meta">
            <span class="tag">${esc(categoryLabel(pub.type))}</span>
            ${pub.award ? `<span class="tag award">${awardIcon}${richText(pub.award)}</span>` : ''}
            ${pub.status ? `<span class="tag status">${richText(pub.status)}</span>` : ''}
        </div>
        <h3 class="pub-title">${richText(pub.title)}</h3>
        <p class="pub-authors">${formatAuthors(pub.authors)}</p>
        <p class="pub-venue">
            <em>${richText(pub.venue)}</em>${pub.year ? `, ${esc(pub.year)}` : ''}
            ${pub.note ? `<span class="note">· ${richText(pub.note)}</span>` : ''}
        </p>
        ${pub.highlight ? `<p class="pub-venue mt-1"><i class="fa-solid fa-star" style="color: var(--str)"></i> ${richText(pub.highlight)}</p>` : ''}
        <div class="pub-links">${[
            linkButton(pub.doi && `https://doi.org/${pub.doi}`, 'fa-solid fa-arrow-up-right-from-square', 'DOI'),
            linkButton(!pub.doi && pub.url, 'fa-solid fa-link', 'Link'),
            linkButton(pub.pdf, 'fa-solid fa-file-pdf', 'PDF'),
            linkButton(pub.code, 'fa-solid fa-code', 'Code'),
            linkButton(pub.slides, 'fa-solid fa-person-chalkboard', 'Slides')
        ].join('')}</div>
        ${pub.abstract ? `<details><summary>Abstract</summary><p>${richText(pub.abstract)}</p></details>` : ''}
    `;
    return article;
}
