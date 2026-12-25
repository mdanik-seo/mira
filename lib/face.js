// Mira's face: an AI-made person on video, with lips redrawn on this device to match her voice.
// Lip engine: DH_live_mini by kleinlee, MIT. Nothing here talks to a server.
const at=f=>new URL('face/'+f,import.meta.url).href,N=184,FPS=25,HALF=107,TICK=.04,BLOCK=5,RATE=16000;
const script=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>no(new Error('script '+src));document.head.append(s)});
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};

const VS=`#version 300 es
layout(location=0) in vec3 p;layout(location=1) in vec2 t;
uniform float bs[12];uniform mat4 P,W;uniform sampler2D tex;uniform vec2 vb[209];out vec2 vt;out vec2 vb2;
void main(){vec4 q=vec4(p,1.);
 if(t.x<3.&&t.x>=0.){vec3 m=vec3(0.);for(int i=0;i<6;i++)m+=bs[i]*(texelFetch(tex,ivec2(int(t.y),i),0).xyz*2.-1.);q.xyz+=m;}
 else if(t.x==4.){float z=max((bs[0]+bs[1])/3.9,0.);q.xyz+=vec3(0.,(bs[0]+bs[1])/3.+6.,z);}
 vec4 w=W*q;vb2=vec2(0.);
 if(t.x!=-1.&&t.y<209.){vec4 v=P*vec4(w.xyz,1.);vb2=v.xy-(vb[int(t.y)].xy/184.*2.-1.);}
 gl_Position=P*vec4(w.xyz,1.);vt=t;}`;
const FS=`#version 300 es
precision mediump float;in mediump vec2 vt;in mediump vec2 vb2;out vec4 o;
void main(){if(vt.x==2.)o=vec4(1.,0.,0.,1.);else if(vt.x>2.&&vt.x<2.1)o=vec4(.5,0.,0.,1.);else if(vt.x==3.)o=vec4(0.,1.,0.,1.);else if(vt.x==4.)o=vec4(0.,0.,1.,1.);else if(vt.x>3.&&vt.x<4.)o=vec4(0.,0.,0.,1.);else if(vt.x==-2.)o=vec4(0.,0.,0.,1.);else o=vec4((vb2+1.)/2.,.5,1.);}`;

// draws the mouth shape the engine asks for, as a small guide picture
function guide(data,img){
  const v=[],f=[];for(const l of data.face3D_obj){const a=l.trim().split(/\s+/);if(a[0]==='v')for(let i=1;i<6;i++)v.push(parseFloat(a[i]));else if(a[0]==='f')for(let i=1;i<a.length;i++)f.push(parseInt(a[i])-1)}
  const g=canvas(N,N).getContext('webgl2',{antialias:false,preserveDrawingBuffer:true});if(!g)throw new Error('no webgl2');
  const pr=g.createProgram();for(const [t,s]of[[g.VERTEX_SHADER,VS],[g.FRAGMENT_SHADER,FS]]){const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS))throw new Error(g.getShaderInfoLog(h));g.attachShader(pr,h)}
  g.linkProgram(pr);g.useProgram(pr);
  g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array(v),g.STATIC_DRAW);
  g.enableVertexAttribArray(0);g.vertexAttribPointer(0,3,g.FLOAT,false,20,0);g.enableVertexAttribArray(1);g.vertexAttribPointer(1,2,g.FLOAT,false,20,12);
  g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ELEMENT_ARRAY_BUFFER,new Uint16Array(f),g.STATIC_DRAW);
  g.bindTexture(g.TEXTURE_2D,g.createTexture());g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,img);
  for(const [k,x]of[[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,k,x);
  const u=n=>g.getUniformLocation(pr,n),U={bs:u('bs'),W:u('W'),vb:u('vb')};g.uniform1i(u('tex'),0);
  g.uniformMatrix4fv(u('P'),false,new Float32Array([2/N,0,0,0,0,2/N,0,0,0,0,1/1000,0,-1,-1,0,1]));
  g.enable(g.DEPTH_TEST);g.enable(g.CULL_FACE);g.cullFace(g.BACK);g.frontFace(g.CW);g.clearColor(.5,.5,.5,0);
  const vao=g.createVertexArray(),cp=g.createProgram();for(const [t,c]of[[g.VERTEX_SHADER,`#version 300 es
uniform vec4 r;out vec2 u;void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1);u=r.xy+q*r.zw;gl_Position=vec4(q*2.-1.,0.,1.);}`],[g.FRAGMENT_SHADER,`#version 300 es
precision mediump float;uniform sampler2D v;in vec2 u;out vec4 o;void main(){o=vec4(texture(v,u).rgb,1.);}`]]){const h=g.createShader(t);g.shaderSource(h,c);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS))throw new Error(g.getShaderInfoLog(h));g.attachShader(cp,h)}
  g.linkProgram(cp);g.useProgram(cp);const Ur=g.getUniformLocation(cp,'r');g.uniform1i(g.getUniformLocation(cp,'v'),1);
  g.activeTexture(g.TEXTURE1);const vt=g.createTexture();g.bindTexture(g.TEXTURE_2D,vt);for(const [k,x]of[[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,k,x);
  const pb=[0,1].map(()=>{const b=g.createBuffer();g.bindBuffer(g.PIXEL_PACK_BUFFER,b);g.bufferData(g.PIXEL_PACK_BUFFER,N*N*4,g.STREAM_READ);return b});
  const px=new Uint8Array(N*N*4),fx=new Uint8Array(N*N*4);let sync=null;
  const start=(pts,bs,video,q,W,H)=>{
    g.bindVertexArray(null);g.useProgram(pr);g.enable(g.DEPTH_TEST);g.enable(g.CULL_FACE);
    g.uniformMatrix4fv(U.W,false,pts.subarray(0,16));g.uniform2fv(U.vb,pts.subarray(16));g.uniform1fv(U.bs,bs);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);g.drawElements(g.TRIANGLES,f.length,g.UNSIGNED_SHORT,0);
    g.bindBuffer(g.PIXEL_PACK_BUFFER,pb[0]);g.readPixels(0,0,N,N,g.RGBA,g.UNSIGNED_BYTE,0);
    g.bindVertexArray(vao);g.useProgram(cp);g.disable(g.DEPTH_TEST);g.disable(g.CULL_FACE);g.activeTexture(g.TEXTURE1);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,video);
    g.uniform4f(Ur,q[0]/W,q[1]/H,(q[2]-q[0])/W,(q[3]-q[1])/H);g.drawArrays(g.TRIANGLE_STRIP,0,4);
    g.bindBuffer(g.PIXEL_PACK_BUFFER,pb[1]);g.readPixels(0,0,N,N,g.RGBA,g.UNSIGNED_BYTE,0);g.bindBuffer(g.PIXEL_PACK_BUFFER,null);
    if(sync)g.deleteSync(sync);sync=g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE,0);g.flush()};
  const ready=()=>{const x=g.clientWaitSync(sync,0,0);return x===g.ALREADY_SIGNALED||x===g.CONDITION_SATISFIED};
  const read=()=>{for(const [b,a]of[[pb[0],px],[pb[1],fx]]){g.bindBuffer(g.PIXEL_PACK_BUFFER,b);g.getBufferSubData(g.PIXEL_PACK_BUFFER,0,a)}g.bindBuffer(g.PIXEL_PACK_BUFFER,null);return [px,fx]};
  return {start,ready,read}}

export async function makeBody(node,ctx,progress){
  const parts=[0,0,0],step=(i,v)=>{parts[i]=v;progress?.(parts[0]*.35+parts[1]*.1+parts[2]*.55)};
  const video=document.createElement('video');Object.assign(video,{muted:true,loop:true,playsInline:true,preload:'auto'});video.setAttribute('playsinline','');video.setAttribute('muted','');
  const clip=fetch(at('face.mp4')).then(async r=>{if(!r.ok)throw new Error('clip');const len=+r.headers.get('content-length')||3e6,rd=r.body.getReader(),a=[];let n=0;for(;;){const {done,value}=await rd.read();if(done)break;a.push(value);n+=value.length;step(0,Math.min(1,n/len))}
    video.src=URL.createObjectURL(new Blob(a,{type:'video/mp4'}));await new Promise((ok,no)=>{video.onloadeddata=ok;video.onerror=()=>no(new Error('clip'));video.load()})});
  const facts=fetch(at('face.json')).then(r=>r.json()).then(d=>{step(1,1);return d});
  const img=new Image();img.src=at('bs_texture_halfFace.png');
  const engine=(async()=>{await script(at('DHLiveMini.js'));const box=document.createElement('div');box.style.cssText='position:absolute;width:1px;height:1px;left:-9px;top:-9px;overflow:hidden';box.setAttribute('aria-hidden','true');document.body.append(box);
    const m=await window.createQtAppInstance({locateFile:f=>at(f),qtContainerElements:[box],print(){},printErr(){},preRun:[]});step(2,1);return m})();
  const [M,data]=await Promise.all([engine,facts,clip,img.decode()]);

  const {json_data,...rest}=data,txt=new TextEncoder().encode(JSON.stringify(rest)),sp=M._malloc(txt.length+1);M.HEAPU8.set(txt,sp);M.HEAPU8[sp+txt.length]=0;const ok=M._processJson(sp);M._free(sp);if(!ok)throw new Error('face data version');
  const set=json_data.map(d=>({rect:d.rect,pts:new Float32Array(d.points)})),draw=guide(data,img);
  const W=video.videoWidth,H=video.videoHeight,main=canvas(W,H),mx=main.getContext('2d'),room=canvas(60,Math.round(60*H/W)),rx=room.getContext('2d'),mouth=canvas(N,N),cx=mouth.getContext('2d');
  main.className='her';room.className='room';node.append(room,main);
  const ip=M._malloc(N*N*4),gp=M._malloc(N*N*4),bp=M._malloc(48);

  const b={level:0,frames:0};
  const gain=b.input=ctx.createGain(),an=ctx.createAnalyser();an.fftSize=512;const wave=new Uint8Array(512);gain.connect(ctx.destination);gain.connect(an);

  /* her voice is laid on a tape by the clock it will be heard at, and the lips read the tape a little ahead */
  const TAPE=RATE*60,tape=new Int16Array(TAPE);let fed=0,done=0,quiet=0;
  const reset=()=>{M._clearAudio();fed=done=Math.floor(ctx.currentTime/TICK)};reset();
  b.lead=.26;
  b.say=(f,t0,rate)=>{const n=Math.floor(f.length*RATE/rate),s=Math.round(t0*RATE),k=rate/RATE;for(let i=0;i<n;i++){const x=i*k,j=x|0,a=f[j],c=f[j+1]??a;tape[(s+i)%TAPE]=Math.max(-1,Math.min(1,a+(c-a)*(x-j)))*32767}};
  b.hush=()=>{tape.fill(0);reset()};
  const feed=()=>{const n=RATE*TICK*BLOCK,u=new Int16Array(n),s=fed*RATE*TICK;for(let i=0;i<n;i++){const k=(s+i)%TAPE;u[i]=tape[k];tape[k]=0}const p=M._malloc(n*2);M.HEAPU8.set(new Uint8Array(u.buffer),p);M._setAudioBuffer(p,n*2);M._free(p);fed+=BLOCK};
  const lips=()=>{const now=Math.floor((ctx.currentTime-(ctx.outputLatency||0))/TICK);if(now-done>12||now<done-12)reset();while(done<now){if(fed<=done+1)feed();M._updateBlendShape(bp,48);done++}return new Float32Array(M.HEAPU8.buffer,bp,12)};

  /* the clip runs there and back, so any stretch of it can be walked for ever without a visible cut */
  const RANGE={smile:[50,106],plain:[0,42],all:[0,106]};let range=RANGE.all,walks=0,busy=false;
  const steer=i=>{if(busy||range===RANGE.all)return;const back=i>=HALF,pos=back?2*HALF-1-i:i,[lo,hi]=range;let to=-1;if(!back&&pos>=hi&&pos<HALF-2)to=2*HALF-1-pos;else if(back&&pos<=lo&&pos>2){if(++walks%3===0)return;to=pos}
    if(to>=0){busy=true;video.onseeked=()=>{busy=false};video.currentTime=(to+.5)/FPS}};

  let k=0,last=performance.now();
  // one frame is always in the works: sent to the GPU now, shown as soon as its lips are ready
  const hold=canvas(W,H),hx=hold.getContext('2d'),im=cx.createImageData(N,N);let job=null,cost=30,edge=null;
  const finish=()=>{const {i,r}=job,t=performance.now();job=null;const [px,face]=draw.read();
    M.HEAPU8.set(face,ip);M.HEAPU8.set(px,gp);M._processImage(ip,N,N,gp,i);im.data.set(M.HEAPU8.subarray(ip,ip+N*N*4));cx.putImageData(im,0,0);
    mx.globalCompositeOperation='source-over';mx.drawImage(hold,0,0);mx.drawImage(mouth,0,0,N,N,r[0],r[1],r[2]-r[0],r[3]-r[1]);
    if(edge){mx.globalCompositeOperation='destination-in';mx.fillStyle=edge;mx.fillRect(0,0,W,H)}
    b.frames++;cost+=(performance.now()-t+4-cost)*.06;
    // on a slower device she moves a touch slower instead of skipping
    if(b.frames%25===0){const v=Math.max(.6,Math.min(.92,1000/FPS/(cost*1.25)));if(Math.abs(v-video.playbackRate)>.04)video.playbackRate=v}};
  const paint=i=>{if(job)finish();i=Math.max(0,Math.min(2*HALF-1,i));const d=set[i<HALF?i:2*HALF-1-i];
    hx.drawImage(video,0,0,W,H);draw.start(d.pts,lips(),video,d.rect,W,H);job={i,r:d.rect};
    if(k++%6===0)rx.drawImage(video,0,0,room.width,room.height);steer(i)};
  const vfc='requestVideoFrameCallback'in video;
  if(vfc){const f=(_,m)=>{paint(Math.round(m.mediaTime*FPS));video.requestVideoFrameCallback(f)};video.requestVideoFrameCallback(f)}
  let shown=-1;const wantP={x:0,y:0},p={x:0,y:0},calm=matchMedia('(prefers-reduced-motion:reduce)').matches;let moved=-1e5;
  addEventListener('pointermove',e=>{wantP.x=e.clientX/innerWidth*2-1;wantP.y=e.clientY/innerHeight*2-1;moved=performance.now()},{passive:true});
  let zoom=0,base='';
  (function loop(){const t=performance.now(),dt=Math.min(80,t-last);last=t;
    if(job&&draw.ready())finish();
    if(!vfc){const i=Math.floor(video.currentTime*FPS);if(i!==shown){shown=i;paint(i)}}
    an.getByteTimeDomainData(wave);let s=0;for(const v of wave)s+=(v-128)**2;b.level+=(Math.min(1,Math.sqrt(s/512)/30)-b.level)*.3;
    if(!calm){if(t-moved>4000){wantP.x=Math.sin(t/5200)*.5;wantP.y=Math.sin(t/7900)*.4}const q=1-Math.exp(-dt/500);p.x+=(wantP.x-p.x)*q;p.y+=(wantP.y-p.y)*q;zoom+=((b.level>.05?.014:0)-zoom)*(1-Math.exp(-dt/900));
      main.style.transform=`${base} translate3d(${(-p.x*.7).toFixed(3)}%,${(-p.y*.5).toFixed(3)}%,0) scale(${(1.025+zoom).toFixed(4)})`;room.style.transform=`scale(10) translate3d(${(p.x*1.2).toFixed(3)}%,${(p.y).toFixed(3)}%,0)`}
    requestAnimationFrame(loop)})();

  const go=()=>video.play().catch(()=>{});b.look=()=>{if(video.paused)go()};document.addEventListener('visibilitychange',()=>{if(!document.hidden){reset();go()}});addEventListener('pointerdown',b.look,{passive:true});
  b.mood=m=>{range=/sad|angry|annoyed|worried|calm/.test(m)?RANGE.plain:/happy|warm|playful|laughing/.test(m)?RANGE.smile:RANGE.all;walks=0};
  b.fit=a=>{const w=innerWidth,h=innerHeight;let s;if(a<.8)s=Math.max(w/W,h/H)*1.12;else s=Math.max(h/H*1.36,Math.min(w,880)/W);
    const x=(w-W*s)/2+(a<.8?-.022*W*s:0),y=a<.8?Math.min(0,h*.035-30*s):-14*s;Object.assign(main.style,{width:W*s+'px',height:H*s+'px',left:x+'px',top:y+'px'});edge=null;if(W*s<w){edge=mx.createLinearGradient(0,0,W,0);edge.addColorStop(0,'rgba(0,0,0,0)');edge.addColorStop(.22,'#000');edge.addColorStop(.78,'#000');edge.addColorStop(1,'rgba(0,0,0,0)')}};
  b.intro=()=>{};b.fit(innerWidth/innerHeight);b.mood('happy');range=RANGE.all;await go();
  await new Promise(r=>{const t0=performance.now();(function w(){b.frames>1||performance.now()-t0>4000?r():setTimeout(w,60)})()});
  if(!b.frames){paint(0);finish()}
  return b}
