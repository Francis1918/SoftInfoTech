(() => {
  const source = document.querySelector('#search-data');
  const form = document.querySelector('[data-search]');
  if (!source || !form) return;
  const input = form.elements.q;
  const panel = form.querySelector('.searchResults');
  const summary = panel.querySelector('[role="status"]');
  const suggestions = panel.querySelector('ul');
  const listing = document.querySelector('[data-listing]');
  const cards = [...document.querySelectorAll('[data-product]')];
  const params = new URL(location.href).searchParams;
  const clean = value => (value ?? '').replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 80);
  const fold = value => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
  const query = clean(params.get('q'));
  const aliases = {
    windows: 'sistema operativo microsoft',
    office: 'ofimatica microsoft office project visio',
    'seguridad-vpn': 'antivirus vpn mantenimiento seguridad',
    'similitud-ia': 'revision documentos similitud ia',
  };

  let data;
  try {
    data = JSON.parse(source.textContent);
    if (!Array.isArray(data.items)) throw new Error('Índice no disponible');
  } catch {
    if (listing) {
      const result = listing.querySelector('[data-results]');
      result.textContent = 'No pudimos cargar la búsqueda. Puedes navegar por categorías.';
      result.hidden = false;
    }
    input.addEventListener('input', () => {
      panel.hidden = false;
      summary.textContent = 'No pudimos cargar las sugerencias.';
    });
    return;
  }
  const { items } = data;
  const catalog = new URL(data.catalog, location.href);
  const storageKey = 'softinfotech-origin:' + catalog.pathname;
  const families = new Set(items.map(item => item.category));
  const category = listing?.dataset.family || (families.has(params.get('categoria')) ? params.get('categoria') : '');

  function catalogUrl(term, family) {
    const url = new URL(catalog);
    if (term) url.searchParams.set('q', term);
    if (families.has(family)) url.searchParams.set('categoria', family);
    return url;
  }

  function matches(term, family = '') {
    const tokens = fold(term).split(/\s+/).filter(Boolean);
    return items.filter(item => {
      if (family && item.category !== family) return false;
      const text = fold([item.name, item.caption, item.slug, item.family, aliases[item.category]].join(' '));
      return tokens.every(token => text.includes(token));
    });
  }

  function suggestionUrl(item, allMatches, term) {
    const url = new URL(item.url, location.href);
    const productMatches = allMatches.filter(match => match.id === item.id);
    const productOptions = items.filter(option => option.id === item.id);
    const searchableVariant = fold(item.label + ' ' + item.slug).split(/[\s-]+/).some(
      token => token.length >= 2 && fold(term).split(/\s+/).includes(token)
    );
    if (productOptions.length === 1 || (productMatches.length === 1 && searchableVariant)) {
      url.searchParams.set('variante', item.slug);
    }
    return url;
  }

  function showSuggestions() {
    const term = clean(input.value);
    suggestions.replaceChildren();
    panel.hidden = !term;
    if (term.length < 2) {
      summary.textContent = 'Escribe al menos dos caracteres para buscar.';
      return;
    }
    const found = matches(term);
    const products = new Map();
    for (const item of found) if (!products.has(item.id)) products.set(item.id, item);
    for (const item of [...products.values()].slice(0, 6)) {
      const row = document.createElement('li');
      const link = document.createElement('a');
      const subtitle = document.createElement('small');
      const target = suggestionUrl(item, found, term);
      link.href = target.href;
      link.textContent = item.name + (target.search && found.filter(match => match.id === item.id).length === 1 ?
        ' · ' + item.label : '');
      subtitle.textContent = item.family;
      link.append(subtitle);
      link.addEventListener('click', () => saveOrigin(link, catalogUrl(term, ''), item.id));
      row.append(link);
      suggestions.append(row);
    }
    summary.textContent = products.size ? 'Pulsa Intro para ver todos los resultados.' :
      'No encontramos resultados. Prueba otro nombre o categoría.';
  }

  function saveOrigin(link, origin, id) {
    try {
      sessionStorage.setItem(storageKey, JSON.stringify({
        from: origin.pathname + origin.search,
        target: new URL(link.href, location.href).pathname,
        focus: id,
        scroll: scrollY,
      }));
    } catch {}
  }

  function loadOrigin() {
    try {
      const saved = JSON.parse(sessionStorage.getItem(storageKey));
      if (!saved) return null;
      const url = new URL(saved.from, catalog);
      const categoryPath = [...families].find(key => new URL(key + '/index.html', catalog).pathname === url.pathname);
      if (url.origin !== location.origin || (url.pathname !== catalog.pathname && !categoryPath)) return null;
      if (categoryPath) url.search = '';
      const from = categoryPath ? url : catalogUrl(clean(url.searchParams.get('q')), url.searchParams.get('categoria'));
      return { ...saved, from };
    } catch {
      return null;
    }
  }

  function restore() {
    const saved = loadOrigin();
    if (!saved || saved.from.href !== location.href) return;
    const product = cards.find(card => card.dataset.product === saved.focus && !card.hidden);
    const link = product?.querySelector('[data-detail]');
    if (!link) return;
    try { sessionStorage.removeItem(storageKey); } catch {}
    link.focus({ preventScroll: true });
    if (Number.isFinite(saved.scroll)) window.scrollTo({ top: saved.scroll, behavior: 'instant' });
    const position = link.getBoundingClientRect();
    if (position.top < 0 || position.bottom > innerHeight) link.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }

  if (listing) {
    input.value = query;
    const result = listing.querySelector('[data-results]');
    const matched = new Set(matches(query.length >= 2 ? query : '', category).map(item => item.id));
    for (const card of cards) {
      card.hidden = !matched.has(card.dataset.product);
      const link = card.querySelector('[data-detail]');
      link.addEventListener('click', () => saveOrigin(
        link, listing.dataset.family ? new URL(location.href) : catalogUrl(query, category), card.dataset.product
      ));
    }
    for (const filter of document.querySelectorAll('[data-category]')) {
      const family = filter.dataset.category;
      if (!listing.dataset.family || query) filter.href = catalogUrl(query, family).href;
      if (family === category) filter.setAttribute('aria-current', 'page');
    }
    listing.querySelector('[data-clear]').href = catalogUrl('', category).href;
    listing.querySelector('[data-all]').href = catalogUrl(query, '').href;
    listing.querySelector('.listing-actions').hidden = !query && !category;
    const edit = listing.querySelector('[data-edit]');
    if (edit) {
      edit.hidden = !query;
      edit.addEventListener('click', () => {
        const toggle = document.querySelector('.search-toggle');
        if (toggle.getClientRects().length && toggle.getAttribute('aria-expanded') !== 'true') toggle.click();
        input.focus();
        input.select();
      });
    }
    if (query) {
      result.hidden = false;
      result.textContent = query.length < 2 ? 'Escribe al menos dos caracteres para buscar.' :
        !matched.size ? 'No encontramos resultados' :
          matched.size + (matched.size === 1 ? ' resultado para «' : ' resultados para «') + query + '»';
      if (query.length >= 2 && !matched.size) {
        document.querySelector('.listing h1').textContent = 'No encontramos resultados';
        result.textContent = 'Prueba otro término para «' + query + '» o cambia de categoría.';
      }
    }
    window.addEventListener('pageshow', restore);
  }

  const back = document.querySelector('[data-back]');
  const saved = back && loadOrigin();
  if (saved?.target === location.pathname) {
    back.href = saved.from.href;
    back.textContent = saved.from.pathname === catalog.pathname ? '← Volver a resultados' :
      back.textContent;
    if (saved.from.pathname === catalog.pathname && saved.from.search) input.value = saved.from.searchParams.get('q') ?? '';
  }
  input.addEventListener('input', showSuggestions);
  form.addEventListener('submit', event => {
    event.preventDefault();
    location.href = catalogUrl(clean(input.value), category).href;
  });
  form.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !panel.hidden) {
      event.stopPropagation();
      panel.hidden = true;
      input.focus();
    }
  });
  document.addEventListener('focusin', event => {
    if (!form.contains(event.target)) panel.hidden = true;
  });
  document.addEventListener('pointerdown', event => {
    if (!form.contains(event.target)) panel.hidden = true;
  });
})();
