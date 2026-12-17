const filter = document.querySelector('#filter');
const topics = [...document.querySelectorAll('#topics a')];
filter?.addEventListener('input', () => {
  const terms = filter.value.trim().toLowerCase().split(/\s+/);
  for (const topic of topics) {
    const section = document.getElementById(topic.hash.slice(1));
    const searchable = (topic.textContent + ' ' + (section?.textContent ?? '')).toLowerCase();
    topic.hidden = !terms.every(term => searchable.includes(term));
  }
  document.querySelector('#no-topics').hidden = topics.some(topic => !topic.hidden);
});

for (const code of document.querySelectorAll('pre code[data-language]')) {
  const source = code.textContent;
  const fragment = document.createDocumentFragment();
  for (const { text, kind } of GraftSyntax.tokenize(source, code.dataset.language)) {
    if (!kind) {
      fragment.append(text);
      continue;
    }
    const span = document.createElement('span');
    span.className = 'graft-token';
    span.style.setProperty('--token', GraftSyntax.palette[kind]);
    span.textContent = text;
    fragment.append(span);
  }
  code.replaceChildren(fragment);

  const button = document.createElement('button');
  button.className = 'copy';
  button.type = 'button';
  button.textContent = 'Copy';
  button.setAttribute('aria-label', 'Copy code');
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(source);
      button.textContent = 'Copied';
    } catch {
      button.textContent = 'Copy unavailable';
    }
    setTimeout(() => { button.textContent = 'Copy'; }, 1600);
  });
  code.parentElement.prepend(button);
}
