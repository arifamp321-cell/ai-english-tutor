export default {
  async fetch(request) {
    if (request.method === "POST") {
      try {
        const fd = await request.formData();
        const k = (fd.get("apiKey") || "").replace(/[^a-zA-Z0-9_-]/g, "");
        const audio = fd.get("audio");
        const hist = JSON.parse(fd.get("history") || "[]");

        const sttForm = new FormData();
        sttForm.append("file", audio, "speech.webm");
        sttForm.append("model", "whisper-large-v3-turbo");
        sttForm.append("prompt", "Malayalam English conversation. Sukhamano entha vishesham?");

        const sttUrl = atob("aHR0cHM6Ly9hcGkuZ3JvcS5jb20vb3BlbmFpL3YxL2F1ZGlvL3RyYW5zY3JpcHRpb25z");
        const sttRes = await fetch(sttUrl, {
          method: "POST",
          headers: { "Authorization": "Bearer " + k },
          body: sttForm
        });
        const sttData = await sttRes.json();
        if (sttData.error) return new Response(JSON.stringify({ error: sttData.error.message }));
        const text = (sttData.text || "").trim();
        if (!text || text.length < 2) return new Response(JSON.stringify({ ignore: true }));

        const chatUrl = atob("aHR0cHM6Ly9hcGkuZ3JvcS5jb20vb3BlbmFpL3YxL2NoYXQvY29tcGxldGlvbnM=");
        const chatRes = await fetch(chatUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json", "Authorization": "Bearer " + k },
          body: JSON.stringify({
            model: "openai/gpt-oss-20b",
            messages: [
              { role: "system", content: "You are Jelka (Prof. Arun), a warm Kerala teacher. CRITICAL RULE: Detect if the user is speaking Malayalam (whether in Malayalam script OR Manglish like 'sugamano', 'entha', 'parayoo', 'malayalathil', 'ariyamo', 'engane'). If it is Malayalam or Manglish, reply 100% in natural, clear Malayalam Unicode script in 2 or 3 short sentences. Do NOT mix English words in English letters when replying in Malayalam. Reply in English ONLY if the user clearly speaks full English sentences." },
              ...hist,
              { role: "user", content: text }
            ]
          })
        });
        const chatData = await chatRes.json();
        if (chatData.error) return new Response(JSON.stringify({ error: chatData.error.message }));
        return new Response(JSON.stringify({ user: text, reply: chatData.choices[0].message.content }));
      } catch (e) {
        return new Response(JSON.stringify({ error: e.message }));
      }
    }

    const html = `<!DOCTYPE html>
<html>
<head>
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Jelka - Live Malayalam & English Teacher</title>
<style>
  * { box-sizing: border-box; user-select: none; }
  body { font-family: sans-serif; background: #000; color: #fff; margin: 0; padding: 0; height: 100vh; width: 100vw; overflow: hidden; display: flex; align-items: center; justify-content: center; }
  .room { width: 100%; height: 100%; position: relative; overflow: hidden; background: #fef3c7; }
  .body-anim { animation: stand 3.5s infinite ease-in-out; transform-origin: 180px 300px; }
  @keyframes stand { 0%, 100% { transform: scaleY(1); } 50% { transform: scaleY(1.008); } }
  .speaking .r-arm { animation: teach 0.85s infinite alternate ease-in-out; transform-origin: 152px 115px; }
  @keyframes teach { from { transform: rotate(0deg); } to { transform: rotate(16deg); } }
  .speaking .head { animation: nod 0.75s infinite alternate ease-in-out; transform-origin: 180px 92px; }
  @keyframes nod { from { transform: rotate(-1.5deg); } to { transform: rotate(1.5deg); } }
  .eyes { animation: blink 4.5s infinite; transform-origin: center; }
  @keyframes blink { 0%, 96%, 100% { transform: scaleY(1); } 98% { transform: scaleY(0.1); } }
  .key-btn { position: absolute; top: 14px; right: 14px; background: rgba(0,0,0,0.35); border: none; color: #fff; font-size: 16px; width: 34px; height: 34px; border-radius: 50%; z-index: 10; opacity: 0.5; }
  #keyBox { display: none; position: absolute; top: 55px; right: 14px; background: rgba(15,23,42,0.95); padding: 10px; border-radius: 14px; z-index: 20; gap: 6px; border: 1px solid #38bdf8; }
  #keyBox input { padding: 8px; border-radius: 10px; border: 1px solid #38bdf8; background: #020617; color: #fff; width: 190px; }
  #keyBox button { background: #22c55e; color: #fff; border: none; padding: 8px 12px; border-radius: 10px; font-weight: bold; }
  #tapOverlay { position: absolute; inset: 0; background: rgba(0,0,0,0.45); display: flex; align-items: center; justify-content: center; z-index: 15; }
  #tapOverlay span { background: rgba(15,23,42,0.85); padding: 14px 24px; border-radius: 30px; font-size: 15px; border: 1px solid rgba(255,255,255,0.2); }
</style>
</head>
<body onclick="boot()">
  <div class="room" id="av">
    <button class="key-btn" onclick="event.stopPropagation(); toggleKey()">K</button>
    <div id="keyBox" onclick="event.stopPropagation()">
      <input type="password" id="key" placeholder="Groq Key (gsk_...)">
      <button onclick="saveKey()">OK</button>
    </div>
    <div id="tapOverlay"><span>Tap screen once to start class</span></div>
    <svg width="100%" height="100%" viewBox="0 0 360 320" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#fde68a"/>
          <stop offset="100%" stop-color="#fcd34d"/>
        </linearGradient>
        <radialGradient id="skin" cx="45%" cy="35%" r="65%">
          <stop offset="0%" stop-color="#e0a978"/>
          <stop offset="100%" stop-color="#b57545"/>
        </radialGradient>
      </defs>
      <rect width="360" height="275" fill="url(#wall)"/>
      <rect x="0" y="275" width="360" height="45" fill="#78350f"/>
      <line x1="0" y1="275" x2="360" y2="275" stroke="#451a03" stroke-width="3"/>
      <rect x="14" y="30" width="66" height="110" rx="4" fill="#bae6fd" stroke="#78350f" stroke-width="4"/>
      <ellipse cx="47" cy="115" rx="26" ry="18" fill="#22c55e"/>
      <line x1="47" y1="30" x2="47" y2="140" stroke="#78350f" stroke-width="3"/>
      <line x1="14" y1="85" x2="80" y2="85" stroke="#78350f" stroke-width="3"/>
      <rect x="105" y="24" width="235" height="135" rx="6" fill="#064e3b" stroke="#92400e" stroke-width="6"/>
      <text x="222" y="55" fill="#ecfdf5" font-size="13" font-family="sans-serif" font-weight="bold" text-anchor="middle">Malayalam &amp; English Class</text>
      <line x1="135" y1="64" x2="310" y2="64" stroke="#6ee7b7" stroke-width="1.5"/>
      <text x="255" y="88" fill="#a7f3d0" font-size="11" font-family="sans-serif" text-anchor="middle">Speak in Malayalam or English</text>
      <text x="255" y="108" fill="#a7f3d0" font-size="11" font-family="sans-serif" text-anchor="middle">Full Malayalam Voice Fixed</text>
      <text x="255" y="128" fill="#a7f3d0" font-size="11" font-family="sans-serif" text-anchor="middle">Zero-Beep Live Mode</text>
      <rect x="275" y="205" width="75" height="72" fill="#92400e" stroke="#451a03" stroke-width="2"/>
      <rect x="270" y="200" width="85" height="7" fill="#b45309"/>
      <rect x="290" y="193" width="32" height="7" fill="#ef4444"/>
      <rect x="292" y="187" width="28" height="6" fill="#38bdf8"/>

      <g class="body-anim">
        <ellipse cx="166" cy="296" rx="12" ry="5" fill="#451a03"/>
        <ellipse cx="194" cy="296" rx="12" ry="5" fill="#451a03"/>
        <rect x="160" y="280" width="12" height="15" rx="4" fill="#c78350"/>
        <rect x="188" y="280" width="12" height="15" rx="4" fill="#c78350"/>
        <polygon points="154,182 206,182 210,283 150,283" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/>
        <line x1="182" y1="182" x2="182" y2="283" stroke="#e2e8f0" stroke-width="2"/>
        <rect x="150.5" y="271" width="59" height="6" fill="#d97706"/>
        <rect x="150.3" y="278" width="59.4" height="2" fill="#f59e0b"/>
        <rect x="154" y="180" width="52" height="5" fill="#92400e"/>
        <path d="M206,112 L218,162 L213,186" stroke="#ffffff" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        <circle cx="212" cy="190" r="6.5" fill="#c78350"/>
        <path d="M150,106 L210,106 L206,182 L154,182 Z" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/>
        <line x1="180" y1="112" x2="180" y2="182" stroke="#cbd5e1" stroke-width="1.5"/>
        <circle cx="180" cy="126" r="1.5" fill="#64748b"/>
        <circle cx="180" cy="144" r="1.5" fill="#64748b"/>
        <circle cx="180" cy="162" r="1.5" fill="#64748b"/>
        <rect x="188" y="126" width="13" height="15" rx="2" fill="none" stroke="#cbd5e1" stroke-width="1.2"/>
        <line x1="192" y1="122" x2="192" y2="132" stroke="#0284c7" stroke-width="2"/>
        <g class="r-arm">
          <path d="M153,112 L134,152 L152,166" stroke="#ffffff" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
          <circle cx="155" cy="167" r="6.5" fill="#c78350"/>
          <line x1="155" y1="167" x2="165" y2="158" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>
        </g>
        <g class="head">
          <rect x="172" y="92" width="16" height="16" rx="6" fill="#c78350"/>
          <polygon points="168,104 180,114 174,102" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1"/>
          <polygon points="192,104 180,114 186,102" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1"/>
          <ellipse cx="157" cy="74" rx="4" ry="7" fill="#c78350"/>
          <ellipse cx="203" cy="74" rx="4" ry="7" fill="#c78350"/>
          <path d="M159,64 C159,40 201,40 201,64 C201,88 192,99 180,99 C168,99 159,88 159,64 Z" fill="url(#skin)"/>
          <path d="M157,66 C154,32 206,32 203,66 C200,50 192,46 180,46 C168,46 160,50 157,66 Z" fill="#18181b"/>
          <path d="M166,62 Q171,59 176,62 M184,62 Q189,59 194,62" stroke="#18181b" stroke-width="2" fill="none" stroke-linecap="round"/>
          <g class="eyes">
            <ellipse cx="171" cy="68" rx="4.2" ry="2.8" fill="#fff"/>
