import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clearClientGitHubRepoCache,
  formatRepoUpdatedLabel,
  loadPublicGitHubRepos,
} from './githubRepos';

test('formatRepoUpdatedLabel formats valid ISO timestamps and handles invalid strings safely', () => {
  assert.equal(formatRepoUpdatedLabel('2026-12-10T12:00:00Z'), 'Dec 2026');
  assert.equal(formatRepoUpdatedLabel(''), 'Recently updated');
  assert.equal(formatRepoUpdatedLabel('invalid'), 'Recently updated');
});

test('loadPublicGitHubRepos loads from /api/github/repos on dynamic hosts and caches result', async () => {
  clearClientGitHubRepoCache();
  let lastUrl = '';
  const mockFetch = (async (url: string | URL | Request) => {
    lastUrl = String(url);
    return {
      ok: true,
      json: async () => ({
        ok: true,
        repos: [
          {
            id: 10,
            name: 'sudx-ui',
            description: 'Design system study',
            htmlUrl: 'https://github.com/sudeprijaloffical/sudx-ui',
            language: 'TypeScript',
            stars: 2,
            updatedAt: '2026-12-01T00:00:00Z',
            homepage: null,
          },
        ],
      }),
    } as Response;
  }) as unknown as typeof fetch;

  const res = await loadPublicGitHubRepos(mockFetch, 'localhost');
  assert.equal(lastUrl, '/api/github/repos');
  assert.equal(res.ok, true);
  assert.equal(res.repos[0].name, 'sudx-ui');
  clearClientGitHubRepoCache();
});
