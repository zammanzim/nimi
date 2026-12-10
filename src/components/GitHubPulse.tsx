import { useEffect, useState } from 'react';
import { ArrowUpRight, GitBranch, Star } from 'lucide-react';

export interface GitHubStatsData {
  publicRepos: number;
  followers: number;
  following: number;
  repos: {
    name: string;
    description: string | null;
    language: string | null;
    html_url: string;
    stargazers_count: number;
    updated_at: string;
  }[];
  languages: { name: string; count: number; pct: number }[];
}

const FALLBACK: GitHubStatsData = {
  publicRepos: 18,
  followers: 12,
  following: 15,
  repos: [
    {
      name: 'nimi',
      description: 'Personal hub & portfolio (nimi.my.id)',
      language: 'TypeScript',
      html_url: 'https://github.com/zammanzim/nimi',
      stargazers_count: 1,
      updated_at: '2026-12-11',
    },
    {
      name: 'nimi-tools',
      description: '100% client-side utility tools suite (tools.nimi.my.id)',
      language: 'TypeScript',
      html_url: 'https://github.com/zammanzim/nimi-tools',
      stargazers_count: 1,
      updated_at: '2026-12-11',
    },
  ],
  languages: [
    { name: 'TypeScript', count: 6, pct: 46 },
    { name: 'JavaScript', count: 5, pct: 38 },
    { name: 'HTML / CSS', count: 2, pct: 16 },
  ],
};

export function useGitHubStats() {
  const [data, setData] = useState<GitHubStatsData>(FALLBACK);
  const [loadedLive, setLoadedLive] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch('https://api.github.com/users/zammanzim').then((r) => (r.ok ? r.json() : null)),
      fetch('https://api.github.com/users/zammanzim/repos?sort=updated&per_page=15').then((r) =>
        r.ok ? r.json() : null
      ),
    ])
      .then(([user, list]) => {
        if (!active) return;
        if (!user && !Array.isArray(list)) return;

        const reposList = Array.isArray(list) ? list : FALLBACK.repos;
        const langMap: Record<string, number> = {};
        let langTotal = 0;
        for (const r of reposList) {
          if (r.language) {
            langMap[r.language] = (langMap[r.language] || 0) + 1;
            langTotal++;
          }
        }

        const languages =
          langTotal > 0
            ? Object.entries(langMap)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 4)
                .map(([name, count]) => ({
                  name,
                  count,
                  pct: Math.round((count / langTotal) * 100),
                }))
            : FALLBACK.languages;

        setData({
          publicRepos: user?.public_repos ?? FALLBACK.publicRepos,
          followers: user?.followers ?? FALLBACK.followers,
          following: user?.following ?? FALLBACK.following,
          repos: reposList.slice(0, 6),
          languages,
        });
        setLoadedLive(true);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  return { data, loadedLive };
}

export function GitHubPulse({ limit = 4 }: { limit?: number }) {
  const { data } = useGitHubStats();

  return (
    <div className="bento-card rounded-2xl p-5 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <GitBranch className="w-4 h-4 text-emerald-500" />
          <span className="text-xs font-mono-code uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            GitHub Activity
          </span>
        </div>
        <a
          href="https://github.com/zammanzim"
          target="_blank"
          rel="noreferrer"
          className="text-xs font-mono-code text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 flex items-center gap-1"
        >
          <span>{data.publicRepos} repos</span>
          <ArrowUpRight className="w-3 h-3" />
        </a>
      </div>

      <div className="divide-y divide-zinc-200/70 dark:divide-white/[0.06]">
        {data.repos.slice(0, limit).map((repo) => (
          <a
            key={repo.name}
            href={repo.html_url}
            target="_blank"
            rel="noreferrer"
            className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3 group"
          >
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-medium text-zinc-900 dark:text-zinc-100 group-hover:text-amber-600 dark:group-hover:text-amber-300 transition-colors truncate">
                zammanzim/{repo.name}
              </div>
              <div className="text-[11px] text-zinc-500 truncate">
                {repo.description || 'Active repository di GitHub'}
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {repo.stargazers_count > 0 && (
                <span className="text-[10px] font-mono-code text-zinc-500 inline-flex items-center gap-0.5">
                  <Star className="w-2.5 h-2.5 text-amber-500" />
                  {repo.stargazers_count}
                </span>
              )}
              {repo.language && (
                <span className="text-[10px] font-mono-code px-2 py-0.5 rounded-md bento-subtle text-zinc-600 dark:text-zinc-400">
                  {repo.language}
                </span>
              )}
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}
