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
        sf.append("prompt", "Malayalam English. Sukhamano entha vishesham?");
        const sr = await fetch(atob("aHR0cHM6Ly9hcGkuZ3JvcS5jb20vb3BlbmFpL3YxL2F1ZGlvL3RyYW5zY3JpcHRpb25z"), {
          method: "POST", headers: { "Authorization": "Bearer " + k }, body: sf
        });
        const sd = await sr.json();
        if (sd.error) return new Response(JSON.stringify({ error: sd.error.message }));
        const text = (sd.text || "").trim();
        if (!text || text.length < 2) return new Response(JSON.stringify({ ignore: true }));
        const cr = await fetch(atob("aHR0cHM6Ly9hcGkuZ3JvcS5jb20vb3BlbmFpL3YxL2NoYXQvY29tcGxldGlvbnM="), {
          method: "POST",
          headers: { "Content-Type": "application/json", "Authorization": "Bearer " + k },
          body: JSON.stringify({
            model: "openai/gpt-oss-20b",
            messages: [
              { role: "system", content: "You are Jelka (Prof. Arun), a Kerala teacher. If user speaks Malayalam (Malayalam script OR Manglish like sugamano, entha, parayoo), reply 100% in clear Malayalam Unicode script in 2 short sentences. Reply in English ONLY if user speaks full English sentences." },
              ...hist,
              { role: "user", content: text }
            ]
          })
        });
        const cd = await cr.json();
        if (cd.error) return new Response(JSON.stringify({ error: cd.error.message }));
        return new Response(JSON.stringify({ user: text, reply: cd.choices[0].message.content }));
      } catch (e) {
        return new Response(JSON.stringify({ error: e.message }));
      }
    }
    const html = `<!DOCTYPE html>
<html><head><meta name="viewport" content="width=device-width,initial-scale=1"><title>Jelka</title>
<style>
*{box-sizing:border-box;user-select:none}body{margin:0;background:#000;height:100vh;overflow:hidden;font-family:sans-serif}
.room{width:100%;height:100%;position:relative;background:#fef3c7}
.body{animation:st 3s infinite alternate ease-in-out;transform-origin:180px 300px}@keyframes st{to{transform:scaleY(1.01)}}
.speaking .arm{animation:tc .8s infinite alternate;transform-origin:152px 115px}@keyframes tc{to{transform:rotate(16deg)}}
.speaking .hd{animation:nd .7s infinite alternate;transform-origin:180px 92px}@keyframes nd{to{transform:rotate(2deg)}}
.kb{position:absolute;top:12px;right:12px;background:rgba(0,0,0,.4);border:none;color:#fff;width:34px;height:34px;border-radius:50%;z-index:10}
#bx{display:none;position:absolute;top:52px;right:12px;background:#0f172a;padding:8px;border-radius:12px;z-index:20;gap:5px}
#bx input{padding:7px;border-radius:8px;border:1px solid #38bdf8;background:#020617;color:#fff;width:180px}
#bx button{background:#22c55e;color:#fff;border:none;padding:7px 11px;border-radius:8px;font-weight:bold}
#ov{position:absolute;inset:0;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;z-index:15;color:#fff}
#ov span{background:#0f172a;padding:13px 22px;border-radius:25px;border:1px solid #38bdf8}
</style></head>
<body onclick="boot()"><div class="room" id="av">
<button class="kb" onclick="event.stopPropagation();tk()">K</button>
<div id="bx" onclick="event.stopPropagation()"><input type="password" id="k" placeholder="gsk_..."><button onclick="sk()">OK</button></div>
<div id="ov"><span>Tap screen once to start class</span></div>
<svg width="100%" height="100%" viewBox="0 0 360 320" preserveAspectRatio="xMidYMid slice">
<rect width="360" height="275" fill="#fde68a"/><rect y="275" width="360" height="45" fill="#78350f"/>
<rect x="14" y="30" width="66" height="110" rx="4" fill="#bae6fd" stroke="#78350f" stroke-width="4"/>
<rect x="105" y="24" width="235" height="135" rx="6" fill="#064e3b" stroke="#92400e" stroke-width="6"/>
<text x="222" y="55" fill="#ecfdf5" font-size="13" font-weight="bold" text-anchor="middle">Malayalam &amp; English Class</text>
<text x="245" y="90" fill="#a7f3d0" font-size="11" text-anchor="middle">Speak Malayalam or English</text>
<text x="245" y="112" fill="#a7f3d0" font-size="11" text-anchor="middle">Zero-Beep Live Mode</text>
<rect x="275" y="205" width="75" height="72" fill="#92400e"/><rect x="270" y="200" width="85" height="7" fill="#b45309"/>
<g class="body">
<ellipse cx="166" cy="296" rx="12" ry="5" fill="#451a03"/><ellipse cx="194" cy="296" rx="12" ry="5" fill="#451a03"/>
<rect x="160" y="280" width="12" height="15" rx="4" fill="#c78350"/><rect x="188" y="280" width="12" height="15" rx="4" fill="#c78350"/>
<polygon points="154,182 206,182 210,283 150,283" fill="#fff" stroke="#cbd5e1" stroke-width="1.5"/>
<rect x="150.5" y="271" width="59" height="6" fill="#d97706"/><rect x="154" y="180" width="52" height="5" fill="#92400e"/>
<path d="M206,112 L218,162 L213,186" stroke="#fff" stroke-width="14" stroke-linecap="round" fill="none"/>
<circle cx="212" cy="190" r="6.5" fill="#c78350"/>
<path d="M150,106 L210,106 L206,182 L154,182 Z" fill="#fff" stroke="#cbd5e1" stroke-width="1.5"/>
<line x1="180" y1="112" x2="180" y2="182" stroke="#cbd5e1" stroke-width="1.5"/>
<g class="arm"><path d="M153,112 L134,152 L152,166" stroke="#fff" stroke-width="14" stroke-linecap="round" fill="none"/><circle cx="155" cy="167" r="6.5" fill="#c78350"/></g>
<g class="hd">
<rect x="172" y="92" width="16" height="16" rx="6" fill="#c78350"/>
<path d="M159,64 C159,40 201,40 201,64 C201,88 192,99 180,99 C168,99 159,88 159,64 Z" fill="#d49566"/>
<path d="M157,66 C154,32 206,32 203,66 C200,50 192,46 180,46 C168,46 160,50 157,66 Z" fill="#18181b"/>
<circle cx="171" cy="68" r="2.5" fill="#1e293b"/><circle cx="189" cy="68" r="2.5" fill="#1e293b"/>
<path d="M180,68 L178,78 L182,79" stroke="#9a5b32" stroke-width="1.5" fill="none"/>
<path id="m" d="M174,88 Q180,90 186,88 Q180,89 174,88 Z" fill="#7f1d1d"/>
</g></g></svg></div>
<script>
const av=document.getElementById("av"),ki=document.getElementById("k"),m=document.getElementById("m"),ov=document.getElementById("ov"),bx=document.getElementById("bx");
let bt=false,sp=false,bs=false,hs=[],tm=null,ms=null,ka=null;
if(localStorage.getItem("gk"))ki.value=localStorage.getItem("gk");
function tk(){bx.style.display=bx.style.display==="flex"?"none":"flex";}
function sk(){const v=ki.value.trim();if(!v)return;localStorage.setItem("gk",v);bx.style.display="none";bt=false;boot();}
async function boot(){
  if(bt)return;const k=localStorage.getItem("gk")||ki.value.trim();if(!k){tk();return;}
  bt=true;ov.style.display="none";
  try{if("wakeLock"in navigator)await navigator.wakeLock.request("screen");}catch(e){}
  await recLoop();
  say("\u0D28\u0D2E\u0D38\u0D4D\u0D15\u0D3E\u0D30\u0D02! \u0D1E\u0D3E\u0D7B \u0D24\u0D2F\u0D4D\u0D2F\u0D3E\u0D31\u0D3E\u0D23\u0D4D. \u0D2E\u0D32\u0D2F\u0D3E\u0D33\u0D24\u0D4D\u0D24\u0D3F\u0D32\u0D4B \u0D07\u0D02\u0D17\u0D4D\u0D32\u0D40\u0D37\u0D3F\u0D32\u0D4B \u0D1A\u0D4B\u0D26\u0D3F\u0D15\u0D4D\u0D15\u0D3E\u0D02.");
}
async function recLoop(){
  try{
    ms=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
    const cx=new(window.AudioContext||window.webkitAudioContext)();if(cx.state==="suspended")await cx.resume();
    const an=cx.createAnalyser();an.fftSize=512;cx.createMediaStreamSource(ms).connect(an);
    const dt=new Uint8Array(an.frequencyBinCount);
    let rc=null,ch=[],iv=false,sl=0,ss=0;
    function nr(){ch=[];rc=new MediaRecorder(ms);rc.ondataavailable=e=>{if(e.data.size>0)ch.push(e.data);};
      rc.onstop=async()=>{if(!iv||sp||bs){nr();return;}iv=false;const bl=new Blob(ch,{type:rc.mimeType||"audio/webm"});nr();if(bl.size>1000)await send(bl);};
      rc.start();}
    nr();
    setInterval(()=>{
      if(sp||bs){iv=false;return;}an.getByteFrequencyData(dt);let s=0;for(let i=0;i<dt.length;i++)s+=dt[i];
      const v=s/dt.length,n=Date.now();
      if(v>3.2){if(!iv){iv=true;ss=n;}sl=n;if(n-ss>12000&&rc.state==="recording")rc.stop();}
      else if(iv&&(n-sl>2200)){if(rc.state==="recording")rc.stop();}
      else if(!iv&&(n-ss>6000)&&rc.state==="recording"){ss=n;rc.stop();}
    },120);
  }catch(e){alert("Allow Mic permission!");}
}
async function send(bl){
  const k=localStorage.getItem("gk")||ki.value.trim();if(!k)return;bs=true;
  try{
    const fd=new FormData();fd.append("apiKey",k);fd.append("audio",bl,"s.webm");fd.append("history",JSON.stringify(hs.slice(-6)));
    const r=await fetch("/",{method:"POST",body:fd}),d=await r.json();bs=false;
    if(d.error){say("Error: "+d.error);return;}if(d.ignore||!d.user)return;
    if(d.reply){hs.push({role:"user",content:d.user},{role:"assistant",content:d.reply});say(d.reply);}
  }catch(e){bs=false;}
}
function say(t){
  sp=true;if(ms)ms.getAudioTracks().forEach(x=>x.enabled=false);window.speechSynthesis.cancel();clearInterval(ka);
    const cl=t.replace(/[*#_~`]/g,"").trim(),pt=cl.split(/(?<=[.!?])\s+/).filter(Boolean),ml=/[\u0D00-\u0D7F]/.test(cl);

  let i=0;av.classList.add("speaking");
  tm=setInterval(()=>{const o=Math.floor(Math.random()*6)+90;m.setAttribute("d","M174,88 Q180,"+o+" 186,88 Q180,87 174,88 Z");},110);
  ka=setInterval(()=>{if(window.speechSynthesis.speaking){window.speechSynthesis.pause();window.speechSynthesis.resume();}},3000);
  function nx(){
    if(i>=pt.length){av.classList.remove("speaking");clearInterval(tm);clearInterval(ka);m.setAttribute("d","M174,88 Q180,90 186,88 Q180,89 174,88 Z");
      setTimeout(()=>{if(ms)ms.getAudioTracks().forEach(x=>x.enabled=true);sp=false;},500);return;}
    const u=new SpeechSynthesisUtterance(pt[i++]);u.lang=ml?"ml-IN":"en-US";u.rate=.95;u.onend=nx;u.onerror=nx;window.speechSynthesis.speak(u);
  }nx();
}
</script></body></html>`;
    return new Response(html, { headers: { "Content-Type": "text/html;charset=UTF-8" } });
  }
};
