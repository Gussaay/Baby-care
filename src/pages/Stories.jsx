import { useRef, useState } from 'react';
import { stories } from '../lib/content.js';
import { today, uid } from '../lib/logic.js';
import { speak } from '../lib/speak.js';
import { useI18n } from '../lib/i18n.jsx';
import { useStore } from '../lib/store.jsx';
import { Btn } from '../components/ui.jsx';
import Mascot from '../components/Mascot.jsx';

// Interactive stories: page-by-page reader with big picture scenes, a listen
// button, and a feelings question at the end. Finishing earns a star.
export default function Stories() {
  const { t, tn, lang } = useI18n();
  const { state, update } = useStore();
  const [openId, setOpenId] = useState(null);
  const [page, setPage] = useState(0);
  const [picked, setPicked] = useState(null);
  const [done, setDone] = useState(false);
  const loggedRef = useRef(false);

  const childId = state.selectedChild !== 'all' ? state.selectedChild : state.children[0]?.id;
  const readBy = (id) => (state.storyLog || []).some((e) => e.storyId === id && (!childId || e.childId === childId));
  const story = stories.find((s) => s.id === openId);

  const start = (id) => { setOpenId(id); setPage(0); setPicked(null); setDone(false); loggedRef.current = false; };
  const close = () => { setOpenId(null); };

  if (!story) {
    return (
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {stories.map((s) => (
          <div key={s.id} className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-slate-100">
            <div className="flex h-28 items-center justify-center text-6xl" style={{ background: `${s.color}26` }}>
              <span className="anim-floaty">{s.emoji}</span>
            </div>
            <div className="p-4">
              <div className="flex items-center gap-2">
                <span className="font-extrabold">{tn(s.title)}</span>
                {readBy(s.id) && <span className="rounded-full bg-sun-400/25 px-2 py-0.5 text-xs font-bold text-amber-700">⭐ ✓</span>}
              </div>
              <div className="mt-0.5 text-sm text-slate-500">{tn(s.theme)}</div>
              <Btn variant="primary" className="mt-3 w-full" onClick={() => start(s.id)}>📖 {t('readStory')}</Btn>
            </div>
          </div>
        ))}
      </div>
    );
  }

  const totalSteps = story.pages.length + 1; // pages + quiz
  const onQuiz = page >= story.pages.length;
  const p = story.pages[Math.min(page, story.pages.length - 1)];

  const choose = (i) => {
    if (picked === story.quiz.answer) return; // already solved
    setPicked(i);
    if (i === story.quiz.answer) {
      speak(tn(story.quiz.praise), lang);
      if (childId && !loggedRef.current) {
        loggedRef.current = true;
        update((s) => { (s.storyLog ||= []).push({ id: uid(), childId, storyId: story.id, date: today() }); });
      }
      setTimeout(() => setDone(true), 900);
    }
  };

  if (done) {
    return (
      <div className="anim-pop flex flex-col items-center gap-3 py-10 text-center">
        <Mascot size={110} className="anim-floaty" />
        <h3 className="text-2xl font-black">{t('wellDone')} ⭐</h3>
        <p className="font-semibold text-slate-600">{tn(story.quiz.praise)}</p>
        <p className="text-sm text-slate-500">{t('finishedStory')} · {tn(story.title)}</p>
        <div className="mt-2 flex gap-2">
          <Btn onClick={() => start(story.id)}>{t('readAgain')}</Btn>
          <Btn variant="primary" onClick={close}>{t('storiesTitle')}</Btn>
        </div>
      </div>
    );
  }

  return (
    <div className="anim-pop overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-slate-100">
      <div className="flex items-center justify-between px-4 pt-3">
        <button onClick={close} className="rounded-full bg-slate-100 px-3 py-1 text-sm font-bold text-slate-600 active:scale-95">✕ {t('storiesTitle')}</button>
        <span className="text-sm font-semibold text-slate-400">{t('pageOf', { a: page + 1, b: totalSteps })}</span>
      </div>

      {!onQuiz ? (
        <div key={page} className="anim-pop px-5 pb-2 pt-1">
          <div className="flex h-44 items-center justify-center rounded-3xl text-7xl leading-none" style={{ background: `${story.color}1f` }}>
            {p.scene}
          </div>
          <p className="mx-auto max-w-md py-5 text-center text-xl font-bold leading-relaxed">{tn(p.text)}</p>
          <div className="flex justify-center pb-2">
            <Btn onClick={() => speak(tn(p.text), lang)}>🔊 {t('speak')}</Btn>
          </div>
        </div>
      ) : (
        <div className="anim-pop px-5 pb-2 pt-1">
          <div className="flex h-44 items-center justify-center rounded-3xl bg-sun-400/15 text-7xl">🤔</div>
          <p className="mx-auto max-w-md py-5 text-center text-xl font-bold leading-relaxed">{tn(story.quiz.q)}</p>
          <div className="flex justify-center gap-3 pb-2">
            {story.quiz.options.map((o, i) => (
              <button key={i} onClick={() => choose(i)}
                className={`rounded-3xl px-6 py-4 text-5xl shadow-sm ring-2 transition active:scale-95 ${
                  picked === story.quiz.answer && i === story.quiz.answer ? 'bg-green-50 ring-green-400'
                    : picked !== null && picked !== story.quiz.answer && i === picked ? 'bg-red-50 ring-red-300 anim-wiggle'
                    : 'bg-white ring-slate-200'}`}>
                {o}
              </button>
            ))}
          </div>
          {picked !== null && picked !== story.quiz.answer && (
            <p className="pb-2 text-center font-semibold text-slate-500">💪 {t('tryAgain')}</p>
          )}
        </div>
      )}

      <div className="flex items-center justify-between gap-2 px-4 pb-4 pt-2">
        <Btn disabled={page === 0} onClick={() => { setPage(page - 1); setPicked(null); }}>{t('back')}</Btn>
        <div className="flex gap-1.5">
          {Array.from({ length: totalSteps }, (_, i) => (
            <span key={i} className={`h-2 w-2 rounded-full ${i === page ? 'bg-brand-500' : 'bg-slate-200'}`} />
          ))}
        </div>
        {!onQuiz
          ? <Btn variant="primary" onClick={() => setPage(page + 1)}>{page === story.pages.length - 1 ? t('theEnd') : t('next')}</Btn>
          : <span className="w-20" />}
      </div>
    </div>
  );
}
