// Hides each class recording until someone clicks its Recording button or the class name.
// If scripts are off, videos stay visible and YouTube links open on YouTube.
for (const row of document.querySelectorAll('.weeks li')) {
  const video = row.querySelector('video'), link = row.querySelector('[data-youtube]');
  if (!video && !link) continue;
  const title = row.querySelector('div'), button = document.createElement('button');
  let open = false, player;
  button.type = 'button';
  button.className = 'button plain';
  const show = () => {
    button.setAttribute('aria-expanded', open);
    button.textContent = open ? 'Hide recording' : 'Recording';
    button.setAttribute('aria-label', `${button.textContent}, class ${row.id.replace('class-', '')}`);
    if (video) {
      video.hidden = !open;
      if (!open) video.pause();
    } else if (open) {
      // The YouTube player only loads when it's opened
      player = document.createElement('iframe');
      player.title = `Recording of class ${row.id.replace('class-', '')}: ${title.querySelector('h2').textContent}`;
      player.allow = 'encrypted-media; fullscreen; picture-in-picture';
      player.referrerPolicy = 'strict-origin-when-cross-origin';
      player.src = `https://www.youtube-nocookie.com/embed/${link.dataset.youtube}?rel=0&start=${link.dataset.start || 0}`;
      row.append(player);
    } else if (player) {
      player.remove();
    }
  };
  show();
  title.classList.add('opens');
  if (link) link.replaceWith(button);
  else row.querySelector('.links').prepend(button);
  for (const part of [button, title]) part.addEventListener('click', () => { open = !open; show(); });
}
