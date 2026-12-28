// Clicking a leader's photo or button opens the full bio and keeps the photo flipped.
for (const card of document.querySelectorAll('.leader')) {
  const button = card.querySelector('.more'), bio = card.querySelector('.bio');
  if (!button) continue; // no bio yet
  const show = (open) => {
    card.classList.toggle('open', open);
    bio.classList.toggle('closed', !open);
    button.setAttribute('aria-expanded', open);
    button.textContent = open ? 'Show less' : 'Read full bio';
  };
  button.hidden = false;
  show(false);
  for (const part of [button, card.querySelector('.flip')]) {
    part.addEventListener('click', () => show(!card.classList.contains('open')));
  }
}
