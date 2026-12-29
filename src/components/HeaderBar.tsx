import { Github, Globe, Terminal } from 'lucide-react';
import { PERSONAS, ROLES } from '../data/interviewBank';
import { PERSONA_I18N_RU, ROLE_I18N_RU, UI_COPY } from '../data/i18n';
import type { AppLocale, PersonaId, RoleId } from '../types/interview';

const GITHUB_REPO_URL = 'https://github.com/sqzxwd/devmock-ai';

interface HeaderBarProps {
  selectedRole: RoleId;
  onSelectRole: (role: RoleId) => void;
  selectedPersona: PersonaId;
  onSelectPersona: (persona: PersonaId) => void;
  locale: AppLocale;
  onChangeLocale: (locale: AppLocale) => void;
  githubStars: number | null;
  onOpenPro: () => void;
}

export function HeaderBar({
  selectedRole,
  onSelectRole,
  selectedPersona,
  onSelectPersona,
  locale,
  onChangeLocale,
  githubStars,
  onOpenPro,
}: HeaderBarProps) {
  const copy = UI_COPY[locale].header;

  return (
    <header className="border-b-2 border-slate-900 bg-white/85 backdrop-blur-md">
      <div className="mx-auto max-w-[1400px] px-4 py-3 sm:px-6">
        {/* Top Row: Brand + Language Switcher + GitHub Star + Upgrade to Pro */}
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

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <div
              role="group"
              aria-label={copy.langAria}
              data-testid="language-switcher"
              className="inline-flex items-center rounded-xl border-2 border-slate-900 bg-white p-0.5 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] shrink-0"
            >
              <Globe className="ml-2 mr-1 h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              <button
                type="button"
                onClick={() => onChangeLocale('en')}
                aria-pressed={locale === 'en'}
                className={`rounded-lg px-2 py-1 font-mono text-xs font-extrabold transition-colors whitespace-nowrap ${
                  locale === 'en'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => onChangeLocale('ru')}
                aria-pressed={locale === 'ru'}
                className={`rounded-lg px-2 py-1 font-mono text-xs font-extrabold transition-colors whitespace-nowrap ${
                  locale === 'ru'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                RU
              </button>
            </div>

            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="tactile-btn inline-flex items-center gap-2 rounded-xl border-2 border-slate-900 bg-white px-3.5 py-2 text-xs font-bold text-slate-900 hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <Github className="h-4 w-4" aria-hidden="true" />
              {githubStars !== null && githubStars > 0 ? (
                <>
                  <span>{copy.githubPrefix}</span>
                  <span className="font-mono tabular-nums">
                    {githubStars.toLocaleString(locale === 'ru' ? 'ru-RU' : 'en-US')}
                  </span>
                </>
              ) : (
                <span>{copy.starGithub}</span>
              )}
            </a>

            <button
              type="button"
              onClick={onOpenPro}
              className="tactile-btn inline-flex items-center gap-1.5 rounded-xl border-2 border-slate-900 bg-[#4F46E5] px-4 py-2 text-xs font-extrabold text-white hover:bg-indigo-700 whitespace-nowrap shrink-0"
            >
              <span>{copy.upgradePro}</span>
            </button>
          </div>
        </div>

        {/* Second Row: Role Switcher & Interviewer Persona Switcher */}
        <div className="mt-3 flex flex-col gap-2.5 border-t border-slate-200 pt-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-500 mr-1 whitespace-nowrap">
              {copy.roleLabel}
            </span>
            <div
              role="group"
              aria-label={copy.roleAria}
              className="flex flex-wrap items-center gap-1.5"
            >
              {ROLES.map((role) => {
                const active = role.id === selectedRole;
                const roleLabel =
                  locale === 'ru' ? ROLE_I18N_RU[role.id].label : role.label;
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
                    {roleLabel}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-500 mr-1 whitespace-nowrap">
              {copy.interviewerLabel}
            </span>
            <div
              role="group"
              aria-label={copy.interviewerAria}
              className="flex flex-wrap items-center gap-1.5"
            >
              {PERSONAS.map((persona) => {
                const active = persona.id === selectedPersona;
                const badgeLabel =
                  locale === 'ru' ? PERSONA_I18N_RU[persona.id].badge : persona.badge;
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
                    {badgeLabel}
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
