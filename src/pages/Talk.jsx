import { useState } from 'react';
import { talkCards, talkStarters } from '../lib/content.js';
import { speak } from '../lib/speak.js';
import { useI18n } from '../lib/i18n.jsx';
import { Btn } from '../components/ui.jsx';

// Talk cards: a picture sentence builder (communication & expression).
// The child taps a starter and picture cards; Speak says the sentence aloud.
export default function Talk() {
  const { t, tn, lang } = useI18n();
  const [starter, setStarter] = useState(null);
  const [cards, setCards] = useState([]);

  const sentence = [starter, ...cards].filter(Boolean);
  const sentenceText = sentence.map((x) => tn(x.text)).join(' ');

  const toggleCard = (c) => {
    setCards((prev) => (prev.some((x) => x.id === c.id) ? prev.filter((x) => x.id !== c.id) : prev.length < 3 ? [...prev, c] : prev));
  };
  const clear = () => { setStarter(null); setCards([]); };

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm font-semibold text-slate-500">{t('talkHint')}</p>

      {/* Sentence strip */}
      <div className="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-slate-100">
        <div className="mb-2 text-sm font-bold text-slate-400">{t('yourSentence')}</div>
        {sentence.length ? (
          <div className="flex flex-wrap items-stretch gap-2">
            {sentence.map((x, i) => (
              <span key={x.id + i} className={`anim-pop flex flex-col items-center rounded-2xl px-3 py-2 ${i === 0 ? 'bg-brand-500 text-white' : 'bg-sun-400/25'}`}>
                <span className="text-3xl leading-none">{x.emoji}</span>
                <span className="mt-1 text-sm font-extrabold">{tn(x.text)}</span>
              </span>
            ))}
          </div>
        ) : (
          <div className="py-3 text-center font-semibold text-slate-400">{t('tapCards')}</div>
        )}
        <div className="mt-4 flex gap-2">
          <Btn variant="primary" className="flex-1 !py-3 text-lg" disabled={!sentence.length} onClick={() => speak(sentenceText, lang)}>
            🔊 {t('speak')}
          </Btn>
          <Btn className="!py-3" disabled={!sentence.length} onClick={clear}>{t('clearAll')}</Btn>
        </div>
      </div>

      {/* Starters */}
      <div className="flex flex-wrap gap-2">
        {talkStarters.map((s) => (
          <button key={s.id} onClick={() => setStarter(starter?.id === s.id ? null : s)}
            className={`flex items-center gap-2 rounded-2xl px-4 py-2.5 font-extrabold shadow-sm ring-2 transition active:scale-95 ${
              starter?.id === s.id ? 'bg-brand-500 text-white ring-brand-500' : 'bg-white text-slate-700 ring-slate-200'}`}>
            <span className="text-xl">{s.emoji}</span> {tn(s.text)}
          </button>
        ))}
      </div>

      {/* Picture cards */}
      <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-5">
        {talkCards.map((c) => {
          const on = cards.some((x) => x.id === c.id);
          return (
            <button key={c.id} onClick={() => toggleCard(c)}
              className={`flex flex-col items-center gap-1 rounded-3xl px-2 py-3 shadow-sm ring-2 transition active:scale-95 ${
                on ? 'bg-sun-400/30 ring-sun-500' : 'bg-white ring-slate-100'}`}>
              <span className="text-4xl leading-none">{c.emoji}</span>
              <span className="text-xs font-extrabold text-slate-700">{tn(c.text)}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
