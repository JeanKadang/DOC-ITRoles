// Both the local API and the Pages viewer use the same search and ranking.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./scripts/lib/relationship-annotations.js').stripAnnotations);
  } else {
    root.CatalogueSearch = factory(root.ViewerLogic.stripAnnotations);
  }
})(this, function (stripAnnotations) {
  'use strict';

  function preferredSearchMatchIndex(text, query) {
    const source = String(text == null ? '' : text);
    const q = String(query == null ? '' : query).toLowerCase();
    if (!q) return -1;

    const lower = source.toLowerCase();
    const first = lower.indexOf(q);
    if (first === -1) return -1;

    const narrativeStart = source.search(/^##\s+/m);
    if (narrativeStart !== -1) {
      const narrative = lower.indexOf(q, narrativeStart);
      if (narrative !== -1) return narrative;
    }
    return first;
  }

  // A ~100-char excerpt of `text` centred on the first match of the query.
  // Whitespace (incl. markdown table pipes/newlines) is collapsed to one
  // space; the raw excerpt is HTML-escaped by the client before rendering.
  // #269's annotation comments (`<!-- role: id -->` etc.) are stripped too --
  // otherwise a snippet centred near an annotated Reports To/Direct Reports
  // value leaks the raw HTML comment straight into the search results UI. A
  // naive radius-based slice can land mid-comment (cutting `-->` off, or
  // starting after `<!--`), leaving stripAnnotations nothing complete to
  // remove -- so the raw window is padded by COMMENT_BUFFER first, wide
  // enough to swallow any of #269's (short, single-line) comment forms whole,
  // then trimmed back down to the requested radius after stripping.
  const COMMENT_BUFFER = 80;

  function makeSnippet(text, idx, qlen, radius = 50) {
    const rawStart = Math.max(0, idx - radius - COMMENT_BUFFER);
    const rawEnd   = Math.min(text.length, idx + qlen + radius + COMMENT_BUFFER);
    const clean = stripAnnotations(text.slice(rawStart, rawEnd).replace(/[|#*`]/g, ' '));

    const q = text.slice(idx, idx + qlen).toLowerCase();
    const centerIdx = clean.toLowerCase().indexOf(q);
    const center = centerIdx === -1 ? Math.floor(clean.length / 2) : centerIdx;

    const start = Math.max(0, center - radius);
    const end   = Math.min(clean.length, center + qlen + radius);
    let s = clean.slice(start, end).trim();
    if (rawStart > 0 || start > 0)          s = '… ' + s;
    if (rawEnd < text.length || end < clean.length) s = s + ' …';
    return s;
  }

  // Roles whose title or body contains the query. Title matches sort first,
  // then alphabetically. Query shorter than 2 chars returns nothing.
  function searchEntries(entries, query) {
    const q = String(query).trim().replace(/\s+/g, ' ').toLowerCase();
    if (q.length < 2) return [];
    const matches = [];
    for (const e of entries) {
      const inTitle = e.title.toLowerCase().includes(q);
      const bodyIdx = preferredSearchMatchIndex(e.text, q);
      if (!inTitle && bodyIdx === -1) continue;
      matches.push({
        file:    e.file,
        title:   e.title,
        level:   e.level,
        domain:  e.domainLabel,
        inTitle,
        snippet: bodyIdx === -1 ? '' : makeSnippet(e.text, bodyIdx, q.length),
      });
    }
    matches.sort((a, b) => (Number(b.inTitle) - Number(a.inTitle)) || a.title.localeCompare(b.title));
    return matches;
  }

  return { searchEntries, preferredSearchMatchIndex };
});
