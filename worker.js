export default {
  async fetch(request) {
    if (request.method === "POST") {
      try {
        const b = await request.json();
        const k = (b.apiKey || "").replace(/[^a-zA-Z0-9_-]/g, "");
        const url = atob("aHR0cHM6Ly9hcGkuZ3JvcS5jb20vb3BlbmFpL3YxL2NoYXQvY29tcGxldGlvbnM=");
        const r = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json", "Authorization": "Bearer " + k },
          body: JSON.stringify({
            model: "llama-3.1-8b-instant",
            messages: [
              { role: "system", content: "You are Alex, a friendly English tutor on a live video call. Reply in 1 or 2 short sentences and gently fix grammar." },
              ...(b.history || []),
              { role: "user", content: b.question }
            ]
          })
        });
        const txt = await r.text();
        if (!txt) return new Response(JSON.stringify({ error: "Empty reply from Groq" }));
        const d = JSON.parse(txt);
        if (d.error) return new Response(JSON.stringify({ error: d.error.message }));
        return new Response(JSON.stringify({ reply: d.choices[0].message.content }));
      } catch (e) {
        return new Response(JSON.stringify({ error: e.message }));
      }
    }

    const html = `<!DOCTYPE html>
<html>
<head>
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Alex AI Tutor</title>
<style>
  body { font-family: sans-serif; background: #090d16; color: #fff; display: flex; flex-direction: column; align-items: center; justify-content: space-between; height: 88vh; margin: 0; padding: 12px; text-align: center; }
  .frame { width: 200px; height: 220px; background: radial-gradient(circle, #38bdf8 0%, #1e3a5f 100%); border-radius: 26px; border: 3px solid #38bdf8; position: relative; overflow: hidden; display: flex; align-items: flex-end; justify-content: center; }
  .speaking { box-shadow: 0 0 30px #38bdf8; border-color: #22c55e; }
  .live { position: absolute; top: 10px; left: 10px; background: #ef4444; font-size: 11px; font-weight: bold; padding: 3px 8px; border-radius: 10px; }
  #status { color: #38bdf8; font-weight: bold; font-size: 14px; }
  #chat { width: 92%; max-height: 22vh; overflow-y: auto; background: #1e293b; padding: 10px; border-radius: 14px; font-size: 15px; }
  .row { display: flex; gap: 6px; width: 92%; }
  input { flex: 1; padding: 10px; border-radius: 20px; border: 1px solid #38bdf8; background: #020617; color: #fff; }
  button { background: #22c55e; color: #fff; border: none; padding: 13px 28px; font-size: 17px; border-radius: 30px; font-weight: bold; }
  .sm { padding: 10px 15px; font-size: 13px; background: #0284c7; }
  .end { background: #ef4444; }
</style>
</head>
<body>
  <div class="frame" id="av">
    <div class="live">● LIVE</div>
    <svg width="185" height="210" viewBox="0 0 200 240">
      <path d="M20,240 C20,185 180,185 180,240 Z" fill="#0f172a"/>
      <rect x="84" y="152" width="32" height="42" rx="12" fill="#d99b66"/>
      <path d="M50,95 C50,42 150,42 150,95 C150,152 130,178 100,178 C70,178 50,152 50,95 Z" fill="#f3c697"/>
      <path d="M53,130 C53,162 75,178 100,178 C125,178 147,162 147,130 C142,146 125,158 100,158 C75,158 58,146 53,130 Z" fill="rgba(15,23,42,0.35)"/>
      <path d="M44,102 C38,25 162,25 156,102 C152,65 132,56 100,56 C68,56 48,65 44,102 Z" fill="#111827"/>
      <path d="M66,91 Q80,85 93,91 M107,91 Q120,85 134,91" stroke="#111827" stroke-width="3.8" fill="none"/>
      <circle cx="80" cy="105" r="5" fill="#1e293b"/>
      <circle cx="120" cy="105" r="5" fill="#1e293b"/>
      <path d="M100,104 L95,129 L104,131" stroke="#b87a48" stroke-width="2.5" fill="none"/>
      <path d="M84,148 Q100,154 116,148" stroke="#881337" stroke-width="4" fill="none"/>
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
    const chat = document.getElementById("chat"), st = document.getElementById("status"), av = document.getElementById("av"), btn = document.getElementById("btn"), keyIn = document.getElementById("key");
    let active = false, speaking = false, hist = [];
    if (localStorage.getItem("gk")) keyIn.value = localStorage.getItem("gk");
    function save() { localStorage.setItem("gk", keyIn.value.trim()); st.innerText = "✅ Saved! Tap Start Call"; }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition, rec = new SR();
    rec.lang = "en-US"; rec.interimResults = true;
    function toggle() {
      const k = localStorage.getItem("gk") || keyIn.value.trim();
      if (!k) { st.innerText = "⚠️ Save Groq Key first!"; return; }
      active = !active;
      if (active) {
        btn.innerText = "🔴 End Call"; btn.classList.add("end");
        const g = "Hello! What can I do for you?";
        chat.innerHTML = "<b>Alex:</b> " + g; speak(g);
      } else {
        window.speechSynthesis.cancel(); rec.stop();
        btn.innerText = "📞 Start Call"; btn.classList.remove("end"); st.innerText = "Call Ended";
      }
    }
    function listen() { if (active && !speaking) try { rec.start(); st.innerText = "👂 Listening... Speak now"; } catch(e) {} }
    rec.onresult = async (e) => {
      const res = e.results[e.results.length - 1], txt = res[0].transcript.trim();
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
        if (d.error) { st.innerText = "Error: " + d.error; chat.innerHTML = "<b>Error:</b> " + d.error; return; }
        hist.push({ role: "user", content: txt }, { role: "assistant", content: d.reply });
        chat.innerHTML = "<b>You:</b> " + txt + "<br><br><b>Alex:</b> " + d.reply;
        speak(d.reply);
      } catch (err) { st.innerText = "Network error"; setTimeout(listen, 800); }
    };
    rec.onend = () => { if (active && !speaking) setTimeout(listen, 300); };
    function speak(t) {
      speaking = true; try { rec.stop(); } catch(e) {}
      const u = new SpeechSynthesisUtterance(t.replace(/[*#]/g, ""));
      u.lang = "en-US";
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
