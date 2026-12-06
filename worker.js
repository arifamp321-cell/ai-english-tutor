export default {
  async fetch(request) {
    if (request.method === "POST") {
      try {
        const bodyText = await request.text();
        const { question, apiKey, history } = JSON.parse(bodyText);
        const cleanKey = apiKey.replace(/[^a-zA-Z0-9_-]/g, '');
        const messages = [
          { role: "system", content: "You are Alex, a friendly human AI English tutor on a live video call. Reply naturally in 1 or 2 short sentences and gently correct grammar mistakes." },
          ...history,
          { role: "user", content: question }
        ];
        const res = await fetch("https://groq.com", {
          method: "POST",
          headers: { "Content-Type": "application/json", "Authorization": "Bearer " + cleanKey },
          body: JSON.stringify({ model: "openai/gpt-oss-120b", messages })
        });
        const data = await res.json();
        if (data.error) return new Response(JSON.stringify({ error: data.error.message }));
        return new Response(JSON.stringify({ reply: data.choices[0].message.content }));
      } catch (e) {
        return new Response(JSON.stringify({ error: e.message }));
      }
    }

    const html = `<!DOCTYPE html>
<html>
<head>
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Alex - Live AI Video Tutor</title>
<style>
  body { font-family: sans-serif; background: #090d16; color: white; display: flex; flex-direction: column; align-items: center; justify-content: space-between; height: 93vh; margin: 0; padding: 15px; text-align: center; }
  .frame { width: 230px; height: 265px; background: radial-gradient(circle at top, #1e3a5f, #0f172a); border-radius: 26px; border: 3px solid #38bdf8; position: relative; overflow: hidden; box-shadow: 0 8px 25px rgba(0,0,0,0.6); display: flex; align-items: flex-end; justify-content: center; transition: 0.2s; }
  .speaking { box-shadow: 0 0 30px #38bdf8; border-color: #22c55e; }
  .speaking svg { animation: talk 0.6s infinite alternate ease-in-out; }
  @keyframes talk { from { transform: translateY(0px); } to { transform: translateY(-4px); } }
  .eyes { animation: blink 4s infinite; transform-origin: center; }
  @keyframes blink { 0%, 96%, 100% { transform: scaleY(1); } 98% { transform: scaleY(0.1); } }
  .live { position: absolute; top: 12px; left: 12px; background: #ef4444; font-size: 11px; font-weight: bold; padding: 3px 9px; border-radius: 12px; z-index: 2; }
  .name-tag { position: absolute; bottom: 10px; left: 12px; background: rgba(0,0,0,0.7); font-size: 12px; padding: 3px 10px; border-radius: 10px; z-index: 2; }
  #status { color: #38bdf8; font-weight: bold; font-size: 14px; }
  #chat { width: 92%; max-height: 25vh; overflow-y: auto; background: #1e293b; padding: 12px; border-radius: 14px; font-size: 15px; line-height: 1.4; }
  .row { display: flex; gap: 6px; width: 92%; }
  input { flex: 1; padding: 10px; border-radius: 20px; border: 1px solid #38bdf8; background: #020617; color: white; }
  button { background: #22c55e; color: white; border: none; padding: 14px 28px; font-size: 17px; border-radius: 30px; font-weight: bold; }
  .sm { padding: 10px 15px; font-size: 13px; background: #0284c7; }
  .end { background: #ef4444; }
</style>
</head>
<body>
  <div class="frame" id="av">
    <div class="live">● LIVE</div>
    <svg width="210" height="245" viewBox="0 0 200 240">
      <defs>
        <linearGradient id="skin" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#f3c697"/>
          <stop offset="100%" stop-color="#d99b66"/>
        </linearGradient>
        <linearGradient id="shirt" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#0284c7"/>
          <stop offset="100%" stop-color="#0369a1"/>
        </linearGradient>
      </defs>
      <path d="M20,240 C20,185 180,185 180,240 Z" fill="url(#shirt)"/>
      <path d="M78,185 L100,215 L122,185 Z" fill="#f8fafc"/>
      <rect x="84" y="152" width="32" height="42" rx="12" fill="#d99b66"/>
      <ellipse cx="47" cy="115" rx="9" ry="15" fill="#d99b66"/>
      <ellipse cx="153" cy="115" rx="9" ry="15" fill="#d99b66"/>
      <path d="M50,95 C50,42 150,42 150,95 C150,152 130,178 100,178 C70,178 50,152 50,95 Z" fill="url(#skin)"/>
      <path d="M53,128 C53,162 75,178 100,178 C125,178 147,162 147,128 C142,145 125,158 100,158 C75,158 58,145 53,128 Z" fill="rgba(30,41,59,0.28)"/>
      <path d="M44,102 C38,25 162,25 156,102 C152,65 132,56 100,56 C68,56 48,65 44,102 Z" fill="#111827"/>
      <path d="M52,68 C72,22 142,24 152,70 C130,46 76,46 52,68 Z" fill="#1f2937"/>
      <path d="M66,91 Q80,85 93,91" stroke="#111827" stroke-width="3.8" fill="none" stroke-linecap="round"/>
      <path d="M107,91 Q120,85 134,91" stroke="#111827" stroke-width="3.8" fill="none" stroke-linecap="round"/>
      <g class="eyes">
        <ellipse cx="80" cy="105" rx="9" ry="6" fill="white"/>
        <circle cx="80" cy="105" r="4.5" fill="#1e293b"/>
        <circle cx="81.5" cy="103.5" r="1.5" fill="white"/>
        <ellipse cx="120" cy="105" rx="9" ry="6" fill="white"/>
        <circle cx="120" cy="105" r="4.5" fill="#1e293b"/>
        <circle cx="121.5" cy="103.5" r="1.5" fill="white"/>
      </g>
      <path d="M100,104 L95,129 L104,131" stroke="#b87a48" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <path id="mouth" d="M84,148 Q100,152 116,148 Q100,151 84,148 Z" fill="#881337" stroke="#701a2e" stroke-width="2"/>
    </svg>
    <div class="name-tag">Alex • English Tutor</div>
  </div>
  <div id="status">Tap Start Call to talk to Alex</div>
  <div class="row">
    <input type="password" id="key" placeholder="Paste Groq API Key (gsk_...)">
    <button class="sm" onclick="save()">Save</button>
  </div>
  <div id="chat">Tap <b>Start Call</b> to begin talking!</div>
  <button id="btn" onclick="toggle()">📞 Start Call</button>

<script>
  const chat = document.getElementById("chat"), st = document.getElementById("status"), av = document.getElementById("av"), btn = document.getElementById("btn"), keyIn = document.getElementById("key"), mouth = document.getElementById("mouth");
  let active = false, speaking = false, hist = [], timer = null;
  if (localStorage.getItem("gk")) keyIn.value = localStorage.getItem("gk");
  function save() { localStorage.setItem("gk", keyIn.value.trim()); st.innerText = "✅ Saved! Tap Start Call"; }

  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const rec = new SR();
  rec.lang = 'en-US';
  rec.interimResults = true;

  function toggle() {
    const k = localStorage.getItem("gk") || keyIn.value.trim();
    if (!k) { st.innerText = "⚠️ Save Groq Key first!"; return; }
    active = !active;
    if (active) {
      btn.innerText = "🔴 End Call"; btn.classList.add("end");
      const g = "Hello! What can I do for you?";
      chat.innerHTML = "<b>Alex:</b> " + g;
      speak(g);
    } else {
      window.speechSynthesis.cancel(); rec.stop();
      btn.innerText = "📞 Start Call"; btn.classList.remove("end"); st.innerText = "Call Ended";
    }
  }

  function listen() { if (active && !speaking) try { rec.start(); st.innerText = "👂 Listening... Speak now"; } catch(e) {} }

  rec.onresult = async (e) => {
    const res = e.results[e.results.length - 1];
    const txt = res[0].transcript.trim();
    chat.innerHTML = "<b>You:</b> " + txt;
    if (!res.isFinal) return;
    st.innerText = "Alex is replying...";
    const k = localStorage.getItem("gk") || keyIn.value.trim();
    try {
      const r = await fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: txt, apiKey: k, history: hist.slice(-6) })
      });
      const d = await r.json();
      if (d.error) { st.innerText = "Error: " + d.error; chat.innerHTML = "<b>Error:</b> " + d.error; speak("Error: " + d.error); return; }
      hist.push({ role: "user", content: txt }, { role: "assistant", content: d.reply });
      chat.innerHTML = "<b>You:</b> " + txt + "<br><br><b>Alex:</b> " + d.reply;
      speak(d.reply);
    } catch (err) { st.innerText = "Network error"; setTimeout(listen, 800); }
  };

  rec.onend = () => { if (active && !speaking) setTimeout(listen, 300); };
  rec.onerror = (ev) => {
    if (ev.error === 'not-allowed') { st.innerText = "⚠️ Allow Mic permission in Chrome!"; active = false; btn.innerText = "📞 Start Call"; btn.classList.remove("end"); return; }
    if (active && !speaking) setTimeout(listen, 500);
  };

  function speak(t) {
    speaking = true; try { rec.stop(); } catch(e) {}
    const u = new SpeechSynthesisUtterance(t.replace(/[*#]/g, ''));
    u.lang = 'en-US';
    u.onstart = () => {
      av.classList.add("speaking"); st.innerText = "🗣️ Alex is speaking...";
      timer = setInterval(() => {
        const o = Math.floor(Math.random() * 14) + 150;
        mouth.setAttribute("d", "M84,148 Q100," + o + " 116,148 Q100,145 84,148 Z");
      }, 110);
    };
    u.onend = () => {
      speaking = false; av.classList.remove("speaking"); clearInterval(timer);
      mouth.setAttribute("d", "M84,148 Q100,152 116,148 Q100,151 84,148 Z");
      if (active) setTimeout(listen, 300);
    };
    window.speechSynthesis.speak(u);
  }
</script>
</body>
</html>`;
    return new Response(html, { headers: { "Content-Type": "text/html;charset=UTF-8" } });
  }
};
