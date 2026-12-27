// Hides each class recording until someone clicks its Recording button or the class name.
// If scripts are off, the videos just stay visible.
for (const video of document.querySelectorAll('.weeks video')) {
  const row = video.closest('li'), title = row.querySelector('div'), button = document.createElement('button');
  button.type = 'button';
  button.className = 'button plain';
  const show = (open) => {
    video.hidden = !open;
    if (!open) video.pause();
    button.setAttribute('aria-expanded', open);
    button.textContent = open ? 'Hide recording' : 'Recording';
    button.setAttribute('aria-label', `${button.textContent}, class ${row.id.replace('class-', '')}`);
  };
  show(false);
  title.classList.add('opens');
  row.querySelector('.links').prepend(button);
  for (const part of [button, title]) part.addEventListener('click', () => show(video.hidden));
}
