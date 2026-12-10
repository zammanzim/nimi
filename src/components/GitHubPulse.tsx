import { useEffect, useState } from 'react';
import { ArrowUpRight, GitBranch } from 'lucide-react';

interface RepoItem {
  name: string;
  description: string | null;
  language: string | null;
  html_url: string;
  updated_at: string;
}

const FALLBACK_REPOS: RepoItem[] = [
  {
    name: 'nimi',
    description: 'Minimalist Dark Editorial personal site (nimi.my.id)',
    language: 'TypeScript',
    html_url: 'https://github.com/zammanzim/nimi',
    updated_at: '2026-12-11',
  },
  {
    name: 'nimi-tools',
    description: 'Client-side utility suite (tools.nimi.my.id)',
    language: 'TypeScript',
    html_url: 'https://github.com/zammanzim/nimi-tools',
    updated_at: '2026-12-11',
  },
];

export function GitHubPulse() {
  const [repos, setRepos] = useState<RepoItem[]>(FALLBACK_REPOS);
  const [repoCount, setRepoCount] = useState<number | null>(null);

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
        if (user && typeof user.public_repos === 'number') {
          setRepoCount(user.public_repos);
        }
        if (Array.isArray(list) && list.length > 0) {
          setRepos(list.slice(0, 4));
        }
      })
      .catch(() => {
        // gracefully keep fallback
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="ed-card rounded-2xl p-5 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <GitBranch className="w-4 h-4 text-emerald-400" />
          <span className="text-xs font-mono-code uppercase tracking-wider text-zinc-400">
            GitHub Pulse
          </span>
        </div>
        <a
          href="https://github.com/zammanzim"
          target="_blank"
          rel="noreferrer"
          className="text-xs font-mono-code text-zinc-400 hover:text-zinc-100 flex items-center gap-1"
        >
          <span>{repoCount ? `${repoCount} repos` : '@zammanzim'}</span>
          <ArrowUpRight className="w-3 h-3" />
        </a>
      </div>

      <div className="divide-y divide-white/[0.06]">
        {repos.map((repo) => (
          <a
            key={repo.name}
            href={repo.html_url}
            target="_blank"
            rel="noreferrer"
            className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3 group"
          >
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-medium text-zinc-200 group-hover:text-amber-300 transition-colors truncate">
                zammanzim/{repo.name}
              </div>
              <div className="text-[11px] text-zinc-500 truncate">
                {repo.description || 'Repository aktif di GitHub'}
              </div>
            </div>
            {repo.language && (
              <span className="text-[10px] font-mono-code px-2 py-0.5 rounded-md bg-zinc-900 border border-white/[0.07] text-zinc-400 shrink-0">
                {repo.language}
              </span>
            )}
          </a>
        ))}
      </div>
    </div>
  );
}
