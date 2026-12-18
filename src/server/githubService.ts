export interface GitHubRepoSummary {
  id: number;
  name: string;
  description: string;
  htmlUrl: string;
  language: string;
  stars: number;
  updatedAt: string;
  homepage: string | null;
}

export interface GitHubRawRepo {
  id?: unknown;
  name?: unknown;
  description?: unknown;
  html_url?: unknown;
  language?: unknown;
  stargazers_count?: unknown;
  pushed_at?: unknown;
  updated_at?: unknown;
  fork?: unknown;
  homepage?: unknown;
}

const DEFAULT_GITHUB_USERNAME = 'sudeprijaloffical';
const CACHE_TTL_MS = 5 * 60_000;

interface CacheEntry {
  username: string;
  fetchedAt: number;
  repos: GitHubRepoSummary[];
}

let repoCache: CacheEntry | null = null;

export function clearGitHubRepoCache(): void {
  repoCache = null;
}

export function sanitizeGitHubRepos(
  rawList: unknown,
  limit: number = 6,
): GitHubRepoSummary[] {
  if (!Array.isArray(rawList)) return [];

  const cleaned: GitHubRepoSummary[] = [];
  for (const item of rawList) {
    if (!item || typeof item !== 'object') continue;
    const raw = item as GitHubRawRepo;
    if (raw.fork === true) continue;
    if (typeof raw.id !== 'number' || typeof raw.name !== 'string') continue;

    const htmlUrl =
      typeof raw.html_url === 'string' && raw.html_url.startsWith('https://github.com/')
        ? raw.html_url
        : `https://github.com/${DEFAULT_GITHUB_USERNAME}/${encodeURIComponent(raw.name)}`;

    const description =
      typeof raw.description === 'string' && raw.description.trim().length > 0
        ? raw.description.trim().slice(0, 140)
        : 'Source code, UI experiments, and systems practice repository.';

    const language =
      typeof raw.language === 'string' && raw.language.trim().length > 0
        ? raw.language.trim()
        : 'Code';

    const stars =
      typeof raw.stargazers_count === 'number' && Number.isFinite(raw.stargazers_count)
        ? Math.max(0, Math.floor(raw.stargazers_count))
        : 0;

    const updatedAt =
      typeof raw.pushed_at === 'string'
        ? raw.pushed_at
        : typeof raw.updated_at === 'string'
          ? raw.updated_at
          : '';

    const homepage =
      typeof raw.homepage === 'string' && /^https?:\/\//i.test(raw.homepage.trim())
        ? raw.homepage.trim()
        : null;

    cleaned.push({
      id: raw.id,
      name: raw.name,
      description,
      htmlUrl,
      language,
      stars,
      updatedAt,
      homepage,
    });
  }

  return cleaned
    .sort((a, b) => {
      if (b.stars !== a.stars) return b.stars - a.stars;
      return b.updatedAt.localeCompare(a.updatedAt);
    })
    .slice(0, limit);
}

export async function fetchGitHubReposFromUpstream(
  username: string = DEFAULT_GITHUB_USERNAME,
  fetchFn: typeof fetch = fetch,
  nowMs: number = Date.now(),
): Promise<{
  ok: boolean;
  username: string;
  repos: GitHubRepoSummary[];
  source: 'github' | 'cache' | 'unavailable';
  statusCode: number;
  error?: string;
}> {
  if (repoCache && repoCache.username === username && nowMs - repoCache.fetchedAt < CACHE_TTL_MS) {
    return {
      ok: true,
      username,
      repos: repoCache.repos,
      source: 'cache',
      statusCode: 200,
    };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5500);

  try {
    const endpoint = `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=pushed&per_page=12&type=owner`;
    const response = await fetchFn(endpoint, {
      method: 'GET',
      signal: controller.signal,
      headers: {
        Accept: 'application/vnd.github+json',
        'User-Agent': 'sudip-pangali-portfolio',
      },
    });

    if (!response.ok) {
      if (repoCache && repoCache.username === username) {
        return {
          ok: true,
          username,
          repos: repoCache.repos,
          source: 'cache',
          statusCode: 200,
        };
      }
      return {
        ok: false,
        username,
        repos: [],
        source: 'unavailable',
        statusCode: 502,
        error: 'Unable to fetch GitHub repositories right now.',
      };
    }

    const payload = await response.json();
    const repos = sanitizeGitHubRepos(payload, 6);
    repoCache = { username, fetchedAt: nowMs, repos };
    return {
      ok: true,
      username,
      repos,
      source: 'github',
      statusCode: 200,
    };
  } catch {
    if (repoCache && repoCache.username === username) {
      return {
        ok: true,
        username,
        repos: repoCache.repos,
        source: 'cache',
        statusCode: 200,
      };
    }
    return {
      ok: false,
      username,
      repos: [],
      source: 'unavailable',
      statusCode: 502,
      error: 'GitHub repositories are temporarily unreachable.',
    };
  } finally {
    clearTimeout(timeout);
  }
}
