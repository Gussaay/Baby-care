import { useCallback, useState } from 'react';
import { useI18n } from './lib/i18n.jsx';
import { useStore } from './lib/store.jsx';
import { demoState } from './lib/logic.js';
import { track } from './firebase.js';
import Home from './pages/Home.jsx';
import Toys from './pages/Toys.jsx';
import Play from './pages/Play.jsx';
import Skills from './pages/Skills.jsx';
import PlayLog from './pages/PlayLog.jsx';
import Family from './pages/Family.jsx';
import Health from './pages/Health.jsx';
import { ChildForm, LogForm, ToyDetail, ToyForm } from './components/Forms.jsx';

const TABS = [
  { id: 'home', icon: '🏠', label: 'navHome', Page: Home },
  { id: 'toys', icon: '🧸', label: 'navToys', Page: Toys },
  { id: 'play', icon: '🎮', label: 'navPlay', Page: Play },
  { id: 'skills', icon: '🌱', label: 'navSkills', Page: Skills },
  { id: 'log', icon: '📒', label: 'navLog', Page: PlayLog },
  { id: 'health', icon: '🩺', label: 'navHealth', Page: Health },
  { id: 'family', icon: '👨‍👩‍👧', label: 'navFamily', Page: Family },
];
const MODALS = { toyForm: ToyForm, toyDetail: ToyDetail, logForm: LogForm, childForm: ChildForm };

export default function App() {
  const { t, toggle } = useI18n();
  const { state, update, replace } = useStore();
  const [view, setView] = useState('home');
  const [playSection, setPlaySection] = useState(null);
  const [skillFocus, setSkillFocus] = useState(null);
  const [modal, setModal] = useState(null);

  const close = useCallback(() => setModal(null), []);
  const open = useCallback((kind, props = {}) => {
    if (kind === 'logForm') {
      if (!state.toys.some((x) => !x.archived)) { window.alert(t('needToy')); return; }
      if (!state.children.length) { window.alert(t('needChild')); setModal(null); setView('family'); return; }
    }
    track('open_' + kind);
    setModal({ kind, props });
  }, [state, t]);

  // Cross-page navigation from the home page (world cards, section cards).
  const go = useCallback((target, opts = {}) => {
    if (target === 'play') setPlaySection(opts.section || 'stories');
    if (target === 'skills') setSkillFocus(opts.focus || null);
    setView(target);
    window.scrollTo({ top: 0 });
  }, []);

  const loadDemo = () => { replace(demoState(document.documentElement.lang)); track('load_demo'); };
  const { Page } = TABS.find((x) => x.id === view);
  const Modal = modal && MODALS[modal.kind];
  const pageProps = view === 'home' ? { go }
    : view === 'play' ? { section: playSection }
    : view === 'skills' ? { open, focus: skillFocus }
    : { open, loadDemo };

  return (
    <div className="mx-auto flex min-h-[100dvh] max-w-4xl flex-col">
      <header className="pt-safe sticky top-0 z-30 overflow-hidden bg-gradient-to-b from-brand-600 to-brand-500 text-white shadow-md">
        <span className="cloud" style={{ width: 56, height: 17, top: 8, insetInlineEnd: 120, opacity: 0.5 }} />
        <span className="cloud" style={{ width: 38, height: 12, bottom: 6, insetInlineStart: '38%', opacity: 0.35 }} />
        <div className="relative flex items-center gap-3 px-4 py-3">
          <img src="/icon.svg" alt="" className="h-9 w-9 rounded-xl ring-2 ring-white/40" />
          <div className="min-w-0 flex-1">
            <div className="text-lg font-black leading-tight">{t('appName')}</div>
            <div className="text-xs text-white/80">{t('tagline')}</div>
          </div>
          <select
            aria-label={t('child')}
            className="max-w-[9rem] rounded-xl border-0 bg-white/20 px-2 py-1.5 text-sm font-semibold text-white focus:outline-none [&>option]:text-slate-900"
            value={state.selectedChild}
            onChange={(e) => update((s) => { s.selectedChild = e.target.value; })}
          >
            <option value="all">{t('allChildren')}</option>
            {state.children.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <button onClick={toggle} className="rounded-xl bg-white px-2.5 py-1.5 text-sm font-bold text-brand-700 active:scale-95" aria-label={t('language')}>
            {t('switchLang')}
          </button>
        </div>
      </header>

      <main className="flex-1 px-4 pb-40 pt-4">
        <Page key={view} {...pageProps} />
      </main>

      <button
        onClick={() => open('logForm')}
        className="fixed bottom-24 end-4 z-30 rounded-full bg-sun-400 px-5 py-3.5 font-extrabold text-slate-900 shadow-lg shadow-sun-500/40 active:scale-95 sm:end-[max(1rem,calc(50vw-28rem))]"
      >
        ▶ {t('logPlay')}
      </button>

      <nav className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur" style={{ paddingBottom: 'max(env(safe-area-inset-bottom), 0.25rem)' }}>
        <div className="mx-auto grid max-w-4xl grid-cols-7">
          {TABS.map((tab) => (
            <button key={tab.id} onClick={() => setView(tab.id)}
              className={`flex flex-col items-center gap-0.5 py-2 text-[11px] font-bold ${view === tab.id ? 'text-brand-600' : 'text-slate-500'}`}>
              <span className={`rounded-full px-3.5 py-0.5 text-xl ${view === tab.id ? 'bg-brand-100' : ''}`}>{tab.icon}</span>
              {t(tab.label)}
            </button>
          ))}
        </div>
      </nav>

      {Modal && <Modal key={modal.kind + JSON.stringify(modal.props)} {...modal.props} onClose={close} open={open} />}
    </div>
  );
}
