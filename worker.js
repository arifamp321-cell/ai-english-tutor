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
<title>Alex - Live AI Video Tutor</title>
<style>
  body { font-family: sans-serif; background: #090d16; color: white; display: flex; flex-direction: column; align-items: center; justify-content: space-between; height: 93vh; margin: 0; padding: 15px; text-align: center; }
  .frame { width: 230px; height: 270px; background: #1e293b; border-radius: 26px; border: 3px solid #38bdf8; position: relative; overflow: hidden; box-shadow: 0 8px 25px rgba(0,0,0,0.6); transition: box-shadow 0.2s; }
  .speaking { box-shadow: 0 0 30px #38bdf8; border-color: #22c55e; }
  .speaking img { animation: talk 0.35s infinite alternate ease-in-out; }
  @keyframes talk { from { transform: scale(1.0) translateY(0px); } to { transform: scale(1.03) translateY(-2px); } }
  img { width: 100%; height: 100%; object-fit: cover; object-position: center top; }
  .live { position: absolute; top: 12px; left: 12px; background: #ef4444; font-size: 11px; font-weight: bold; padding: 3px 9px; border-radius: 12px; z-index: 2; }
  .name-tag { position: absolute; bottom: 10px; left: 12px; background: rgba(0,0,0,0.65); font-size: 12px; padding: 3px 10px; border-radius: 10px; z-index: 2; }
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
    <img src="https://pexels.com" alt="Alex">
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
  const chat = document.getElementById("chat"), st = document.getElementById("status"), av = document.getElementById("av"), btn = document.getElementById("btn"), keyIn = document.getElementById("key");
  let active = false, speaking = false, hist = [];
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
      if (d.error) { st.innerText = "Error: " + d.error; chat.innerHTML = "<b>Error:</b> " + d.error; speak("Please check your API key."); return; }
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
    u.onstart = () => { av.classList.add("speaking"); st.innerText = "🗣️ Alex is speaking..."; };
    u.onend = () => { speaking = false; av.classList.remove("speaking"); if (active) setTimeout(listen, 300); };
    window.speechSynthesis.speak(u);
  }
</script>
</body>
</html>`;
    return new Response(html, { headers: { "Content-Type": "text/html;charset=UTF-8" } });
  }
};
