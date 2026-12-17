// Loaded only by the generated site. Keep the public fetch API untouched.
(function () {
  'use strict';
  let catalogue, contents, entries;
  async function load(path) {
    const response = await fetch(path);
    if (!response.ok) throw new Error('Cannot load ' + path);
    return response.json();
  }

  window.staticCatalogueFetch = async function (request) {
    const url = new URL(request, location.href);
    const endpoint = url.pathname;
    if (endpoint === '/api/roles') {
      catalogue ||= await load('./catalogue.json');
      return Response.json(catalogue);
    }
    contents ||= await load('./content.json');
    if (endpoint === '/api/search') {
      catalogue ||= await load('./catalogue.json');
      entries ||= Object.values(catalogue).flatMap(domain => domain.roles.map(role => ({
        ...role, domainLabel: domain.label, text: contents[role.file],
      })));
      const q = url.searchParams.get('q') || '';
      return Response.json({ query: q.trim(), matches: window.CatalogueSearch.searchEntries(entries, q).slice(0, 50) });
    }
    const file = url.searchParams.get('file') || '';
    const prefix = endpoint === '/api/role' ? 'Roles/' : endpoint === '/api/doc' ? 'docs/' : null;
    if (!prefix || !file.startsWith(prefix) || !Object.hasOwn(contents, file)) {
      throw new Error('Unknown catalogue resource');
    }
    return new Response(contents[file]);
  };
})();
