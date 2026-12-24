/* APP: screen पर सब कुछ दिखाना और buttons चलाना। */
const $ = id => document.getElementById(id);
let chats = Store.get('chats', []);
let memory = Store.get('memory', []);
let voiceOn = Store.get('voice', false);
let current = chats[0];

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}
const save = () => { Store.set('chats', chats.slice(0, 30)); Store.set('memory', memory); };

function newChat() {
  if (current && !current.messages.some(m => m.from === 'me')) return showChat();
  current = { id: Date.now(), messages: [{ from: 'bot', time: Date.now(), text: 'नमस्ते! मैं साथी हूँ 😊\nआप मुझसे Hindi या English में बात कर सकते हैं।' }] };
  chats.unshift(current);
  save();
  showChat();
}

function bubble(m) {
  const d = el('div', 'msg ' + (m.from === 'me' ? 'me' : 'bot'), m.text);
  d.append(el('small', '', new Date(m.time).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })));
  $('messages').append(d);
  $('messages').scrollTop = $('messages').scrollHeight;
}
function showChat() {
  $('messages').replaceChildren();
  current.messages.forEach(bubble);
  openView('chat');
}

function send(text) {
  text = text.trim();
  if (!text) return;
  const chat = current;
  const mine = { from: 'me', text, time: Date.now() };
  chat.messages.push(mine);
  bubble(mine);
  $('input').value = '';
  const answer = Brain.reply(text, memory);
  if (answer.memory) memory.push(answer.memory);
  save();
  $('status').textContent = 'साथी लिख रही है…';
  setTimeout(() => {
    const m = { from: 'bot', text: answer.text, time: Date.now() };
    chat.messages.push(m);
    save();
    $('status').textContent = 'आपकी AI साथी · Demo';
    if (chat === current) bubble(m);
    if (voiceOn) Voice.speak(m.text);
    $('avatar').classList.add('talking');
    setTimeout(() => $('avatar').classList.remove('talking'), 2000);
  }, 600);
}

function listItem(label, onOpen, onDelete) {
  const li = el('li');
  const open = el('button', 'open', label);
  open.onclick = onOpen;
  const del = el('button', 'del', '🗑️');
  del.setAttribute('aria-label', 'Delete');
  del.onclick = onDelete;
  li.append(open, del);
  return li;
}
function renderHistory() {
  $('historyList').replaceChildren(...chats.map(c => {
    const first = c.messages.find(m => m.from === 'me');
    const title = first ? first.text.slice(0, 40) : 'नई बातचीत';
    return listItem(title + ' · ' + new Date(c.id).toLocaleDateString('en-IN'),
      () => { current = c; showChat(); },
      () => {
        chats = chats.filter(x => x !== c);
        if (current === c) { current = chats[0]; if (!current) { newChat(); openView('history'); return; } showChat(); openView('history'); }
        save(); renderHistory();
      });
  }));
}
function renderMemory() {
  const items = memory.map((m, i) => listItem(m.text, null, () => { memory.splice(i, 1); save(); renderMemory(); }));
  if (!items.length) items.push(el('li', '', 'अभी कुछ याद नहीं है। Chat में लिखिए: "मेरा नाम … है"'));
  $('memList').replaceChildren(...items);
}

function openView(name) {
  ['chat', 'history', 'memory'].forEach(v => $('view-' + v).hidden = v !== name);
  document.querySelectorAll('nav button').forEach(b => b.classList.toggle('on', b.dataset.view === name));
  if (name === 'history') renderHistory();
  if (name === 'memory') renderMemory();
  if (name === 'chat') $('messages').scrollTop = $('messages').scrollHeight;
}

function showPhoto() {
  const data = Store.get('photo', null);
  const ok = typeof data === 'string' && data.startsWith('data:image/');
  if (ok) $('photo').src = data;
  $('photo').hidden = !ok;
  $('avatar').querySelector('svg').style.display = ok ? 'none' : '';
}
function showVoice() {
  $('voiceBtn').textContent = voiceOn ? '🔊 आवाज़' : '🔇 आवाज़';
  $('voiceBtn').setAttribute('aria-pressed', voiceOn);
}
const note = text => { $('micNote').textContent = text; $('micNote').hidden = !text; };

/* ---- Buttons ---- */
$('form').onsubmit = e => { e.preventDefault(); send($('input').value); };
document.querySelectorAll('nav button').forEach(b => b.onclick = () => openView(b.dataset.view));
['नमस्ते 👋', 'How are you?', 'एक joke सुनाओ', 'आज मन उदास है', 'क्या याद है?'].forEach(q => {
  const b = el('button', '', q);
  b.onclick = () => send(q);
  $('quick').append(b);
});
$('micBtn').onclick = () => {
  note('');
  Voice.listen({
    onText: t => { $('input').value = t; },
    onState: on => $('micBtn').classList.toggle('rec', on),
    onFail: () => note('यहाँ mic नहीं चल पाया। अपने keyboard (Gboard) का 🎤 button दबाकर बोलिए।')
  });
};
$('voiceBtn').onclick = () => {
  voiceOn = !voiceOn;
  Store.set('voice', voiceOn);
  showVoice();
  if (voiceOn) { if (!Voice.speak('नमस्ते')) note('इस जगह आवाज़ support नहीं है।'); }
  else Voice.stop();
};
$('newChat').onclick = newChat;
$('memForm').onsubmit = e => {
  e.preventDefault();
  const text = $('memInput').value.trim();
  if (!text) return;
  memory.push({ type: 'note', text });
  $('memInput').value = '';
  save(); renderMemory();
};
$('photoInput').onchange = e => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      const size = Math.min(img.width, img.height), c = el('canvas');
      c.width = c.height = 320;
      c.getContext('2d').drawImage(img, (img.width - size) / 2, (img.height - size) / 2, size, size, 0, 0, 320, 320);
      Store.set('photo', c.toDataURL('image/jpeg', 0.85));
      showPhoto();
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
};
$('resetPhoto').onclick = () => { Store.set('photo', null); showPhoto(); };
let confirmClear = false;
$('clearAll').onclick = () => {
  if (!confirmClear) { confirmClear = true; $('clearAll').textContent = 'पक्का? दोबारा दबाइए'; return; }
  Store.clear();
  chats = []; memory = []; current = null; voiceOn = false; confirmClear = false;
  $('clearAll').textContent = 'सारा data मिटाएँ';
  showPhoto(); showVoice(); newChat();
};

/* ---- Start ---- */
showPhoto();
showVoice();
if (current) showChat(); else newChat();
