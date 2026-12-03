// 滚动进场动画：IntersectionObserver 进入视口后补 animate-fade-in 类
// .reveal 元素初始态（透明+下移）由 index.html 内联 CSS 提供，这里只负责切换
const revealSelector = '.feature-card, .reveal';

export function initScrollAnimations() {
  const els = Array.from(document.querySelectorAll(revealSelector));
  if (!els.length) return;

  // 无障碍兜底：偏好减少动效时直接呈现终态，不做观察
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    els.forEach((el) => el.classList.add('animate-fade-in'));
    return;
  }

  // 同一网格内的兄弟卡片依次错峰进场（元素 -> 其在父容器内的序号）
  // ponytail: 以直接子序号近似 stagger 已够用；需要精确分组时再引入 data-reveal-group
  const siblingIndex = new Map();
  els.forEach((el) => {
    const idx = Array.prototype.indexOf.call(el.parentElement.children, el);
    siblingIndex.set(el, Math.min(idx, 5)); // 延迟封顶 5 档，避免长列表越排越久
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        observer.unobserve(el);
        // stagger 用 JS setTimeout 编排：不用 CSS transition-delay，
        // 否则进场延迟会一直挂在元素上，拖慢后续 hover 的 transform 反馈
        const delay = (siblingIndex.get(el) || 0) * 90;
        setTimeout(() => el.classList.add('animate-fade-in'), delay);
      });
    },
    { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
  );

  els.forEach((el) => observer.observe(el));
}
