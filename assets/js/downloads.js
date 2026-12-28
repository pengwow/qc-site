/* QuantCell demo — desktop downloads.
 * The release and its installer assets come from GitHub at runtime; see
 * releases.js for release selection, asset validation and caching. */
import { loadLatestRelease, RELEASES_URL } from './releases.js?v=20261228-gh';

const PLATFORMS = [
  { id: 'windows-x86_64', code: 'WINDOWS / x86_64', title: 'Windows 10 / 11', desc: '64 位桌面端，内置完整前后端环境', icon: 'windows' },
  { id: 'linux-x86_64', code: 'LINUX / x86_64', title: 'Linux', desc: 'x86_64 桌面端，提供 AppImage 与 .deb', icon: 'linux' },
  { id: 'darwin-aarch64', code: 'MACOS / APPLE SILICON', title: 'macOS · Apple Silicon', desc: '适用于 M 系列芯片 Mac', icon: 'mac' },
  { id: 'darwin-x86_64', code: 'MACOS / INTEL', title: 'macOS · Intel', desc: '适用于 Intel 芯片 Mac', icon: 'mac' }
];

const ICONS = {
  windows: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.5 10.5 4.5v6.5H4zM12.5 4.2 20 3v8h-7.5zM4 13h6.5v6.5L4 18.5zM12.5 13H20v8l-7.5-1.2z"/></svg>',
  linux: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="4" width="19" height="16" rx="2.5"/><path d="M7 9l3 3-3 3M12.5 15H17"/></svg>',
  mac: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="5" width="16" height="11" rx="2"/><path d="M2.5 19h19M9.5 8.5h5"/></svg>'
};

const KIND_META = {
  exe: { label: '.exe', action: '下载安装程序' },
  msi: { label: '.msi', action: '下载安装程序' },
  appimage: { label: '.AppImage', action: '下载 AppImage' },
  deb: { label: '.deb', action: '下载 .deb' },
  rpm: { label: '.rpm', action: '下载 .rpm' },
  dmg: { label: '.dmg', action: '下载 .dmg' }
};

const SOURCE_LABELS = {
  checking: 'CHECKING',
  network: 'GITHUB RELEASES',
  cache: 'CACHED',
  'stale-cache': 'CACHED',
  unavailable: 'UNAVAILABLE'
};
const SOURCE_CLASSES = {
  checking: '',
  network: 'is-live',
  cache: 'is-cache',
  'stale-cache': 'is-cache',
  unavailable: 'is-error'
};

const grid = document.getElementById('dlGrid');
const versionEl = document.getElementById('dlVersion');
const channelEl = document.getElementById('dlChannel');
const sourceEl = document.getElementById('dlSource');
const dateEl = document.getElementById('dlDate');
const releasesLink = document.getElementById('dlReleasesLink');
const statusEl = document.getElementById('dlStatus');
const detectEl = document.getElementById('dlDetect');

if (!grid || !versionEl || !channelEl || !sourceEl || !dateEl || !releasesLink || !statusEl || !detectEl) {
  throw new Error('QuantCell download section is missing required elements');
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = text;
  return node;
}

function externalLink(href, text) {
  const node = el('a', '', text);
  node.href = href;
  node.target = '_blank';
  node.rel = 'noopener';
  return node;
}

function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '';
  return (bytes / 1048576).toFixed(1) + ' MB';
}

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toISOString().slice(0, 10);
}

function detectTarget() {
  const ua = navigator.userAgent || '';
  if (/iPhone|iPad|iPod/i.test(ua)) return Promise.resolve(null);
  if (/Windows/i.test(ua)) return Promise.resolve('windows-x86_64');
  if (/Mac/i.test(ua)) {
    /* iPadOS can present a desktop Mac user agent; those devices cannot run the macOS build. */
    if (typeof navigator.maxTouchPoints === 'number' && navigator.maxTouchPoints > 1) return Promise.resolve(null);
    const uaData = navigator.userAgentData;
    if (!uaData || typeof uaData.getHighEntropyValues !== 'function') return Promise.resolve('darwin-aarch64');
    return uaData.getHighEntropyValues(['architecture']).then(function (values) {
      const architecture = (values && values.architecture) || '';
      return architecture && architecture !== 'arm' && architecture !== 'arm64' ? 'darwin-x86_64' : 'darwin-aarch64';
    }).catch(function () { return 'darwin-aarch64'; });
  }
  if (/Linux/i.test(ua) && !/Android|cros/i.test(ua)) return Promise.resolve('linux-x86_64');
  return Promise.resolve(null);
}

function setSource(state) {
  sourceEl.textContent = SOURCE_LABELS[state] || SOURCE_LABELS.unavailable;
  const modifier = SOURCE_CLASSES[state] === undefined ? SOURCE_CLASSES.unavailable : SOURCE_CLASSES[state];
  sourceEl.className = 'dl-source' + (modifier ? ' ' + modifier : '');
}

function setStatus(parts) {
  statusEl.replaceChildren();
  parts.forEach(function (part) {
    if (typeof part === 'string') statusEl.append(document.createTextNode(part));
    else statusEl.append(part);
  });
}

function appendLink(container, href, text) {
  container.append(' ');
  container.append(externalLink(href, text));
}

function describeError(error) {
  const kind = error && error.kind;
  if (kind === 'rate-limit') return 'GitHub API 请求次数已达上限';
  if (kind === 'timeout') return '连接 GitHub API 超时';
  if (kind === 'network') return '无法连接 GitHub API';
  if (kind === 'not-found') return '未找到公开的 GitHub Release';
  if (kind === 'no-release') return '尚未发布可用的 GitHub Release';
  if (kind === 'invalid') return 'GitHub 返回的数据无法识别';
  return 'GitHub API 暂时不可用';
}

function prepareEntries(rawEntries) {
  if (!Array.isArray(rawEntries)) return [];
  return rawEntries.map(function (entry) {
    const meta = entry && KIND_META[entry.kind];
    if (!meta) return null;
    return Object.assign({}, entry, {
      label: meta.label,
      action: meta.action,
      sizeLabel: formatBytes(Number(entry.size))
    });
  }).filter(Boolean);
}

function buildFormat(entry, primary) {
  const link = el('a', 'dl-format' + (primary ? ' is-primary' : ''));
  link.href = entry.url;
  const meta = [entry.sizeLabel, entry.file].filter(Boolean).join(' · ');
  link.setAttribute('title', entry.file || entry.label);
  link.setAttribute('aria-label', [entry.action, entry.file || entry.label, entry.sizeLabel].filter(Boolean).join(' '));

  const kind = el('span', 'dl-kind', entry.label);
  const textWrap = el('span', 'dl-format-text');
  textWrap.append(el('b', '', entry.action));
  textWrap.append(el('small', '', meta));
  const arrow = el('span', 'dl-format-arrow', '↓');
  arrow.setAttribute('aria-hidden', 'true');

  link.append(kind, textWrap, arrow);
  return link;
}

function buildCard(platform, entries, detectedId) {
  const isDetected = detectedId === platform.id;
  const available = entries.length > 0;
  const card = el('article', 'dl-card' + (isDetected ? ' is-detected' : '') + (available ? '' : ' is-unavailable'));

  const head = el('div', 'dl-card-head');
  const icon = el('span', 'dl-icon');
  icon.setAttribute('aria-hidden', 'true');
  icon.innerHTML = ICONS[platform.icon] || ICONS.linux;
  head.append(icon);
  if (isDetected) head.append(el('span', 'dl-badge', '你的平台'));

  card.append(head);
  card.append(el('span', 'dl-code', platform.code));
  card.append(el('h3', '', platform.title));
  card.append(el('p', '', platform.desc));

  if (available) {
    const formats = el('div', 'dl-formats');
    entries.forEach(function (entry, index) { formats.append(buildFormat(entry, index === 0)); });
    card.append(formats);
  } else {
    const unavailable = el('div', 'dl-unavailable');
    unavailable.append(el('strong', '', isDetected ? '已识别你的平台 · 暂未发布' : '当前版本暂未发布'));
    unavailable.append(el('span', '', '当前 GitHub Release 中没有这个平台的安装包。'));
    unavailable.append(externalLink(RELEASES_URL, '查看 Releases ↗'));
    card.append(unavailable);
  }
  return card;
}

function renderDetected(detectedId, entriesByPlatform, hasInstallers) {
  detectEl.replaceChildren();
  detectEl.classList.remove('is-unavailable');
  const platform = PLATFORMS.filter(function (item) { return item.id === detectedId; })[0];
  if (!platform) {
    detectEl.hidden = true;
    return;
  }
  detectEl.hidden = false;
  if ((entriesByPlatform[platform.id] || []).length) {
    detectEl.append('已自动高亮当前平台：' + platform.title + '。');
    return;
  }
  detectEl.classList.add('is-unavailable');
  if (!hasInstallers) {
    detectEl.append('已识别当前平台：' + platform.title + ' · 当前版本暂未提供任何桌面端安装包。');
  } else {
    detectEl.append('已识别当前平台：' + platform.title + ' · 当前版本暂未提供该平台安装包。');
  }
  appendLink(detectEl, RELEASES_URL, '查看 Releases ↗');
}

function renderLoading() {
  const loading = el('div', 'dl-loading');
  const spinner = el('span', 'dl-spinner');
  spinner.setAttribute('aria-hidden', 'true');
  loading.append(spinner, el('span', '', '正在读取 GitHub Releases…'));
  grid.replaceChildren(loading);
  grid.setAttribute('aria-busy', 'true');
}

function renderError() {
  const box = el('div', 'dl-error');
  box.append(el('strong', '', '无法读取 GitHub Releases'));
  box.append(el('p', '', '可能是网络或 GitHub API 暂时不可用。稍后重试，或直接前往发布页查看并下载。'));
  const actions = el('div', 'dl-error-actions');
  const retry = el('button', 'dl-retry', '重试');
  retry.type = 'button';
  retry.addEventListener('click', function () { init(); });
  actions.append(retry, externalLink(RELEASES_URL, '打开 GitHub Releases ↗'));
  box.append(actions);
  grid.replaceChildren(box);
  grid.setAttribute('aria-busy', 'false');
}

function renderDownloads(result, detectedId) {
  const release = result && result.release ? result.release : null;
  const source = release && result.source ? result.source : 'unavailable';

  detectEl.replaceChildren();
  detectEl.hidden = true;
  detectEl.classList.remove('is-unavailable');

  if (!release) {
    setSource('unavailable');
    versionEl.textContent = 'v—';
    channelEl.hidden = true;
    channelEl.textContent = '';
    dateEl.textContent = '';
    releasesLink.href = RELEASES_URL;
    releasesLink.removeAttribute('title');
    setStatus([
      '未能从 GitHub 获取安装包信息（' + describeError(result && result.error) + '）。可前往 ',
      externalLink(RELEASES_URL, 'GitHub Releases'),
      ' 查看并下载。'
    ]);
    renderError();
    return;
  }

  const entriesByPlatform = {};
  let packageCount = 0;
  PLATFORMS.forEach(function (platform) {
    const entries = prepareEntries(release.platforms ? release.platforms[platform.id] : []);
    entriesByPlatform[platform.id] = entries;
    packageCount += entries.length;
  });
  const hasInstallers = packageCount > 0;

  setSource(source);
  versionEl.textContent = release.tag || 'v—';
  channelEl.hidden = !release.prerelease;
  channelEl.textContent = release.prerelease ? 'PRE-RELEASE' : '';
  dateEl.textContent = release.publishedAt ? 'PUBLISHED ' + formatDate(release.publishedAt) : '';
  releasesLink.href = release.htmlUrl || RELEASES_URL;
  releasesLink.title = release.tag ? '在 GitHub 查看 ' + release.tag : '在 GitHub 查看 Releases';

  const cachedDate = formatDate(result.cachedAt);
  if (!hasInstallers) {
    setStatus([
      '当前版本 ' + release.tag + ' 暂无可下载的桌面端安装包。可前往 ',
      externalLink(release.htmlUrl || RELEASES_URL, '本次 GitHub 发布'),
      ' 查看全部文件。'
    ]);
  } else if (source === 'network') {
    setStatus([release.prerelease ? '最新发布为预发布版本，安装包直接来自 GitHub Releases。' : '最新版本已就绪，安装包直接来自 GitHub Releases。']);
  } else if (source === 'cache') {
    setStatus(['已载入本机缓存的版本' + (cachedDate ? '（' + cachedDate + ' 缓存）' : '') + '，下载仍来自 GitHub Releases。']);
  } else {
    setStatus([
      describeError(result.error) + '，显示上次缓存的版本' + (cachedDate ? '（' + cachedDate + ' 缓存）' : '') + '。请前往 ',
      externalLink(RELEASES_URL, 'GitHub Releases'),
      ' 确认是否有新版本。'
    ]);
  }

  const fragment = document.createDocumentFragment();
  PLATFORMS.forEach(function (platform) {
    fragment.append(buildCard(platform, entriesByPlatform[platform.id] || [], detectedId));
  });
  grid.replaceChildren(fragment);
  grid.setAttribute('aria-busy', 'false');
  renderDetected(detectedId, entriesByPlatform, hasInstallers);
}

async function init() {
  detectEl.hidden = true;
  detectEl.replaceChildren();
  statusEl.textContent = '正在从 GitHub Releases 获取最新版本…';
  setSource('checking');
  versionEl.textContent = 'v—';
  channelEl.hidden = true;
  channelEl.textContent = '';
  dateEl.textContent = '';
  releasesLink.href = RELEASES_URL;
  releasesLink.removeAttribute('title');
  renderLoading();

  let detectedId = null;
  let result = null;
  try {
    const pair = await Promise.all([
      loadLatestRelease(),
      detectTarget().catch(function () { return null; })
    ]);
    result = pair[0];
    detectedId = pair[1];
  } catch (error) {
    result = { release: null, source: 'unavailable', cachedAt: null, error: { kind: 'network' } };
  }

  try {
    renderDownloads(result, detectedId);
  } catch (error) {
    renderDownloads({ release: null, source: 'unavailable', cachedAt: null, error: { kind: 'invalid' } }, detectedId);
  }
}

init();
