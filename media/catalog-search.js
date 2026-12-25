(() => {
  const source = document.querySelector('#search-data');
  const form = document.querySelector('[data-search]');
  if (!source || !form) return;
  const input = form.elements.q;
  const panel = form.querySelector('.searchResults');
  const summary = panel.querySelector('[role="status"]');
  const suggestions = panel.querySelector('ul');
  const listing = document.querySelector('[data-listing]');
  const cards = [...document.querySelectorAll('.listing [data-product]')];
  const clean = value => (value ?? '').replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 80);
  const fold = value => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
  const words = value => fold(value).match(/[\p{L}\p{N}]+/gu) ?? [];
  const aliases = {
    windows: 'sistema operativo microsoft', office: 'ofimatica microsoft office project visio',
    'seguridad-vpn': 'antivirus vpn mantenimiento seguridad', 'similitud-ia': 'revision documentos similitud ia',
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
  const indexed = items.map(item => ({
    item, title: fold(item.name), terms: words([item.name, item.caption, item.slug, item.family, aliases[item.category]].join(' ')),
  }));
  const catalog = new URL(data.catalog, location.href);
  const storageKey = 'softinfotech-origin:' + catalog.pathname;
  const favoriteKey = 'softinfotech-favorites';
  const families = new Set(items.map(item => item.category));
  const defaultFamily = listing?.dataset.family ?? '';
  const filters = [...document.querySelectorAll('[data-category]')];
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const collator = new Intl.Collator('es', { numeric: true, sensitivity: 'base' });
  const orders = new Set(['az', 'asc', 'desc']);
  let state = readState();
  let favorites = readFavorites();
  let filterAnimation;

  function readFavorites() {
    try {
      const stored = JSON.parse(localStorage.getItem(favoriteKey));
      if (Array.isArray(stored)) return new Set(stored.filter(id => typeof id === 'string' && /^[a-z0-9-]+$/.test(id)));
    } catch {}
    return new Set();
  }

  function readState(url = new URL(location.href), fallback = defaultFamily) {
    const family = url.searchParams.get('categoria');
    const order = url.searchParams.get('orden');
    return {
      query: clean(url.searchParams.get('q')),
      category: families.has(family) ? family : family === null ? fallback : '',
      order: orders.has(order) ? order : '',
      favoritesOnly: url.searchParams.get('favoritos') === '1',
    };
  }

  function catalogUrl(filters, context = catalog, fallback = '') {
    const url = new URL(context.pathname, context);
    if (filters.query) url.searchParams.set('q', filters.query);
    if (filters.category && families.has(filters.category)) {
      if (filters.category !== fallback) url.searchParams.set('categoria', filters.category);
    } else if (fallback) {
      url.searchParams.set('categoria', '');
    }
    if (filters.order) url.searchParams.set('orden', filters.order);
    if (filters.favoritesOnly) url.searchParams.set('favoritos', '1');
    return url;
  }

  function listingUrl(changes = {}) {
    return catalogUrl({ ...state, ...changes }, new URL(location.href), defaultFamily);
  }

  // Restricted Damerau distance so a transposition such as "windwos" counts as one edit.
  function distance(left, right) {
    let previous = Array.from({ length: right.length + 1 }, (_, index) => index);
    let twoBack = previous;
    for (let i = 1; i <= left.length; i++) {
      const row = [i];
      for (let j = 1; j <= right.length; j++) {
        row[j] = Math.min(row[j - 1] + 1, previous[j] + 1, previous[j - 1] + (left[i - 1] !== right[j - 1]));
        if (i > 1 && j > 1 && left[i - 1] === right[j - 2] && left[i - 2] === right[j - 1]) {
          row[j] = Math.min(row[j], twoBack[j - 2] + 1);
        }
      }
      twoBack = previous;
      previous = row;
    }
    return previous[right.length];
  }

  function matches(term, family = '', onlyFavorites = false) {
    const tokens = words(term);
    const normalized = fold(term);
    const results = [];
    if (term && !tokens.length) return [];
    for (const entry of indexed) {
      const { item, title, terms } = entry;
      if ((family && item.category !== family) || (onlyFavorites && !favorites.has(item.id))) continue;
      let score = 0;
      for (const token of tokens) {
        if (title.includes(token)) score += 12;
        else if (terms.includes(token)) score += 9;
        else if (terms.some(word => word.startsWith(token))) score += 6;
        else {
          const limit = token.length >= 7 ? 2 : token.length >= 4 ? 1 : 0;
          const approximate = limit && terms.some(word => Math.abs(word.length - token.length) <= limit &&
            /^\p{L}+$/u.test(token) && distance(token, word) <= limit);
          if (approximate) score += 2;
          else { score = -1; break; }
        }
      }
      if (score >= 0) results.push({ item, score: score + (title === normalized ? 100 : title.startsWith(normalized) ? 5 : 0) });
    }
    return results.sort((a, b) => b.score - a.score).map(result => result.item);
  }

  function suggestionUrl(item, allMatches, term) {
    const url = new URL(item.url, location.href);
    const productMatches = allMatches.filter(match => match.id === item.id);
    const productOptions = items.filter(option => option.id === item.id);
    const tokens = words(term);
    const searchableVariant = words(item.label + ' ' + item.slug).some(token => token.length >= 2 && tokens.includes(token));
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
    const found = matches(term, state.category, state.favoritesOnly);
    const products = new Map();
    for (const item of found) if (!products.has(item.id)) products.set(item.id, item);
    for (const item of [...products.values()].slice(0, 6)) {
      const row = document.createElement('li');
      const link = document.createElement('a');
      const subtitle = document.createElement('small');
      const target = suggestionUrl(item, found, term);
      link.href = target.href;
      link.textContent = item.name + (target.search ? ' · ' + item.label : '');
      subtitle.textContent = item.family;
      link.append(subtitle);
      link.addEventListener('click', event => {
        if (sameTab(event)) saveOrigin(link, catalogUrl({ ...state, query: term }), item.id);
      });
      row.append(link);
      suggestions.append(row);
    }
    summary.textContent = products.size ? 'Pulsa Intro para ver todos los resultados.' :
      'No encontramos resultados. Prueba otro nombre o categoría.';
  }

  function sameTab(event) {
    const target = event.currentTarget.target;
    return (!target || target === '_self') && event.button === 0 &&
      !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
  }

  function storeOrigin(origin) {
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(origin));
    } catch {}
  }

  function saveOrigin(link, origin, id) {
    const saved = {
      from: origin.pathname + origin.search, target: new URL(link.href, location.href).pathname,
      focus: id, scroll: scrollY,
    };
    storeOrigin(saved);
    return saved;
  }

  function loadOrigin(snapshot) {
    try {
      const saved = snapshot ?? JSON.parse(sessionStorage.getItem(storageKey));
      if (!saved) return null;
      const url = new URL(saved.from, catalog);
      const categoryPath = [...families].find(key => new URL(key + '/index.html', catalog).pathname === url.pathname);
      if (url.origin !== location.origin || (url.pathname !== catalog.pathname && !categoryPath)) return null;
      const fallback = categoryPath || '';
      return { ...saved, from: catalogUrl(readState(url, fallback), url, fallback) };
    } catch {
      return null;
    }
  }

  let returnMotion;
  function restore(event) {
    const traversal = event.persisted || performance.getEntriesByType('navigation')[0]?.type === 'back_forward';
    const saved = loadOrigin(traversal ? history.state?.[storageKey] : null);
    if (!saved || saved.from.href !== location.href) return;
    const product = cards.find(card => card.dataset.product === saved.focus && !card.hidden);
    const link = product?.querySelector('[data-detail]');
    if (!link) return;
    try { sessionStorage.removeItem(storageKey); } catch {}
    link.focus({ preventScroll: true });
    if (Number.isFinite(saved.scroll)) window.scrollTo({ top: saved.scroll, behavior: 'instant' });
    const position = link.getBoundingClientRect();
    if (position.bottom <= form.closest('header').offsetHeight || position.top >= innerHeight) {
      link.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    }
    if (!reduceMotion.matches) {
      returnMotion?.cancel();
      returnMotion = link.querySelector('.card-art')?.animate(
        [{ opacity: .88 }, { opacity: 1 }],
        { duration: 170, easing: 'cubic-bezier(.2,.75,.25,1)' }
      );
    }
  }

  if (listing) {
    const grid = document.querySelector('.listing .product-grid');
    const result = listing.querySelector('[data-results]');
    const heading = document.querySelector('.listing h1');
    const controls = document.querySelector('.catalog-controls');
    const order = controls.querySelector('select');
    const favoriteFilter = controls.querySelector('.favorites-filter');
    const empty = listing.querySelector('.favorites-empty');
    const reset = empty.querySelector('[data-reset-favorites]');
    const clear = listing.querySelector('[data-clear]');
    const entries = cards.map((card, index) => ({
      card, index, id: card.dataset.product, name: card.querySelector('h2').textContent,
      favorite: card.querySelector('[data-favorite]'), link: card.querySelector('[data-detail]'),
      price: card.dataset.price ? Number(card.dataset.price) : null,
    }));
    const initialState = { query: '', category: '', order: '', favoritesOnly: false };

    function renderListing() {
      const { query, category, order: sorting, favoritesOnly } = state;
      const active = document.activeElement;
      input.value = query;
      const found = matches(query.length >= 2 ? query : '', category, favoritesOnly);
      const ranking = new Map();
      for (const item of found) if (!ranking.has(item.id)) ranking.set(item.id, ranking.size);
      const sorted = [...entries].sort((a, b) => {
        if (sorting === 'az') return collator.compare(a.name, b.name);
        if (sorting === 'asc' || sorting === 'desc') {
          if (a.price === null || b.price === null) return Number(a.price === null) - Number(b.price === null) || a.index - b.index;
          return (sorting === 'asc' ? a.price - b.price : b.price - a.price) || collator.compare(a.name, b.name);
        }
        return (ranking.get(a.id) ?? Infinity) - (ranking.get(b.id) ?? Infinity) || a.index - b.index;
      });
      sorted.forEach(({ card, id, name, favorite }, index) => {
        card.hidden = !ranking.has(id);
        const saved = favorites.has(id);
        favorite.setAttribute('aria-label', saved ? 'Quitar ' + name + ' de favoritos' : 'Guardar ' + name + ' en favoritos');
        favorite.setAttribute('aria-pressed', String(saved));
        if (grid.children[index] !== card) grid.insertBefore(card, grid.children[index] ?? null);
      });
      if (active?.closest('.product-card') && !active.closest('.product-card').hidden && active !== document.activeElement) {
        active.focus({ preventScroll: true });
      }
      for (const filter of filters) {
        const family = filter.dataset.category;
        filter.href = listingUrl({ category: family }).href;
        if (family === category) filter.setAttribute('aria-current', 'page');
        else filter.removeAttribute('aria-current');
      }
      order.value = sorting;
      favoriteFilter.setAttribute('aria-pressed', String(favoritesOnly));
      clear.href = listingUrl({ query: '' }).href;
      reset.href = listingUrl(initialState).href;
      listing.querySelector('.listing-actions').hidden = !query;
      empty.hidden = !favoritesOnly || ranking.size > 0;
      empty.querySelector('[data-favorites-empty]').textContent =
        favorites.size ? 'No hay favoritos para estos filtros.' : 'Todavía no tienes favoritos.';
      result.hidden = !query && !category && !favoritesOnly;
      result.textContent = ranking.size + (ranking.size === 1 ? ' resultado' : ' resultados');
      heading.textContent = favoritesOnly ? 'Favoritos' :
        category ? filters.find(link => link.dataset.category === category).textContent : 'Catálogo';
      if (query) {
        result.textContent = query.length < 2 ? 'Escribe al menos dos caracteres para buscar.' :
          ranking.size + (ranking.size === 1 ? ' resultado para «' : ' resultados para «') + query + '»';
        if (query.length >= 2 && !ranking.size && !favoritesOnly) {
          heading.textContent = 'No encontramos resultados';
          result.textContent = 'Prueba otro término para «' + query + '» o cambia de categoría.';
        }
      }
    }

    function changeListing(url, animate = false) {
      if (url.href !== location.href) history.pushState(null, '', url);
      state = readState();
      renderListing();
      filterAnimation?.cancel();
      if (animate && !reduceMotion.matches) {
        filterAnimation = grid.animate(
          [{ opacity: .75, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }],
          { duration: 250, easing: 'cubic-bezier(.2,.75,.25,1)' }
        );
      }
    }

    controls.hidden = false;
    for (const { card, id, favorite, link } of entries) {
      favorite.hidden = false;
      link.addEventListener('click', event => {
        if (!sameTab(event)) return;
        const saved = saveOrigin(link, listingUrl(), id);
        history.replaceState({ ...history.state, [storageKey]: saved }, '');
      });
      favorite.addEventListener('click', () => {
        if (favorites.has(id)) favorites.delete(id);
        else favorites.add(id);
        try { localStorage.setItem(favoriteKey, JSON.stringify([...favorites])); } catch {}
        renderListing();
        if (card.hidden) {
          const next = [...grid.children].find(option => !option.hidden);
          (next?.querySelector('[data-favorite]') ?? reset).focus();
        }
      });
    }
    for (const link of [...filters, clear, reset]) {
      link.addEventListener('click', event => {
        if (!sameTab(event)) return;
        event.preventDefault();
        changeListing(new URL(link.href), event.detail > 0 && filters.includes(link));
        if (link === reset) favoriteFilter.focus();
        else if (link === clear) filters.find(filter => filter.dataset.category === state.category)?.focus();
      });
    }
    listing.querySelector('[data-edit]').addEventListener('click', () => {
      const toggle = document.querySelector('.search-toggle');
      if (toggle.getClientRects().length && toggle.getAttribute('aria-expanded') !== 'true') toggle.click();
      input.focus();
      input.select();
    });
    order.addEventListener('change', () => changeListing(listingUrl({ order: order.value })));
    favoriteFilter.addEventListener('click', () => changeListing(listingUrl({ favoritesOnly: !state.favoritesOnly })));
    form.addEventListener('submit', event => {
      event.preventDefault();
      changeListing(listingUrl({ query: clean(input.value) }));
      panel.hidden = true;
    });
    window.addEventListener('storage', event => {
      if (event.key === favoriteKey || event.key === null) {
        favorites = readFavorites();
        renderListing();
      }
    });
    window.addEventListener('popstate', () => {
      state = readState();
      renderListing();
      if (filters.includes(document.activeElement)) {
        filters.find(filter => filter.dataset.category === state.category)?.focus({ preventScroll: true });
      }
    });
    reduceMotion.addEventListener('change', () => {
      if (reduceMotion.matches) {
        filterAnimation?.cancel();
        returnMotion?.cancel();
      }
    });
    window.addEventListener('pageshow', event => {
      if (event.persisted) renderListing();
      restore(event);
    });
    renderListing();
  } else {
    form.addEventListener('submit', event => {
      event.preventDefault();
      location.href = catalogUrl({ ...state, query: clean(input.value) }).href;
    });
  }

  const back = document.querySelector('[data-back]');
  const saved = back && loadOrigin(history.state?.[storageKey]);
  if (saved?.target === location.pathname) {
    back.href = saved.from.href;
    if (saved.from.pathname === catalog.pathname || saved.from.search) back.textContent = '← Volver a resultados';
    if (saved.from.search) input.value = saved.from.searchParams.get('q') ?? '';
    const snapshot = { ...saved, from: saved.from.pathname + saved.from.search };
    history.replaceState({ ...history.state, [storageKey]: snapshot }, '');
    back.addEventListener('click', event => {
      if (sameTab(event)) storeOrigin(snapshot);
    });
  }
  input.addEventListener('input', showSuggestions);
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
