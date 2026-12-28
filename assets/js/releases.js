/* QuantCell — GitHub Releases data client (browser ES module).
 *
 * Downloads are discovered at runtime from the public GitHub Releases API.
 * There is no mirror manifest or checked-in download snapshot. Directly fetching
 * the releases HTML page is not possible from another origin (no CORS headers),
 * while the REST API is CORS-enabled and exposes assets, sizes and download URLs.
 *
 * Unauthenticated GitHub API limit: 60 requests/hour per IP. A five-minute
 * localStorage cache avoids an API call on every visit, and a seven-day stale
 * fallback keeps existing links usable during a short outage. The UI labels
 * cached data and points people to GitHub Releases to check for newer builds.
 */

export const REPOSITORY = 'pengwow/QuantCell';
export const RELEASES_URL = 'https://github.com/' + REPOSITORY + '/releases';
export const PLATFORM_IDS = ['windows-x86_64', 'linux-x86_64', 'darwin-aarch64', 'darwin-x86_64'];

const RELEASES_API = 'https://api.github.com/repos/' + REPOSITORY + '/releases?per_page=5';
const DOWNLOAD_PATH_PREFIX = '/' + REPOSITORY.toLowerCase() + '/releases/download/';
const CACHE_KEY = 'quantcell.github-release.v1';
const CACHE_TTL_MS = 5 * 60 * 1000;
const CACHE_STALE_MS = 7 * 24 * 60 * 60 * 1000;
const REQUEST_TIMEOUT_MS = 10000;

/* Preferred installer order per platform; asset ordering from the API is not
   part of its contract. */
const KIND_ORDER = { exe: 10, msi: 20, appimage: 10, deb: 20, rpm: 30, dmg: 10 };

function failure(kind, extra) {
  return Object.assign({ kind: kind }, extra || {});
}

function isoOrNull(value) {
  const parsed = Date.parse(typeof value === 'string' ? value : '');
  return Number.isFinite(parsed) ? new Date(parsed).toISOString() : null;
}

function getDefaultStorage() {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch (error) {
    return null;
  }
}

function getHeader(response, name) {
  try {
    return response && response.headers && typeof response.headers.get === 'function'
      ? response.headers.get(name)
      : null;
  } catch (error) {
    return null;
  }
}

function responseFailure(response) {
  const remaining = getHeader(response, 'x-ratelimit-remaining');
  const retryAfter = getHeader(response, 'retry-after');
  const limited = response.status === 429 || (response.status === 403 && (remaining === '0' || Boolean(retryAfter)));
  const details = { status: response.status };
  const reset = Number(getHeader(response, 'x-ratelimit-reset'));
  if (Number.isFinite(reset) && reset > 0) details.resetAt = new Date(reset * 1000).toISOString();
  return failure(limited ? 'rate-limit' : response.status === 404 ? 'not-found' : 'http', details);
}

/**
 * Return the newest published release (drafts excluded). Pre-releases are
 * included and labelled by the UI, since QuantCell currently ships alpha builds.
 */
export function pickLatestRelease(releases) {
  if (!Array.isArray(releases)) return null;
  let latest = null;
  let latestTime = -Infinity;
  releases.forEach(function (release) {
    if (!release || release.draft === true) return;
    if (typeof release.tag_name !== 'string' || !release.tag_name.trim()) return;
    const parsed = Date.parse(release.published_at || release.created_at || '');
    const time = Number.isFinite(parsed) ? parsed : -Infinity;
    if (!latest || time > latestTime) {
      latest = release;
      latestTime = time;
    }
  });
  return latest;
}

/**
 * Map a release asset filename to one of the supported desktop targets.
 * Signatures, manifests, updater archives and build helpers are not installers.
 */
export function classifyAsset(fileName) {
  const name = typeof fileName === 'string' ? fileName.trim() : '';
  if (!name) return null;
  const lower = name.toLowerCase();
  if (lower.indexOf('linuxdeploy') !== -1) return null;

  let kind = null;
  if (lower.endsWith('.appimage')) kind = 'appimage';
  else if (lower.endsWith('.deb')) kind = 'deb';
  else if (lower.endsWith('.rpm')) kind = 'rpm';
  else if (lower.endsWith('.exe')) kind = 'exe';
  else if (lower.endsWith('.msi')) kind = 'msi';
  else if (lower.endsWith('.dmg')) kind = 'dmg';
  if (!kind) return null;

  if (kind === 'dmg') {
    if (/aarch64|arm64/.test(lower)) return { platform: 'darwin-aarch64', kind: kind };
    if (/x86[_-]?64|x64|amd64|intel/.test(lower)) return { platform: 'darwin-x86_64', kind: kind };
    return null;
  }

  /* The published desktop builds currently target x86_64 on Windows and Linux. */
  if (/aarch64|arm64|armv7|armhf/.test(lower)) return null;
  if (kind === 'exe' || kind === 'msi') return { platform: 'windows-x86_64', kind: kind };
  return { platform: 'linux-x86_64', kind: kind };
}

function allowedDownloadUrl(raw) {
  if (typeof raw !== 'string' || !raw.trim()) return null;
  let url;
  try {
    url = new URL(raw);
  } catch (error) {
    return null;
  }
  if (url.protocol !== 'https:' || url.hostname.toLowerCase() !== 'github.com' || url.port) return null;
  if (url.username || url.password) return null;
  if (!url.pathname.toLowerCase().startsWith(DOWNLOAD_PATH_PREFIX)) return null;
  return url.href;
}

/**
 * Convert a GitHub API release into the small shape used by the download pages.
 * Returned platforms always contain the four supported keys (possibly empty).
 */
export function normalizeRelease(release) {
  if (!release || typeof release !== 'object' || release.draft === true) return null;
  const tag = typeof release.tag_name === 'string' ? release.tag_name.trim() : '';
  if (!tag) return null;

  const platforms = {};
  PLATFORM_IDS.forEach(function (id) { platforms[id] = []; });

  const assets = Array.isArray(release.assets) ? release.assets : [];
  assets.forEach(function (asset) {
    if (!asset || typeof asset.name !== 'string') return;
    const classified = classifyAsset(asset.name);
    if (!classified) return;
    const url = allowedDownloadUrl(asset.browser_download_url);
    if (!url) return;
    const rawSize = Number(asset.size);
    platforms[classified.platform].push({
      platform: classified.platform,
      kind: classified.kind,
      file: asset.name,
      size: Number.isFinite(rawSize) && rawSize > 0 ? rawSize : null,
      url: url
    });
  });

  const normalizedAssets = [];
  PLATFORM_IDS.forEach(function (id) {
    const entries = platforms[id];
    entries.sort(function (a, b) {
      return (KIND_ORDER[a.kind] || 99) - (KIND_ORDER[b.kind] || 99) ||
        (a.file < b.file ? -1 : a.file > b.file ? 1 : 0);
    });
    const seen = new Set();
    platforms[id] = entries.filter(function (entry) {
      if (seen.has(entry.kind)) return false;
      seen.add(entry.kind);
      return true;
    });
    platforms[id].forEach(function (entry) { normalizedAssets.push(entry); });
  });

  return {
    tag: tag,
    version: tag.replace(/^v/i, ''),
    name: typeof release.name === 'string' ? release.name : '',
    publishedAt: isoOrNull(release.published_at || release.created_at),
    prerelease: release.prerelease === true,
    htmlUrl: RELEASES_URL + '/tag/' + encodeURIComponent(tag),
    assets: normalizedAssets,
    platforms: platforms
  };
}

function readCache(storage) {
  if (!storage || typeof storage.getItem !== 'function') return null;
  try {
    const raw = storage.getItem(CACHE_KEY);
    if (!raw) return null;
    const cached = JSON.parse(raw);
    if (!cached || typeof cached !== 'object') return null;
    const cachedAt = Number(cached.cachedAt);
    if (!Number.isFinite(cachedAt) || cachedAt <= 0) return null;
    const release = normalizeRelease(cached.release);
    if (!release) return null;
    return { cachedAt: cachedAt, release: release };
  } catch (error) {
    return null;
  }
}

function writeCache(storage, cachedAt, rawRelease) {
  if (!storage || typeof storage.setItem !== 'function') return;
  try {
    storage.setItem(CACHE_KEY, JSON.stringify({ cachedAt: cachedAt, release: rawRelease }));
  } catch (error) {
    /* Storage can be disabled or full; downloads still work without it. */
  }
}

/**
 * Load the latest published release from GitHub, or from the local cache when
 * fresh. If the API fails, a stale cache entry is returned with an explicit
 * source/error pair; otherwise release is null and the UI offers the Releases
 * page. The function never rejects for expected network or data failures.
 */
export async function loadLatestRelease(options) {
  const opts = options || {};
  const storage = opts.storage !== undefined ? opts.storage : getDefaultStorage();
  const clock = typeof opts.now === 'function' ? opts.now : Date.now;
  const fetchImpl = opts.fetchImpl || (typeof fetch === 'function' ? fetch.bind(globalThis) : null);
  const at = Number(clock());
  const cached = readCache(storage);
  const age = cached ? at - cached.cachedAt : Infinity;

  if (cached && age >= 0 && age < CACHE_TTL_MS) {
    return { release: cached.release, source: 'cache', cachedAt: cached.cachedAt, error: null };
  }

  let error = null;
  if (!fetchImpl) {
    error = failure('network');
  } else {
    let timer = null;
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    if (controller) timer = setTimeout(function () { controller.abort(); }, REQUEST_TIMEOUT_MS);
    try {
      const response = await fetchImpl(RELEASES_API, controller ? { signal: controller.signal } : undefined);
      if (!response || !response.ok) {
        error = response ? responseFailure(response) : failure('network');
      } else {
        let releases = null;
        try {
          releases = await response.json();
        } catch (parseError) {
          error = failure('invalid');
        }
        if (!error) {
          if (!Array.isArray(releases)) {
            error = failure('invalid');
          } else {
            const picked = pickLatestRelease(releases);
            if (!picked) {
              error = failure('no-release');
            } else {
              const release = normalizeRelease(picked);
              if (!release) {
                error = failure('invalid');
              } else {
                writeCache(storage, at, picked);
                return { release: release, source: 'network', cachedAt: at, error: null };
              }
            }
          }
        }
      }
    } catch (fetchError) {
      const aborted = fetchError && fetchError.name === 'AbortError';
      error = failure(aborted ? 'timeout' : 'network');
    } finally {
      if (timer !== null) clearTimeout(timer);
    }
  }

  if (cached && age >= 0 && age <= CACHE_STALE_MS) {
    return { release: cached.release, source: 'stale-cache', cachedAt: cached.cachedAt, error: error };
  }
  return { release: null, source: 'unavailable', cachedAt: null, error: error || failure('network') };
}
