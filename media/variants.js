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
  const breakdown = document.querySelector('[data-breakdown]');
  const totalRow = document.querySelector('[data-total-row]');
  const total = document.querySelector('[data-total]');
  const quantity = document.querySelector('.quantity input');
  const quantityError = document.querySelector('#quantity-error');
  const inquiry = document.querySelector('.inquiry');
  const confirmation = document.querySelector('[data-confirm]');
  const prepare = document.querySelector('[data-draft]');
  const draftBox = document.querySelector('[data-draft-box]');
  const draft = draftBox?.querySelector('textarea');
  const integer = new Intl.NumberFormat('es');
  const format = cents => integer.format(Math.floor(cents / 100)) + ',' + String(cents % 100).padStart(2, '0') + ' USD';
  let current;
  let fileSelection;

  function resolve() {
    if (fileSelection) return fileSelection;
    const values = new URL(location.href).searchParams.getAll('variante');
    if (values.length === 1) return config.variants.find(option => option.variant_slug === values[0]);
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

  function normalize(variant) {
    if (location.protocol === 'file:') {
      fileSelection = variant;
      return;
    }
    const url = new URL(location.href);
    url.search = '';
    url.hash = '';
    url.searchParams.set('variante', variant.variant_slug);
    if (url.href !== location.href) history.replaceState(history.state, '', url);
  }

  function clearDraft() {
    if (!inquiry) return;
    confirmation.checked = false;
    draftBox.hidden = true;
    draft.value = '';
  }

  function quantityCount() {
    if (!quantity || quantity.disabled) return 1;
    return /^\d+$/.test(quantity.value) ? Number(quantity.value) : NaN;
  }

  function render(resetQuantity = false) {
    const variant = resolve();
    const usable = valid(variant);
    current = usable ? variant : null;
    clearDraft();
    for (const radio of radios) {
      const option = config.variants.find(item => item.variant_slug === radio.value);
      radio.disabled = !valid(option);
      radio.checked = usable && radio.value === variant.variant_slug;
    }
    if (quantity) {
      const enabled = usable && variant.max_quantity > 1;
      quantity.closest('label').hidden = !enabled;
      quantity.disabled = !enabled;
      if (resetQuantity) quantity.value = '1';
      if (enabled) quantity.max = String(variant.max_quantity);
    }
    const count = quantityCount();
    const cents = reference(variant, count);
    if (quantityError) {
      const invalidQuantity = !quantity.disabled &&
        (!Number.isSafeInteger(count) || count < 1 || count > variant.max_quantity);
      quantityError.hidden = !invalidQuantity;
      quantityError.textContent = invalidQuantity ? 'Escribe un número entero entre 1 y ' + variant.max_quantity + '.' : '';
      quantity.setAttribute('aria-invalid', String(invalidQuantity));
    }
    selection.textContent = usable ? 'Selección: ' + variant.variant_label :
      new URL(location.href).searchParams.has('variante') ? 'Selección no disponible' : 'Elige una opción';
    totalRow.hidden = cents === null;
    total.textContent = cents === null ? '' : format(cents);
    breakdown.hidden = cents === null;
    breakdown.textContent = cents === null ? '' : describe(variant, count);
    if (usable && cents === null) selection.textContent += ' · Total no disponible';
    if (inquiry) {
      inquiry.hidden = cents === null;
      prepare.disabled = true;
    }
    if (usable) normalize(variant);
  }

  function describe(variant, count) {
    const units = { licencia: 'licencias', plan: 'planes', documento: 'documentos' };
    const devices = variant.devices_per_unit;
    const coverage = devices ? ' para ' + devices + (devices === 1 ? ' dispositivo' : ' dispositivos') +
      (count > 1 ? ' cada uno' : '') : '';
    const term = variant.term_label ? ' durante ' + variant.term_label : '';
    const discount = variant.discount_minor ? ' con un descuento autorizado de ' + format(variant.discount_minor) : '';
    return count + ' ' + (count === 1 ? variant.unit_label : units[variant.unit_label]) +
      coverage + term + ' a ' + format(variant.unit_price_minor) + ' por ' + variant.unit_label + discount;
  }

  picker.addEventListener('change', event => {
    const option = config.variants.find(item => item.variant_slug === event.target.value);
    if (!valid(option)) return;
    normalize(option);
    render(true);
  });
  quantity?.addEventListener('input', () => render());
  confirmation?.addEventListener('change', () => {
    draftBox.hidden = true;
    draft.value = '';
    prepare.disabled = !confirmation.checked;
  });
  prepare?.addEventListener('click', () => {
    const variant = resolve();
    const count = quantityCount();
    const cents = reference(variant, count);
    if (cents === null || !confirmation.checked || variant !== current) {
      render(true);
      selection.textContent = 'Cambió la oferta. Revisa los datos antes de continuar';
      return;
    }
    const topic = variant.offer_type === 'review' ? 'el alcance y la privacidad de ' : 'compatibilidad y entrega de ';
    draft.value = 'Hola, quisiera confirmar ' + topic + variant.product_name + ' · ' + variant.variant_label +
      '. Sería ' + describe(variant, count) + '. El total de referencia es ' + format(cents) + '.' +
      (variant.offer_type === 'review' ? ' ¿Cómo se trataría el archivo? No adjunto contenido.' :
        ' ¿Me confirman las condiciones y el importe final?');
    draftBox.hidden = false;
    draft.focus();
  });
  window.addEventListener('popstate', () => render(true));
  window.addEventListener('pageshow', event => {
    if (event.persisted) render(true);
  });
  render(true);
})();
