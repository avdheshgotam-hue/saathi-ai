/* DATA: सारा save/load यहीं है। APK बनाते समय सिर्फ़ यही file बदलनी पड़ सकती है। */
const Store = {
  get(key, fallback) {
    try { return JSON.parse(localStorage.getItem('saathi.' + key)) ?? fallback; }
    catch (e) { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem('saathi.' + key, JSON.stringify(value)); return true; }
    catch (e) { return false; }
  },
  clear() {
    try { ['chats','memory','photo','voice'].forEach(k => localStorage.removeItem('saathi.' + k)); }
    catch (e) {}
  }
};
