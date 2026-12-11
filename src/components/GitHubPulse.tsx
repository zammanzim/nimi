import { useEffect, useState } from 'react';
import { ArrowUpRight, GitBranch, Star } from 'lucide-react';

interface RepoItem {
  name: string;
  description: string | null;
  language: string | null;
  html_url: string;
  stargazers_count: number;
}

const FALLBACK_REPOS: RepoItem[] = [
  {
    name: 'nimi',
    description: 'Web personal Nizam F. Arafli (nimi.my.id)',
    language: 'TypeScript',
    html_url: 'https://github.com/zammanzim/nimi',
    stargazers_count: 1,
  },
  {
    name: 'nimi-tools',
    description: 'Suite 6+ utility tools 100% lokal (tools.nimi.my.id)',
    language: 'TypeScript',
    html_url: 'https://github.com/zammanzim/nimi-tools',
    stargazers_count: 1,
  },
];

export function GitHubPulse() {
  const [repos, setRepos] = useState<RepoItem[]>(FALLBACK_REPOS);
  const [publicRepos, setPublicRepos] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch('https://api.github.com/users/zammanzim').then((r) => (r.ok ? r.json() : null)),
      fetch('https://api.github.com/users/zammanzim/repos?sort=updated&per_page=4').then((r) =>
        r.ok ? r.json() : null
      ),
    ])
      .then(([user, list]) => {
        if (!active) return;
        if (user && typeof user.public_repos === 'number') setPublicRepos(user.public_repos);
        if (Array.isArray(list) && list.length > 0) setRepos(list.slice(0, 4));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="gp-card rounded-[28px] p-6 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
          <span className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 flex items-center justify-center">
            <GitBranch className="w-4 h-4" />
          </span>
          <span>Aktivitas GitHub Terbaru</span>
        </div>
        <a
          href="https://github.com/zammanzim"
          target="_blank"
          rel="noreferrer"
          className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1"
        >
          <span>{publicRepos ? `${publicRepos} repos` : '@zammanzim'}</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </a>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {repos.map((repo) => (
          <a
            key={repo.name}
            href={repo.html_url}
            target="_blank"
            rel="noreferrer"
            className="gp-soft rounded-2xl p-4 hover:border-indigo-400/50 transition-colors flex flex-col justify-between gap-2 group"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 truncate">
                {repo.name}
              </span>
              <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
              {repo.description || 'Repository aktif di GitHub @zammanzim'}
            </p>
            <div className="flex items-center justify-between text-[11px] font-mono-code text-slate-500 pt-1">
              <span>{repo.language || 'Web'}</span>
              {repo.stargazers_count > 0 && (
                <span className="inline-flex items-center gap-1">
                  <Star className="w-3 h-3 text-amber-500" /> {repo.stargazers_count}
                </span>
              )}
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}
