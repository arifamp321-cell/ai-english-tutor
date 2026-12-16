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
        sf.append("prompt", "Casual conversation in English and Malayalam.");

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
            model: "llama-3.3-70b-versatile",
            messages: [
              {
                role: "system",
                content: "You are Alex, a warm, supportive close friend helping the user practice spoken English. The user is from Kerala and may speak in Malayalam, Manglish, or broken English. Always understand what they mean, reply ONLY in natural, simple, everyday English, and gently correct their grammar or suggest a better way to say it like a real friend. Keep your answers short (2-3 sentences max) so it feels like a real phone call. Do not use emojis or markdown."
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
<title>Alex - AI English Friend</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; font-family: system-ui, -apple-system, sans-serif; }
  body { background: #0b0f19; color: #fff; height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: space-between; padding: 20px; overflow: hidden; }
  .header { width: 100%; display: flex; justify-content: space-between; align-items: center; max-width: 450px; }
  .live-badge { background: rgba(239, 68, 68, 0.2); border: 1px solid #ef4444; color: #f87171; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: bold; display: flex; align-items: center; gap: 6px; }
  .dot { width: 8px; height: 8px; background: #ef4444; border-radius: 50%; animation: pulse 1.5s infinite; }
  @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.3; } }
  .key-btn { background: #1e293b; border: 1px solid #334155; color: #94a3b8; padding: 6px 12px; border-radius: 8px; font-size: 12px; cursor: pointer; }
  .key-box { display: none; position: fixed; top: 70px; background: #1e293b; padding: 15px; border-radius: 12px; border: 1px solid #3b82f6; z-index: 100; gap: 8px; box-shadow: 0 10px 25px rgba(0,0,0,0.5); }
  .key-box.show { display: flex; }
  .key-box input { background: #0f172a; border: 1px solid #334155; color: #fff; padding: 8px 12px; border-radius: 8px; outline: none; width: 200px; }
  .key-box button { background: #3b82f6; color: #fff; border: none; padding: 8px 14px; border-radius: 8px; font-weight: bold; cursor: pointer; }
  .avatar-container { position: relative; width: 270px; height: 310px; border-radius: 24px; overflow: hidden; border: 3px solid #1e293b; box-shadow: 0 20px 40px rgba(0,0,0,0.6); transition: all 0.3s ease; background: #1e293b; }
  .avatar-container.speaking { border-color: #3b82f6; box-shadow: 0 0 30px rgba(59, 130, 246, 0.5); transform: scale(1.02); }
  .avatar-container.listening { border-color: #10b981; box-shadow: 0 0 30px rgba(16, 185, 129, 0.4); }
  .avatar-img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.2s ease; }
  .speaking .avatar-img { animation: talkZoom 0.4s infinite alternate; }
  @keyframes talkZoom { from { transform: scale(1); } to { transform: scale(1.03); } }
  .wave-overlay { position: absolute; bottom: 12px; left: 50%; transform: translateX(-50%); display: none; gap: 4px; background: rgba(0,0,0,0.6); padding: 6px 14px; border-radius: 20px; backdrop-filter: blur(4px); }
  .speaking .wave-overlay { display: flex; }
  .bar { width: 4px; height: 12px; background: #60a5fa; border-radius: 2px; animation: wave 0.5s infinite ease-in-out alternate; }
  .bar:nth-child(2) { animation-delay: 0.1s; height: 18px; }
  .bar:nth-child(3) { animation-delay: 0.2s; height: 14px; }
  .bar:nth-child(4) { animation-delay: 0.3s; height: 20px; }
  @keyframes wave { from { transform: scaleY(0.4); } to { transform: scaleY(1.2); } }
  .captions { width: 100%; max-width: 450px; min-height: 90px; background: #111827; border: 1px solid #1f2937; border-radius: 16px; padding: 14px; text-align: center; display: flex; flex-direction: column; justify-content: center; gap: 6px; }
  .user-text { font-size: 13px; color: #9ca3af; font-style: italic; }
  .ai-text { font-size: 15px; color: #f3f4f6; line-height: 1.4; font-weight: 500; }
  .controls { width: 100%; max-width: 450px; display: flex; flex-direction: column; align-items: center; gap: 12px; margin-bottom: 10px; }
  .status { font-size: 13px; color: #94a3b8; }
  .call-btn { width: 100%; padding: 16px; border-radius: 16px; border: none; font-size: 16px; font-weight: bold; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 10px; transition: 0.2s; background: #10b981; color: #fff; }
  .call-btn.active { background: #ef4444; }
</style>
</head>
<body>
  <div class="header">
    <div class="live-badge"><div class="dot"></div> ALEX • AI FRIEND</div>
    <button class="key-btn" onclick="toggleKey()">⚙️ API Key</button>
  </div>
  <div class="key-box" id="keyBox">
    <input type="password" id="apiKey" placeholder="gsk_...">
    <button onclick="saveKey()">Save</button>
  </div>
  <div class="avatar-container" id="avatarBox">
    <img class="avatar-img" id="alexImg" alt="Alex">
    <div class="wave-overlay">
      <div class="bar"></div><div class="bar"></div><div class="bar"></div><div class="bar"></div>
    </div>
  </div>
  <div class="captions">
    <div class="user-text" id="userText">Tap Start Call and say "Hi Alex!"</div>
    <div class="ai-text" id="aiText">Ready to practice English with you.</div>
  </div>
  <div class="controls">
    <div class="status" id="status">Disconnected</div>
    <button class="call-btn" id="callBtn" onclick="toggleCall()">📞 Start Call</button>
  </div>
<script>
  document.getElementById('alexImg').src = "https://images.pexels" + ".com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=600";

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
      speak("Hey! Good to see you. How is your day going?", () => {
        if (isCalling) startListening();
      });
    } catch (err) {
      alert('Microphone permission denied! Please allow mic access.');
    }
  }

  function endCall() {
    isCalling = false;
    window.speechSynthesis.cancel();
    if (mediaRecorder && mediaRecorder.state !== 'inactive') mediaRecorder.stop();
    if (stream) stream.getTracks().forEach(t => t.stop());
    const btn = document.getElementById('callBtn');
    btn.classList.remove('active');
    btn.innerHTML = '📞 Start Call';
    setAvatarState('');
    document.getElementById('status').innerText = 'Call Ended';
  }

  function setAvatarState(state) {
    document.getElementById('avatarBox').className = 'avatar-container ' + state;
  }

  function startListening() {
    if (!isCalling) return;
    setAvatarState('listening');
    document.getElementById('status').innerText = 'Listening... Speak now';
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
    setAvatarState('');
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
      speak(data.reply, () => {
        if (isCalling) startListening();
      });
    } catch (e) {
      document.getElementById('status').innerText = 'Connection error. Retrying...';
      setTimeout(() => { if (isCalling) startListening(); }, 2000);
    }
  }

  function speak(text, callback) {
    window.speechSynthesis.cancel();
    setAvatarState('speaking');
    document.getElementById('status').innerText = 'Alex is speaking...';
    const utter = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    const preferred = voices.find(v => v.lang.includes('en') && (v.name.includes('Male') || v.name.includes('Google US English') || v.name.includes('Daniel')));
    if (preferred) utter.voice = preferred;
    utter.rate = 0.98;
    utter.pitch = 1.0;
    utter.onend = () => {
      setAvatarState('');
      if (callback) callback();
    };
    window.speechSynthesis.speak(utter);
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
