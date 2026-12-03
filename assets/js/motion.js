/**
 * Interactive Motion Effects（motion-lab: scroll-progress + parallax-mouse）
 * 顶部阅读进度条为功能型反馈始终生效；鼠标视差只在精确指针设备上启用。
 */

// 顶部进度条：transform: scaleX 驱动（不触发布局），scroll 事件 rAF 节流
export function initScrollProgress() {
  const fill = document.getElementById('scrollProgressFill');
  if (!fill) return;
  let ticking = false;
  const update = () => {
    const doc = document.documentElement;
    const max = doc.scrollHeight - window.innerHeight;
    const progress = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
    fill.style.transform = `scaleX(${progress})`;
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  }, { passive: true });
  update();
}

// Hero 鼠标视差：data-parallax-depth 越大位移越明显；
// 用独立 translate 属性，避开浮动卡 animate-float / 代码窗 hero-in 的 transform 冲突
export function initHeroParallax() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  const hero = document.getElementById('hero');
  if (!hero) return;
  const layers = Array.from(hero.querySelectorAll('[data-parallax-depth]'));
  if (!layers.length) return;

  const RANGE = 12; // 最深层位移幅度基准（px）
  let rafId = 0;
  let nx = 0;
  let ny = 0;

  const apply = () => {
    rafId = 0;
    layers.forEach((el) => {
      const depth = parseFloat(el.dataset.parallaxDepth) || 1;
      el.style.translate = `${(nx * RANGE * depth).toFixed(1)}px ${(ny * RANGE * depth).toFixed(1)}px`;
    });
  };

  hero.addEventListener('mousemove', (e) => {
    const rect = hero.getBoundingClientRect();
    // 归一化到 -0.5 ~ 0.5，居中为零点
    nx = (e.clientX - rect.left) / rect.width - 0.5;
    ny = (e.clientY - rect.top) / rect.height - 0.5;
    if (!rafId) rafId = requestAnimationFrame(apply);
  });

  hero.addEventListener('mouseleave', () => {
    nx = 0;
    ny = 0;
    if (!rafId) rafId = requestAnimationFrame(apply);
  });
}
