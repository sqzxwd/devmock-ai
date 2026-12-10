import { Github, Star, Terminal } from 'lucide-react';
import { PERSONAS, ROLES } from '../data/interviewBank';
import type { PersonaId, RoleId } from '../types/interview';

interface HeaderBarProps {
  selectedRole: RoleId;
  onSelectRole: (role: RoleId) => void;
  selectedPersona: PersonaId;
  onSelectPersona: (persona: PersonaId) => void;
  isStarred: boolean;
  starCount: number;
  onToggleStar: () => void;
  onOpenPro: () => void;
}

export function HeaderBar({
  selectedRole,
  onSelectRole,
  selectedPersona,
  onSelectPersona,
  isStarred,
  starCount,
  onToggleStar,
  onOpenPro,
}: HeaderBarProps) {
  return (
    <header className="border-b-2 border-slate-900 bg-white/85 backdrop-blur-md">
      <div className="mx-auto max-w-[1400px] px-4 py-3 sm:px-6">
        {/* Top Row: Brand + GitHub Star + Upgrade to Pro */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-slate-900 bg-[#4F46E5] text-white shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]">
              <Terminal className="h-5 w-5" aria-hidden="true" />
            </div>
            <span className="text-xl font-extrabold tracking-tight text-slate-900 whitespace-nowrap">
              DevMock AI
            </span>
            <span className="rounded-lg border-2 border-slate-900 bg-[#FACC15] px-2 py-0.5 font-mono text-xs font-bold text-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] whitespace-nowrap">
              v2.0
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onToggleStar}
              aria-pressed={isStarred}
              className={`tactile-btn inline-flex items-center gap-2 rounded-xl border-2 border-slate-900 px-3.5 py-2 text-xs font-bold whitespace-nowrap shrink-0 ${
                isStarred
                  ? 'bg-[#FACC15] text-slate-900'
                  : 'bg-white text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Github className="h-4 w-4" aria-hidden="true" />
              <span>GitHub</span>
              <Star
                className={`h-3.5 w-3.5 ${
                  isStarred ? 'fill-slate-900 text-slate-900' : 'text-amber-500 fill-amber-400'
                }`}
                aria-hidden="true"
              />
              <span className="font-mono tabular-nums">
                {starCount.toLocaleString('en-US')}
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenPro}
              className="tactile-btn inline-flex items-center gap-1.5 rounded-xl border-2 border-slate-900 bg-[#4F46E5] px-4 py-2 text-xs font-extrabold text-white hover:bg-indigo-700 whitespace-nowrap shrink-0"
            >
              <span>Upgrade to Pro ✨</span>
            </button>
          </div>
        </div>

        {/* Second Row: Role Switcher & Interviewer Persona Switcher */}
        <div className="mt-3 flex flex-col gap-2.5 border-t border-slate-200 pt-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-500 mr-1 whitespace-nowrap">
              Role:
            </span>
            <div
              role="group"
              aria-label="Target engineering role"
              className="flex flex-wrap items-center gap-1.5"
            >
              {ROLES.map((role) => {
                const active = role.id === selectedRole;
                return (
                  <button
                    key={role.id}
                    type="button"
                    onClick={() => onSelectRole(role.id)}
                    aria-pressed={active}
                    className={`rounded-xl border-2 px-3 py-1.5 text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
                      active
                        ? 'border-slate-900 bg-slate-900 text-white shadow-[2px_2px_0px_0px_rgba(79,70,229,1)]'
                        : 'border-slate-300 bg-white text-slate-700 hover:border-slate-900 hover:text-slate-900'
                    }`}
                  >
                    {role.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-500 mr-1 whitespace-nowrap">
              Interviewer:
            </span>
            <div
              role="group"
              aria-label="Interviewer personality"
              className="flex flex-wrap items-center gap-1.5"
            >
              {PERSONAS.map((persona) => {
                const active = persona.id === selectedPersona;
                return (
                  <button
                    key={persona.id}
                    type="button"
                    onClick={() => onSelectPersona(persona.id)}
                    aria-pressed={active}
                    className={`rounded-xl border-2 px-3 py-1.5 text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
                      active
                        ? 'border-slate-900 bg-[#FACC15] text-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]'
                        : 'border-slate-300 bg-white text-slate-700 hover:border-slate-900 hover:text-slate-900'
                    }`}
                  >
                    {persona.badge}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
