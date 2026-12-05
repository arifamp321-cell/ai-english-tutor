export default {
  async fetch(request, env) {
    if (request.method === "POST") {
      try {
        const { question, apiKey, history } = await request.json();
        const messages = [
          { 
            role: "system", 
            content: "You are Alex, a friendly human AI English tutor on a live video call. Speak naturally like a real person in 1 to 2 short, conversational sentences. Gently correct any grammar mistakes naturally without sounding robotic." 
          },
          ...history,
          { role: "user", content: question }
        ];

        const groqRes = await fetch("https://groq.com", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer " + apiKey
          },
          body: JSON.stringify({
            model: "llama-3.3-70b-versatile",
            messages: messages
          })
        });

        const data = await groqRes.json();
        if (data.error) {
          return new Response(JSON.stringify({ error: data.error.message }), { headers: { "Content-Type": "application/json" } });
        }
        return new Response(JSON.stringify({ reply: data.choices[0].message.content }), { headers: { "Content-Type": "application/json" } });
      } catch (err) {
        return new Response(JSON.stringify({ error: err.message }), { headers: { "Content-Type": "application/json" } });
      }
    }

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Alex - Live AI Video Tutor</title>
<style>
  body { font-family: 'Segoe UI', Arial, sans-serif; background: radial-gradient(circle at top, #1e293b, #0f172a); color: white; display: flex; flex-direction: column; align-items: center; justify-content: space-between; height: 94vh; margin: 0; padding: 15px; text-align: center; }
  .video-frame { width: 220px; height: 260px; background: linear-gradient(180deg, #334155, #1e293b); border-radius: 28px; display: flex; align-items: center; justify-content: center; border: 3px solid #38bdf8; box-shadow: 0 10px 30px rgba(56, 189, 248, 0.3); position: relative; overflow: hidden; margin-top: 10px; }
  .live-badge { position: absolute; top: 12px; left: 12px; background: #ef4444; color: white; font-size: 11px; font-weight: bold; padding: 3px 8px; border-radius: 12px; letter-spacing: 1px; }
  svg { width: 190px; height: 230px; transition: transform 0.3s ease; }
  .speaking svg { animation: headBob 1.2s infinite alternate ease-in-out; }
  @keyframes headBob { from { transform: translateY(0px) rotate(0deg); } to { transform: translateY(-4px) rotate(1.5deg); } }
  .eye-lid { animation: blink 4s infinite; transform-origin: center; }
  @keyframes blink { 0%, 96%, 100% { transform: scaleY(1); } 98% { transform: scaleY(0.1); } }
  #mouth-shape { transition: d 0.08s ease; }
  #status { font-size: 14px; color: #38bdf8; font-weight: bold; min-height: 20px; }
  #chat-box { width: 92%; max-height: 30vh; overflow-y: auto; background: rgba(30, 41, 59, 0.8); padding: 14px; border-radius: 16px; font-size: 15px; line-height: 1.5; border: 1px solid #334155; }
  .key-box { display: flex; gap: 8px; width: 92%; }
  input { flex: 1; padding: 10px 14px; border-radius: 20px; border: 1px solid #38bdf8; background: #0f172a; color: white; font-size: 13px; }
  button { background: #22c55e; color: white; border: none; padding: 14px 28px; font-size: 17px; border-radius: 30px; cursor: pointer; font-weight: bold; box-shadow: 0 4px 15px rgba(34, 197, 94, 0.4); }
  button.small { padding: 10px 16px; font-size: 13px; background: #0284c7; box-shadow: none; }
  button.active-call { background: #ef4444; box-shadow: 0 4px 15px rgba(239, 68, 68, 0.4); }
</style>
</head>
<body>
  <div class="video-frame" id="avatar">
    <div class="live-badge">● LIVE</div>
    <svg viewBox="0 0 200 240">
      <path d="M30,240 C30,190 170,190 170,240 Z" fill="#0284c7"/>
      <path d="M80,190 L100,215 L120,190 Z" fill="#f8fafc"/>
      <rect x="85" y="155" width="30" height="40" rx="10" fill="#e0ac69"/>
      <circle cx="48" cy="115" r="12" fill="#d49b54"/>
      <circle cx="152" cy="115" r="12" fill="#d49b54"/>
      <path d="M50,95 C50,45 150,45 150,95 C150,150 130,175 100,175 C70,175 50,150 50,95 Z" fill="#f1c27d"/>
      <path d="M46,95 C42,40 158,40 154,95 C150,65 130,55 100,55 C70,55 50,65 46,95 Z" fill="#1e293b"/>
      <path d="M50,75 C65,30 145,30 152,78 C135,48 75,48 50,75 Z" fill="#0f172a"/>
      <path d="M68,92 Q80,86 92,92" stroke="#1e293b" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <path d="M108,92 Q120,86 132,92" stroke="#1e293b" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <g class="eye-lid">
        <ellipse cx="80" cy="105" rx="9" ry="6" fill="white"/>
        <circle cx="80" cy="105" r="4.5" fill="#1e293b"/>
        <circle cx="81.5" cy="103.5" r="1.5" fill="white"/>
        <ellipse cx="120" cy="105" rx="9" ry="6" fill="white"/>
        <circle cx="120" cy="105" r="4.5" fill="#1e293b"/>
        <circle cx="121.5" cy="103.5" r="1.5" fill="white"/>
      </g>
      <path d="M100,105 L96,128 L104,130" stroke="#c68642" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <path id="mouth-shape" d="M84,146 Q100,150 116,146 Q100,150 84,146 Z" fill="#991b1b" stroke="#7f1d1d" stroke-width="2"/>
    </svg>
  </div>

  <div id="status">Tap "Start Call" to talk to Alex</div>

  <div class="key-box" id="key-container">
    <input type="password" id="api-input" placeholder="Paste Groq API Key (gsk_...) once">
    <button class="small" onclick="saveKey()">Save</button>
  </div>

  <div id="chat-box">Say <b>"Alex"</b> or start speaking once the call begins!</div>

  <button id="call-btn" onclick="toggleCall()">📞 Start Call</button>

<script>
  const chatBox = document.getElementById("chat-box");
  const statusEl = document.getElementById("status");
  const avatar = document.getElementById("avatar");
  const callBtn = document.getElementById("call-btn");
  const apiInput = document.getElementById("api-input");
  const mouth = document.getElementById("mouth-shape");

  let isCallActive = false;
  let isSpeaking = false;
  let isAwake = false;
  let chatHistory = [];
  let lipInterval = null;

  if(localStorage.getItem("groq_key")) {
    apiInput.value = localStorage.getItem("groq_key");
  }

  function saveKey() {
    localStorage.setItem("groq_key", apiInput.value.trim());
    statusEl.innerText = "✅ Key Saved! Tap Start Call.";
  }

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const recognition = new SpeechRecognition();
  recognition.lang = 'en-US';
  recognition.continuous = false;
  recognition.interimResults = false;

  function toggleCall() {
    const key = localStorage.getItem("groq_key") || apiInput.value.trim();
    if(!key) {
      statusEl.innerText = "⚠️ Please paste your Groq API Key first!";
      return;
    }
    if(!isCallActive) {
      isCallActive = true;
      isAwake = false;
      callBtn.innerText = "🔴 End Call";
      callBtn.classList.add("active-call");
      statusEl.innerText = "👂 Listening... Say 'Alex' to wake me up!";
      chatBox.innerHTML = "<i>Call connected. Say <b>'Alex'</b> or <b>'Hey Alex'</b>...</i>";
      startListening();
    } else {
      isCallActive = false;
      isAwake = false;
      window.speechSynthesis.cancel();
      recognition.stop();
      callBtn.innerText = "📞 Start Call";
      callBtn.classList.remove("active-call");
      statusEl.innerText = "Call Ended";
    }
  }

  function startListening() {
    if(!isCallActive || isSpeaking) return;
    try { recognition.start(); } catch(e) {}
  }

  recognition.onresult = async (event) => {
    const transcript = event.results[0][0].transcript.trim();
    const lower = transcript.toLowerCase();

    if(!isAwake) {
      if(lower.includes("alex") || lower.includes("hello") || lower.includes("hi")) {
        isAwake = true;
        const greeting = "Hello! What can I do for you?";
        chatBox.innerHTML = "<b>Alex:</b> " + greeting;
        speakText(greeting);
      } else {
        statusEl.innerText = "Heard '" + transcript + "' — Say 'Alex' to start";
        setTimeout(startListening, 300);
      }
      return;
    }

    chatBox.innerHTML = "<b>You:</b> " + transcript;
    statusEl.innerText = "Alex is listening & replying...";
    await askServer(transcript);
  };

  recognition.onend = () => {
    if(isCallActive && !isSpeaking) {
      setTimeout(startListening, 300);
    }
  };

  recognition.onerror = () => {
    if(isCallActive && !isSpeaking) {
      setTimeout(startListening, 500);
    }
  };

  async function askServer(question) {
    const key = localStorage.getItem("groq_key") || apiInput.value.trim();
    try {
      const response = await fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: question, apiKey: key, history: chatHistory.slice(-6) })
      });
      const data = await response.json();
      if(data.error) {
        statusEl.innerText = "Error: " + data.error;
        speakText("Sorry, there was a connection error.");
        return;
      }
      chatHistory.push({ role: "user", content: question });
      chatHistory.push({ role: "assistant", content: data.reply });
      chatBox.innerHTML = "<b>You:</b> " + question + "<br><br><b>Alex:</b> " + data.reply;
      speakText(data.reply);
    } catch (err) {
      statusEl.innerText = "Network Error";
      setTimeout(startListening, 1000);
    }
  }

  function speakText(text) {
    isSpeaking = true;
    try { recognition.stop(); } catch(e) {}
    const cleanText = text.replace(/[*#]/g, '');
    const speech = new SpeechSynthesisUtterance(cleanText);
    speech.lang = 'en-US';
    speech.rate = 0.98;

    speech.onstart = () => {
`;

    return new Response(html, {
      headers: { "Content-Type": "text/html;charset=UTF-8" }
    });
  }
};
