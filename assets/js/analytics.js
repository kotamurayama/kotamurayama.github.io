// Basic consent mode. Do not load any Google tags before the visitor opts in.
(() => {
  'use strict';
  const measurementId = 'G-B30T0V888T';
  const key = 'km:analytics:v1';
  const lifetime = 180 * 86400;
  const footer = document.querySelector('footer .footer-inner') || document.querySelector('footer');
  const settings = document.createElement('button');
  settings.type = 'button';
  settings.className = 'km-privacy';
  settings.textContent = 'Privacy & cookies';
  settings.setAttribute('aria-haspopup', 'dialog');
  footer.prepend(settings);

  const prompt = document.createElement('aside');
  prompt.className = 'km-choice';
  prompt.setAttribute('aria-label', 'Optional analytics');
  prompt.hidden = true;
  prompt.innerHTML = `
    <span>Allow Google Analytics cookies to count visits and paper clicks?
      <button type="button" class="km-details" aria-haspopup="dialog">Privacy</button>
    </span>
    <div class="km-actions">
      <button type="button" data-choice="no">Decline</button>
      <button type="button" data-choice="yes">Allow</button>
    </div>`;
  const dialog = document.createElement('dialog');
  dialog.className = 'km-policy';
  dialog.setAttribute('aria-labelledby', 'km-privacy-title');
  dialog.innerHTML = `
    <h2 id="km-privacy-title">Privacy &amp; cookies</h2>
    <p>If you allow analytics, this site uses Google Analytics cookies to count visits,
      returning visitors and clicks on links such as papers and my CV. Google processes
      page views, referral sources, approximate location and browser and device information.
      I use these reports to understand which research visitors find useful. Advertising features are off.</p>
    <p><a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">How Google uses this data</a></p>
    <p>You can use the entire site without analytics. This browser remembers your choice
      for up to 180 days. Change it anytime under “Privacy &amp; cookies” in the footer.
      Declining stops future measurement and clears this site’s analytics cookies.</p>
    <p id="km-current"></p>
    <div class="km-actions">
      <button type="button" data-choice="no">Decline</button>
      <button type="button" data-choice="yes">Allow</button>
      <button type="button" class="km-close">Close</button>
    </div>`;
  document.body.append(prompt, dialog);

  function readChoice() {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      if (value && value.expires > Date.now() && ['yes', 'no'].includes(value.choice)) return value.choice;
    } catch { /* Storage may be blocked. */ }
    return null;
  }

  let choice = readChoice();
  let loaded = false;
  function gtag() { window.dataLayer.push(arguments); }

  function start() {
    if (loaded || location.hostname !== 'kotamurayama.github.io') return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = gtag;
    gtag('consent', 'default', {
      analytics_storage: 'granted', ad_storage: 'denied',
      ad_user_data: 'denied', ad_personalization: 'denied'
    });
    // Keep campaign attribution without forwarding arbitrary query strings.
    const page = new URL(location.pathname, location.origin);
    const params = new URLSearchParams(location.search);
    for (const field of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content']) {
      const value = params.get(field);
      if (value && /^[a-z0-9_-]{1,80}$/i.test(value)) page.searchParams.set(field, value);
    }
    gtag('set', {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_expires: lifetime,
      cookie_update: false,
      page_location: page.href,
      page_referrer: document.referrer ? new URL(document.referrer).origin : ''
    });
    gtag('js', new Date());
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtm.js?id=' + measurementId;
    document.head.append(tag);
  }

  function stop() {
    if (loaded) window['ga-disable-' + measurementId] = true;
    for (const name of ['_ga', '_ga_' + measurementId.slice(2)]) {
      const clear = name + '=; Max-Age=0; Path=/; SameSite=Lax; Secure';
      document.cookie = clear;
      document.cookie = clear + '; Domain=' + location.hostname;
    }
    if (loaded) location.reload();
  }

  function apply(next) {
    choice = next;
    prompt.hidden = !!choice;
    if (choice === 'yes') start();
    else if (loaded || choice === 'no') stop();
  }

  function openSettings() {
    dialog.querySelector('#km-current').textContent =
      choice === 'yes' ? 'Analytics allowed.' : 'Analytics off.';
    dialog.showModal();
  }
  settings.addEventListener('click', openSettings);
  prompt.querySelector('.km-details').addEventListener('click', openSettings);
  dialog.querySelector('.km-close').addEventListener('click', () => dialog.close());
  for (const container of [prompt, dialog]) {
    for (const button of container.querySelectorAll('[data-choice]')) {
      button.addEventListener('click', () => {
        const next = button.dataset.choice;
        try {
          localStorage.setItem(key, JSON.stringify({choice: next, expires: Date.now() + lifetime * 1000}));
        } catch { /* This visit only. */ }
        if (dialog.open) dialog.close();
        apply(next);
      });
    }
  }
  window.addEventListener('storage', e => {
    if (e.key === key || e.key === null) apply(readChoice());
  });
  window.addEventListener('pageshow', e => {
    if (e.persisted) apply(readChoice());
  });

  // Each explicitly labeled resource gets one readable event in the GA4 Events report.
  function countClick(e) {
    if (!loaded || choice !== 'yes' || e.defaultPrevented) return;
    if (e.type === 'auxclick' && e.button !== 1) return;
    const link = e.target.closest('a[data-ga]');
    if (link) gtag('event', link.dataset.ga, {send_to: measurementId});
  }
  document.addEventListener('click', countClick);
  document.addEventListener('auxclick', countClick);
  apply(choice);
})();
