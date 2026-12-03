/**
 * Internationalization (i18n) Module
 * Handles language detection, translation loading, and language switching
 */

const STORAGE_KEY = 'lang';
const TRANSLATIONS_PATH = '/assets/i18n/translations.json';
const I18N_ATTRIBUTE = 'data-i18n';
// 属性翻译约定：data-i18n-attr="aria-label:nav.toggleTheme,alt:common.logoAlt"
const I18N_ATTR_ATTRIBUTE = 'data-i18n-attr';
// 模块级缓存：applyI18nIfReady 用它对动态渲染的 DOM 补一次翻译回填
let cachedTranslations = null;

/**
 * Detect language from browser settings
 * @returns {string} 'zh' or 'en'
 */
function detectBrowserLanguage() {
  const browserLang = navigator.language || navigator.userLanguage;
  if (browserLang && browserLang.toLowerCase().startsWith('zh')) {
    return 'zh';
  }
  return 'en';
}

/**
 * Get saved language or detect from browser
 * @returns {string} 'zh' or 'en'
 */
function getSavedLanguage() {
  const savedLang = localStorage.getItem(STORAGE_KEY);
  if (savedLang) {
    return savedLang;
  }
  const detectedLang = detectBrowserLanguage();
  localStorage.setItem(STORAGE_KEY, detectedLang);
  return detectedLang;
}

/**
 * Load translations from JSON file
 * @returns {Promise<Object>} Translations object
 */
async function loadTranslations() {
  try {
    const response = await fetch(TRANSLATIONS_PATH);
    if (!response.ok) {
      throw new Error(`Failed to load translations: ${response.statusText}`);
    }
    return await response.json();
  } catch (error) {
    console.error('Error loading translations:', error);
    return {};
  }
}

/**
 * Update page language
 * @param {Object} translations - Translations object
 * @param {string} lang - Language code ('zh' or 'en')
 */
function updateLanguage(translations, lang) {
  const elements = document.querySelectorAll(`[${I18N_ATTRIBUTE}]`);
  elements.forEach(el => {
    const key = el.getAttribute(I18N_ATTRIBUTE);
    if (translations[lang] && translations[lang][key]) {
      el.textContent = translations[lang][key];
    }
  });

  // 属性翻译（alt / aria-label / placeholder / title 等）
  const attrElements = document.querySelectorAll(`[${I18N_ATTR_ATTRIBUTE}]`);
  attrElements.forEach(el => {
    el.getAttribute(I18N_ATTR_ATTRIBUTE).split(',').forEach(pair => {
      const [attr, key] = pair.split(':').map(s => s && s.trim());
      if (attr && key && translations[lang] && translations[lang][key]) {
        el.setAttribute(attr, translations[lang][key]);
      }
    });
  });

  // Update HTML lang attribute
  document.documentElement.setAttribute('lang', lang);

  // 广播"文案已应用到 DOM"：后渲染组件（如下载页卡片）依赖此事件补回填
  document.dispatchEvent(new CustomEvent('i18n:applied'));
}

/**
 * Switch to a specific language and persist
 * @param {Object} translations - Translations object
 * @param {string} lang - Language code ('zh', 'en', ...)
 */
function setLanguage(translations, lang) {
  localStorage.setItem(STORAGE_KEY, lang);
  updateLanguage(translations, lang);
}

/**
 * Initialize i18n functionality
 * @param {HTMLElement} toggleButton - The language toggle button element
 */
export async function initI18n(toggleButton) {
  // Load translations
  const translations = await loadTranslations();
  cachedTranslations = translations;

  // Get and apply saved or detected language
  const lang = getSavedLanguage();
  updateLanguage(translations, lang);

  // Setup language dropdown menu
  if (toggleButton) {
    initLanguageMenu(toggleButton, translations);
  }
}

/**
 * 语言下拉菜单：语言列表由 translations.json 的顶层语言块推导，
 * 显示语言自名（common.langName）。新增语言只需在 JSON 加一个语言块，菜单自动出现。
 * @param {HTMLElement} toggleButton - The language toggle button element
 * @param {Object} translations - Translations object
 */
function initLanguageMenu(toggleButton, translations) {
  const menu = document.getElementById('langMenu');
  if (!menu) return;

  // 顶层值为对象且非数组的 key 视为语言块（en / zh / 其它未来语言）
  const codes = Object.keys(translations).filter((key) => {
    const value = translations[key];
    return value && typeof value === 'object' && !Array.isArray(value);
  });
  if (!codes.length) return;

  const isOpen = () => !menu.classList.contains('hidden');

  const open = () => {
    renderMenu(menu, toggleButton, translations, codes, getSavedLanguage());
    menu.classList.remove('hidden');
    toggleButton.setAttribute('aria-expanded', 'true');
  };

  const close = () => closeMenu(menu, toggleButton);

  toggleButton.addEventListener('click', (e) => {
    e.stopPropagation();
    if (isOpen()) close();
    else open();
  });

  // 点击菜单外关闭
  document.addEventListener('click', (e) => {
    if (isOpen() && !menu.contains(e.target)) close();
  });
  // Esc 关闭
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen()) close();
  });
}

/**
 * Render language menu items; the active one is highlighted
 */
function renderMenu(menu, toggleButton, translations, codes, currentLang) {
  menu.innerHTML = '';
  codes.forEach((code) => {
    // 语言自名：显示语言自己的名字（English / 中文 / ...），fallback 用代码
    const name = (translations[code] && translations[code]['common.langName']) || code;
    const item = document.createElement('button');
    item.type = 'button';
    item.setAttribute('role', 'menuitemradio');
    item.setAttribute('aria-checked', String(code === currentLang));
    item.className =
      'w-full text-left px-4 py-2 text-sm transition-colors ' +
      (code === currentLang
        ? 'font-semibold text-primary-600 dark:text-primary-400 bg-slate-100 dark:bg-slate-800'
        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800');
    item.textContent = name;
    item.addEventListener('click', () => {
      setLanguage(translations, code);
      closeMenu(menu, toggleButton);
    });
    menu.appendChild(item);
  });
}

/**
 * Close the language menu
 */
function closeMenu(menu, toggleButton) {
  menu.classList.add('hidden');
  toggleButton.setAttribute('aria-expanded', 'false');
}

/**
 * 对当前 DOM 重新应用翻译，供 JS 动态渲染的内容在插入后回填文案
 * @returns {boolean} 翻译是否已加载（false 表示 initI18n 尚未完成，应等待 i18n:applied 事件）
 */
export function applyI18nIfReady() {
  if (!cachedTranslations) return false;
  updateLanguage(cachedTranslations, document.documentElement.lang || 'en');
  return true;
}
