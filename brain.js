/* BRAIN: साथी के जवाब। ये simple rules हैं, असली AI नहीं।
   बाद में असली AI जोड़ने के लिए सिर्फ़ Brain.reply() को बदलना होगा। */
const Brain = (() => {
  const pick = list => list[Math.floor(Math.random() * list.length)];
  const hinglish = /\b(main|mera|meri|mujhe|hai|hoon|hu|kya|kaise|kaisi|nahi|tum|aap|accha|acha|yaar|bahut|namaste|raha|rahi)\b/i;
  const isHindi = t => /[\u0900-\u097F]/.test(t) || hinglish.test(t);

  const crisis = /suicide|kill myself|end my life|want to die|self.?harm|hurt myself|आत्महत्या|खुदकुशी|मरना चाहत|जीना नहीं|खुद को नुकसान|marna chaht|mar jaana|jeena nahi|khudkushi|aatmahatya/i;

  const clean = s => s.replace(/[.!।?]+$/, '').trim();

  // बात में से याद रखने लायक चीज़ निकालना
  function findMemory(t) {
    let m;
    if (/\?|क्या|\bkya\b|\bwhat\b/i.test(t)) return null;
    if ((m = t.match(/(?:my name is|mera naam|मेरा नाम)\s+(.+?)(?:\s+(?:है|hai|he))?[.!।]*$/i))) return { type: 'name', text: 'नाम: ' + clean(m[1]) };
    if ((m = t.match(/(?:remember that|remember|yaad rakhna|yaad rakho|याद रखना|याद रखो)\s*(?:ki|कि)?\s+(.+)/i))) return { type: 'note', text: clean(m[1]) };
    if (/नहीं|\bnahi\b/i.test(t)) return null;
    if ((m = t.match(/(?:\bi (?:really )?(?:like|love))\s+(.+)/i) || t.match(/(?:मुझे|mujhe)\s+(.+?)\s+(?:पसंद|pasand)/i))) return { type: 'like', text: 'पसंद: ' + clean(m[1]) };
    return null;
  }

  const topics = [
    { re: /(my name|mera naam|मेरा नाम).*(what|kya|क्या)|what.*my name/i, recall: 'name' },
    { re: /what.*(remember|know about me)|kya yaad|क्या याद/i, recall: 'all' },
    { re: /\b(hi|hello|hey|namaste|hii+)\b|नमस्ते|हेलो|हाय/i,
      hi: ['नमस्ते! 😊 आज आपका दिन कैसा रहा?', 'हाय! आपसे बात करके अच्छा लगा। क्या चल रहा है?'],
      en: ['Hi there! 😊 How has your day been?', 'Hello! It is good to hear from you. What is on your mind?'] },
    { re: /how are you|kaise ho|kaisi ho|कैसी हो|कैसे हो/i,
      hi: ['मैं अच्छी हूँ, पूछने के लिए शुक्रिया! 💜 आप कैसे हैं?'], en: ['I am doing well, thanks for asking! 💜 How are you?'] },
    { re: /sad|lonely|upset|stress|anxious|worried|tired|उदास|अकेल|परेशान|थक|टेंशन|udaas|udas|akela|akeli|pareshan|thak|tension/i,
      hi: ['सुनकर बुरा लगा। मैं सुन रही हूँ, क्या हुआ? 💜', 'ये भारी लग रहा होगा। थोड़ा बताइए, किस बात ने ज़्यादा परेशान किया?'],
      en: ['I am sorry it feels this way. I am listening. What happened? 💜', 'That sounds heavy. What has been bothering you the most?'] },
    { re: /happy|great|awesome|excited|खुश|मज़ा|अच्छा दिन|khush|maza/i,
      hi: ['वाह, ये सुनकर मुझे भी अच्छा लगा! 🎉 क्या हुआ?'], en: ['That is lovely to hear! 🎉 What happened?'] },
    { re: /joke|चुटकुला|chutkula/i,
      hi: ['टीचर: सबसे ज़्यादा नशा किसमें है?\nपप्पू: किताब में! खोलते ही नींद आ जाती है 😄'],
      en: ['Why did the phone wear glasses? It lost all its contacts 😄'] },
    { re: /who are you|your name|कौन हो|तुम्हारा नाम|kaun ho/i,
      hi: ['मैं साथी हूँ, आपकी AI companion। मैं इंसान नहीं हूँ, पर बातें सुनने के लिए हाज़िर हूँ 😊'],
      en: ['I am Saathi, your AI companion. I am not a human, but I am happy to listen 😊'] },
    { re: /bye|good ?night|अलविदा|शुभ रात्रि|फिर मिलेंगे/i,
      hi: ['अपना ध्यान रखिए। फिर बात करेंगे 🌙'], en: ['Take care. Talk again soon 🌙'] },
    { re: /thank|धन्यवाद|शुक्रिया|shukriya|dhanyavad/i,
      hi: ['आपका स्वागत है! 💜'], en: ['You are very welcome! 💜'] }
  ];

  function reply(text, memory) {
    const lang = isHindi(text) ? 'hi' : 'en';

    if (crisis.test(text)) return { text: lang === 'hi'
      ? 'मुझे आपकी चिंता है। आप अकेले नहीं हैं। अभी Tele-MANAS को 14416 पर call कीजिए (free, 24 घंटे)। तुरंत खतरा हो तो 112 पर call कीजिए। किसी भरोसेमंद इंसान को अभी अपने पास बुलाइए। क्या आप अभी सुरक्षित हैं?'
      : 'I am concerned about you, and you are not alone. Please call Tele-MANAS on 14416 now (free, 24 hours). In immediate danger, call 112. Ask someone you trust to be with you. Are you safe right now?' };

    const found = findMemory(text);
    if (found) return { memory: found, text: (lang === 'hi' ? 'ठीक है, मैंने याद रख लिया 💜\n' : 'Got it, I will remember that 💜\n') + found.text };

    const topic = topics.find(x => x.re.test(text));
    if (topic?.recall) {
      const items = topic.recall === 'name' ? memory.filter(x => x.type === 'name').slice(-1) : memory;
      if (!items.length) return { text: lang === 'hi' ? 'अभी मुझे ये पता नहीं। आप बताएँगे?' : 'I do not know that yet. Will you tell me?' };
      return { text: (lang === 'hi' ? 'मुझे याद है:\n' : 'Here is what I remember:\n') + items.map(x => '• ' + x.text).join('\n') };
    }
    if (topic) return { text: pick(topic[lang]) };

    return { text: pick(lang === 'hi'
      ? ['अच्छा… इसके बारे में और बताइए।', 'मैं सुन रही हूँ 😊 फिर क्या हुआ?', 'ये demo version है, इसलिए मैं हर बात पूरी नहीं समझती। आप इसके बारे में कैसा महसूस करते हैं?']
      : ['I see… tell me more.', 'I am listening 😊 What happened next?', 'I am a demo version, so I do not understand everything yet. How do you feel about it?']) };
  }
  return { reply, isHindi };
})();
