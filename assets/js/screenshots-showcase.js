// 产品截图 Showcase：tab 切换 + 自动轮播
// 交互全部走 CSS 过渡（opacity/scale），本模块只负责状态切换与轮播计时
const ROTATE_INTERVAL = 6000;

export function initShowcase() {
  const tabs = Array.from(document.querySelectorAll('.shot-tab'));
  const imgs = Array.from(document.querySelectorAll('.shot-img'));
  const urlBar = document.getElementById('shotUrl');
  const section = document.getElementById('screenshots');
  if (!tabs.length || !imgs.length) return;

  let current = 0;
  let timer = null;

  function activate(idx) {
    current = (idx + tabs.length) % tabs.length;
    const tab = tabs[current];
    const img = imgs.find((el) => el.dataset.shotImg === tab.dataset.shot);
    if (!img) return;

    tabs.forEach((t) => {
      const active = t === tab;
      t.setAttribute('aria-selected', String(active));
      t.classList.toggle('bg-primary-600', active);
      t.classList.toggle('text-white', active);
      t.classList.toggle('shadow-lg', active);
      t.classList.toggle('shadow-primary-600/25', active);
      t.classList.toggle('text-slate-600', !active);
      t.classList.toggle('dark:text-slate-400', !active);
      t.classList.toggle('hover:bg-slate-100', !active);
      t.classList.toggle('dark:hover:bg-slate-800', !active);
    });

    imgs.forEach((el) => {
      const on = el === img;
      el.classList.toggle('opacity-100', on);
      el.classList.toggle('scale-100', on);
      el.classList.toggle('pointer-events-none', !on);
      el.classList.toggle('opacity-0', !on);
      el.classList.toggle('scale-[1.02]', !on);
    });

    if (urlBar && tab.dataset.url) urlBar.textContent = tab.dataset.url;
  }

  function start() {
    stop();
    timer = setInterval(() => activate(current + 1), ROTATE_INTERVAL);
  }
  function stop() {
    if (timer) clearInterval(timer);
    timer = null;
  }

  tabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => {
      activate(idx);
      start(); // 手动切换后重新计时
    });
  });

  // 悬停或页面不可见时暂停轮播，避免无效切换
  if (section) {
    section.addEventListener('mouseenter', stop);
    section.addEventListener('mouseleave', start);
  }
  document.addEventListener('visibilitychange', () => {
    document.hidden ? stop() : start();
  });

  start();
}
