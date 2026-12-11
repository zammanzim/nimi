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
    description: 'Personal website v2 (nimi.my.id)',
    language: 'TypeScript',
    html_url: 'https://github.com/zammanzim/nimi',
    stargazers_count: 1,
  },
  {
    name: 'nimi-tools',
    description: '100% client-side utility tools (tools.nimi.my.id)',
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
    <div className="v2-card rounded-2xl p-6 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-mono-code text-xs text-teal-600 dark:text-teal-400">
          <GitBranch className="w-4 h-4" />
          <span>// github_activity</span>
        </div>
        <a
          href="https://github.com/zammanzim"
          target="_blank"
          rel="noreferrer"
          className="font-mono-code text-xs text-slate-500 hover:text-teal-500 dark:hover:text-teal-400 inline-flex items-center gap-1"
        >
          <span>{publicRepos ? `${publicRepos} public repos` : '@zammanzim'}</span>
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
            className="v2-subtle rounded-xl p-3.5 hover:border-teal-500/50 transition-colors flex flex-col justify-between gap-2 group"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono-code text-xs font-bold text-slate-900 dark:text-slate-100 group-hover:text-teal-600 dark:group-hover:text-teal-400 truncate">
                {repo.name}
              </span>
              <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
              {repo.description || 'Active repository di GitHub @zammanzim'}
            </p>
            <div className="flex items-center justify-between text-[11px] font-mono-code text-slate-500 pt-1">
              <span>{repo.language || 'Web'}</span>
              {repo.stargazers_count > 0 && (
                <span className="inline-flex items-center gap-1">
                  <Star className="w-3 h-3 text-teal-500" /> {repo.stargazers_count}
                </span>
              )}
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}
