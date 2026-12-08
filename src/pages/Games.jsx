import { useRef, useState } from 'react';
import { countEmojis, lettersAr, lettersEn, memorySets } from '../lib/content.js';
import { today, uid } from '../lib/logic.js';
import { speak } from '../lib/speak.js';
import { useI18n } from '../lib/i18n.jsx';
import { useStore } from '../lib/store.jsx';
import { Btn } from '../components/ui.jsx';
import Mascot from '../components/Mascot.jsx';

const shuffle = (arr) => arr.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
const pick = (arr, n, except) => shuffle(arr.filter((x) => x !== except)).slice(0, n);

function useStarLogger() {
  const { state, update } = useStore();
  const loggedRef = useRef(false);
  const childId = state.selectedChild !== 'all' ? state.selectedChild : state.children[0]?.id;
  return (game) => {
    if (!childId || loggedRef.current) return;
    loggedRef.current = true;
    update((s) => { (s.gameLog ||= []).push({ id: uid(), childId, game, date: today() }); });
  };
}

function Finish({ onAgain, onExit }) {
  const { t } = useI18n();
  return (
    <div className="anim-pop flex flex-col items-center gap-3 py-10 text-center">
      <Mascot size={110} className="anim-floaty" />
      <h3 className="text-2xl font-black">{t('wellDone')} ⭐</h3>
      <div className="mt-1 flex gap-2">
        <Btn onClick={onAgain}>↻ {t('playAgain')}</Btn>
        <Btn variant="primary" onClick={onExit}>{t('gamesTitle')}</Btn>
      </div>
    </div>
  );
}

// --- Find the letter ----------------------------------------------------------
function LettersGame({ onExit }) {
  const { t, tn, lang } = useI18n();
  const logStar = useStarLogger();
  const [setId, setSetId] = useState(lang === 'ar' ? 'ar' : 'en');
  const letters = setId === 'ar' ? lettersAr : lettersEn;
  const [round, setRound] = useState(0);
  const [rd, setRd] = useState(() => newRound(letters));
  const [pickedWrong, setPickedWrong] = useState(null);
  const [solved, setSolved] = useState(false);
  const ROUNDS = 5;

  function newRound(set) {
    const target = set[Math.floor(Math.random() * set.length)];
    return { target, options: shuffle([target, ...pick(set, 2, target)]) };
  }
  const setup = (r, set = letters) => {
    setRd(newRound(set));
    setPickedWrong(null);
    setSolved(false);
    setRound(r);
  };
  const { target, options } = rd;

  if (round >= ROUNDS) return <Finish onAgain={() => setup(0)} onExit={onExit} />;

  const choose = (o) => {
    if (solved) return;
    if (o.ch === target.ch) {
      setSolved(true);
      speak(tn(target.word), setId);
      if (round === ROUNDS - 1) logStar('letters');
      setTimeout(() => setup(round + 1), 1000);
    } else {
      setPickedWrong(o.ch);
    }
  };

  return (
    <div className="anim-pop rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-100">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex gap-1 rounded-xl bg-slate-100 p-1">
          {[['ar', t('lettersAr')], ['en', t('lettersEn')]].map(([id, label]) => (
            <button key={id} onClick={() => { setSetId(id); setup(0, id === 'ar' ? lettersAr : lettersEn); }}
              className={`rounded-lg px-3 py-1 text-sm font-bold ${setId === id ? 'bg-white shadow text-brand-700' : 'text-slate-500'}`}>{label}</button>
          ))}
        </div>
        <span className="text-sm font-semibold text-slate-400">{t('roundOf', { a: round + 1, b: ROUNDS })}</span>
      </div>
      <div className="flex flex-col items-center gap-2 py-2 text-center">
        <div className="anim-floaty text-8xl leading-none">{target.emoji}</div>
        <div className="flex items-center gap-2 text-xl font-extrabold">
          {t('startsWith', { w: tn(target.word) })}
          <button className="rounded-full bg-brand-50 px-2.5 py-1 text-base" onClick={() => speak(tn(target.word), setId)}>🔊</button>
        </div>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-3">
        {options.map((o) => (
          <button key={o.ch} onClick={() => choose(o)}
            className={`rounded-3xl py-5 text-5xl font-black shadow-sm ring-2 transition active:scale-95 ${
              solved && o.ch === target.ch ? 'bg-green-50 text-green-700 ring-green-400'
                : pickedWrong === o.ch ? 'bg-red-50 text-red-500 ring-red-300 anim-wiggle'
                : 'bg-brand-50 text-brand-800 ring-brand-100'}`}>
            {o.ch}
          </button>
        ))}
      </div>
      {pickedWrong && !solved && <p className="pt-3 text-center font-semibold text-slate-500">💪 {t('tryAgain')}</p>}
      {solved && <p className="pt-3 text-center text-lg font-black text-green-600">🎉 {t('wellDone')}</p>}
    </div>
  );
}

// --- Counting -----------------------------------------------------------------
function CountingGame({ onExit }) {
  const { t } = useI18n();
  const logStar = useStarLogger();
  const [round, setRound] = useState(0);
  const [roundData, setRoundData] = useState(() => newRound());
  const [pickedWrong, setPickedWrong] = useState(null);
  const [solved, setSolved] = useState(false);
  const ROUNDS = 5;

  function newRound() {
    const emoji = countEmojis[Math.floor(Math.random() * countEmojis.length)];
    const n = 1 + Math.floor(Math.random() * 10);
    const opts = shuffle([...new Set([n, n + 1, Math.max(1, n - 1), n + 2])].slice(0, 3));
    return { emoji, n, opts };
  }
  if (round >= ROUNDS) return <Finish onAgain={() => { setRound(0); setRoundData(newRound()); setSolved(false); setPickedWrong(null); }} onExit={onExit} />;

  const choose = (v) => {
    if (solved) return;
    if (v === roundData.n) {
      setSolved(true);
      if (round === ROUNDS - 1) logStar('counting');
      setTimeout(() => { setRound(round + 1); setRoundData(newRound()); setSolved(false); setPickedWrong(null); }, 1000);
    } else setPickedWrong(v);
  };

  return (
    <div className="anim-pop rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-100">
      <div className="mb-2 flex items-center justify-between">
        <span className="font-extrabold">{t('howMany')}</span>
        <span className="text-sm font-semibold text-slate-400">{t('roundOf', { a: round + 1, b: ROUNDS })}</span>
      </div>
      <div className="flex min-h-36 flex-wrap items-center justify-center gap-2 rounded-3xl bg-brand-50 p-4 text-5xl leading-none">
        {Array.from({ length: roundData.n }, (_, i) => <span key={i} className="anim-pop">{roundData.emoji}</span>)}
      </div>
      <div className="mt-4 grid grid-cols-3 gap-3">
        {roundData.opts.map((v) => (
          <button key={v} onClick={() => choose(v)}
            className={`rounded-3xl py-4 text-4xl font-black shadow-sm ring-2 transition active:scale-95 ${
              solved && v === roundData.n ? 'bg-green-50 text-green-700 ring-green-400'
                : pickedWrong === v ? 'bg-red-50 text-red-500 ring-red-300 anim-wiggle'
                : 'bg-white text-brand-800 ring-slate-200'}`}>
            {v}
          </button>
        ))}
      </div>
      {pickedWrong !== null && !solved && <p className="pt-3 text-center font-semibold text-slate-500">💪 {t('tryAgain')}</p>}
      {solved && <p className="pt-3 text-center text-lg font-black text-green-600">🎉 {t('wellDone')}</p>}
    </div>
  );
}

// --- Memory match ---------------------------------------------------------------
function MemoryGame({ onExit }) {
  const { t, tn } = useI18n();
  const logStar = useStarLogger();
  const [setId, setSetId] = useState(memorySets[0].id);
  const set = memorySets.find((s) => s.id === setId);
  const [deck, setDeck] = useState(() => shuffle(set.items.flatMap((e) => [e, e])));
  const [up, setUp] = useState([]);
  const [matched, setMatched] = useState([]);
  const [moves, setMoves] = useState(0);
  const [lock, setLock] = useState(false);

  const restart = (items) => { setDeck(shuffle(items.flatMap((e) => [e, e]))); setUp([]); setMatched([]); setMoves(0); };
  const won = matched.length === set.items.length;

  const flip = (i) => {
    if (lock || up.includes(i) || matched.includes(deck[i])) return;
    const next = [...up, i];
    setUp(next);
    if (next.length === 2) {
      setMoves(moves + 1);
      if (deck[next[0]] === deck[next[1]]) {
        const m = [...matched, deck[i]];
        setMatched(m);
        setUp([]);
        if (m.length === set.items.length) logStar('memory');
      } else {
        setLock(true);
        setTimeout(() => { setUp([]); setLock(false); }, 800);
      }
    }
  };

  if (won) return <Finish onAgain={() => restart(set.items)} onExit={onExit} />;

  return (
    <div className="anim-pop rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-100">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1.5">
          {memorySets.map((s) => (
            <button key={s.id} onClick={() => { setSetId(s.id); restart(s.items); }}
              className={`rounded-full px-3 py-1.5 text-sm font-bold ${setId === s.id ? 'bg-brand-500 text-white' : 'bg-slate-100 text-slate-600'}`}>
              {s.emoji} {tn(s.name)}
            </button>
          ))}
        </div>
        <span className="text-sm font-semibold text-slate-400">{t('moves', { n: moves })}</span>
      </div>
      <p className="mb-3 text-sm font-semibold text-slate-500">{t('tapPairs')}</p>
      <div className="grid grid-cols-4 gap-2.5">
        {deck.map((e, i) => {
          const faceUp = up.includes(i) || matched.includes(e);
          return (
            <button key={i} onClick={() => flip(i)} className="flip-scene aspect-square">
              <span className={`flip-inner ${faceUp ? 'flipped' : ''}`}>
                <span className="flip-face bg-brand-500 text-3xl text-white shadow-sm">?</span>
                <span className={`flip-face flip-back text-4xl shadow-sm ring-1 ${matched.includes(e) ? 'bg-green-50 ring-green-300' : 'bg-sun-400/20 ring-sun-400/50'}`}>{e}</span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// --- Picker ---------------------------------------------------------------------
export default function Games() {
  const { t } = useI18n();
  const [game, setGame] = useState(null);
  if (game === 'letters') return <LettersGame onExit={() => setGame(null)} />;
  if (game === 'counting') return <CountingGame onExit={() => setGame(null)} />;
  if (game === 'memory') return <MemoryGame onExit={() => setGame(null)} />;

  const cards = [
    { id: 'letters', art: '🔤', title: t('gameLetters'), sub: t('gameLettersSub'), color: '#5b7fd1' },
    { id: 'counting', art: '🔢', title: t('gameCounting'), sub: t('gameCountingSub'), color: '#7a9a3a' },
    { id: 'memory', art: '🃏', title: t('gameMemory'), sub: t('gameMemorySub'), color: '#9b6bc9' },
  ];
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {cards.map((c) => (
        <button key={c.id} onClick={() => setGame(c.id)}
          className="overflow-hidden rounded-3xl bg-white text-start shadow-sm ring-1 ring-slate-100 transition active:scale-[0.98]">
          <div className="flex h-24 items-center justify-center text-6xl" style={{ background: `${c.color}26` }}>
            <span className="anim-floaty">{c.art}</span>
          </div>
          <div className="p-4">
            <div className="font-extrabold">{c.title}</div>
            <div className="mt-0.5 text-sm text-slate-500">{c.sub}</div>
          </div>
        </button>
      ))}
    </div>
  );
}
