const menu = document.querySelector('.menu');
const nav = document.getElementById('navigation');
function toggleMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
}
menu.addEventListener('click', () => toggleMenu(!nav.classList.contains('open')));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) toggleMenu(false);
});

const goalTabs = document.querySelector('[data-goal-tabs]');
const tabs = Array.from(goalTabs.querySelectorAll('button'));
const panels = tabs.map(tab => document.getElementById(tab.dataset.panel));

function selectGoal(index) {
  tabs.forEach((tab, tabIndex) => {
    const selected = tabIndex === index;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
    panels[tabIndex].hidden = !selected;
  });
}

goalTabs.setAttribute('role', 'tablist');
goalTabs.setAttribute('aria-label', 'Campaign goals');
tabs.forEach((tab, index) => {
  const panel = panels[index];
  tab.setAttribute('role', 'tab');
  tab.setAttribute('aria-controls', panel.id);
  panel.setAttribute('role', 'tabpanel');
  panel.setAttribute('aria-labelledby', tab.id);
  panel.tabIndex = 0;
  tab.addEventListener('click', () => selectGoal(index));
});
selectGoal(0);
goalTabs.hidden = false;

goalTabs.addEventListener('keydown', event => {
  const current = tabs.indexOf(event.target);
  const destinations = {
    ArrowLeft: (current + tabs.length - 1) % tabs.length,
    ArrowRight: (current + 1) % tabs.length,
    Home: 0,
    End: tabs.length - 1,
  };
  const next = destinations[event.key];
  if (current === -1 || next === undefined) return;
  event.preventDefault();
  selectGoal(next);
  tabs[next].focus();
});


const platforms = [...document.querySelectorAll('.platforms a')];
function showPlatform() {
  const current = platforms.find(link => link.hash === location.hash) || platforms[0];
  platforms.forEach(link => {
    const selected = link === current;
    if (selected) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
    document.getElementById(link.hash.slice(1)).hidden = !selected;
  });
}
platforms.forEach(link => link.addEventListener('click', event => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  history.replaceState(null, '', link.hash);
  showPlatform();
}));
window.addEventListener('hashchange', showPlatform);
showPlatform();
