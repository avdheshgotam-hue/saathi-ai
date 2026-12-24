/* VOICE: बोलकर लिखना (mic) और जवाब सुनना। APK में इन्हें native plugin से बदलेंगे। */
const Voice = (() => {
  const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
  let rec = null;

  function listen({ onText, onState, onFail }) {
    if (rec) { rec.stop(); return; }
    if (!Rec) return onFail();
    try {
      rec = new Rec();
      rec.lang = 'hi-IN';
      rec.onresult = e => onText(e.results[0][0].transcript);
      rec.onerror = () => onFail();
      rec.onend = () => { rec = null; onState(false); };
      rec.start();
      onState(true);
    } catch (e) { rec = null; onFail(); }
  }

  function speak(text) {
    if (!window.speechSynthesis) return false;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/\p{Extended_Pictographic}/gu, ''));
    u.lang = /[\u0900-\u097F]/.test(text) ? 'hi-IN' : 'en-IN';
    speechSynthesis.speak(u);
    return true;
  }
  const stop = () => window.speechSynthesis?.cancel();
  return { listen, speak, stop };
})();
