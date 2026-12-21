(() => {
 const year = new Intl.DateTimeFormat('es-EC', {
  year: 'numeric', timeZone: 'America/Guayaquil'
 }).format(new Date());
 for (const label of document.querySelectorAll('[data-copyright-year]')) label.textContent = year;
})();
