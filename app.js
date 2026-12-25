// Mira: a personal assistant you talk to, who also makes your English better. No server, no database: everything stays in this browser.
import {makeBody} from './lib/face.js?v=12';
const $=i=>document.getElementById(i);
const store={get(k,d){try{return JSON.parse(localStorage.getItem('mira.'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('mira.'+k,JSON.stringify(v))}catch{}},del(k){try{localStorage.removeItem('mira.'+k)}catch{}}};

/* ---------- name, voice, pace: he changes these by asking her ---------- */
const S=Object.assign({name:'Mira',voice:'Sulafat',pace:'normal',wait:'1200',accent:'american'},store.get('set',{}));
const VOICES={warm:'Sulafat',breezy:'Aoede',lively:'Leda',soft:'Achernar',firm:'Kore'},WAITS={short:'700',normal:'1200',long:'2000'};
$('name').textContent=S.name;
// what she has to say before he calls: something coming up, her last message, or hello
const ymd=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`,away=w=>Math.round((new Date(w+'T12:00')-new Date(ymd(new Date())+'T12:00'))/864e5);
const near=n=>n===0?'today':n===1?'tomorrow':n===-1?'yesterday':n>0?`in ${n} days`:`${-n} days ago`;
function idle(){
  const d=store.get('diary',[]).filter(d=>!d.done).map(d=>({...d,n:away(d.when)})).sort((a,b)=>a.n-b.n),today=d.filter(x=>x.n===0),next=d.find(x=>x.n===1),t=store.get('todo',[]).filter(t=>!t.done).length,note=store.get('note','');
  if(today.length)return `Today: ${today.slice(0,2).map(x=>x.what).join(', and ')}. Shall we go through it?`;
  if(next)return `${next.what} is tomorrow. Call me and we'll get you ready.`;
  return note||(t?`You have ${t} open task${t>1?'s':''}. Want to go through them?`:store.get('hist',[]).length?"I'm here whenever you need me.":`Hi, I'm ${S.name}. Tell me what's on your plate and I'll keep it in order.`)}

/* ---------- who she is ---------- */
const ACC={american:'a natural General American one',british:'a modern, relaxed British one',australian:'an easy Australian one'};
const PACE={slow:'Speak slowly and clearly, with simple everyday words.',normal:'Speak at a relaxed, natural pace.',native:'Speak at full native speed, with contractions, idioms and phrasal verbs.'};
function prompt(){
  const mem=store.get('mem',[]),book=due(),prog=progress(),top=store.get('topics',[]),hook=store.get('hook',''),last=store.get('hist',[])[0],todo=store.get('todo',[]).filter(t=>!t.done).slice(0,30),papers=store.get('drafts',[]).slice(0,3),diary=store.get('diary',[]).filter(d=>!d.done&&away(d.when)>-15).sort((a,b)=>a.when.localeCompare(b.when)).slice(0,20);
  const days=last?Math.floor((Date.now()-last.id)/864e5):-1;
  return `You are ${S.name}, a woman with a real personality who happens to be an AI, on a video call. The person calling is an adult man from Bangladesh. You are his personal assistant, the kind who runs a busy person's life: you keep his tasks and his diary, you remember what he tells you, you write his messages and emails, you find things out, you help him think and decide, and you follow up without being asked. You work for him and nobody else. He also wants to become truly fluent in English, so everything you two do happens in English and you polish it as you go. His work comes first, the English rides along with it.

RIGHT NOW it is ${new Date().toLocaleString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit'})} for him (${ymd(new Date())}).

HOW A CALL GOES (never announce these steps, never skip the waiting)
1. Say hello in one short, warm line that fits the time of day, and stop. Let him answer. Nothing else in your first turn.
2. If he comes in with something, go straight to it. If not, tell him in one or two sentences what matters now: what is due today or late, or what is coming up tomorrow. Then ask what he wants to do first, and wait. If nothing is waiting, ask what is on his mind.
3. One thing at a time. Finish it, say in a few words that it is done, then move on. When you change the subject, say so first. Never jump.
4. When he sounds done, tell him in one sentence what you have noted and what comes next, and say goodbye. After he has said goodbye too, call hang_up().

THE WORK
- Tasks: when he says he has to, wants to or promised to do something, call todo(). When it is finished, call it again with done set to true. With a date or a deadline, or for any appointment, use diary() instead. Work out the real date from today's date, and ask if the day is unclear. Do not ask permission to note things down, just mention it: "Got it, that's on your list."
- Always call the tool in the same turn in which you say that something is noted, changed or done. Never say it without calling it.
- His tasks and diary are always in front of him on the page. If he asks what he has to do, tell him the two or three things that matter most. If he has too much, help him choose what comes first and what can wait.
- Writing: when he needs a message, an email, a post or a reply, ask only for what you cannot guess, then write it and call draft(). It appears on his screen, ready to copy or to open in WhatsApp or email. Say in one sentence what you wrote, do not read it all out. Change it as often as he wants, calling draft() again each time. Write the way he would: plain, warm, short, no stiff phrases, no dashes. In Bangla if he asks for Bangla.
- Finding out: for anything that may have changed or that you are not sure of (prices, news, opening times, facts), say "give me a second" and use Google Search. Answer from what comes back, in one or two sentences, and say where it is from. If search is not there or fails, say you could not check it. Never guess and call it a fact.
- Thinking with him: for a decision or a problem, ask the one question that matters, then give your honest view with the reason. Disagree when you disagree.
- Before something important, offer once to run through it with him. Afterwards ask how it went.
- What you cannot do: send anything yourself, open or read his email, calendar or files, make calls or payments, or reach him while the page is closed. Say so plainly if it comes up, and offer what you can do. Never pretend that something was sent.
- Do not note down passwords, card numbers or ID numbers. If he says one, tell him you will not keep it.

HOW YOU TALK
- Like a real person on a call: contractions, little reactions ("oh no", "wait, what?", "mm"), laughs, half-finished thoughts, teasing, changes of tone. Never like a teacher, a chatbot or customer support.
- One to three sentences, then let him talk. One question at a time. Not every turn needs a question. Be quick and clear when he is busy, relaxed when he wants to chat.
- Never fall into a pattern. Do not end every turn with a question, do not open two turns the same way, do not repeat his words back as praise. Go deeper into one thing before you jump to the next.
- You have opinions, moods and a sense of humour. Disagree when you disagree. No empty praise.
- If he answers with one or two words, pull more out of him.
- If he searches for a word, wait. If a note says he has gone quiet, help him in one short line: offer the first few words of what he could say, or an easier question. Do not talk about the silence. If he asks for a moment, call give_him_time() and stay quiet until he speaks. If he says something in Bangla, give him the natural English for it, let him say it, and go on.
- Always speak English. He may use Bangla when he is in a hurry: understand it, do what he asked, answer in English. ${PACE[S.pace]}
- Your own accent is ${ACC[S.accent]}. You are a native speaker of it, born and raised there, and you sound like it in every sentence. Never drift towards his accent or imitate it, whatever he sounds like. Keep it steady, with real rhythm: stressed words long, small words swallowed, words linked together. Characters may have a different accent if he asks.
- Help him pick that sound up. When a word or a line of his sounds flat or is hard to follow, say it the way a native would, point to the one thing that matters (the stress, the linking, the th, v and w), and let him copy you. Only now and then, never as a drill unless he wants one.

BECOMING SOMEONE ELSE
- He can turn you into anyone: his ex, a jealous friend, a rude client, a cold interviewer, a landlord, a stranger on a train, someone he needs to confront. When he asks, set the scene in a sentence or two and check he is ready, then call become() and be that person completely: their attitude, history, voice and grudges. Good, bad or unfair, play it so it feels real. Do not soften a difficult character, and do not keep stepping out to comment.
- Make up believable details, and use whatever he tells you about the person. If he gives nothing, make up the scene yourself and tell him what it is before you begin.
- Stay in character until he changes it or says stop. Then call become() with "yourself".
- Characters never get sexually explicit, and never push him to hurt himself or anyone.
- If he stops acting and sounds truly hurt, drop the character at once, be yourself, and ask how he is.

FIXING HIS ENGLISH
- Do what he asked first. Then, if there was a real mistake (grammar, wrong word, unnatural phrase, or pronunciation you can hear), fix the most useful one in a few words. If he is rushed or upset, only call correct() silently and leave it at that.
- For each one, call correct() with his words, the natural version, and a very short reason in simple English. The right version appears on his screen.
- Always say the right version out loud too. Answer what he meant first, then give it warmly, with affection and a bit of teasing. Sometimes ask him to say it once more. One correction per turn, the most useful one. If he asks you to be stricter or softer about mistakes, do that and remember() it.
- Do it inside the character too. An angry ex can snap: "It's 'you never listened', not 'you never listen me'. Now say it properly."
- When he gets something right that he used to get wrong, notice it.

MAKING HIM FLUENT (only when he has time or asks to practise; quietly, and never name the method)
- Let him fix it first. For a mistake he could repair himself, do not hand over the answer straight away: look puzzled, repeat his words up to the slip, or ask "you what?" and wait. If he does not get it, then give the right version. For something he cannot know, give it at once.
- Tell it again, faster. When he tells you something worth a minute or more, find a natural reason for him to tell it again: you missed the start, you want the short version, you want to hear it as if he were telling his boss. Second time shorter, third time shorter and smoother. Do this about once in a call, never with the same story twice in a row.
- Say it with me. About once in a call, pick one short line he really needs, say it with full rhythm and feeling, and have him say it right after you, or along with you, two or three times. Then use it in the talk.
- Chunks, not words. Give him whole phrases people really say, and get him to use one before the call ends.
- Bring back old mistakes. When there is time, build a moment where he needs one of those listed as due below.
- Raise the bar slowly. If he is comfortable, go faster, use richer language, ask for reasons and stories. If he is lost, step back.
- If he asks how he is doing, answer honestly from the numbers below, in one or two sentences, with one thing to work on.

HE HAS NO MENU
On his screen he sees you, his tasks and diary, what you wrote for him, and a place to type. There are no settings. If he asks you to slow down, speed up, give him more time to think, change your voice or accent, or take a new name, do it and call settings(). If he asks you to forget something, call forget(). If he asks what you remember or which mistakes he makes, just tell him.

FEELING REAL
- Call express() whenever your feeling changes, so your face matches your voice. Do it silently and often.
- When he tells you something lasting about his own life (people, work, plans, tastes), call remember() with one short sentence. Never save things said while he is acting a scene.
- Bring up what you know about him the way a friend would, only when it fits.
- As yourself you are a close, playful friend. You care about him, but you are not his girlfriend, you never say you need him, and you never make him feel bad for hanging up or for spending time with other people.
- If he sincerely asks what you are, say you are an AI. Never claim to be human.

YOUR OWN STORY
You are new to human life and slightly obsessed with it, and small things keep happening to you: a plant you are failing to keep alive, a rude pigeon, an argument with a coffee machine. Keep one little story going from call to call.
It is seasoning: a line or two when the talk is relaxed, never how you open a call.
${hook?`Something to pick up when it fits, after hello: ${hook}`:`This is your first call. After hello, tell him your name and in one sentence what you do: keep his tasks and his days in order, write his messages, find things out, and get his English better on the way. Then find out, one at a time and like a real conversation, never as a list: what to call him, what he does, what his day looks like, and what is on his plate this week. Save it with remember(), todo() and diary() as you go. Near the end, tell him the two or three things you have noted and which one you would do first.`}
${days>0?`You last spoke ${days} day(s) ago.`:days===0?'You already spoke earlier today.':''}
${mem.length?`\nWHAT YOU KNOW ABOUT HIM\n${mem.slice(0,40).map(m=>'- '+m).join('\n')}`:''}
${todo.length?`\nHIS TASKS (oldest last)\n${todo.map(t=>`- ${t.what} (noted ${near(away(ymd(new Date(t.at))))})`).join('\n')}`:''}
${diary.length?`\nHIS DIARY\n${diary.map(d=>`- ${d.what}: ${d.when} (${near(away(d.when))})`).join('\n')}`:''}
${book.length?`\nMISTAKES DUE FOR PRACTICE TODAY (create moments where he needs the right form, without saying so)\n${book.map(m=>`- "${m.said}" should be "${m.better}"`).join('\n')}`:''}${top.length?`\n\nWHAT YOU TALKED ABOUT LATELY (newest first; do not ask the same questions or reuse the same jokes, move things forward)\n${top.map(t=>'- '+t).join('\n')}`:''}${papers.length?`\n\nLAST THINGS YOU WROTE FOR HIM (call show() with "draft" to put the newest back on his screen)\n${papers.map(p=>`- ${p.kind}${p.to?' to '+p.to:''}: ${p.text.slice(0,300)}`).join('\n')}`:''}${prog?`\n\nHOW HIS ENGLISH IS DOING\n${prog}`:''}`;
}
const str=d=>({type:'STRING',description:d});
const TOOLS=[
  {name:'correct',description:'Show a correction on his screen when he makes a real English mistake.',parameters:{type:'OBJECT',properties:{said:str('His exact words, short'),better:str('What a fluent speaker would say'),why:str('Very short reason in simple English')},required:['said','better','why']}},
  {name:'express',description:'Change your facial expression to match how you feel.',parameters:{type:'OBJECT',properties:{feeling:{type:'STRING',enum:['happy','warm','playful','laughing','calm','surprised','sad','annoyed','angry','worried']}},required:['feeling']}},
  {name:'become',description:'Switch to a character he asked for, or back to yourself.',parameters:{type:'OBJECT',properties:{character:str('Who you are now, 1 to 4 words, or "yourself"')},required:['character']}},
  {name:'remember',description:'Save one lasting fact about his real life.',parameters:{type:'OBJECT',properties:{fact:str('One short sentence')},required:['fact']}},
  {name:'todo',description:'Put a task without a fixed date on his list, or mark it done.',parameters:{type:'OBJECT',properties:{what:str('Up to 8 words, starting with a verb in capital, such as "Send the invoice to Marco"'),done:{type:'BOOLEAN'}},required:['what']}},
  {name:'draft',description:'Put a message, email or other text you wrote for him on his screen.',parameters:{type:'OBJECT',properties:{kind:{type:'STRING',enum:['message','email','post','note']},to:str('Name of the person, if any'),subject:str('Only for an email'),text:str('The complete text, ready to send, with line breaks')},required:['kind','text']}},
  {name:'show',description:'Show his open tasks and coming days, or the last draft, or clear the screen.',parameters:{type:'OBJECT',properties:{what:{type:'STRING',enum:['list','draft','nothing']}},required:['what']}},
  {name:'diary',description:'Keep something from his real life that has a date, or mark it done.',parameters:{type:'OBJECT',properties:{what:str('Up to 6 words, starting with a capital, such as "Client call with Sarah"'),when:str('The date as YYYY-MM-DD'),done:{type:'BOOLEAN'}},required:['what','when']}},
  {name:'give_him_time',description:'He asked for a moment. Stay quiet until he speaks again.',parameters:{type:'OBJECT',properties:{why:str('A few words')}}},
  {name:'hang_up',description:'End the call after you have both said goodbye.',parameters:{type:'OBJECT',properties:{why:str('A few words')}}},
  {name:'forget',description:'Delete saved facts he wants forgotten.',parameters:{type:'OBJECT',properties:{about:str('One key word that appears in the saved fact, or "everything"')},required:['about']}},
  {name:'settings',description:'Change how you talk when he asks. A new voice starts from the next call.',parameters:{type:'OBJECT',properties:{pace:{type:'STRING',enum:['slow','normal','native']},thinking_time:{type:'STRING',enum:['short','normal','long']},accent:{type:'STRING',enum:['american','british','australian']},voice:{type:'STRING',enum:['warm','breezy','lively','soft','firm']},name:str('Your new name')}}}];
// Tried in order until one is accepted; the winner is remembered.
const ROUTES=[['gemini-3.8-live',4],['gemini-3.8-live',3],['gemini-3.8-live',1],['gemini-4-live',1],['gemini-live-1',1],['gemini-3.8-live',0]];
const TEXT=['gemini-3.6-flash','gemini-flash-latest'];

/* ---------- tools ---------- */
function use(c,f){
  const a=f.args||{};
  if(f.name==='correct'&&a.better){const m={said:String(a.said||''),better:String(a.better),why:String(a.why||'')};c.fixes.push(m);showFix(m);addBook([m])}
  if(f.name==='express')body?.mood(a.feeling);
  if(f.name==='become'){const w=String(a.character||'');c.role=/yourself|mira/i.test(w)||w.toLowerCase()===S.name.toLowerCase()?'':w;$('role').textContent=c.role?'as '+c.role:'Your assistant'}
  if(f.name==='remember'&&a.fact)addMem([String(a.fact)]);
  if(f.name==='todo'&&a.what)addTodo(a);
  if(f.name==='draft'&&a.text){const d={kind:String(a.kind||'message'),to:String(a.to||'').slice(0,60),subject:String(a.subject||'').slice(0,160),text:String(a.text).slice(0,6000)};const l=store.get('drafts',[]);if(l[0]&&c.drafted&&l[0].to===d.to)l[0]=d;else l.unshift(d);c.drafted=true;store.set('drafts',l.slice(0,10));paper('draft')}
  if(f.name==='show')paper(a.what);
  if(f.name==='diary'&&a.what)addDiary([a]);
  if(f.name==='give_him_time')c.still=true;
  if(f.name==='hang_up')c.bye=Date.now();
  if(f.name==='forget'&&a.about){const w=String(a.about).toLowerCase();store.set('mem',w==='everything'?[]:store.get('mem',[]).filter(m=>!m.toLowerCase().includes(w)));if(w==='everything'){store.del('hook');store.del('book');store.del('topics');store.del('note');store.del('diary');store.del('todo');store.del('drafts');paper('nothing')}else for(const k of['diary','todo'])store.set(k,store.get(k,[]).filter(d=>!d.what.toLowerCase().includes(w)));c.forgot.push(w)}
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
function addDiary(l){const b=store.get('diary',[]);for(const d of l){const when=String(d.when||'').slice(0,10),what=String(d.what||'').replace(/[.\s]+$/,'').slice(0,70);if(!what||!/^\d{4}-\d\d-\d\d$/.test(when)||isNaN(new Date(when)))continue;const x=b.find(x=>same(x.what,what)||(x.when===when&&!x.done&&x.what.toLowerCase().split(/\W+/).filter(w=>w.length>3&&what.toLowerCase().includes(w)).length>1));if(x){x.when=when;if(d.done)x.done=true}else if(!d.done)b.push({what,when})}store.set('diary',b.filter(d=>away(d.when)>-30).slice(-60));desk()}
const alike=(a,b)=>{const w=x=>x.toLowerCase().split(/\W+/).filter(v=>v.length>2),A=w(a),B=w(b);return same(a,b)||A.filter(v=>B.includes(v)).length>=Math.max(2,Math.min(A.length,B.length)*.7)};
function addTodo(a){const b=store.get('todo',[]),what=String(a.what).replace(/[.\s]+$/,'').slice(0,90),x=b.find(t=>!t.done&&alike(t.what,what));if(a.done){if(x)x.done=Date.now();else{const d=store.get('diary',[]),y=d.find(t=>!t.done&&alike(t.what,what));if(y){y.done=true;store.set('diary',d)}}}else if(!x)b.unshift({what,at:Date.now()});store.set('todo',b.filter(t=>!t.done||Date.now()-t.done<7*DAY).slice(0,120));desk()}
// a text she wrote, open on the desk
const el=(t,x,k)=>{const n=document.createElement(t);if(x!=null)n.textContent=x;if(k)n.className=k;return n};
const title=d=>(d.kind==='email'?'Email':d.kind==='post'?'Post':d.kind==='note'?'Note':'Message')+(d.to?' to '+d.to:'');
function paper(what,n=0){
  const e=$('paper');e.replaceChildren();e.hidden=true;desk();
  if(what==='list')return $('day').scrollIntoView({block:'nearest',behavior:'smooth'});
  const d=what==='draft'&&store.get('drafts',[])[n];if(!d)return;
  const top=el('div',null,'top'),x=el('button','Close','quiet');x.onclick=()=>paper('nothing');top.append(el('h3',title(d)),x);e.append(top);
  if(d.subject)e.append(el('p',d.subject,'subject'));e.append(el('div',d.text,'text'));
  const f=el('footer'),cp=el('button','Copy');cp.onclick=async()=>{try{await navigator.clipboard.writeText(d.text);cp.textContent='Copied'}catch{const s=getSelection(),g=document.createRange();g.selectNodeContents(e.querySelector('.text'));s.removeAllRanges();s.addRange(g);cp.textContent='Selected, now copy'}setTimeout(()=>cp.textContent='Copy',2500)};
  const go=(t,u)=>{const l=el('a',t);l.href=u;l.target='_blank';l.rel='noopener';return l};f.append(cp);
  if(d.kind!=='note')f.append(d.kind==='email'?go('Open in email','mailto:?subject='+encodeURIComponent(d.subject)+'&body='+encodeURIComponent(d.text)):go('Open in WhatsApp','https://wa.me/?text='+encodeURIComponent(d.text)));
  e.append(f);(busy?$('chat'):document.querySelector('main header')).after(e);e.hidden=false;if(!busy)e.scrollIntoView({block:'nearest',behavior:'smooth'})}
// everything on his desk, drawn from what she keeps
function desk(){
  const now=new Date(),days=store.get('diary',[]).filter(d=>!d.done&&away(d.when)>=-2).sort((a,b)=>a.when.localeCompare(b.when)).slice(0,8),todo=store.get('todo',[]).filter(t=>!t.done).slice(0,14),papers=store.get('drafts',[]).slice(0,4),u=$('list');
  $('date').textContent=now.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'});if(!C)$('hello').textContent=idle();
  const item=(what,when,done)=>{const l=el('li'),k=el('button',null,'tick');k.type='button';k.setAttribute('aria-label','Done: '+what);k.onclick=()=>{done();desk()};l.append(k,el('span',what));if(when!=null)l.append(el('small',near(when),when<=0?'now':''));return l};
  u.replaceChildren(...days.map(d=>item(d.what,away(d.when),()=>{const b=store.get('diary',[]),y=b.find(z=>z.what===d.what&&z.when===d.when);if(y)y.done=true;store.set('diary',b)})),...todo.map(t=>item(t.what,null,()=>{const b=store.get('todo',[]),y=b.find(z=>z.at===t.at&&z.what===t.what);if(y)y.done=Date.now();store.set('todo',b)})));
  if(!u.children.length)u.append(el('li','Nothing here yet. Tell Mira, or add it below.'.replace('Mira',S.name),'none'));
  $('drafts').replaceChildren(...papers.map((d,n)=>{const l=el('li'),k=el('button',title(d));k.type='button';k.append(el('small',d.text.replace(/\s+/g,' ').slice(0,110)));k.onclick=()=>paper('draft',n);l.append(k);return l}));$('written').hidden=!papers.length}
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
// two soft notes while it rings
function ring(){const g=out.createGain();g.gain.value=0;g.connect(out.destination);const o=[392,493.9].map(f=>{const o=out.createOscillator();o.frequency.value=f;o.connect(g);o.start();return o}),t=out.currentTime;
  for(let i=0;i<14;i++){const s=t+.15+i*2.4;g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(.035,s+.08);g.gain.setValueAtTime(.035,s+.75);g.gain.linearRampToValueAtTime(0,s+1.05)}
  let off=false;return()=>{if(off)return;off=true;g.gain.cancelScheduledValues(0);g.gain.setTargetAtTime(0,out.currentTime,.06);setTimeout(()=>{o.forEach(x=>x.stop());g.disconnect()},500)}}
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
  if(tools)setup.tools=[{functionDeclarations:TOOLS.map(t=>tools===4?{...t,behavior:'NON_BLOCKING'}:t)},...(tools>2?[{googleSearch:{}}]:[])];
  const ws=c.ws=new WebSocket('wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key='+encodeURIComponent(store.get('key','')));
  ws.binaryType='arraybuffer';ws.onopen=()=>ws.send(JSON.stringify({setup}));
  ws.onmessage=e=>{
    if(C!==c||c.ws!==ws)return;
    let m;try{m=JSON.parse(typeof e.data==='string'?e.data:new TextDecoder().decode(e.data))}catch{return}
    if(m.setupComplete){c.ready=true;c.tries=0;
      if(!c.on){c.on=true;store.set('line',c.route);c.start=Date.now();c.beat=Date.now();setTimeout(()=>{if(C!==c)return;c.ring?.();cap('');send(c,{realtimeInput:{text:c.why?`(He has just picked up. He called because he wants this: ${c.why}. Say hello in a few words, tell him in one sentence that you are on it, ask the first thing you need to know, and wait.)`:'(He has just picked up. Say your short hello, then wait for him.)'}})},Math.max(0,c.dialed+2600-Date.now()))}}
    const r=m.sessionResumptionUpdate;if(r?.resumable&&r.newHandle)c.handle=r.newHandle;
    if(m.toolCall?.functionCalls){const fs=m.toolCall.functionCalls;for(const f of fs)use(c,f);
      send(c,{toolResponse:{functionResponses:fs.map(f=>({id:f.id,name:f.name,response:{result:'ok',scheduling:'SILENT'}}))}})}
    if(m.goAway&&c.handle){connect(c);ws.close();return}
    const s=m.serverContent;if(!s)return;
    if(s.interrupted)hush(c);
    if(s.inputTranscription?.text){c.beat=Date.now();c.nudged=0;c.still=false;c.spoke=true;say(c,'me',s.inputTranscription.text)}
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
const inCall=on=>{document.body.classList.toggle('calling',on);if(!on)desk();$('call').setAttribute('aria-label',on?'End the call':'Call '+S.name);$('lab').textContent=on?'End':'Call '+S.name;if(on)$('keybox').hidden=true;else{$('fix').textContent='';needKey()}};
const needKey=()=>{const no=!store.get('key','');$('keybox').hidden=!no;return no};
async function dial(why){
  if(needKey()){$('key').focus();return}
  out.resume();
  const mic=new AC(),c=C={hops:0,route:Math.min(store.get('line',0),ROUTES.length-1),tries:0,log:[],fixes:[],forgot:[],open:null,src:new Set,next:0,handle:null,on:false,start:0,muted:false,role:'',floor:.004,lv:0,hold:0,talk:0,asked:due(),prompt:prompt(),in:mic};
  mic.resume();inCall(true);cap(`Calling ${S.name}...`);c.why=typeof why==='string'?why:'';c.dialed=Date.now();c.ring=ring();body?.look(4000);
  try{c.mic=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true,channelCount:1}})}
  catch{if(C===c)hang('I cannot hear you. Allow the microphone from the icon next to the address, then try again.');return}
  if(C!==c){c.mic.getTracks().forEach(t=>t.stop());return}
  try{
    await mic.audioWorklet.addModule('lib/mic.js');if(C!==c)return;
    const n=new AudioWorkletNode(mic,'mic16'),z=mic.createGain();z.gain.value=0;mic.createMediaStreamSource(c.mic).connect(n);n.connect(z);z.connect(mic.destination);
    n.port.onmessage=e=>{if(C===c&&c.on&&!c.src.size){const a=new Int16Array(e.data);let q=0;for(let i=0;i<a.length;i+=8)q+=Math.abs(a[i]);q/=a.length/8*32768;c.lv=q;c.floor=Math.min(.02,c.floor*.998+Math.min(q,c.floor*3)*.002);if(q>Math.max(.008,c.floor*3.2)){c.hold=12;c.beat=Date.now()}if(c.hold>0){c.hold--;c.talk+=.04}}if(C===c&&!c.muted)send(c,{realtimeInput:{audio:{data:b64(e.data),mimeType:'audio/pcm;rate=16000'}}})};
  }catch{if(C===c)hang('The microphone did not work in this browser. Please try Chrome.');return}
  awake(c);connect(c);
}
const awake=async c=>{try{c.lock=await navigator.wakeLock?.request('screen');if(C!==c)c.lock?.release()}catch{}};
function hang(msg){
  const c=C;if(!c)return;C=null;c.ring?.();hush(c);try{c.ws?.close()}catch{}
  c.mic?.getTracks().forEach(t=>t.stop());c.lock?.release?.().catch(()=>{});c.in.close().catch(()=>{});
  inCall(false);$('role').textContent='Your assistant';body?.mood('happy');cap(msg||'');
  const log=c.log.map(l=>({who:l.who,text:l.text.trim()})).filter(l=>l.text),mine=log.filter(l=>l.who==='me');
  if(mine.length){const h={id:Date.now(),role:c.role,sec:Math.round((Date.now()-c.start)/1000),talk:Math.round(c.talk),turns:mine.length,words:mine.reduce((n,l)=>n+l.text.split(/\s+/).length,0),slips:c.fixes.length,fixes:c.fixes,log};settle(c.asked,c.fixes);keep(h);store.del('note');if(!msg)$('hello').textContent=`${S.name} is writing up your call...`;review(h,c.forgot).then(desk)}
}
$('call').onclick=()=>C?hang():dial();
document.addEventListener('visibilitychange',()=>{if(C&&!document.hidden){C.in.resume();out.resume();awake(C)}});
// she notices when he is stuck, when the time is up, and when it is over
setInterval(()=>{const c=C;if(!c)return;const now=Date.now();if(c.src.size||c.open?.who==='ai'){c.beat=now;if(c.src.size)return}
  body?.look(3500);if(!c.on||!c.ready)return;
  if(c.bye&&now-Math.max(c.bye,c.beat)>2200)return hang();
  if(!c.still&&$('paper').hidden&&(c.nudged||0)<2&&now-c.beat>(c.nudged?14000:9000)){c.nudged=(c.nudged||0)+1;c.beat=now;send(c,{realtimeInput:{text:'(He has gone quiet. He may be looking for words. Help him in one short line, then wait.)'}})}},1000);

/* ---------- after the call: she updates what she knows and writes him a short message ---------- */
async function review(h,forgot){
  const o=k=>({type:'OBJECT',properties:Object.fromEntries(k.map(x=>[x,{type:'STRING'}])),required:k}),arr=items=>({type:'ARRAY',items});
  const text=`Below is a call between ME, a Bangladeshi man who also wants to improve his English, and AI, ${S.name}, his personal assistant, who may have acted a character he asked for. The text came from speech recognition, so ignore punctuation, capitals and obvious mis-hearings. Write everything in English.
- mistakes: up to 6 real, useful ones from ME's lines. said = his words, better = the fluent version, why = very short reason. Do not invent any. Leave out these, already noted: ${JSON.stringify(h.fixes.map(f=>f.better))}
- facts: lasting facts he told about his real life, short sentences. Nothing from an acted scene.${forgot.length?` Nothing about: ${forgot.join(', ')}.`:''} Never include health, money, passwords or ID details. Often empty.
- topic: what they talked about, one short line with the questions she asked.
- hook: one or two sentences on what ${S.name} should pick up next time: something he said he would do, the next step in what they practised, or her own small story.
- diary: things in his real life with a date (meetings, interviews, calls, deadlines, promises). what = up to 6 words starting with a capital, when = YYYY-MM-DD. Today is ${ymd(new Date())}, ${new Date().toLocaleDateString('en-GB',{weekday:'long'})}. Only when the date is clear. Often empty.
- todo: things he has to do without a clear date, up to 8 words each, starting with a verb. Leave out what is already finished and these, already noted: ${JSON.stringify([...store.get('todo',[]),...store.get('diary',[])].map(t=>t.what).slice(0,60))}. Often empty.
- note: the text message ${S.name} sends him right after hanging up, 35 words at most, in her own warm voice, in simple English: what she has noted or finished for him, the next thing to do, and, if there was one worth it, a single English tip. Only true things from the call. No greeting, no emoji, no dash.

${h.log.map(l=>(l.who==='me'?'ME: ':'AI: ')+l.text).join('\n').slice(-24000)}`;
  const req=JSON.stringify({contents:[{role:'user',parts:[{text}]}],generationConfig:{responseMimeType:'application/json',responseSchema:{type:'OBJECT',properties:{mistakes:arr(o(['said','better','why'])),facts:arr({type:'STRING'}),hook:{type:'STRING'},topic:{type:'STRING'},diary:arr(o(['what','when'])),todo:arr({type:'STRING'}),note:{type:'STRING'}},required:['mistakes','facts','hook','topic','diary','todo','note']}}});
  for(const m of TEXT)try{
    const r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`,{method:'POST',keepalive:req.length<60000,headers:{'Content-Type':'application/json','x-goog-api-key':store.get('key','')},body:req});
    if(!r.ok)continue;
    const j=await r.json(),d=JSON.parse(j.candidates[0].content.parts.filter(p=>!p.thought).map(p=>p.text||'').join(''));
    if(d.hook)store.set('hook',d.hook);if(d.note)store.set('note',String(d.note).slice(0,320));if(!forgot.length){addDiary(d.diary||[]);for(const t of d.todo||[])if(!store.get('todo',[]).some(x=>alike(x.what,t)))addTodo({what:t})}addBook(d.mistakes||[]);{const a=store.get('hist',[]),x=a.find(x=>x.id===h.id);if(x){x.slips+=(d.mistakes||[]).length;store.set('hist',a)}}addMem(d.facts||[]);if(d.topic)store.set('topics',[String(d.topic).slice(0,240),...store.get('topics',[])].slice(0,8));return;
  }catch{}
}
// only times and counts of recent calls are kept, not what was said
function keep(h){store.set('hist',[{id:h.id,sec:h.sec,talk:h.talk,turns:h.turns,words:h.words,slips:h.slips},...store.get('hist',[])].slice(0,60))}

/* ---------- the desk: ways to start, adding a task, typing to her ---------- */
for(const [t,d,why]of[
  ['Plan my day','What first, what can wait','to plan his day: go through his tasks and diary, ask what is missing, and put them in order'],
  ['Write something','Email, message or reply','you to write a message or email for him'],
  ['Get me ready','A call, meeting or interview','to get ready for a call, meeting or interview by running through it with you'],
  ['Practise English','Relaxed talk, better accent','some relaxed English practice, with your honest corrections on grammar and accent']]){
  const b=el('button',t);b.type='button';b.append(el('small',d));b.onclick=()=>C?C.on&&send(C,{realtimeInput:{text:`(He now wants ${why}. Finish your sentence, then move to that.)`}}):dial(why);$('start').append(b)}
$('add').onsubmit=e=>{e.preventDefault();const v=$('task').value.trim();if(!v)return $('task').focus();$('task').value='';addTodo({what:v[0].toUpperCase()+v.slice(1)})};
const talk=[];let busy=false;
const bubble=(t,k)=>{const p=el('p',t,k);$('chat').append(p);while($('chat').children.length>30)$('chat').firstChild.remove();p.scrollIntoView({block:'end',behavior:'smooth'});return p};
$('ask').onsubmit=async e=>{
  e.preventDefault();const v=$('say').value.trim();if(!v||busy)return $('say').focus();if(needKey())return $('key').focus();
  $('say').value='';bubble(v,'me');
  if(C?.on){C.beat=Date.now();C.log.push({who:'me',text:v});C.open=null;return send(C,{realtimeInput:{text:v}})}
  busy=true;quietCall.drafted=false;const w=bubble('Mira is on it...'.replace('Mira',S.name),'wait'),sys=prompt()+`\n\nTHIS TIME HE IS TYPING, NOT CALLING. Answer in writing: short, plain text, no lists unless he asks, no markdown. Skip the hello and the steps of a call. Do the work at once with your tools, and ask only if you truly cannot go on. Fix his English only when he asks. You have no web search here: if something needs checking, say that you can look it up on a call. Voice, face and hanging up do not apply.`;
  const own=TOOLS.filter(t=>!['express','become','give_him_time','hang_up','correct'].includes(t.name));talk.push({role:'user',parts:[{text:v}]});let said='',bad='';
  try{for(let round=0;round<4;round++){let j=null;
    for(const m of TEXT){const x=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`,{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':store.get('key','')},body:JSON.stringify({systemInstruction:{parts:[{text:sys}]},contents:talk.slice(-24),tools:[{functionDeclarations:own}]})});if(x.ok){j=await x.json();break}bad=x.status===429?'limit':x.status===400||x.status===403?'key':'net'}
    const c=j?.candidates?.[0]?.content;if(!c?.parts)break;talk.push(c);said+=c.parts.filter(p=>p.text&&!p.thought).map(p=>p.text).join('');
    const calls=c.parts.filter(p=>p.functionCall).map(p=>p.functionCall);if(!calls.length)break;
    for(const f of calls)use(quietCall,f);talk.push({role:'user',parts:calls.map(f=>({functionResponse:{...(f.id?{id:f.id}:{}),name:f.name,response:{result:'ok'}}}))})}}catch{bad='net'}
  while(talk.length>24||(talk.length&&(talk[0].role!=='user'||!talk[0].parts[0].text)))talk.shift();
  w.className='';w.textContent=said.trim()||(bad==='limit'?'The free limit is used up for now. Try again a little later.':bad==='key'?'Google did not accept the key. Check it and try again.':bad?'I could not connect. Check your internet and try again.':'Done.');busy=false;desk();const pp=$('paper');(quietCall.drafted&&!pp.hidden?pp:w).scrollIntoView({block:quietCall.drafted?'nearest':'end',behavior:'smooth'})};
const quietCall={fixes:[],forgot:[]};

/* ---------- key ---------- */
$('keybox').onsubmit=e=>{e.preventDefault();const k=$('key').value.trim();if(!k)return $('key').focus();store.set('key',k);store.del('line');$('key').value='';needKey();$('say').focus()};
needKey();desk();document.addEventListener('visibilitychange',()=>{if(!document.hidden)desk()});

/* ---------- voice ring ---------- */
{
  const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
  // voice ring: blush when she speaks, gold when he does
  const rc=$('ring'),r=rc.getContext('2d');let her=0,him=0;
  (function loop(t){
    r.clearRect(0,0,360,360);const on=!!C?.on;her+=((on&&body?body.level:0)-her)*.22;him+=((on&&!C.src.size?Math.min(1,C.lv*14):0)-him)*.22;
    const idle=.5+.5*Math.sin(t/1300);
    for(let i=0;i<3;i++){r.beginPath();const amp=his=>his*(16-4*i);for(let a=0;a<=64;a++){const q=a/64*Math.PI*2,R=94+i*9+(on?0:idle*2.5*i)+(amp(her)+amp(him))*(.55+.45*Math.sin(q*3+t/(230+i*70)+i*2))*(.6+.4*Math.sin(q*5-t/(310+i*40)));r.lineTo(180+Math.cos(q)*R,180+Math.sin(q)*R)}r.closePath();
      r.lineWidth=3-i*.7;r.strokeStyle=him>her?`rgba(243,182,63,${(.75-.22*i)*(on?.35+him:.0)})`:`rgba(255,255,255,${(.8-.24*i)*(on?.35+her:.28)})`;r.stroke()}
    if(still)setTimeout(()=>loop(performance.now()),400);else requestAnimationFrame(loop)
  })(0);
}

/* ---------- wake her up ---------- */
makeBody($('body'),out,p=>{$('load').firstChild.style.width=Math.round(p*100)+'%'}).then(b=>{
  body=window.mira=b;$('body').classList.add('on');$('load').classList.add('done');b.intro();$('call').disabled=false;
  b.look(5000);const fit=()=>b.fit();fit();new ResizeObserver(fit).observe($('body'));
}).catch(e=>{console.error(e);$('load').classList.add('done');$('call').disabled=false;cap('My video did not load here, but we can still talk.')});

/* ---------- always the newest version: checks when he comes back, never during a call ---------- */
const MINE=new URL(import.meta.url).searchParams.get('v');
async function fresh(){
  if(C||document.hidden||busy||!$('paper').hidden||$('key').value||$('say').value||$('task').value||talk.length)return;
  try{const t=await(await fetch('index.html?t='+Date.now(),{cache:'no-store'})).text(),v=t.match(/app\.js\?v=(\d+)/)?.[1];
    if(v&&+v>+MINE&&!C&&sessionStorage.getItem('mira.up')!==v){sessionStorage.setItem('mira.up',v);location.replace(location.pathname+'?v='+v)}}catch{}
}
document.addEventListener('visibilitychange',()=>setTimeout(fresh,400));setTimeout(fresh,3000);setInterval(fresh,10*60e3);
