// The picker runs only on an explicit comparison URL.
const palettes = [
  {id:'cobalt', name:'群青', swatch:'#435c90'},
  {id:'pine', name:'深緑', swatch:'#12372f'},
  {id:'petrol', name:'青緑', swatch:'#006b70'},
  {id:'wine', name:'ワイン', swatch:'#912d48'},
  {id:'previous', name:'前回', swatch:'#00734a'}
];
function setupPicker() {
  const page = document.documentElement;
  const profile = document.querySelector('.profile');
  let selected = palettes.find(item => item.id === page.dataset.theme) || palettes[0];
  function apply(next) {
    selected = next;
    page.dataset.theme = next.id;
    document.querySelector('meta[name="theme-color"]').content = getComputedStyle(profile).backgroundColor;
  }
  apply(selected);
  const styles = document.createElement('style');
  styles.textContent = `
    .preview-bar { position:sticky; top:0; z-index:9; background:white; border-bottom:1px solid #dfe2e5;
      color:#161b22; font:600 14px/1.2 system-ui,sans-serif; padding:7px 12px; }
    .preview-bar .tools { max-width:68rem; margin:auto; display:flex; align-items:center; justify-content:space-between; gap:.7rem }
    .preview-bar .preview-label { color:#525961; font-size:13px }
    .preview-bar .choices { display:flex; gap:6px }
    .preview-bar label { position:relative; cursor:pointer }
    .preview-bar input { position:absolute; width:1px; height:1px; opacity:0 }
    .preview-bar .chip { display:flex; align-items:center; justify-content:center; gap:8px; min-height:38px;
      color:#434955; font-weight:500; padding:0 13px; border:1.5px solid transparent; border-radius:7px }
    .preview-bar .chip::before { content:""; height:16px; width:16px; border-radius:50%; background:var(--swatch) }
    .preview-bar input:checked + .chip { border-color:#202731; color:#15171e; font-weight:700 }
    .preview-bar label:hover .chip { background:#f4f5f6 }
    .preview-bar input:focus-visible + .chip { outline:3px solid #205fa7; outline-offset:2px }
    .preview-bar a { display:flex;align-items:center;justify-content:center;gap:7px;font-size:13px;min-height:36px;color:#424851 }
    .preview-bar a b { font:22px/1 system-ui,sans-serif }
    html { scroll-padding-top:5.5rem }
    .side { top:54px }
    @media(max-height:760px) { .side { position:static } }
    @media(max-width:800px) {
      .preview-bar { padding:5px 6px }
      .preview-bar .preview-label,.preview-bar a span { display:none }
      .preview-bar .tools { justify-content:center; gap:4px }
      .preview-bar a { width:32px }
      .preview-bar .choices { gap:3px }
      .preview-bar .chip { flex-direction:column; padding:4px 2px; min-width:clamp(46px,15vw,76px); font-size:12px; gap:5px }
      .preview-bar .chip::before { width:18px; height:14px; border-radius:4px }
    }
    @media(max-width:360px) { .preview-bar .chip { font-size:11px; min-width:43px } }
    @media print { .preview-bar { display:none } }
  `;
  document.head.append(styles);
  const bar = document.createElement('div');
  bar.lang = 'ja';
  bar.className = 'preview-bar';
  bar.innerHTML = `<div class="tools">
    <span class="preview-label">配色プレビュー</span>
    <div class="choices" role="radiogroup" aria-label="配色"></div>
    <a aria-label="比較バーを隠す" title="比較バーを隠す"><span>バーを隠す</span><b aria-hidden="true">×</b></a>
  </div>`;
  const choices = bar.querySelector('.choices');
  const close = bar.querySelector('a');
  function cleanLink() {
    const plain = new URL(location.href);
    plain.searchParams.delete('colors');
    plain.searchParams.delete('theme');
    if (selected !== palettes[0]) plain.searchParams.set('theme', selected.id);
    close.href = plain.href;
  }
  for (const item of palettes) {
    const label = document.createElement('label');
    const radio = document.createElement('input');
    radio.type = 'radio';
    radio.name = 'palette';
    radio.value = item.id;
    radio.checked = item === selected;
    const chip = document.createElement('span');
    chip.className = 'chip';
    chip.style.setProperty('--swatch',item.swatch);
    chip.textContent = item.name;
    radio.addEventListener('change', () => {
      if (!radio.checked) return;
      apply(item);
      const link = new URL(location.href);
      link.searchParams.set('colors', item.id);
      history.replaceState(history.state,'',link);
      cleanLink();
    });
    label.append(radio,chip);
    choices.append(label);
  }
  cleanLink();
  addEventListener('hashchange', cleanLink);
  close.addEventListener('click', event => {
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    history.replaceState(history.state, '', close.href);
    window.removeEventListener('hashchange', cleanLink);
    bar.remove();
    styles.remove();
  });
  document.body.prepend(bar);
}
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', setupPicker, {once:true});
} else {
  setupPicker();
}
