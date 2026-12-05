'use strict';
// Replace paperUrl with the arXiv abstract URL once the paper is announced.
// Keep codeUrl empty until a public code repository is available.
const PROJECT = {paperUrl: 'assets/paper/PhysBridge.pdf', codeUrl: ''};
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

for (const [label, url] of [['Paper', PROJECT.paperUrl], ['Code', PROJECT.codeUrl]]) {
  if (!url) continue;
  const link = document.createElement('a');
  link.href = url; link.className = 'button button-outline'; link.textContent = label;
  $('#resource-links').append(link);
}

const navigation = $('#navigation');
$('.menu-toggle').addEventListener('click', event => {
  const open = event.currentTarget.getAttribute('aria-expanded') !== 'true';
  event.currentTarget.setAttribute('aria-expanded', String(open));
  navigation.classList.toggle('is-open', open);
});
$$('a', navigation).forEach(link => link.addEventListener('click', () => {
  navigation.classList.remove('is-open'); $('.menu-toggle').setAttribute('aria-expanded', 'false');
}));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {navigation.classList.remove('is-open'); $('.menu-toggle').setAttribute('aria-expanded', 'false');}
});
const sectionObserver = new IntersectionObserver(entries => {
  const active = entries.filter(entry => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
  if (!active) return;
  $$('a', navigation).forEach(link => {
    if (link.hash === '#' + active.target.id) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}, {rootMargin: '-20% 0px -45% 0px', threshold: [0, .1, .5]});
$$('main section[id]').forEach(section => sectionObserver.observe(section));

const hero = $('#hero-video'), heroToggle = $('#hero-toggle');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let heroPausedByUser = reducedMotion.matches;
function syncHeroButton() {heroToggle.textContent = hero.paused ? 'Play' : 'Pause';heroToggle.setAttribute('aria-label', (hero.paused ? 'Play' : 'Pause') + ' opening demonstration');}
hero.addEventListener('play', syncHeroButton);hero.addEventListener('pause', syncHeroButton);
if (reducedMotion.matches) {hero.autoplay = false;hero.pause();}
heroToggle.addEventListener('click', () => {
  heroPausedByUser = !hero.paused;
  if (hero.paused) hero.play().catch(syncHeroButton);else hero.pause();
});
const heroObserver = new IntersectionObserver(([entry]) => {
  if (!entry.isIntersecting) hero.pause();
  else if (!heroPausedByUser && !document.hidden && !document.querySelector('dialog[open]')) hero.play().catch(syncHeroButton);
}, {threshold:.15});
heroObserver.observe(hero);
document.addEventListener('visibilitychange', () => {if (document.hidden) $$('video').forEach(video => video.pause());});
syncHeroButton();

// Only one video plays at a time, including when a dialog is open.
$$('video').forEach(video => video.addEventListener('play', () => {
  $$('video').filter(other => other !== video && !other.paused).forEach(other => other.pause());
}));

let dialogTrigger = null;
function openDialog(dialog, trigger) {
  dialogTrigger = trigger;
  $$('video').forEach(video => video.pause());
  document.body.style.overflow = 'hidden';
  dialog.showModal();
}
$$('[data-open-film]').forEach(link => link.addEventListener('click', event => {
  event.preventDefault();openDialog($('#film-dialog'), link);
  $('#film-video').play().catch(() => {});
}));
$('#open-method').addEventListener('click', event => openDialog($('#method-dialog'), event.currentTarget));
function closeDialog(dialog) {
  $$('video', dialog).forEach(video => video.pause());
  dialog.close();
}
$$('[data-close-dialog]').forEach(button => button.addEventListener('click', () => closeDialog($('#' + button.dataset.closeDialog))));
$$('dialog').forEach(dialog => {
  dialog.addEventListener('cancel', () => $$('video', dialog).forEach(video => video.pause()));
  dialog.addEventListener('click', event => {
    const box = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom)) closeDialog(dialog);
  });
  dialog.addEventListener('close', () => {
    $$('video', dialog).forEach(video => video.pause());
    document.body.style.overflow = '';
    dialogTrigger?.focus();
  });
});

const demos = {
  momentum: {file:'momentum',title:'Slow jog · acceleration burst · fast jog',description:'Enter midway through the acceleration skill, complete the burst, then bridge into fast jogging. The executed-speed trace makes the change in momentum visible.'},
  wholebody: {file:'wholebody',title:'Different starting gaits, different target skills',description:'Bridges connect unfamiliar-looking starting motions to new actions, including mummy walk to jumping jack and cross-step to bow. Blue marks skill motion; orange marks the generated bridge.'},
  generalization: {file:'generalization',title:'Start from expressive whole-body motion',description:'Rhythmic dance to lifting, and a waving motion to a squat: the transition must reshape the whole-body state before the next skill can continue.'},
  comparison: {file:'comparison',title:'Airborne jump entry',description:'A selected difficult entry, with Direct, LERP, CondMDI, and PhysBridge shown together. Failed trials that fall freeze after impact. Upright failures can still miss the B₀ entry tolerances.'},
  'comparison-kick': {file:'comparison-kick',title:'Fast jog to high kick',description:'A selected difficult entry that requires shedding forward momentum before the kick. The same tracker and physics are used for each reference generator in this qualitative comparison.'},
  'comparison-easy': {file:'comparison-easy',title:'An easier entry: walk to squat recovery',description:'Direct, LERP, and PhysBridge succeed on this example. Qualitative comparisons include easier transitions as well as selected difficult entries; the aggregate success rates are reported below.'}
};
const demoVideo = $('#demo-video');
function showDemo(key, autoplay = false) {
  const demo = demos[key];
  demoVideo.pause();
  demoVideo.poster = 'assets/posters/' + demo.file + '.jpg';
  $('source', demoVideo).src = 'assets/media/' + demo.file + '.mp4';
  demoVideo.setAttribute('aria-label', demo.title);
  demoVideo.load();
  $('#demo-title').textContent = demo.title;
  $('#demo-description').textContent = demo.description;
  if (autoplay) demoVideo.play().catch(() => {});
}
const demoTabs = $$('[data-demo]');
function activateDemoTab(tab, autoplay = true) {
  demoTabs.forEach(button => {const active = button === tab;button.setAttribute('aria-selected', String(active));button.tabIndex = active ? 0 : -1;});
  $('#demo-panel').setAttribute('aria-labelledby', tab.id);
  const comparison = tab.dataset.demo === 'comparison';
  $('#comparison-controls').hidden = !comparison;
  $$('[data-comparison]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.comparison === 'comparison')));
  showDemo(tab.dataset.demo, autoplay && !reducedMotion.matches);
}
demoTabs.forEach((tab, index) => {
  tab.addEventListener('click', () => activateDemoTab(tab));
  tab.addEventListener('keydown', event => {
    let next;
    if (event.key === 'ArrowRight') next = (index + 1) % demoTabs.length;
    if (event.key === 'ArrowLeft') next = (index + demoTabs.length - 1) % demoTabs.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = demoTabs.length - 1;
    if (next === undefined) return;
    event.preventDefault();demoTabs[next].focus();activateDemoTab(demoTabs[next]);
  });
});
$$('[data-comparison]').forEach(button => button.addEventListener('click', () => {
  $$('[data-comparison]').forEach(other => other.setAttribute('aria-pressed', String(other === button)));
  showDemo(button.dataset.comparison, !reducedMotion.matches);
}));
$$('[data-result-filter]').forEach(button => button.addEventListener('click', () => {
  $$('[data-result-filter]').forEach(other => other.setAttribute('aria-pressed', String(other === button)));
  const filter = button.dataset.resultFilter;
  $$('.results-table tbody').forEach(body => {body.hidden = filter !== 'all' && body.dataset.resultGroup !== filter;});
}));

// Future web controller: mount its view in #web-control-root and hide the sibling
// placeholder caption once the controller is implemented. No connection is made here.
