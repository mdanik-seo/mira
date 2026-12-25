// Mira's body: sculpted face, living skin and eyes, strand hair, lip sync and moods.
import {TalkingHead,HeadAudio,THREE} from './avatar.js';
import {makeHair} from './hair.js?v=5';
const here=f=>new URL(f,import.meta.url).href;
const V=(x,y,z)=>new THREE.Vector3(x,y,z),C=(h,k)=>new THREE.Color(h).multiplyScalar(k);
// window light from her right, warm lamp behind her left, soft room fill
// studio light: big soft key high on her right, warm kicker behind her left, cool whisper of fill
export const L={uKey:{value:V(-.98,.92,1.12).normalize()},uKeyC:{value:C('#fff0e4',2.9)},uRim:{value:V(1.20,.80,-1.15).normalize()},uRimC:{value:C('#ffc3a6',2.5)},uFill:{value:V(1.15,.05,1.15).normalize()},uFillC:{value:C('#e2c3c6',.34)}};
const LIP=1.5787,EYE=1.6505;
const NOISE=`float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
function skin(m,face){
  const p=new THREE.MeshPhysicalMaterial();THREE.MeshStandardMaterial.prototype.copy.call(p,m);p.defines={STANDARD:'',PHYSICAL:''};p.name=m.name;
  Object.assign(p,{alphaTest:0,transparent:false,metalness:0,metalnessMap:null,roughness:.98,envMapIntensity:.5,specularIntensity:.62,sheen:.22,sheenRoughness:.45});p.sheenColor=new THREE.Color('#ffb9a0');p.normalScale?.set(.8,.8);
  p.onBeforeCompile=s=>{Object.assign(s.uniforms,L);
    s.vertexShader='varying vec3 vRest;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRest=position;');
    s.fragmentShader='varying vec3 vRest;uniform vec3 uKey,uKeyC,uRim,uRimC,uFill,uFillC;\n'+NOISE+'\n'+s.fragmentShader
      // pores: tiny bumps that fade on lips and lids
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
        vec3 geoN=normalize(vNormal);
        {vec3 q=vRest*2100.;float e=.35,a=n3(q);vec3 g=vec3(n3(q+vec3(e,0,0))-a,n3(q+vec3(0,e,0))-a,n3(q+vec3(0,0,e))-a);float far=clamp(1.2-length(vViewPosition)*.18,0.,1.);normal=normalize(normal-(viewMatrix*vec4(g,0.)).xyz*.17*far);}`)
      .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
        float scalpM=1.-smoothstep(.02,.12,diffuseColor.g);roughnessFactor=mix(roughnessFactor,1.,scalpM);
        ${face?`float lipM=exp(-pow((vRest.x)/.023,2.)-pow((vRest.y-${LIP})/.0095,2.))*step(.10,vRest.z);
        float tz=exp(-pow(vRest.x/.030,2.))*smoothstep(1.60,1.65,vRest.y)*step(.10,vRest.z);
        roughnessFactor=mix(roughnessFactor*.98,.36,lipM);roughnessFactor*=1.-.14*tz;roughnessFactor=clamp(roughnessFactor*(.93+.14*n3(vRest*700.)),.28,1.);`:''}`)
      // light that bleeds red through skin where it turns from the window
      .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
        {vec3 lk=normalize((viewMatrix*vec4(uKey,0.)).xyz),lf=normalize((viewMatrix*vec4(uFill,0.)).xyz),lr=normalize((viewMatrix*vec4(uRim,0.)).xyz);
        float a=dot(geoN,lk),b=dot(geoN,lf);vec3 w=vec3(.42,.16,.09);
        vec3 k=pow(clamp((a+w)/(1.+w),0.,1.),vec3(1.45))-clamp(a,0.,1.);
        reflectedLight.directDiffuse+=material.diffuseColor*RECIPROCAL_PI*uKeyC*3.1416*max(k,0.)*.42*(1.-scalpM);
        float th=pow(clamp(dot(normalize(vViewPosition),-lr),0.,1.),2.)*pow(1.-clamp(dot(geoN,normalize(vViewPosition)),0.,1.),2.);
        reflectedLight.directDiffuse+=vec3(.9,.22,.10)*uRimC*th*.10*(1.-scalpM);
        sheenSpecularDirect*=1.-scalpM;sheenSpecularIndirect*=1.-scalpM;reflectedLight.directSpecular*=1.-.9*scalpM;reflectedLight.indirectSpecular*=1.-.9*scalpM;}`);
  };return p}
// fine ribbed knit, drawn in the garment's own space so it never blurs
function knit(m){
  const p=new THREE.MeshPhysicalMaterial({color:'#1d1214',roughness:.92,metalness:0,sheen:.55,sheenRoughness:.6,envMapIntensity:.55,normalMap:m.normalMap,side:THREE.DoubleSide});p.sheenColor=new THREE.Color('#8a4a4c');p.normalScale.set(.5,.5);p.name='Top';
  p.onBeforeCompile=s=>{s.vertexShader='varying vec3 vRest;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRest=position;');
    s.fragmentShader='varying vec3 vRest;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      float an=atan(vRest.x,vRest.z+.02);float rb=sin(an*150.);float st=sin(vRest.y*1500.+rb*1.2);float far=clamp(1.5-length(vViewPosition)*.42,0.,1.);
      diffuseColor.rgb*=1.-(.10*(.5-.5*rb)+.035*(.5-.5*st))*far;`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      {vec3 t=normalize(cross(vec3(0,1,0),normal));normal=normalize(normal+t*cos(an*150.)*.22*far+vec3(0,1,0)*cos(vRest.y*1500.+rb*1.2)*.07*far);}`)};
  return p}
const E2=['.70804,.29802','.29205,.71012'];
export function dress(o){
  const m=o.material,n=m.name;
  if(n==='Head'||n==='Body')o.material=skin(m,n==='Head');
  else if(n==='Eyes'){m.roughness=.03;m.metalness=0;m.envMapIntensity=1.35;m.normalMap=null;m.alphaTest=0;m.transparent=false;
    m.onBeforeCompile=s=>{Object.assign(s.uniforms,L);s.vertexShader='varying vec3 vRest;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRest=position;');
      s.fragmentShader='varying vec3 vRest;uniform vec3 uKey,uKeyC;\n'+s.fragmentShader.replace('#include <map_fragment>',`
        // each eye has its own round patch on the sheet; look a little into the depth of the iris
        vec2 ce=vRest.x>0.?vec2(${E2[0]}):vec2(${E2[1]});vec2 uvc=vMapUv-ce;float r=length(uvc);vec3 vv=normalize(vViewPosition),nn=normalize(vNormal);vec3 tx=normalize(cross(vec3(0,1,0),nn)),ty=cross(nn,tx);
        float dep=.022*(1.-smoothstep(0.,.125,r));vec4 sc=texture2D(map,vMapUv-vec2(dot(vv,tx),-dot(vv,ty))*dep);
        vec3 lk=normalize((viewMatrix*vec4(uKey,0.)).xyz);float ir=1.-smoothstep(.105,.128,r);float ca=clamp(dot(normalize(vec3(uvc.x,-uvc.y,.04)),-lk*vec3(1,1,0))*.9+.35,0.,1.6);
        sc.rgb*=mix(1.,.70+1.35*ca,ir);sc.rgb*=mix(1.,.55,smoothstep(.0045,.0125,vRest.y-EYEY));sc.rgb*=1.-.22*smoothstep(.15,.30,r);diffuseColor*=sc;`.replace('EYEY',EYE.toFixed(4)))}}
  else if(n==='Teeth'){m.color.set('#e2d8ce');m.roughness=.22;m.envMapIntensity=.5;m.normalMap=null}
  else if(n==='Tongue'){m.color.set('#c98d86');m.roughness=.4}
  else if(n==='Brows'){m.map=null;m.color.set('#1c100b');m.roughness=.8;m.envMapIntensity=.3;m.alphaTest=0;m.transparent=false;m.side=THREE.DoubleSide}
  else if(n==='Lashes'){m.map=null;m.color.set('#070403');m.roughness=.7;m.envMapIntensity=.25;m.alphaTest=0;m.transparent=false;m.side=THREE.DoubleSide}
  else if(n==='Top')o.material=knit(m);
  const thin=/Brows|Lashes/.test(n);o.castShadow=!thin&&!/Eyes|Teeth|Tongue/.test(n);o.receiveShadow=!thin&&n!=='Eyes';
  for(const t of[o.material.map,o.material.normalMap])if(t)t.anisotropy=8}

export async function makeBody(node,ctx,progress){
  const dpr=window.devicePixelRatio||1,phone=matchMedia('(pointer:coarse)').matches;
  const h=new TalkingHead(node,{audioCtx:ctx,lipsyncModules:[],modelPixelRatio:Math.min(1,2/dpr),modelFPS:30,cameraView:'upper',cameraRotateEnable:false,avatarMood:'happy',
    avatarIdleEyeContact:.85,avatarIdleHeadMove:.5,avatarSpeakingEyeContact:.9,avatarSpeakingHeadMove:.6,
    lightAmbientColor:0xd6e2f0,lightAmbientIntensity:.16,lightDirectColor:0xffe9da,lightDirectIntensity:2.7,lightSpotIntensity:0});
  // On a call she sits facing you: small natural shifts only.
  for(const m of Object.values(h.animMoods))for(const a of m.anims||[])if(a.name==='pose'){for(const k of Object.keys(a))if(k!=='name')delete a[k];a.alt=[{p:.2,delay:[6000,14000],vs:{pose:['side']}},{delay:[12000,30000],vs:{pose:['straight']}}]}
  // faces at real-life strength: resting moods are hints, not masks
  for(const m of Object.values(h.animMoods))for(const k in m.baseline||{})if(typeof m.baseline[k]==='number')m.baseline[k]*=/Frown|noseSneer|browDown|Squint/.test(k)?.45:/Smile/.test(k)?.75:.7;
  const hair=makeHair(THREE,here('hair3.bin?v=5'),L,phone?.55:1,{eye:1.6505,cz:.0590,top:1.6554,s:1.08});
  await h.showAvatar({url:here('mira3.glb?v=5'),body:'F',avatarMood:'happy',baseline:{headRotateX:.03,mouthSmileLeft:.05,mouthSmileRight:.07,cheekSquintLeft:.1,cheekSquintRight:.1,browInnerUp:.05}},e=>{if(e.lengthComputable)progress?.(e.loaded/e.total)});
  h.scene.environmentIntensity=.34;let face=null;
  h.scene.traverse(o=>{if(o.isMesh){if(o.material.name==='Head')face=o;dress(o)}});
  const r=h.renderer;r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;r.toneMappingExposure=1.0;
  const k=h.lightDirect;k.castShadow=true;k.intensity=1;k.color.copy(L.uKeyC.value);k.target.position.set(0,1.60,.05);k.position.copy(k.target.position).addScaledVector(L.uKey.value,3);h.scene.add(k.target);
  Object.assign(k.shadow.camera,{left:-.36,right:.36,top:.36,bottom:-.45,near:1,far:5});k.shadow.camera.updateProjectionMatrix();
  k.shadow.mapSize.set(phone?1024:2048,phone?1024:2048);k.shadow.radius=4;k.shadow.bias=-.0004;k.shadow.normalBias=.0025;
  for(const [d,c]of[['uFill','uFillC'],['uRim','uRimC']]){const l=new THREE.DirectionalLight(L[c].value,1);l.position.copy(L[d].value).multiplyScalar(3).add(k.target.position);l.target=k.target;h.scene.add(l)}
  // hair rides on the head and lags behind it
  const hr=await hair,hb=h.armature.getObjectByName('Head'),sk=face.skeleton,bi=sk.bones.findIndex(b=>b.name==='Head');
  hr.mesh.matrixAutoUpdate=false;hr.mesh.matrix.copy(sk.boneInverses[bi]);hb.add(hr.mesh);

  const b={head:h,THREE,level:0,hair:hr};
  const gain=b.input=ctx.createGain(),an=ctx.createAnalyser();an.fftSize=512;const buf=new Uint8Array(512);
  const delay=ctx.createDelay(1);delay.delayTime.value=.09;gain.connect(delay).connect(ctx.destination);gain.connect(an);
  let lip=null;
  try{
    await ctx.audioWorklet.addModule(here('headworklet.min.mjs'));
    lip=new HeadAudio(ctx,{visemeMinMs:90,parameterData:{vadGateActiveDb:-42,vadGateInactiveDb:-58}});
    await lip.loadModel(here('model-en-mixed.bin'));gain.connect(lip);
    lip.onvalue=(k,v)=>{const m=h.mtAvatar[k];if(m)Object.assign(m,{newvalue:v,needsUpdate:true})};
  }catch(e){console.warn('lip sync off',e);lip=null}
  // 3D depth: the camera drifts around her with the mouse, a finger, or on its own
  const want={x:0,y:0},at={x:0,y:0};let last=-1e5,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  addEventListener('pointermove',e=>{want.x=e.clientX/innerWidth*2-1;want.y=e.clientY/innerHeight*2-1;last=performance.now()},{passive:true});
  const sp=V();
  let quiet=0,talk=false,t=0,cx=null;const hp=V(),pq=new THREE.Quaternion(),cq=new THREE.Quaternion(),dq=new THREE.Quaternion(),eu=new THREE.Euler(),lag=V(),vel=V(),pp=V(),iq=new THREE.Quaternion(),mv=V();let first=true;
  // slow device: trade hair density and sharpness for smooth movement
  let slow=0,fr=0,sum=0,seen=0;const steps=[()=>{hr.density(.6);r.setPixelRatio(r.getPixelRatio()*.8);h.onResize?.()},()=>{hr.density(.4);hr.mesh.castShadow=false;r.setPixelRatio(r.getPixelRatio()*.75)},()=>{hr.density(.27);r.shadowMap.enabled=false;k.castShadow=false;r.setPixelRatio(r.getPixelRatio()*.7)}];
  h.opt.update=dt=>{
    if(++seen>20){fr++;sum+=dt;if(fr===45||sum>4000){if(sum/fr>58&&slow<steps.length)steps[slow++]();fr=sum=0}}
    dt=Math.min(dt,80);t+=dt;
    hb.getWorldPosition(hp);cx=cx===null?hp.x:cx+(hp.x-cx)*Math.min(1,dt/380);
    if(h.cameraClock===null||h.cameraClock>1000){h.controls.target.x=cx;const T=h.controls.target;
      if(!calm){if(performance.now()-last>4000){want.x=Math.sin(t/5200)*.55;want.y=Math.sin(t/7900)*.35}const q=1-Math.exp(-dt/420);at.x+=(want.x-at.x)*q;at.y+=(want.y-at.y)*q}
      const d=(h.cameraEnd?h.cameraEnd.z:h.camera.position.z)+(b.push||0),ax=at.x*.15,ay=at.y*.055;h.camera.position.set(cx+Math.sin(ax)*d,T.y+Math.sin(ay)*d,Math.cos(ax)*d);h.camera.lookAt(T);
      dispatchEvent(new CustomEvent('mira-look',{detail:at}))}
    if(h.cameraEnd){h.cameraEnd.x=cx;h.controlsEnd.x=cx}
    // hair spring
    hb.getWorldQuaternion(cq);if(first){pq.copy(cq);pp.copy(hp);first=false}
    dq.copy(cq).invert().multiply(pq);eu.setFromQuaternion(dq);mv.copy(pp).sub(hp).applyQuaternion(iq.copy(cq).invert());
    vel.x+=(-eu.z*.9+eu.y*.8)*.9+mv.x*5;vel.z+=eu.x*.9+mv.z*5;const st=dt/1000;vel.addScaledVector(lag,-70*st);vel.multiplyScalar(Math.exp(-5.5*st));lag.addScaledVector(vel,st*3);lag.clampLength(0,.24);
    hr.U.uSway.value.copy(lag);hr.U.uT.value=t/1000;pq.copy(cq);pp.copy(hp);
    lip?.update(dt);
    an.getByteTimeDomainData(buf);let s=0;for(const v of buf)s+=(v-128)**2;
    b.level+=(Math.min(1,Math.sqrt(s/512)/30)-b.level)*.3;
    if(b.level>.05){quiet=0;if(!talk){talk=true;h.stateName='speaking';h.makeEyeContact(2500);h.speakWithHands(0,.55)}}
    else if(talk&&(quiet+=dt)>450){talk=false;h.stateName='idle';h.makeEyeContact(3000)}
    if(!lip){const m=h.mtAvatar.viseme_aa;if(m)Object.assign(m,{newvalue:b.level*.7,needsUpdate:true})}
  };
  const M={happy:'happy',calm:'neutral',sad:'sad',angry:'angry',annoyed:'disgust',worried:'fear',warm:'love'},E={surprised:'😮',playful:'😉',laughing:'😂'};
  b.mood=m=>{if(E[m]){h.setMood('happy');h.playGesture(E[m],2.2)}else if(M[m])h.setMood(M[m])};
  b.fit=a=>h.setView('upper',a<.8?{cameraDistance:-.92,cameraY:-.02}:{cameraDistance:-1.95,cameraY:-.5});
  // first look: she comes forward out of the dark
  b.intro=()=>{const t0=performance.now(),e0=r.toneMappingExposure;(function f(){const q=Math.min(1,(performance.now()-t0)/2600),e=1-Math.pow(1-q,3);r.toneMappingExposure=e0*(.25+.75*e);b.push=(1-e)*.55;if(q<1)requestAnimationFrame(f)})()};
  b.look=ms=>h.makeEyeContact(ms);
  return b}
