(() => {
  const data = document.querySelector('#variant-data');
  if (!data) return;
  let config;
  try {
    config = JSON.parse(data.textContent);
    if (!Array.isArray(config.variants)) return;
  } catch {
    return;
  }

  const picker = document.querySelector('.variant-picker');
  const radios = [...picker.querySelectorAll('input')];
  const selection = document.querySelector('[data-selection]');
  const selectionIcon = selection.querySelector('[data-selection-icon]');
  const selectionLabel = selection.querySelector('[data-selection-label]');
  const breakdown = document.querySelector('[data-breakdown]');
  const totalRow = document.querySelector('[data-total-row]');
  const total = document.querySelector('[data-total]');
  const totalPanel = total.closest('.total');
  const quantity = document.querySelector('#quantity');
  const quantityError = document.querySelector('#quantity-error');
  const steps = [...document.querySelectorAll('[data-step]')];
  const slot = document.querySelector('.purchase-slot');
  const dock = slot?.querySelector('.purchase-bar');
  const dockTotal = dock?.querySelector('[data-dock-total]');
  const intents = [...document.querySelectorAll('[data-intent]')];
  const dialog = document.querySelector('dialog.draft');
  const draft = dialog?.querySelector('textarea');
  const mobile = matchMedia('(max-width: 767px)');
  const integer = new Intl.NumberFormat('es');
  const format = cents => integer.format(Math.floor(cents / 100)) + ',' + String(cents % 100).padStart(2, '0') + ' USD';
  const channel = config.channel?.mode === 'preview' && ['A', 'B'].includes(config.mode) &&
    /^https:\/\/wa\.me\/\d+$/.test(config.channel.destination) ? config.channel.destination : null;
  const options = new Map(config.variants.map(variant => [variant.variant_slug, variant]));
  let fileSelection;
  let summaryVisible = true;

  function resolve() {
    if (fileSelection) return fileSelection;
    const values = new URL(location.href).searchParams.getAll('variante');
    if (values.length === 1) return options.get(values[0]);
    if (values.length === 0 && config.registered === 1) return config.variants[0];
    return undefined;
  }

  function valid(variant) {
    if (!variant || variant.catalog_revision !== config.revision) return false;
    if (variant.offer_status !== 'enabled' || variant.availability !== 'available' ||
        variant.compatibility !== 'compatible' || variant.currency !== 'USD') return false;
    if (variant.price_valid_until != null && !(Date.parse(variant.price_valid_until) > Date.now())) return false;
    const required = ['rights', 'delivery', 'support', 'authorization'];
    if (variant.offer_type === 'review') {
      if (config.mode === 'B') return false;
      required.push('privacy', 'indexing');
    }
    return required.every(key => variant.evidence?.[key] === true);
  }

  function reference(variant, count) {
    const maximum = variant?.max_quantity ?? 1;
    if (!valid(variant) || !Number.isSafeInteger(count) || count < 1 ||
        !Number.isSafeInteger(maximum) || count > maximum || !Number.isSafeInteger(variant.unit_price_minor) ||
        variant.unit_price_minor < 1) return null;
    const gross = variant.unit_price_minor * count;
    const discount = variant.discount_minor ?? 0;
    if (!Number.isSafeInteger(gross) || !Number.isSafeInteger(discount) ||
        discount < 0 || discount > gross) return null;
    if (discount && !(variant.evidence.discount === true &&
        Date.parse(variant.discount_valid_until) > Date.now())) return null;
    return gross - discount;
  }

  function normalize(variant, count) {
    if (location.protocol === 'file:') {
      fileSelection = variant;
      return;
    }
    const url = new URL(location.href);
    url.search = '';
    url.hash = '';
    url.searchParams.set('variante', variant.variant_slug);
    if (Number.isSafeInteger(count) && count > 1 && count <= variant.max_quantity) {
      url.searchParams.set('cantidad', count);
    }
    if (url.href !== location.href) history.replaceState(history.state, '', url);
  }

  function validCount(count, variant) {
    return Number.isSafeInteger(count) && count >= 1 && count <= (variant?.max_quantity ?? 1);
  }

  function quantityCount() {
    if (!quantity || quantity.disabled) return 1;
    return /^\d+$/.test(quantity.value) ? Number(quantity.value) : NaN;
  }

  function unitText(variant, count) {
    const units = { licencia: 'licencias', plan: 'planes', documento: 'documentos' };
    const devices = variant.devices_per_unit;
    const coverage = devices ? ' para ' + devices + (devices === 1 ? ' dispositivo' : ' dispositivos') +
      (count > 1 ? ' cada uno' : '') : '';
    const term = variant.term_label ? ' durante ' + variant.term_label : '';
    return count + ' ' + (count === 1 ? variant.unit_label : units[variant.unit_label]) + coverage + term;
  }

  function describe(variant, count) {
    const discount = variant.discount_minor ? ' con un descuento autorizado de ' + format(variant.discount_minor) : '';
    return unitText(variant, count) + ' a ' + format(variant.unit_price_minor) + ' por ' + variant.unit_label + discount;
  }

  function message(intent, variant, count, cents) {
    if (cents === null) {
      const product = config.variants.find(valid)?.product_name;
      return 'Hola, tengo una duda sobre ' + product + '. ¿Me ayudan a elegir una opción y confirmar su precio?';
    }
    const title = variant.product_name + ' ' + variant.variant_label;
    const amount = format(cents);
    const units = unitText(variant, count);
    if (variant.offer_type === 'review') {
      return intent === 'buy'
        ? 'Hola, quiero solicitar ' + title + ' para ' + units + ' por ' + amount + '. ¿Me confirman el plazo y las condiciones de privacidad antes del pago?'
        : 'Hola, estoy interesado en ' + title + ' para ' + units + ', por ' + amount + '. ¿Qué incluye el informe y cómo se trata mi archivo?';
    }
    return intent === 'buy'
      ? 'Hola, quiero comprar ' + title + '. Cantidad ' + count + '. Total de referencia ' + amount + '. ¿Me confirman disponibilidad y cómo pagar?'
      : 'Hola, tengo una duda sobre ' + title + ' para ' + units + ', por ' + amount + '. ¿Me ayudan a confirmar la compatibilidad?';
  }

  function syncDock() {
    if (!dock) return;
    const writing = document.activeElement === quantity || Boolean(dialog?.open);
    const fixed = mobile.matches && !slot.hidden && !summaryVisible && Boolean(dockTotal.textContent) && !writing;
    if (fixed) {
      // Preserve the space occupied by the inline controls before taking them out of flow.
      if (!dock.hasAttribute('data-fixed')) slot.style.minHeight = dock.offsetHeight + 'px';
      dock.setAttribute('data-fixed', '');
      document.body.classList.add('has-purchase-dock');
    } else {
      dock.removeAttribute('data-fixed');
      slot.style.removeProperty('min-height');
      document.body.classList.remove('has-purchase-dock');
    }
  }

  function render(readUrl = false) {
    const variant = resolve();
    const usable = valid(variant);
    const params = new URL(location.href).searchParams;
    if (dialog?.open) dialog.close();
    if (draft) draft.value = '';
    for (const radio of radios) {
      radio.disabled = !valid(options.get(radio.value));
      radio.checked = usable && radio.value === variant.variant_slug;
    }
    if (quantity) {
      const enabled = usable && Number.isSafeInteger(variant.max_quantity) && variant.max_quantity > 1;
      quantity.closest('.quantity').hidden = !enabled;
      quantity.disabled = !enabled;
      if (enabled) quantity.max = String(variant.max_quantity);
      if (readUrl) {
        const values = params.getAll('cantidad');
        const incoming = values.length === 1 && /^\d+$/.test(values[0]) ? Number(values[0]) : 1;
        quantity.value = enabled && validCount(incoming, variant) ? String(incoming) : '1';
      }
    }
    const count = quantityCount();
    const cents = reference(variant, count);
    const hasVariant = params.has('variante');
    const invalidQuantity = quantity && !quantity.disabled && !validCount(count, variant);
    if (quantityError) {
      quantityError.hidden = !invalidQuantity;
      quantityError.textContent = invalidQuantity ? 'Escribe un número entero entre 1 y ' + variant.max_quantity + '.' : '';
      quantity.setAttribute('aria-invalid', String(Boolean(invalidQuantity)));
    }
    for (const step of steps) {
      const edge = step.dataset.step === '1' ? count >= variant?.max_quantity : count <= 1;
      step.disabled = quantity.disabled;
      step.setAttribute('aria-disabled', String(Boolean(edge)));
    }
    selectionLabel.textContent = usable ? 'Selección: ' + variant.variant_label :
      hasVariant ? variant?.availability === 'out_of_stock' ? 'Temporalmente agotado' : 'Selección no disponible' : 'Elige una opción';
    selection.dataset.state = cents !== null ? 'selected' : hasVariant || invalidQuantity ? 'blocked' : 'idle';
    selectionIcon.textContent = cents !== null ? '✓' : selection.dataset.state === 'blocked' ? '!' : '';
    if (usable && cents === null) selectionLabel.textContent += ' · Total no disponible';
    totalRow.hidden = cents === null;
    total.textContent = cents === null ? '' : format(cents);
    breakdown.hidden = cents === null;
    breakdown.textContent = cents === null ? '' : describe(variant, count);

    if (slot) {
      const general = Boolean(channel && config.variants.some(valid) &&
        ((!hasVariant && !usable) || (usable && !invalidQuantity && variant.unit_price_minor == null)));
      for (const control of intents) {
        const enabled = Boolean(channel && (cents !== null || (general && control.dataset.intent === 'ask')));
        control.disabled = !enabled;
        if (enabled) {
          const url = new URL(channel);
          url.searchParams.set('text', message(control.dataset.intent, variant, count, cents));
          control.dataset.destination = url.href;
        } else {
          delete control.dataset.destination;
        }
      }
      slot.hidden = intents.every(control => control.disabled);
      dockTotal.textContent = total.textContent;
      syncDock();
    }
    if (usable) normalize(variant, count);
  }

  picker.addEventListener('change', event => {
    const option = options.get(event.target.value);
    if (!valid(option)) return;
    normalize(option, 1);
    render(true);
  });
  quantity?.addEventListener('input', () => render());
  quantity?.addEventListener('focus', syncDock);
  quantity?.addEventListener('blur', () => requestAnimationFrame(syncDock));
  for (const step of steps) {
    step.addEventListener('click', () => {
      if (step.getAttribute('aria-disabled') === 'true') return;
      const current = quantityCount();
      quantity.value = String(Number.isSafeInteger(current)
        ? Math.min(Number(quantity.max), Math.max(1, current + Number(step.dataset.step)))
        : 1);
      render();
    });
  }
  for (const control of intents) {
    control.addEventListener('click', () => {
      const previous = control.dataset.destination;
      render();
      if (!previous || control.dataset.destination !== previous) return;
      dialog.querySelector('h2').textContent = control.dataset.intent === 'buy' ? 'Borrador de compra' : 'Borrador de consulta';
      draft.value = new URL(previous).searchParams.get('text');
      dialog.showModal();
      syncDock();
    });
  }
  dialog?.querySelector('[data-close-draft]').addEventListener('click', () => dialog.close());
  dialog?.addEventListener('close', () => {
    draft.value = '';
    syncDock();
  });
  if (dock && 'IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      summaryVisible = entry.isIntersecting;
      syncDock();
    }).observe(totalPanel);
    if ('ResizeObserver' in window) {
      new ResizeObserver(([entry]) => {
        if (dock.hasAttribute('data-fixed')) {
          document.body.style.setProperty('--dock-height', Math.ceil(entry.target.offsetHeight) + 'px');
        }
      }).observe(dock);
    }
    mobile.addEventListener('change', syncDock);
  }
  window.addEventListener('popstate', () => render(true));
  window.addEventListener('pageshow', event => {
    if (event.persisted) render(true);
  });
  render(true);
})();
