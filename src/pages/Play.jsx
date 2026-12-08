import { useEffect, useState } from 'react';
import { useI18n } from '../lib/i18n.jsx';
import Stories from './Stories.jsx';
import Games from './Games.jsx';
import Talk from './Talk.jsx';

// Play tab (Module 2): interactive stories, learning games and talk cards —
// the three big sections from the home page, one tap away.
const SECTIONS = [
  { id: 'stories', icon: '📖', label: 'secStories', View: Stories },
  { id: 'games', icon: '🎮', label: 'secGames', View: Games },
  { id: 'talk', icon: '💬', label: 'secTalk', View: Talk },
];

export default function Play({ section }) {
  const { t } = useI18n();
  const [sec, setSec] = useState(section || 'stories');
  useEffect(() => { if (section) setSec(section); }, [section]);
  const { View } = SECTIONS.find((s) => s.id === sec);

  return (
    <div>
      <h2 className="mb-3 text-xl font-extrabold">{t('playTitle')}</h2>
      <div className="no-scrollbar -mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {SECTIONS.map((s) => (
          <button key={s.id} onClick={() => setSec(s.id)}
            className={`whitespace-nowrap rounded-full px-4 py-2 font-extrabold shadow-sm transition active:scale-95 ${
              sec === s.id ? 'bg-brand-500 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200'}`}>
            {s.icon} {t(s.label)}
          </button>
        ))}
      </div>
      <View key={sec} />
    </div>
  );
}
