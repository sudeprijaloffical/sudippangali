function isStaticGitHubPagesHost(hostname: string): boolean {
  return /\.github\.io$/i.test(hostname.trim());
}

export interface PublicGitHubRepo {
  id: number;
  name: string;
  description: string;
  htmlUrl: string;
  language: string;
  stars: number;
  updatedAt: string;
  homepage: string | null;
}

export interface LoadGitHubReposResult {
  ok: boolean;
  repos: PublicGitHubRepo[];
  error?: string;
}

let clientCache: PublicGitHubRepo[] | null = null;

export function clearClientGitHubRepoCache(): void {
  clientCache = null;
}

export function formatRepoUpdatedLabel(isoDate: string): string {
  if (!isoDate) return 'Recently updated';
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return 'Recently updated';
  return parsed.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

export async function loadPublicGitHubRepos(
  fetchImpl: typeof fetch = fetch,
  hostname: string = typeof window !== 'undefined' ? window.location.hostname : '',
): Promise<LoadGitHubReposResult> {
  if (clientCache && clientCache.length > 0) {
    return { ok: true, repos: clientCache };
  }

  const staticHost = isStaticGitHubPagesHost(hostname);
  const endpoint = staticHost
    ? 'https://api.github.com/users/sudeprijaloffical/repos?sort=pushed&per_page=8&type=owner'
    : '/api/github/repos';

  try {
    const response = await fetchImpl(endpoint, {
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) {
      return { ok: false, repos: [], error: 'Live GitHub feed is temporarily unavailable.' };
    }
    const payload = await response.json();
    const list: PublicGitHubRepo[] = Array.isArray(payload)
      ? payload
          .filter((item) => item && !item.fork && typeof item.name === 'string')
          .slice(0, 6)
          .map((item) => ({
            id: Number(item.id) || 0,
            name: String(item.name),
            description:
              typeof item.description === 'string' && item.description.trim().length > 0
                ? item.description.trim()
                : 'Source code, UI experiments, and systems practice repository.',
            htmlUrl:
              typeof item.html_url === 'string'
                ? item.html_url
                : `https://github.com/sudeprijaloffical/${encodeURIComponent(String(item.name))}`,
            language: typeof item.language === 'string' && item.language ? item.language : 'Code',
            stars: Number(item.stargazers_count) || 0,
            updatedAt: typeof item.pushed_at === 'string' ? item.pushed_at : '',
            homepage: typeof item.homepage === 'string' && item.homepage ? item.homepage : null,
          }))
      : Array.isArray(payload?.repos)
        ? (payload.repos as PublicGitHubRepo[])
        : [];

    clientCache = list;
    return { ok: true, repos: list };
  } catch {
    return { ok: false, repos: [], error: 'Could not connect to GitHub.' };
  }
}
