(() => {
  const choices = document.querySelector('.edition-choices');
  const consult = document.querySelector('[data-buy]');

  function updateMessage() {
    const selected = choices.querySelector('input:checked');
    if (selected) consult.href = selected.dataset.consult;
  }

  choices.addEventListener('change', updateMessage);
  window.addEventListener('pageshow', updateMessage);
  updateMessage();
})();
