// Device text-to-speech for stories, games and talk cards.
// Returns false when the device has no speech synthesis at all.
export function speak(text, lang) {
  try {
    const synth = window.speechSynthesis;
    if (!synth || !text) return false;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang === 'ar' ? 'ar-EG' : 'en-US';
    u.rate = 0.95;
    const voices = synth.getVoices ? synth.getVoices() : [];
    const v = voices.find((x) => x.lang && x.lang.toLowerCase().startsWith(lang === 'ar' ? 'ar' : 'en'));
    if (v) u.voice = v;
    // Android WebView drops an utterance spoken in the same tick as cancel().
    setTimeout(() => { try { synth.speak(u); } catch { /* no voice */ } }, 60);
    return true;
  } catch {
    return false;
  }
}
