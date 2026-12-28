(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var header = document.getElementById('siteHeader');
  var menuToggle = document.getElementById('menuToggle');
  var mobileNav = document.getElementById('mobileNav');

  /* ---------- Header state ---------- */
  function syncHeader() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 12);
  }
  syncHeader();
  window.addEventListener('scroll', syncHeader, { passive: true });

  /* ---------- Mobile menu ---------- */
  function setMenu(open) {
    if (!menuToggle || !mobileNav) return;
    mobileNav.classList.toggle('is-open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? '关闭导航菜单' : '打开导航菜单');
  }

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', function () {
      setMenu(menuToggle.getAttribute('aria-expanded') !== 'true');
    });

    mobileNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () { setMenu(false); });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') setMenu(false);
    });

    document.addEventListener('click', function (event) {
      if (menuToggle.getAttribute('aria-expanded') !== 'true') return;
      if (header && !header.contains(event.target)) setMenu(false);
    });

    var desktopQuery = window.matchMedia('(min-width: 921px)');
    var handleDesktop = function (event) { if (event.matches) setMenu(false); };
    if (desktopQuery.addEventListener) desktopQuery.addEventListener('change', handleDesktop);
  }

  /* ---------- Reveal on scroll ---------- */
  var revealItems = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -7% 0px', threshold: 0.08 });
    revealItems.forEach(function (el) { revealObserver.observe(el); });
  }

  /* ---------- Active desktop nav link ---------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.desktop-nav .nav-link'));
  var navTargets = navLinks.map(function (link) {
    return document.querySelector(link.getAttribute('href'));
  }).filter(Boolean);

  if ('IntersectionObserver' in window && navTargets.length) {
    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var link = navLinks.filter(function (item) { return item.getAttribute('href') === '#' + entry.target.id; })[0];
        if (!link) return;
        link.classList.toggle('is-active', entry.isIntersecting);
      });
    }, { rootMargin: '-40% 0px -55% 0px', threshold: 0 });
    navTargets.forEach(function (target) { navObserver.observe(target); });
  }

  /* ---------- Workspace screenshot tabs ---------- */
  var shotTabs = Array.prototype.slice.call(document.querySelectorAll('.shot-tab'));
  var shotImages = Array.prototype.slice.call(document.querySelectorAll('.shot-img'));
  var stageUrl = document.getElementById('stageUrl');
  var stageIndex = document.getElementById('stageIndex');
  var stageCaption = document.getElementById('stageCaption');

  function activateShot(tab, moveFocus) {
    var shot = tab.getAttribute('data-shot');
    shotTabs.forEach(function (item) {
      var active = item === tab;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-selected', String(active));
      item.tabIndex = active ? 0 : -1;
    });
    shotImages.forEach(function (image) {
      var active = image.getAttribute('data-shot') === shot;
      image.classList.toggle('is-active', active);
      image.setAttribute('aria-hidden', String(!active));
    });
    if (stageUrl) stageUrl.textContent = tab.getAttribute('data-url') || '';
    if (stageIndex) stageIndex.textContent = (tab.getAttribute('data-index') || '') + ' / ' + (tab.getAttribute('data-label') || '');
    if (stageCaption) stageCaption.textContent = tab.getAttribute('data-caption') || '';
    if (moveFocus) tab.focus();
  }

  function bindTabKeyboard(tabs, activate) {
    tabs.forEach(function (tab, index) {
      tab.addEventListener('click', function () { activate(tab, false); });
      tab.addEventListener('keydown', function (event) {
        var next = null;
        if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = (index + 1) % tabs.length;
        if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
        if (event.key === 'Home') next = 0;
        if (event.key === 'End') next = tabs.length - 1;
        if (next === null) return;
        event.preventDefault();
        activate(tabs[next], true);
      });
    });
  }

  if (shotTabs.length) {
    bindTabKeyboard(shotTabs, activateShot);
    var initialShotTab = shotTabs.filter(function (tab) { return tab.classList.contains('is-active'); })[0];
    if (initialShotTab) activateShot(initialShotTab, false);
  }

  /* ---------- Quickstart code tabs ---------- */
  var stepButtons = Array.prototype.slice.call(document.querySelectorAll('.step-btn'));
  var codePanels = Array.prototype.slice.call(document.querySelectorAll('.code-panel'));
  var codeFilename = document.getElementById('codeFilename');
  var codeFoot = document.getElementById('codeFoot');

  function activateCode(button, moveFocus) {
    var code = button.getAttribute('data-code');
    stepButtons.forEach(function (item) {
      var active = item === button;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-selected', String(active));
      item.tabIndex = active ? 0 : -1;
    });
    codePanels.forEach(function (panel) {
      panel.classList.toggle('is-active', panel.getAttribute('data-code') === code);
    });
    if (codeFilename) codeFilename.textContent = button.getAttribute('data-file') || '';
    if (codeFoot) codeFoot.textContent = button.getAttribute('data-foot') || '';
    if (moveFocus) button.focus();
  }

  if (stepButtons.length) {
    bindTabKeyboard(stepButtons, activateCode);
    var initialStep = stepButtons.filter(function (button) { return button.classList.contains('is-active'); })[0];
    if (initialStep) activateCode(initialStep, false);
  }

  /* ---------- Copy code ---------- */
  var copyButton = document.getElementById('copyCode');
  var copyLabel = document.getElementById('copyLabel');
  var copyTimer = null;

  function fallbackCopy(text) {
    var textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (error) { ok = false; }
    document.body.removeChild(textarea);
    return ok;
  }

  function setCopyState(label, copied) {
    if (!copyButton || !copyLabel) return;
    copyLabel.textContent = label;
    copyButton.classList.toggle('is-copied', copied);
    window.clearTimeout(copyTimer);
    if (copied) {
      copyTimer = window.setTimeout(function () {
        copyLabel.textContent = '复制';
        copyButton.classList.remove('is-copied');
      }, 1800);
    }
  }

  if (copyButton && copyLabel) {
    copyButton.addEventListener('click', function () {
      var panel = document.querySelector('.code-panel.is-active');
      if (!panel) return;
      var text = panel.textContent || '';
      var done = function () { setCopyState('已复制', true); };
      var failed = function () { setCopyState('复制失败', false); };

      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(done).catch(function () {
          if (fallbackCopy(text)) done(); else failed();
        });
      } else if (fallbackCopy(text)) {
        done();
      } else {
        failed();
      }
    });
  }

  /* ---------- Capability spotlight ---------- */
  if (!reduceMotion && window.matchMedia('(hover: hover)').matches) {
    Array.prototype.forEach.call(document.querySelectorAll('.cap'), function (cap) {
      cap.addEventListener('pointermove', function (event) {
        var rect = cap.getBoundingClientRect();
        cap.style.setProperty('--mx', (event.clientX - rect.left) + 'px');
        cap.style.setProperty('--my', (event.clientY - rect.top) + 'px');
      });
    });
  }
})();
