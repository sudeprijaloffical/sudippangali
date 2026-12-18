import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clearGitHubRepoCache,
  fetchGitHubReposFromUpstream,
  sanitizeGitHubRepos,
} from './githubService';

test('sanitizeGitHubRepos filters out forks, sanitizes URLs, and sorts by stars then recent push', () => {
  const result = sanitizeGitHubRepos([
    {
      id: 1,
      name: 'forked-lib',
      description: 'Fork',
      html_url: 'https://github.com/sudeprijaloffical/forked-lib',
      language: 'TypeScript',
      stargazers_count: 99,
      pushed_at: '2026-12-01T00:00:00Z',
      fork: true,
    },
    {
      id: 2,
      name: 'older-star',
      description: 'Starred repo',
      html_url: 'https://github.com/sudeprijaloffical/older-star',
      language: 'React',
      stargazers_count: 5,
      pushed_at: '2026-10-01T00:00:00Z',
      fork: false,
      homepage: 'javascript:alert(1)',
    },
    {
      id: 3,
      name: 'latest-build',
      description: '  ',
      html_url: 'https://github.com/sudeprijaloffical/latest-build',
      language: null,
      stargazers_count: 0,
      pushed_at: '2026-12-10T00:00:00Z',
      fork: false,
      homepage: 'https://example.com',
    },
  ]);

  assert.equal(result.length, 2);
  assert.equal(result[0].name, 'older-star');
  assert.equal(result[0].homepage, null);
  assert.equal(result[1].name, 'latest-build');
  assert.equal(result[1].language, 'Code');
  assert.equal(result[1].homepage, 'https://example.com');
});

test('fetchGitHubReposFromUpstream caches responses and serves cache on subsequent calls', async () => {
  clearGitHubRepoCache();
  let calls = 0;
  const mockFetch = (async () => {
    calls += 1;
    return {
      ok: true,
      json: async () => [
        {
          id: 42,
          name: 'portfolio-site',
          description: 'Interactive portfolio',
          html_url: 'https://github.com/sudeprijaloffical/portfolio-site',
          language: 'TypeScript',
          stargazers_count: 3,
          pushed_at: '2026-12-18T00:00:00Z',
          fork: false,
        },
      ],
    } as Response;
  }) as unknown as typeof fetch;

  const first = await fetchGitHubReposFromUpstream('sudeprijaloffical', mockFetch, 1000);
  const second = await fetchGitHubReposFromUpstream('sudeprijaloffical', mockFetch, 2000);

  assert.equal(first.ok, true);
  assert.equal(first.source, 'github');
  assert.equal(second.ok, true);
  assert.equal(second.source, 'cache');
  assert.equal(calls, 1);
  clearGitHubRepoCache();
});
