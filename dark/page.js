(() => {
  const $ = (selector, parent = document) => parent.querySelector(selector);
  const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];

  const photo = $('.identity img');
  photo.addEventListener('error', () => { photo.hidden = true; });
  if (photo.complete && !photo.naturalWidth) photo.hidden = true;

  const theme = $('.theme');
  theme.hidden = false;
  theme.addEventListener('click', () => {
    const light = document.documentElement.toggleAttribute('data-light');
    theme.title = light ? 'Switch to dark theme' : 'Switch to light theme';
    theme.setAttribute('aria-label', theme.title);
    $('use', theme).setAttribute('href', light ? '#moon' : '#sun');
    $('meta[name="theme-color"]').content = light ? '#fbfcff' : '#090c13';
    document.dispatchEvent(new Event('palettechange'));
  });

  const controls = $('.filters');
  const groups = $$('#research .group');
  const filters = $$('button', controls);
  function filter(value) {
    for (const button of filters) {
      button.setAttribute('aria-pressed', button.dataset.filter === value);
    }
    let count = 0;
    for (const group of groups) {
      const groupType = group.id === 'publications' ? 'published' : 'working';
      group.hidden = value !== 'all' && value !== groupType;
      if (!group.hidden) count += $$('article', group).length;
    }
    $('#research [role=status]').textContent = count + ' papers shown';
    updateNav();
  }
  for (const button of filters) {
    button.addEventListener('click', () => filter(button.dataset.filter));
  }
  controls.hidden = false;

  // Keep native, keyboard-accessible disclosures when scripting is disabled.
  const article = $('.featured');
  const panels = $$('details', article).map((details, i) => {
    const button = document.createElement('button');
    const panel = $('.inset', details);
    panel.id = details.id || 'results';
    const label = $('summary', details).textContent;
    button.textContent = label;
    button.id = 'toggle-' + i;
    button.type = 'button';
    button.setAttribute('aria-controls', panel.id);
    panel.setAttribute('aria-labelledby', button.id);
    panel.setAttribute('role', 'region');
    $('.resources', article).append(button);
    details.replaceWith(panel);
    function toggle(open) {
      panel.hidden = !open;
      button.setAttribute('aria-expanded', open);
    }
    toggle(false);
    button.addEventListener('click', () => {
      for (const entry of panels) entry.toggle(entry.panel === panel && panel.hidden);
    });
    return {panel, toggle, button};
  });

  const header = $('header');
  const links = $$('nav a');
  function updateNav() {
    const cutoff = header.offsetHeight + 44;
    const atBottom = innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
    const current = atBottom ? links.at(-1) : links.filter(a =>
      $(a.hash).getBoundingClientRect().top <= cutoff
    ).pop() || links[0];
    for (const link of links) {
      if ((link === current) === link.hasAttribute('aria-current')) continue;
      if (link === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }
  function showLinkedContent() {
    const panel = panels.find(entry => '#' + entry.panel.id === location.hash);
    const group = groups.find(entry => '#' + entry.id === location.hash);
    if (panel || group?.hidden) filter('all');
    if (panel) {
      panel.toggle(true);
      panel.button.scrollIntoView();
    } else if (group) group.scrollIntoView();
    updateNav();
  }
  showLinkedContent();
  addEventListener('hashchange', showLinkedContent);
  addEventListener('scroll', updateNav, {passive:true});
  addEventListener('resize', updateNav);
  addEventListener('load', updateNav);
})();
