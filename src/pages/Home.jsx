import { domains } from '../lib/catalogue.js';
import { sessionsFor, skillMinutes, starsFor, toysForDomain, weekStars } from '../lib/logic.js';
import { useI18n } from '../lib/i18n.jsx';
import { useStore } from '../lib/store.jsx';
import Mascot from '../components/Mascot.jsx';

// Home (Module 2): Numu-style landing — sky hero with the mascot, this week's
// heroes, the learning worlds, and big section cards with yellow buttons.
export default function Home({ go }) {
  const { t, tn, fmtMins, rtl } = useI18n();
  const { state } = useStore();
  const sel = state.children.find((c) => c.id === state.selectedChild);
  const cid = state.selectedChild;
  const week = sessionsFor(state, cid, 7);
  const weekMins = week.reduce((a, s) => a + s.minutes, 0);
  const { byDomain } = skillMinutes(state, sessionsFor(state, cid));
  const maxDomain = Math.max(1, ...Object.values(byDomain));
  const stars = starsFor(state, cid);
  const storiesRead = (state.storyLog || []).filter((e) => cid === 'all' || e.childId === cid).length;
  const heroes = weekStars(state);
  const arrow = rtl ? '←' : '→';

  const sections = [
    { id: 'stories', art: '📖🦁', title: t('secStories'), sub: t('secStoriesSub'), go: () => go('play', { section: 'stories' }) },
    { id: 'games', art: '🎮🧩', title: t('secGames'), sub: t('secGamesSub'), go: () => go('play', { section: 'games' }) },
    { id: 'talk', art: '💬🍎', title: t('secTalk'), sub: t('secTalkSub'), go: () => go('play', { section: 'talk' }) },
    { id: 'toys', art: '🧸🧱', title: t('toyBox'), sub: t('secToysSub'), go: () => go('toys') },
  ];

  return (
    <div className="flex flex-col gap-5">
      {/* Sky hero */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-brand-500 to-brand-700 px-5 pb-6 pt-7 text-white shadow-md">
        <span className="cloud anim-drift" style={{ width: 74, height: 22, top: 16, insetInlineStart: 22 }} />
        <span className="cloud" style={{ width: 52, height: 16, top: 54, insetInlineEnd: 30, opacity: 0.7 }} />
        <span className="cloud" style={{ width: 40, height: 13, bottom: 18, insetInlineStart: '45%', opacity: 0.5 }} />
        <div className="relative flex items-center gap-4">
          <div className="anim-floaty shrink-0"><Mascot size={92} /></div>
          <div className="min-w-0">
            <div className="text-2xl font-black leading-tight">{t('hello')}{sel ? ` ${sel.name}` : ''} 👋</div>
            <div className="mt-1 font-semibold text-white/85">{t('playLearnGrow')} · {t('tagline')}</div>
          </div>
        </div>
        <div className="relative mt-5 grid grid-cols-3 gap-2 text-center">
          {[
            ['⭐', fmtMins(weekMins), t('statPlay')],
            ['🌟', String(stars), t('statStars')],
            ['📖', String(storiesRead), t('statStories')],
          ].map(([icon, v, label]) => (
            <div key={label} className="rounded-2xl bg-white/15 px-2 py-2.5 backdrop-blur-sm">
              <div className="text-lg font-black leading-none">{icon} {v}</div>
              <div className="mt-1 text-[11px] font-semibold text-white/80">{label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Heroes of the week */}
      {state.children.length > 0 && (
        <section>
          <h3 className="mb-2 text-lg font-extrabold">🏆 {t('heroesWeek')}</h3>
          <div className="flex flex-col gap-2">
            {heroes.map(({ child, stars: n }, i) => (
              <div key={child.id} className="flex items-center gap-3 rounded-2xl bg-white p-3 shadow-sm ring-1 ring-slate-100">
                <span className="text-2xl">{['🥇', '🥈', '🥉'][i] || '🎖️'}</span>
                <span className="min-w-0 flex-1 truncate font-bold">{child.name}</span>
                <span className="rounded-full bg-sun-400/25 px-3 py-1 text-sm font-extrabold text-amber-700">⭐ {t('stars', { n })}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Learning worlds */}
      <section>
        <h3 className="mb-1 text-lg font-extrabold">🌍 {t('worlds')}</h3>
        <p className="mb-3 text-sm text-slate-500">{t('worldsHint')}</p>
        <div className="grid grid-cols-2 gap-3">
          {domains.map((d) => {
            const mins = byDomain[d.id] || 0;
            const toys = toysForDomain(state, d.id).length;
            return (
              <button key={d.id} onClick={() => go('skills', { focus: d.id })}
                className="rounded-3xl bg-white p-4 text-start shadow-sm ring-1 ring-slate-100 transition active:scale-[0.98]">
                <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-2xl text-2xl" style={{ background: `${d.color}22` }}>
                  <span>{d.icon}</span>
                </div>
                <div className="font-extrabold leading-tight">{tn(d.name)}</div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                  <i className="block h-full rounded-full" style={{ width: `${Math.max(4, (mins / maxDomain) * 100)}%`, background: d.color }} />
                </div>
                <div className="mt-1.5 text-xs font-semibold text-slate-500">{fmtMins(mins)} · {t('toysCount', { n: toys })}</div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Big section cards */}
      <section className="flex flex-col gap-3">
        {sections.map((s) => (
          <div key={s.id} className="relative flex items-center gap-3 overflow-hidden rounded-3xl bg-brand-600 p-4 text-white shadow-md">
            <div className="min-w-0 flex-1">
              <div className="text-lg font-black leading-snug">{s.title}</div>
              <div className="mt-0.5 text-sm text-white/80">{s.sub}</div>
              <button onClick={s.go}
                className="mt-3 rounded-full bg-sun-400 px-5 py-2 font-extrabold text-slate-900 shadow transition active:scale-95">
                {t('letsStart')} {arrow}
              </button>
            </div>
            <div className="anim-floaty shrink-0 text-5xl leading-none">{s.art}</div>
          </div>
        ))}
      </section>
    </div>
  );
}
