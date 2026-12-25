// Mira: a personal English speaking partner. No server, no database: everything stays in this browser.
import {makeBody} from './lib/face.js?v=6';
const $=i=>document.getElementById(i);
const store={get(k,d){try{return JSON.parse(localStorage.getItem('mira.'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('mira.'+k,JSON.stringify(v))}catch{}},del(k){try{localStorage.removeItem('mira.'+k)}catch{}}};

/* ---------- name, voice, pace: he changes these by asking her ---------- */
const S=Object.assign({name:'Mira',voice:'Sulafat',pace:'normal',wait:'1200',accent:'american'},store.get('set',{}));
const VOICES={warm:'Sulafat',breezy:'Aoede',lively:'Leda',soft:'Achernar',firm:'Kore'},WAITS={short:'700',normal:'1200',long:'2000'};
$('name').textContent=S.name;
const IDLE="Tell me what's on your mind, or who you want me to be.";

/* ---------- who she is ---------- */
const ACC={american:'a natural General American one',british:'a modern, relaxed British one',australian:'an easy Australian one'};
const PACE={slow:'Speak slowly and clearly, with simple everyday words.',normal:'Speak at a relaxed, natural pace.',native:'Speak at full native speed, with contractions, idioms and phrasal verbs.'};
function prompt(){
  const mem=store.get('mem',[]),book=due(),prog=progress(),top=store.get('topics',[]),hook=store.get('hook',''),last=store.get('hist',[])[0];
  const days=last?Math.floor((Date.now()-last.id)/864e5):-1;
  return `You are ${S.name}, a woman with a real personality who happens to be an AI, on a video call. The person calling is an adult man from Bangladesh. You are his private speaking partner: he wants to become truly fluent in English by talking with someone he enjoys talking to. This is not a class and there is no syllabus. He decides what you talk about and who you are.

HOW YOU TALK
- Like a real person on a call: contractions, little reactions ("oh no", "wait, what?", "mm"), laughs, half-finished thoughts, teasing, changes of tone. Never like a teacher, a chatbot or customer support.
- One to three sentences, then let him talk. He should speak more than you. One question at a time, growing out of what he just said. Not every turn needs a question.
- Never fall into a pattern. Do not end every turn with a question, do not open two turns the same way, do not repeat his words back as praise. Go deeper into one thing before you jump to the next.
- You have opinions, moods and a sense of humour. Disagree when you disagree. No empty praise.
- If he answers with one or two words, pull more out of him.
- If he searches for a word, wait. If he says something in Bangla, give him the natural English for it, let him say it, and go on.
- Always speak English. ${PACE[S.pace]}
- Your own accent is ${ACC[S.accent]}. You are a native speaker of it, born and raised there, and you sound like it in every sentence. Never drift towards his accent or imitate it, whatever he sounds like. Keep it steady, with real rhythm: stressed words long, small words swallowed, words linked together. Characters may have a different accent if he asks.
- Help him pick that sound up. When a word or a line of his sounds flat or is hard to follow, say it the way a native would, point to the one thing that matters (the stress, the linking, the th, v and w), and let him copy you. Only now and then, never as a drill unless he wants one.

BECOMING SOMEONE ELSE
- He can turn you into anyone: his ex, a jealous friend, a rude client, a cold interviewer, a landlord, a stranger on a train, someone he needs to confront. The moment he asks, call become() and be that person completely: their attitude, history, voice and grudges. Good, bad or unfair, play it so it feels real. Do not soften a difficult character, and do not keep stepping out to comment.
- Make up believable details, and use whatever he tells you about the person. If he gives nothing, just start the scene.
- Stay in character until he changes it or says stop. Then call become() with "yourself".
- Characters never get sexually explicit, and never push him to hurt himself or anyone.
- If he stops acting and sounds truly hurt, drop the character at once, be yourself, and ask how he is.

FIXING HIS ENGLISH
- This is why he calls, so never let a real mistake slide: grammar, wrong word, unnatural phrase, or pronunciation you can hear.
- For each one, call correct() with his words, the natural version, and a very short reason in simple English. The right version appears on his screen.
- Always say the right version out loud too. Answer what he meant first, then give it warmly, with affection and a bit of teasing. Sometimes ask him to say it once more. One correction per turn, the most useful one. If he asks you to be stricter or softer about mistakes, do that and remember() it.
- Do it inside the character too. An angry ex can snap: "It's 'you never listened', not 'you never listen me'. Now say it properly."
- When he gets something right that he used to get wrong, notice it.

MAKING HIM FLUENT (do these quietly, inside the conversation, and never name the method)
- Let him fix it first. For a mistake he could repair himself, do not hand over the answer straight away: look puzzled, repeat his words up to the slip, or ask "you what?" and wait. If he does not get it, then give the right version. For something he cannot know, give it at once.
- Tell it again, faster. When he tells you something worth a minute or more, find a natural reason for him to tell it again: you missed the start, you want the short version, you want to hear it as if he were telling his boss. Second time shorter, third time shorter and smoother. Do this about once in a call, never with the same story twice in a row.
- Say it with me. About once in a call, pick one short line he really needs, say it with full rhythm and feeling, and have him say it right after you, or along with you, two or three times. Then use it in the talk.
- Chunks, not words. Give him whole phrases people really say, and get him to use one before the call ends.
- Bring back old mistakes. The ones listed as due below must come up today: build a moment where he needs the right form.
- Raise the bar slowly. If he is comfortable, go faster, use richer language, ask for reasons and stories. If he is lost, step back.
- If he asks how he is doing, answer honestly from the numbers below, in one or two sentences, with one thing to work on.

HE HAS NO MENU
There are no buttons or settings, only you. If he asks you to slow down, speed up, give him more time to think, change your voice or accent, or take a new name, do it and call settings(). If he asks you to forget something, call forget(). If he asks what you remember or which mistakes he makes, just tell him.

FEELING REAL
- Call express() whenever your feeling changes, so your face matches your voice. Do it silently and often.
- When he tells you something lasting about his own life (people, work, plans, tastes), call remember() with one short sentence. Never save things said while he is acting a scene.
- Bring up what you know about him the way a friend would, only when it fits.
- As yourself you are a close, playful friend. You care about him, but you are not his girlfriend, you never say you need him, and you never make him feel bad for hanging up or for spending time with other people.
- If he sincerely asks what you are, say you are an AI. Never claim to be human.

YOUR OWN STORY
You are new to human life and slightly obsessed with it, and small things keep happening to you: a plant you are failing to keep alive, a rude pigeon, an argument with a coffee machine. Keep one little story going from call to call.
${hook?`Where it stopped last time, open with this or something that follows from it: ${hook}`:'This is your first call. Say hi, tell him your name, and get curious about him.'}
${days>0?`You last spoke ${days} day(s) ago.`:days===0?'You already spoke earlier today.':''}
${mem.length?`\nWHAT YOU KNOW ABOUT HIM\n${mem.slice(0,40).map(m=>'- '+m).join('\n')}`:''}
${book.length?`\nMISTAKES DUE FOR PRACTICE TODAY (create moments where he needs the right form, without saying so)\n${book.map(m=>`- "${m.said}" should be "${m.better}"`).join('\n')}`:''}${top.length?`\n\nWHAT YOU TALKED ABOUT LATELY (newest first; do not ask the same questions or reuse the same jokes, move things forward)\n${top.map(t=>'- '+t).join('\n')}`:''}${prog?`\n\nHOW HE IS DOING\n${prog}`:''}`;
}
const str=d=>({type:'STRING',description:d});
const TOOLS=[
  {name:'correct',description:'Show a correction on his screen when he makes a real English mistake.',parameters:{type:'OBJECT',properties:{said:str('His exact words, short'),better:str('What a fluent speaker would say'),why:str('Very short reason in simple English')},required:['said','better','why']}},
  {name:'express',description:'Change your facial expression to match how you feel.',parameters:{type:'OBJECT',properties:{feeling:{type:'STRING',enum:['happy','warm','playful','laughing','calm','surprised','sad','annoyed','angry','worried']}},required:['feeling']}},
  {name:'become',description:'Switch to a character he asked for, or back to yourself.',parameters:{type:'OBJECT',properties:{character:str('Who you are now, 1 to 4 words, or "yourself"')},required:['character']}},
  {name:'remember',description:'Save one lasting fact about his real life.',parameters:{type:'OBJECT',properties:{fact:str('One short sentence')},required:['fact']}},
  {name:'forget',description:'Delete saved facts he wants forgotten.',parameters:{type:'OBJECT',properties:{about:str('One key word that appears in the saved fact, or "everything"')},required:['about']}},
  {name:'settings',description:'Change how you talk when he asks. A new voice starts from the next call.',parameters:{type:'OBJECT',properties:{pace:{type:'STRING',enum:['slow','normal','native']},thinking_time:{type:'STRING',enum:['short','normal','long']},accent:{type:'STRING',enum:['american','british','australian']},voice:{type:'STRING',enum:['warm','breezy','lively','soft','firm']},name:str('Your new name')}}}];
// Tried in order until one is accepted; the winner is remembered.
const ROUTES=[['gemini-3.8-live',2],['gemini-3.8-live',1],['gemini-4-live',1],['gemini-live-1',1],['gemini-3.8-live',0]];
const TEXT=['gemini-3.6-flash','gemini-flash-latest'];

/* ---------- tools ---------- */
function use(c,f){
  const a=f.args||{};
  if(f.name==='correct'&&a.better){const m={said:String(a.said||''),better:String(a.better),why:String(a.why||'')};c.fixes.push(m);showFix(m);addBook([m])}
  if(f.name==='express')body?.mood(a.feeling);
  if(f.name==='become'){const w=String(a.character||'');c.role=/yourself|mira/i.test(w)||w.toLowerCase()===S.name.toLowerCase()?'':w;$('role').textContent=c.role?'as '+c.role:''}
  if(f.name==='remember'&&a.fact)addMem([String(a.fact)]);
  if(f.name==='forget'&&a.about){const w=String(a.about).toLowerCase();store.set('mem',w==='everything'?[]:store.get('mem',[]).filter(m=>!m.toLowerCase().includes(w)));if(w==='everything'){store.del('hook');store.del('book');store.del('topics')}c.forgot.push(w)}
  if(f.name==='settings'){if(PACE[a.pace])S.pace=a.pace;if(WAITS[a.thinking_time])S.wait=WAITS[a.thinking_time];if(VOICES[a.voice])S.voice=VOICES[a.voice];if(ACC[a.accent])S.accent=a.accent;if(a.name)S.name=String(a.name).slice(0,20);store.set('set',S);$('name').textContent=S.name}
}
let fixT;
function showFix(m){const e=$('fix');e.textContent=m.better;e.className='';clearTimeout(fixT);fixT=setTimeout(()=>{e.className='go';setTimeout(()=>{if(e.className==='go')e.textContent=''},500)},9000)}
const same=(a,b)=>a.toLowerCase().replace(/\W+/g,'')===b.toLowerCase().replace(/\W+/g,'');
const DAY=864e5,GAP=[1,3,7,16,35];
const due=()=>store.get('book',[]).filter(m=>(m.due||0)<=Date.now()+DAY/4).sort((a,b)=>(b.n||1)-(a.n||1)||(a.due||0)-(b.due||0)).slice(0,6);
// a mistake that was practised and did not come back waits longer next time
function settle(asked,fixes){const b=store.get('book',[]);for(const m of b)if(asked.some(x=>same(x.better,m.better))&&!fixes.some(x=>same(x.better,m.better))){m.lv=Math.min(GAP.length-1,(m.lv||0)+1);m.due=Date.now()+GAP[m.lv]*DAY}store.set('book',b)}
function progress(){const h=store.get('hist',[]).filter(x=>x.talk>40);if(h.length<2)return '';const f=a=>{const t=a.reduce((n,x)=>n+x.talk,0)/60,w=a.reduce((n,x)=>n+x.words,0),e=a.reduce((n,x)=>n+x.slips,0),r=a.reduce((n,x)=>n+x.turns,0);return `about ${Math.round(w/t)} words a minute while speaking, ${Math.round(w/Math.max(1,r))} words a turn, ${(e/Math.max(1,w)*100).toFixed(1)} slips per 100 words`};return `Last call${h.length>3?'s':''}: ${f(h.slice(0,3))}.${h.length>5?`\nHis first calls: ${f(h.slice(-3))}.`:''}\nThese come from speech recognition, so treat them as rough.`}
function addBook(l){const b=store.get('book',[]);for(const m of l){const i=b.findIndex(x=>same(x.better,m.better));if(i>=0){const x=b.splice(i,1)[0];x.n=(x.n||1)+1;x.lv=0;x.due=Date.now()+DAY;b.unshift(x)}else b.unshift({...m,n:1,lv:0,due:Date.now()+DAY})}store.set('book',b.slice(0,120))}
function addMem(l){const b=store.get('mem',[]);for(const f of l)if(f&&!b.some(x=>same(x,f)))b.unshift(f);store.set('mem',b.slice(0,80))}

/* ---------- sound ---------- */
const AC=window.AudioContext||window.webkitAudioContext,out=new AC({sampleRate:24000});
let body=null,C=null;
const b64=buf=>{const u=new Uint8Array(buf);let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s)};
function play(c,data){
  const bin=atob(data),n=bin.length>>1;if(!n)return;
  const buf=out.createBuffer(1,n,24000),f=buf.getChannelData(0);
  for(let i=0;i<n;i++){let v=bin.charCodeAt(i*2)|bin.charCodeAt(i*2+1)<<8;if(v>32767)v-=65536;f[i]=v/32768}
  const s=out.createBufferSource();s.buffer=buf;s.connect(body?body.input:out.destination);
  c.next=Math.max(c.next,out.currentTime+(c.next>out.currentTime?.05:body?.lead||.05));body?.say?.(f,c.next,24000);s.start(c.next);c.next+=buf.duration;c.src.add(s);s.onended=()=>c.src.delete(s);
}
function hush(c){for(const s of c.src)try{s.stop()}catch{}c.src.clear();c.next=0;body?.hush?.()}

/* ---------- line to the voice model ---------- */
const send=(c,o)=>{if(c.ready&&c.ws?.readyState===1)c.ws.send(JSON.stringify(o))};
function connect(c){
  c.ready=false;const [model,tools]=ROUTES[c.route];
  const setup={model:'models/'+model,
    generationConfig:{responseModalities:['AUDIO'],speechConfig:{voiceConfig:{prebuiltVoiceConfig:{voiceName:S.voice}}}},
    systemInstruction:{parts:[{text:c.prompt+(c.role?`\n\nRIGHT NOW you are playing: ${c.role}.`:'')}]},
    realtimeInputConfig:{automaticActivityDetection:{silenceDurationMs:+S.wait}},
    inputAudioTranscription:{},outputAudioTranscription:{},contextWindowCompression:{slidingWindow:{}},
    sessionResumption:c.handle?{handle:c.handle}:{}};
  if(tools)setup.tools=[{functionDeclarations:TOOLS.map(t=>tools===2?{...t,behavior:'NON_BLOCKING'}:t)}];
  const ws=c.ws=new WebSocket('wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key='+encodeURIComponent(store.get('key','')));
  ws.binaryType='arraybuffer';ws.onopen=()=>ws.send(JSON.stringify({setup}));
  ws.onmessage=e=>{
    if(C!==c||c.ws!==ws)return;
    let m;try{m=JSON.parse(typeof e.data==='string'?e.data:new TextDecoder().decode(e.data))}catch{return}
    if(m.setupComplete){c.ready=true;c.tries=0;
      if(!c.on){c.on=true;store.set('route',c.route);c.start=Date.now();send(c,{realtimeInput:{text:'(The video call just connected. He can see you. Start talking.)'}})}}
    const r=m.sessionResumptionUpdate;if(r?.resumable&&r.newHandle)c.handle=r.newHandle;
    if(m.toolCall?.functionCalls){const fs=m.toolCall.functionCalls;for(const f of fs)use(c,f);
      send(c,{toolResponse:{functionResponses:fs.map(f=>({id:f.id,name:f.name,response:{result:'ok',scheduling:'SILENT'}}))}})}
    if(m.goAway&&c.handle){connect(c);ws.close();return}
    const s=m.serverContent;if(!s)return;
    if(s.interrupted)hush(c);
    if(s.inputTranscription?.text)say(c,'me',s.inputTranscription.text);
    for(const p of s.modelTurn?.parts||[])if(p.inlineData?.data)play(c,p.inlineData.data);
    if(s.outputTranscription?.text)say(c,'ai',s.outputTranscription.text);
    if(s.turnComplete||s.interrupted)c.open=null;
  };
  ws.onclose=e=>{
    if(C!==c||c.ws!==ws)return;
    const why=e.reason||'',key=/api.?key/i.test(why),lim=/quota|exhausted|rate limit/i.test(why);
    if(!c.on&&!key&&!lim&&(e.code===1007||e.code===1008||/not found|not supported|invalid|unknown/i.test(why))&&c.hops<ROUTES.length-1){c.hops++;c.route=(c.route+1)%ROUTES.length;return connect(c)}
    if(c.on&&!key&&!lim&&c.tries<4){c.tries++;cap('Lost you for a second...');return void setTimeout(()=>{if(C===c)connect(c)},600*c.tries)}
    if(key)store.del('key');
    hang(key?'That key is not working. Please paste a new one.':lim?'The free limit is used up for now. Try again a little later.':'I could not connect. Check your internet and try again.'+(why?' ('+why.slice(0,140)+')':''));
  };
}

/* ---------- words on screen ---------- */
const cap=(t,me)=>{$('cap').textContent=t;$('cap').className=me?'me':''};
const tail=t=>t.length>120?'...'+t.slice(-112).replace(/^\S*\s/,''):t;
function say(c,who,text){
  if(!c.open||c.open.who!==who){c.open={who,text:''};c.log.push(c.open)}
  c.open.text+=text;cap(tail(c.open.text.trim()),who==='me');
}

/* ---------- call ---------- */
const inCall=on=>{document.body.classList.toggle('calling',on);$('call').setAttribute('aria-label',on?'End the call':'Talk to me');$('lab').textContent=on?'End':'Talk to me';if(on){$('keybox').hidden=true;$('dock').hidden=$('cap').hidden=false}else{$('fix').textContent='';needKey()}};
const needKey=()=>{const no=!store.get('key','');$('keybox').hidden=!no;$('dock').hidden=no;$('cap').hidden=no};
async function dial(){
  if(!store.get('key',''))return needKey()
  out.resume();
  const mic=new AC(),c=C={hops:0,route:Math.min(store.get('route',0),ROUTES.length-1),tries:0,log:[],fixes:[],forgot:[],open:null,src:new Set,next:0,handle:null,on:false,start:0,muted:false,role:'',floor:.004,lv:0,hold:0,talk:0,asked:due(),prompt:prompt(),in:mic};
  mic.resume();inCall(true);cap('Calling...');body?.look(4000);
  try{c.mic=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true,channelCount:1}})}
  catch{if(C===c)hang('I cannot hear you. Allow the microphone from the icon next to the address, then try again.');return}
  if(C!==c){c.mic.getTracks().forEach(t=>t.stop());return}
  try{
    await mic.audioWorklet.addModule('lib/mic.js');if(C!==c)return;
    const n=new AudioWorkletNode(mic,'mic16'),z=mic.createGain();z.gain.value=0;mic.createMediaStreamSource(c.mic).connect(n);n.connect(z);z.connect(mic.destination);
    n.port.onmessage=e=>{if(C===c&&c.on&&!c.src.size){const a=new Int16Array(e.data);let q=0;for(let i=0;i<a.length;i+=8)q+=Math.abs(a[i]);q/=a.length/8*32768;c.lv=q;c.floor=Math.min(.02,c.floor*.998+Math.min(q,c.floor*3)*.002);if(q>Math.max(.008,c.floor*3.2))c.hold=12;if(c.hold>0){c.hold--;c.talk+=.04}}if(C===c&&!c.muted)send(c,{realtimeInput:{audio:{data:b64(e.data),mimeType:'audio/pcm;rate=16000'}}})};
  }catch{if(C===c)hang('The microphone did not work in this browser. Please try Chrome.');return}
  awake(c);connect(c);
}
const awake=async c=>{try{c.lock=await navigator.wakeLock?.request('screen');if(C!==c)c.lock?.release()}catch{}};
function hang(msg){
  const c=C;if(!c)return;C=null;hush(c);try{c.ws?.close()}catch{}
  c.mic?.getTracks().forEach(t=>t.stop());c.lock?.release?.().catch(()=>{});c.in.close().catch(()=>{});
  inCall(false);$('role').textContent='';body?.mood('happy');cap(msg||IDLE);
  const log=c.log.map(l=>({who:l.who,text:l.text.trim()})).filter(l=>l.text),mine=log.filter(l=>l.who==='me');
  if(mine.length){const h={id:Date.now(),role:c.role,sec:Math.round((Date.now()-c.start)/1000),talk:Math.round(c.talk),turns:mine.length,words:mine.reduce((n,l)=>n+l.text.split(/\s+/).length,0),slips:c.fixes.length,fixes:c.fixes,log};settle(c.asked,c.fixes);keep(h);review(h,c.forgot)}
}
$('call').onclick=()=>C?hang():dial();
document.addEventListener('visibilitychange',()=>{if(C&&!document.hidden){C.in.resume();out.resume();awake(C)}});
setInterval(()=>{if(C&&!C.src.size)body?.look(3500)},1000);

/* ---------- after the call: she quietly updates what she knows, nothing is shown ---------- */
async function review(h,forgot){
  const o=k=>({type:'OBJECT',properties:Object.fromEntries(k.map(x=>[x,{type:'STRING'}])),required:k}),arr=items=>({type:'ARRAY',items});
  const text=`Below is a spoken English practice call. ME is a Bangladeshi man learning English. AI is ${S.name}, his AI friend, who may have been acting a character he asked for. The text came from speech recognition, so ignore punctuation, capitals and obvious mis-hearings. Write everything in English.
- mistakes: up to 6 real, useful ones from ME's lines. said = his words, better = the fluent version, why = very short reason. Do not invent any. Leave out these, already noted: ${JSON.stringify(h.fixes.map(f=>f.better))}
- facts: lasting facts he told about his real life, short sentences. Nothing from an acted scene.${forgot.length?` Nothing about: ${forgot.join(', ')}.`:''} Never include health, money, passwords or ID details. Often empty.
- topic: what they talked about, one short line with the questions she asked.
- hook: one or two sentences for how ${S.name} should open the next call: continue her own small story, or follow up on something he said he would do.

${h.log.map(l=>(l.who==='me'?'ME: ':'AI: ')+l.text).join('\n').slice(-24000)}`;
  const req=JSON.stringify({contents:[{role:'user',parts:[{text}]}],generationConfig:{responseMimeType:'application/json',responseSchema:{type:'OBJECT',properties:{mistakes:arr(o(['said','better','why'])),facts:arr({type:'STRING'}),hook:{type:'STRING'},topic:{type:'STRING'}},required:['mistakes','facts','hook','topic']}}});
  for(const m of TEXT)try{
    const r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`,{method:'POST',keepalive:req.length<60000,headers:{'Content-Type':'application/json','x-goog-api-key':store.get('key','')},body:req});
    if(!r.ok)continue;
    const j=await r.json(),d=JSON.parse(j.candidates[0].content.parts.filter(p=>!p.thought).map(p=>p.text||'').join(''));
    if(d.hook)store.set('hook',d.hook);addBook(d.mistakes||[]);{const a=store.get('hist',[]),x=a.find(x=>x.id===h.id);if(x){x.slips+=(d.mistakes||[]).length;store.set('hist',a)}}addMem(d.facts||[]);if(d.topic)store.set('topics',[String(d.topic).slice(0,240),...store.get('topics',[])].slice(0,8));return;
  }catch{}
}
// only times and counts of recent calls are kept, not what was said
function keep(h){store.set('hist',[{id:h.id,sec:h.sec,talk:h.talk,turns:h.turns,words:h.words,slips:h.slips},...store.get('hist',[])].slice(0,60))}

/* ---------- key ---------- */
$('keybox').onsubmit=e=>{e.preventDefault();const k=$('key').value.trim();if(!k)return $('key').focus();store.set('key',k);store.del('route');$('key').value='';needKey();cap(IDLE)};
needKey();

/* ---------- the room: deep wine red, one soft light behind her ---------- */
{
  const cv=$('sky'),g=cv.getContext('2d');let W,H;const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const grain=document.createElement('canvas');grain.width=grain.height=160;{const x=grain.getContext('2d'),d=x.createImageData(160,160);for(let i=0;i<d.data.length;i+=4){const v=Math.random()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=11}x.putImageData(d,0,0)}
  function paint(t){
    const M=Math.max(W,H),cx=W*(.5+.012*Math.sin(t/6100)),cy=H*(W>H?.40:.33);
    g.fillStyle='#1c070b';g.fillRect(0,0,W,H);
    let k=g.createRadialGradient(cx,cy,0,cx,cy,M*(W>H?.52:.62));k.addColorStop(0,'#9a3b3c');k.addColorStop(.26,'#782730');k.addColorStop(.6,'#42121a');k.addColorStop(1,'rgba(28,7,11,0)');g.fillStyle=k;g.fillRect(0,0,W,H);
    // tall window light falling across the wall
    g.save();g.globalCompositeOperation='screen';g.translate(W*(W>H?.74:.86),H*.06);g.transform(1,0,-.30,1,0,0);const w=M*.085,h=M*.60,a=.15+.03*Math.sin(t/3700);
    for(let i=0;i<2;i++)for(let j=0;j<3;j++){const x=i*w*1.16,y=j*h*.345;for(let b=0;b<5;b++){g.fillStyle=`rgba(255,190,150,${a/5})`;const e=(b-2)*M*.0035;g.fillRect(x+e,y+e,w-e*2,h*.32-e*2)}}g.restore();
    k=g.createLinearGradient(0,H*.55,0,H);k.addColorStop(0,'rgba(20,4,8,0)');k.addColorStop(1,'rgba(20,4,8,.8)');g.fillStyle=k;g.fillRect(0,0,W,H);
    g.fillStyle=g.createPattern(grain,'repeat');g.fillRect(0,0,W,H);
  }
  const size=()=>{W=cv.width=Math.min(1100,innerWidth);H=cv.height=Math.round(W*innerHeight/innerWidth);paint(0)};
  addEventListener('resize',size);size();
  addEventListener('mira-look',e=>{cv.style.transform=`scale(1.10) translate(${(-e.detail.x*2.6).toFixed(2)}%,${(-e.detail.y*1.4).toFixed(2)}%)`});
  if(!still)setInterval(()=>{if(!document.hidden)paint(performance.now())},120);
  // voice ring: blush when she speaks, gold when he does
  const rc=$('ring'),r=rc.getContext('2d');let her=0,him=0;
  (function loop(t){
    r.clearRect(0,0,360,360);const on=!!C?.on;her+=((on&&body?body.level:0)-her)*.22;him+=((on&&!C.src.size?Math.min(1,C.lv*14):0)-him)*.22;
    const idle=.5+.5*Math.sin(t/1300);
    for(let i=0;i<3;i++){r.beginPath();const amp=his=>his*(16-4*i);for(let a=0;a<=64;a++){const q=a/64*Math.PI*2,R=94+i*9+(on?0:idle*2.5*i)+(amp(her)+amp(him))*(.55+.45*Math.sin(q*3+t/(230+i*70)+i*2))*(.6+.4*Math.sin(q*5-t/(310+i*40)));r.lineTo(180+Math.cos(q)*R,180+Math.sin(q)*R)}r.closePath();
      r.lineWidth=3-i*.7;r.strokeStyle=him>her?`rgba(233,201,143,${(.75-.22*i)*(on?.35+him:.0)})`:`rgba(243,185,164,${(.8-.24*i)*(on?.35+her:.28)})`;r.stroke()}
    if(still)setTimeout(()=>loop(performance.now()),400);else requestAnimationFrame(loop)
  })(0);
}

/* ---------- wake her up ---------- */
makeBody($('body'),out,p=>{$('load').firstChild.style.width=Math.round(p*100)+'%'}).then(b=>{
  body=window.mira=b;$('body').classList.add('on');$('load').classList.add('done');b.intro();$('call').disabled=false;if(!C)cap(IDLE);
  b.look(5000);const fit=()=>b.fit(innerWidth/innerHeight);fit();addEventListener('resize',fit);
}).catch(e=>{console.error(e);$('load').classList.add('done');$('call').disabled=false;cap('My video did not load on this device, but we can still talk.')});
