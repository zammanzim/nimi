import { ArrowLeft, ArrowUpRight, CheckCircle2, Code2, GitBranch, Layers } from 'lucide-react';
import type { ProjectItem } from '../data/portfolio';
import { ProjectVisualCover } from './ShowcaseSection';

interface ProjectDetailPageProps {
  project: ProjectItem;
  onBack: () => void;
}

export function ProjectDetailPage({ project, onBack }: ProjectDetailPageProps) {
  return (
    <div className="max-w-6xl mx-auto px-5 sm:px-8 pt-8 pb-24 space-y-8">
      {/* Top Breadcrumb Bar (exact ekizr.com /project/<slug> feel!) */}
      <div className="flex items-center gap-3 text-xs sm:text-sm">
        <button
          onClick={onBack}
          className="gp-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-xl gp-card font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>
        <span className="text-slate-400">Projects</span>
        <span className="text-slate-400">&gt;</span>
        <span className="font-bold text-slate-800 dark:text-slate-100 truncate">{project.name}</span>
      </div>

      {/* 2-Column Case Study Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Overview, Metrics, Links, Tech Stack */}
        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-3">
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {project.name}
            </h1>
            <div className="w-20 h-1 rounded-full bg-gradient-to-r from-indigo-500 to-sky-400" />
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed pt-1">
              {project.overview}
            </p>
          </div>

          {/* 2 Mini Stat Cards (ekizr.com detail page signature) */}
          <div className="grid grid-cols-2 gap-3">
            <div className="gp-card rounded-2xl p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 flex items-center justify-center shrink-0">
                <Code2 className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xl font-extrabold text-slate-900 dark:text-white">
                  {project.stack.length}
                </div>
                <div className="text-[11px] text-slate-500">Total Teknologi</div>
              </div>
            </div>

            <div className="gp-card rounded-2xl p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 flex items-center justify-center shrink-0">
                <Layers className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xl font-extrabold text-slate-900 dark:text-white">
                  {project.features.length}
                </div>
                <div className="text-[11px] text-slate-500">Fitur Utama</div>
              </div>
            </div>
          </div>

          {/* Live / GitHub Buttons */}
          <div className="flex flex-wrap gap-3">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="gp-btn inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-bold border-b-2 border-indigo-800"
              >
                <span>Live Demo</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
            )}
            {project.repoUrl && (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noreferrer"
                className="gp-btn inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl gp-card text-slate-800 dark:text-slate-100 text-xs sm:text-sm font-bold"
              >
                <GitBranch className="w-4 h-4 text-indigo-500" />
                <span>GitHub Repo</span>
              </a>
            )}
          </div>

          {/* Technologies Used */}
          <div className="space-y-3 pt-2">
            <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
              Teknologi yang Dipakai
            </h2>
            <div className="flex flex-wrap gap-2">
              {project.stack.map((tech) => (
                <span
                  key={tech}
                  className="px-3.5 py-1.5 rounded-xl gp-card text-xs font-bold text-indigo-700 dark:text-indigo-300"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Visual Cover + Key Features Card */}
        <div className="lg:col-span-6 space-y-5">
          <div className="gp-card rounded-[28px] p-4">
            <ProjectVisualCover project={project} />
          </div>

          <div className="gp-card rounded-[28px] p-6 space-y-4">
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
              ✨ Fitur &amp; Highlight Utama
            </h2>
            <ul className="space-y-3">
              {project.features.map((feat) => (
                <li
                  key={feat}
                  className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed"
                >
                  <CheckCircle2 className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
