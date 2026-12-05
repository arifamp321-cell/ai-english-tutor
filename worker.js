export default {
  async fetch(request) {
    if (request.method === "POST") {
      try {
        const { question, apiKey, history } = await request.json();
        const messages = [
          { role: "system", content: "You are Alex, a friendly human AI English tutor on a live video call. Reply naturally in 1 or 2 short sentences and gently correct grammar mistakes." },
          ...history,
          { role: "user", content: question }
        ];
        const res = await fetch("https://groq.com", {
          method: "POST",
          headers: { "Content-Type": "application/json", "Authorization": "Bearer " + apiKey },
          body: JSON.stringify({ model: "llama-3.3-70b-versatile", messages })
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
<title>Alex - Live AI Tutor</title>
<style>
  body { font-family: sans-serif; background: #0f172a; color: white; display: flex; flex-direction: column; align-items: center; justify-content: space-between; height: 93vh; margin: 0; padding: 15px; text-align: center; }
  .frame { width: 210px; height: 240px; background: #1e293b; border-radius: 25px; border: 3px solid #38bdf8; display: flex; align-items: center; justify-content: center; position: relative; }
  .live { position: absolute; top: 10px; left: 10px; background: #ef4444; font-size: 11px; font-weight: bold; padding: 2px 8px; border-radius: 10px; }
  .speaking svg { animation: bob 1s infinite alternate; }
  @keyframes bob { to { transform: translateY(-4px); } }
  .eyes { animation: blink 4s infinite; transform-origin: center; }
  @keyframes blink { 0%, 96%, 100% { transform: scaleY(1); } 98% { transform: scaleY(0.1); } }
  #status { color: #38bdf8; font-weight: bold; font-size: 14px; }
  #chat { width: 92%; max-height: 28vh; overflow-y: auto; background: #1e293b; padding: 12px; border-radius: 14px; font-size: 15px; }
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
    <svg width="180" height="210" viewBox="0 0 200 240">
      <path d="M30,240 C30,190 170,190 170,240 Z" fill="#0284c7"/>
      <rect x="85" y="155" width="30" height="40" rx="10" fill="#e0ac69"/>
      <path d="M50,95 C50,45 150,45 150,95 C150,150 130,175 100,175 C70,175 50,150 50,95 Z" fill="#f1c27d"/>
      <path d="M45,100 C40,30 160,30 155,100 C150,65 130,58 100,58 C70,58 50,65 45,100 Z" fill="#0f172a"/>
      <path d="M55,65 C75,35 135,35 148,68 C130,50 75,50 55,65 Z" fill="#1e293b"/>
      <path d="M68,92 Q80,86 92,92" stroke="#0f172a" stroke-width="3" fill="none"/>
      <path d="M108,92 Q120,86 132,92" stroke="#0f172a" stroke-width="3" fill="none"/>
      <g class="eyes">
        <circle cx="80" cy="105" r="7" fill="white"/><circle cx="80" cy="105" r="4" fill="#0f172a"/>
        <circle cx="120" cy="105" r="7" fill="white"/><circle cx="120" cy="105" r="4" fill="#0f172a"/>
      </g>
      <path d="M100,105 L96,128 L104,130" stroke="#c68642" stroke-width="2.5" fill="none"/>
      <path id="mouth" d="M84,146 Q100,150 116,146 Q100,150 84,146 Z" fill="#991b1b" stroke="#7f1d1d" stroke-width="2"/>
    </svg>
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
  if (!SR) st.innerText = "⚠️ Voice not supported in this browser";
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
      const r = await fetch("/", { method: "POST", body: JSON.stringify({ question: txt, apiKey: k, history: hist.slice(-6) }) });
      const d = await r.json();
      if (d.error) { st.innerText = d.error; speak("Connection error."); return; }
      hist.push({ role: "user", content: txt }, { role: "assistant", content: d.reply });
      chat.innerHTML = "<b>You:</b> " + txt + "<br><br><b>Alex:</b> " + d.reply;
      speak(d.reply);
    } catch (err) { st.innerText = "Network error"; setTimeout(listen, 800); }
  };

  rec.onend = () => { if (active && !speaking) setTimeout(listen, 300); };
  rec.onerror = (ev) => {
    if (ev.error === 'not-allowed') { st.innerText = "⚠️ Allow Mic permission in Chrome!"; active = false; return; }
    if (active && !speaking) setTimeout(listen, 500);
  };

  function speak(t) {
    speaking = true; try { rec.stop(); } catch(e) {}
    const u = new SpeechSynthesisUtterance(t.replace(/[*#]/g, ''));
    u.lang = 'en-US';
    u.onstart = () => {
      av.classList.add("speaking"); st.innerText = "🗣️ Alex is speaking...";
      timer = setInterval(() => {
        const o = Math.floor(Math.random() * 14) + 148;
        mouth.setAttribute("d", "M84,146 Q100," + o + " 116,146 Q100,143 84,146 Z");
      }, 110);
    };
    u.onend = () => {
      speaking = false; av.classList.remove("speaking"); clearInterval(timer);
      mouth.setAttribute("d", "M84,146 Q100,152 116,146 Q100,150 84,146 Z");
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
