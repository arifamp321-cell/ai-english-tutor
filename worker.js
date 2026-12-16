export default {
  async fetch(request) {
    if (request.method === "POST") {
      try {
        const fd = await request.formData();
        const k = (fd.get("apiKey") || "").replace(/[^a-zA-Z0-9_-]/g, "");
        const audio = fd.get("audio");
        const hist = JSON.parse(fd.get("history") || "[]");

        const sf = new FormData();
        sf.append("file", audio, "s.webm");
        sf.append("model", "whisper-large-v3-turbo");
        sf.append("prompt", "Malayalam and English bilingual conversation. സുഖമാണോ, എന്താ വിശേഷം?");

        const apiBase = "https://api.groq" + ".com/openai/v1";

        const sr = await fetch(apiBase + "/audio/transcriptions", {
          method: "POST",
          headers: { "Authorization": "Bearer " + k },
          body: sf
        });
        const sd = await sr.json();
        if (sd.error) return new Response(JSON.stringify({ error: sd.error.message }));

        const text = (sd.text || "").trim();
        if (!text || text.length < 2) return new Response(JSON.stringify({ ignore: true }));

        const cr = await fetch(apiBase + "/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer " + k
          },
          body: JSON.stringify({
            model: "openai/gpt-oss-120b",
            messages: [
              {
                role: "system",
                content: "You are Alex, a friendly bilingual close friend from Kerala helping the user learn spoken English. Always respond in BOTH Malayalam (using Malayalam script) and English naturally. For example, explain or chat warmly in Malayalam first, and then give the natural English sentence to practice. Keep responses short (2-3 sentences total) like a real phone conversation. Do not use emojis or markdown."
              },
              ...hist.slice(-6),
              { role: "user", content: text }
            ]
          })
        });
        const cd = await cr.json();
        if (cd.error) return new Response(JSON.stringify({ error: cd.error.message }));

        return new Response(JSON.stringify({
          user: text,
          reply: cd.choices[0].message.content
        }));
      } catch (e) {
        return new Response(JSON.stringify({ error: e.message }));
      }
    }

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Alex - AI English & Malayalam Friend</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; font-family: system-ui, -apple-system, sans-serif; }
  body { background: #0b0f19; color: #fff; min-height: 100dvh; display: flex; flex-direction: column; align-items: center; justify-content: space-between; padding: 16px; }
  .header { width: 100%; display: flex; justify-content: space-between; align-items: center; max-width: 450px; }
  .live-badge { background: rgba(16, 185, 129, 0.2); border: 1px solid #10b981; color: #34d399; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: bold; display: flex; align-items: center; gap: 6px; }
  .dot { width: 8px; height: 8px; background: #10b981; border-radius: 50%; animation: pulse 1.5s infinite; }
  @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.3; } }
  .key-btn { background: #1e293b; border: 1px solid #334155; color: #94a3b8; padding: 6px 12px; border-radius: 8px; font-size: 12px; cursor: pointer; }
  .key-box { display: none; position: fixed; top: 65px; background: #1e293b; padding: 14px; border-radius: 12px; border: 1px solid #3b82f6; z-index: 100; gap: 8px; box-shadow: 0 10px 25px rgba(0,0,0,0.5); }
  .key-box.show { display: flex; }
  .key-box input { background: #0f172a; border: 1px solid #334155; color: #fff; padding: 8px 12px; border-radius: 8px; outline: none; width: 190px; }
  .key-box button { background: #3b82f6; color: #fff; border: none; padding: 8px 14px; border-radius: 8px; font-weight: bold; cursor: pointer; }
  #canvas-box { width: 230px; height: 230px; border-radius: 28px; overflow: hidden; border: 3px solid #1e293b; box-shadow: 0 15px 35px rgba(0,0,0,0.6); background: linear-gradient(180deg, #1e293b 0%, #0f172a 100%); transition: border-color 0.3s; display: flex; align-items: center; justify-content: center; }
  #canvas-box.speaking { border-color: #3b82f6; box-shadow: 0 0 25px rgba(59, 130, 246, 0.5); }
  #canvas-box.listening { border-color: #10b981; box-shadow: 0 0 25px rgba(16, 185, 129, 0.4); }
  .captions { width: 100%; max-width: 450px; min-height: 85px; background: #111827; border: 1px solid #1f2937; border-radius: 14px; padding: 12px; text-align: center; display: flex; flex-direction: column; justify-content: center; gap: 4px; }
  .user-text { font-size: 12px; color: #9ca3af; font-style: italic; }
  .ai-text { font-size: 14px; color: #f3f4f6; line-height: 1.5; font-weight: 500; }
  .controls { width: 100%; max-width: 450px; display: flex; flex-direction: column; align-items: center; gap: 8px; }
  .status { font-size: 12px; color: #94a3b8; }
  .call-btn { width: 100%; padding: 14px; border-radius: 14px; border: none; font-size: 16px; font-weight: bold; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px; transition: 0.2s; background: #10b981; color: #fff; }
  .call-btn.active { background: #ef4444; }
</style>
</head>
<body>
  <div class="header">
    <div class="live-badge"><div class="dot"></div> ALEX • ML & EN</div>
    <button class="key-btn" onclick="toggleKey()">⚙️ API Key</button>
  </div>
  <div class="key-box" id="keyBox">
    <input type="password" id="apiKey" placeholder="gsk_...">
    <button onclick="saveKey()">Save</button>
  </div>
  <div id="canvas-box">
    <canvas id="faceCanvas" width="230" height="230"></canvas>
  </div>
  <div class="captions">
    <div class="user-text" id="userText">Start Call അമർത്തി മലയാളത്തിലോ ഇംഗ്ലീഷിലോ സംസാരിക്കൂ</div>
    <div class="ai-text" id="aiText">Ready to speak Malayalam & English with you!</div>
  </div>
  <div class="controls">
    <div class="status" id="status">Disconnected</div>
    <button class="call-btn" id="callBtn" onclick="toggleCall()">📞 Start Call</button>
  </div>
<script>
  const box = document.getElementById('canvas-box');
  const canvas = document.getElementById('faceCanvas');
  const ctx = canvas.getContext('2d');
  let isTalking = false;
  let frame = 0;

  function drawHuman() {
    frame++;
    ctx.clearRect(0, 0, 230, 230);
    const breath = Math.sin(frame * 0.05) * 2;
    const headTilt = isTalking ? Math.sin(frame * 0.12) * 0.03 : Math.sin(frame * 0.03) * 0.015;

    ctx.save();
    ctx.translate(115, 125 + breath);
    ctx.rotate(headTilt);

    ctx.fillStyle = '#1d4ed8';
    ctx.beginPath();
    ctx.ellipse(0, 100, 82, 44, 0, Math.PI, 0);
    ctx.fill();

    ctx.fillStyle = '#d99b66';
    ctx.fillRect(-17, 42, 34, 38);

    ctx.fillStyle = '#e0a977';
    ctx.beginPath(); ctx.ellipse(-50, 5, 8, 14, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(50, 5, 8, 14, 0, 0, Math.PI * 2); ctx.fill();

    const faceGrad = ctx.createRadialGradient(-10, -10, 10, 0, 0, 62);
    faceGrad.addColorStop(0, '#f3c194');
    faceGrad.addColorStop(1, '#d49562');
    ctx.fillStyle = faceGrad;
    ctx.beginPath();
    ctx.ellipse(0, 0, 50, 64, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#18181b';
    ctx.beginPath();
    ctx.ellipse(0, -36, 53, 33, 0, Math.PI, 0);
    ctx.quadraticCurveTo(54, -18, 50, -5);
    ctx.quadraticCurveTo(28, -33, 0, -30);
    ctx.quadraticCurveTo(-28, -33, -50, -5);
    ctx.quadraticCurveTo(-54, -18, -53, -36);
    ctx.fill();

    const browRaise = isTalking ? Math.abs(Math.sin(frame * 0.15)) * 2.5 : 0;
    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-30, -15 - browRaise); ctx.quadraticCurveTo(-19, -20 - browRaise, -9, -15 - browRaise); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(9, -15 - browRaise); ctx.quadraticCurveTo(19, -20 - browRaise, 30, -15 - browRaise); ctx.stroke();

    const isBlinking = (frame % 160) < 6;
    [-20, 20].forEach(ex => {
      if (isBlinking) {
        ctx.strokeStyle = '#5c3a21';
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(ex - 8, -4); ctx.lineTo(ex + 8, -4); ctx.stroke();
      } else {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.ellipse(ex, -4, 8.5, 5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#27272a';
        ctx.beginPath(); ctx.arc(ex, -4, 3.8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(ex - 1.5, -5.2, 1.2, 0, Math.PI * 2); ctx.fill();
      }
    });

    ctx.strokeStyle = '#b87a48';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.lineTo(-3, 13);
    ctx.quadraticCurveTo(0, 16, 5, 13);
    ctx.stroke();

    const mouthOpen = isTalking ? (Math.abs(Math.sin(frame * 0.35)) * 9.5 + 2) : 1.5;
    ctx.fillStyle = '#7f1d1d';
    ctx.beginPath();
    ctx.ellipse(0, 32, 14, mouthOpen, 0, 0, Math.PI * 2);
    ctx.fill();

    if (isTalking && mouthOpen > 5) {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(-9, 32 - mouthOpen + 1, 18, 3.2);
    }

    ctx.strokeStyle = '#991b1b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 32, 14, mouthOpen, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
    requestAnimationFrame(drawHuman);
  }
  drawHuman();

  let isCalling = false;
  let mediaRecorder;
  let audioChunks = [];
  let history = [];
  let audioCtx, analyser, stream;

  const keyInput = document.getElementById('apiKey');
  keyInput.value = localStorage.getItem('groq_key') || '';

  function toggleKey() {
    document.getElementById('keyBox').classList.toggle('show');
  }

  function saveKey() {
    localStorage.setItem('groq_key', keyInput.value.trim());
    document.getElementById('keyBox').classList.remove('show');
    alert('API Key Saved!');
  }

  async function toggleCall() {
    if (!keyInput.value.trim()) {
      toggleKey();
      return alert('Please enter your Groq API Key first!');
    }
    if (isCalling) {
      endCall();
    } else {
      startCall();
    }
  }

  async function startCall() {
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      isCalling = true;
      const btn = document.getElementById('callBtn');
      btn.classList.add('active');
      btn.innerHTML = '🛑 End Call';
      speakBilingual("നമസ്കാരം! നമുക്ക് മലയാളത്തിലും ഇംഗ്ലീഷിലും സംസാരിച്ചു തുടങ്ങാം. How are you doing today?", () => {
        if (isCalling) startListening();
      });
    } catch (err) {
      alert('Microphone permission denied! Please allow mic access.');
    }
  }

  function endCall() {
    isCalling = false;
    isTalking = false;
    window.speechSynthesis.cancel();
    if (mediaRecorder && mediaRecorder.state !== 'inactive') mediaRecorder.stop();
    if (stream) stream.getTracks().forEach(t => t.stop());
    const btn = document.getElementById('callBtn');
    btn.classList.remove('active');
    btn.innerHTML = '📞 Start Call';
    box.className = '';
    document.getElementById('status').innerText = 'Call Ended';
  }

  function startListening() {
    if (!isCalling) return;
    isTalking = false;
    box.className = 'listening';
    document.getElementById('status').innerText = 'Listening... മലയാളത്തിലോ ഇംഗ്ലീഷിലോ പറയൂ';
    audioChunks = [];
    mediaRecorder = new MediaRecorder(stream);
    mediaRecorder.ondataavailable = e => { if (e.data.size > 0) audioChunks.push(e.data); };
    mediaRecorder.onstop = processAudio;
    mediaRecorder.start();

    audioCtx = new AudioContext();
    const source = audioCtx.createMediaStreamSource(stream);
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 512;
    source.connect(analyser);

    const data = new Uint8Array(analyser.frequencyBinCount);
    let spoke = false;
    let silenceStart = Date.now();

    function detectSilence() {
      if (!isCalling || mediaRecorder.state !== 'recording') return;
      analyser.getByteFrequencyData(data);
      const volume = data.reduce((a, b) => a + b) / data.length;
      if (volume > 15) {
        spoke = true;
        silenceStart = Date.now();
      } else if (spoke && Date.now() - silenceStart > 1600) {
        mediaRecorder.stop();
        audioCtx.close();
        return;
      }
      requestAnimationFrame(detectSilence);
    }
    detectSilence();
  }

  async function processAudio() {
    if (!isCalling) return;
    box.className = '';
    document.getElementById('status').innerText = 'Alex is thinking...';
    const blob = new Blob(audioChunks, { type: 'audio/webm' });
    const fd = new FormData();
    fd.append('audio', blob);
    fd.append('apiKey', keyInput.value.trim());
    fd.append('history', JSON.stringify(history));

    try {
      const res = await fetch('/', { method: 'POST', body: fd });
      const data = await res.json();
      if (data.ignore) {
        if (isCalling) startListening();
        return;
      }
      if (data.error) {
        document.getElementById('status').innerText = 'Error: ' + data.error;
        setTimeout(() => { if (isCalling) startListening(); }, 2000);
        return;
      }
      document.getElementById('userText').innerText = 'You: "' + data.user + '"';
      document.getElementById('aiText').innerText = data.reply;
      history.push({ role: 'user', content: data.user });
      history.push({ role: 'assistant', content: data.reply });
      speakBilingual(data.reply, () => {
        if (isCalling) startListening();
      });
    } catch (e) {
      document.getElementById('status').innerText = 'Connection error. Retrying...';
      setTimeout(() => { if (isCalling) startListening(); }, 2000);
    }
  }

  function speakBilingual(text, callback) {
    window.speechSynthesis.cancel();
    isTalking = true;
    box.className = 'speaking';
    document.getElementById('status').innerText = 'Alex is speaking...';

    const parts = text.split(/([\u0D00-\u0D7F\s.,!?]+)/).filter(p => p.trim().length > 0);
    const voices = window.speechSynthesis.getVoices();
    const mlVoice = voices.find(v => v.lang.includes('ml'));
    const enVoice = voices.find(v => v.lang.includes('en') && (v.name.includes('Male') || v.name.includes('Google US English') || v.name.includes('Daniel'))) || voices.find(v => v.lang.includes('en'));

    let idx = 0;
    function nextPart() {
      if (!isCalling || idx >= parts.length) {
        isTalking = false;
        box.className = '';
        if (callback) callback();
        return;
      }
      const chunk = parts[idx++].trim();
      const isMalayalam = /[\u0D00-\u0D7F]/.test(chunk);
      const utter = new SpeechSynthesisUtterance(chunk);
      utter.lang = isMalayalam ? 'ml-IN' : 'en-US';
      if (isMalayalam && mlVoice) utter.voice = mlVoice;
      if (!isMalayalam && enVoice) utter.voice = enVoice;
      utter.rate = 0.96;

      utter.onend = nextPart;
      utter.onerror = nextPart;
      window.speechSynthesis.speak(utter);
    }
    nextPart();
  }

  window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices();
</script>
</body>
</html>`;

    return new Response(html, {
      headers: { "Content-Type": "text/html;charset=UTF-8" }
    });
  }
};
