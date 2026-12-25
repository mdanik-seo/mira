// Mira's body: 3D character, robot skin lights, lip sync, moods.
import {TalkingHead,HeadAudio,THREE} from './avatar.js';
const here=f=>new URL(f,import.meta.url).href;
const FIX={Hips:{y:.03},Spine:{y:.02},Spine1:{y:.02,z:.01},Spine2:{y:.02,z:.01},Neck:{z:.02,y:.01},Head:{z:.02},LeftShoulder:{rx:-.5},RightShoulder:{rx:-.5},scaleToHipsLevel:1};
const glow={value:.5},glowCol={value:new THREE.Color('#5ff5e4')};

// The only robot sign: two hair-thin rings on the neck that light up with her voice.
const SEAMS=`
float seams(vec3 q){
  float ring=smoothstep(.0008,.0003,abs(q.y-1.588-q.z*.25))+smoothstep(.0008,.0003,abs(q.y-1.574-q.z*.25));
  return ring*step(q.y,1.60)*uGlow;}`;
function robotSkin(mat){
  mat.onBeforeCompile=s=>{
    s.uniforms.uGlow=glow;s.uniforms.uCol=glowCol;
    s.vertexShader='varying vec3 vRest;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRest=position;');
    s.fragmentShader='varying vec3 vRest;uniform float uGlow;uniform vec3 uCol;\n'+SEAMS+'\n'+s.fragmentShader
      .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nfloat sm=seams(vRest);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.02,.09,.09),min(sm,1.)*.4);totalEmissiveRadiance+=uCol*sm*uGlow;');
  };mat.needsUpdate=true}
// Skin, eyes and hair closer to real ones: soft sheen under the light, wet eyes, matte hair.
function real(o){
  const m=o.material,n=m.name;
  if(n==='Head'||n==='Body'){
    const p=new THREE.MeshPhysicalMaterial();THREE.MeshStandardMaterial.prototype.copy.call(p,m);p.defines={STANDARD:'',PHYSICAL:''};p.name=n;
    p.alphaTest=0;p.transparent=false;p.roughness=.92;p.metalness=0;p.envMapIntensity=.55;p.color.set('#f3ddd2');
    p.sheen=.45;p.sheenRoughness=.55;p.sheenColor=new THREE.Color('#c4563f');p.specularIntensity=.55;p.normalScale?.set(.9,.9);
    o.material=p;robotSkin(p)}
  else if(n==='Eyes'){m.roughness=.06;m.envMapIntensity=1.5;m.color.set('#e8e4e0');}
  else if(n==='Teeth'){m.color.set('#cfc6be');m.roughness=.35;m.envMapIntensity=.5}
  else if(/hair/.test(n)){m.roughness=.62;m.metalness=0;m.color.set('#a88076');m.envMapIntensity=.7;if(/hair_0/.test(n)){m.alphaTest=.42;m.alphaToCoverage=true}else m.depthWrite=false}
  else if(/look/.test(n)){m.color.set('#a9b3b5');m.envMapIntensity=.6}
  const thin=/AO|Eyelash|hair_1/.test(n);o.castShadow=!thin&&n!=='Eyes'&&n!=='Teeth';o.receiveShadow=!thin;
  for(const t of[o.material.map,o.material.normalMap])if(t)t.anisotropy=8}

export async function makeBody(node,ctx,progress){
  const dpr=window.devicePixelRatio||1;
  const h=new TalkingHead(node,{audioCtx:ctx,lipsyncModules:[],modelPixelRatio:Math.min(1,2/dpr),modelFPS:30,cameraView:'upper',cameraY:.13,cameraDistance:-.35,cameraRotateEnable:false,avatarMood:'happy',
    avatarIdleEyeContact:.75,avatarIdleHeadMove:.5,avatarSpeakingEyeContact:.85,avatarSpeakingHeadMove:.6,
    lightAmbientColor:0xd8fff8,lightAmbientIntensity:.18,lightDirectColor:0xffe6d6,lightDirectIntensity:3.4,lightDirectPhi:.95,lightDirectTheta:.75,
    lightSpotColor:0x39e6d6,lightSpotIntensity:0,lightSpotPhi:.6,lightSpotTheta:4.1,lightSpotDispersion:1});
  // On a call she sits facing you: no wandering poses, small natural shifts only.
  for(const m of Object.values(h.animMoods))for(const a of m.anims||[])if(a.name==='pose'){for(const k of Object.keys(a))if(k!=='name')delete a[k];a.alt=[{p:.25,delay:[6000,14000],vs:{pose:['side']}},{delay:[12000,30000],vs:{pose:['straight']}}]}
  await h.showAvatar({url:here('mira.glb'),body:'F',avatarMood:'happy',retarget:FIX,baseline:{headRotateX:-.06,eyeBlinkLeft:.02,eyeBlinkRight:.02,mouthSmileLeft:.26,mouthSmileRight:.26,cheekSquintLeft:.12,cheekSquintRight:.12,browInnerUp:.08}},e=>{if(e.lengthComputable)progress?.(e.loaded/e.total)});
  h.scene.environmentIntensity=.42;
  h.scene.traverse(o=>{if(o.isMesh)real(o)});
  // key light with a real shadow from the hair, plus a cool rim from the window behind
  const r=h.renderer;r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;r.toneMappingExposure=1.02;
  const k=h.lightDirect;k.castShadow=true;k.position.set(1.15,2.55,2.2);k.target.position.set(0,1.62,0);h.scene.add(k.target);
  Object.assign(k.shadow.camera,{left:-.5,right:.5,top:.45,bottom:-.6,near:.5,far:5});k.shadow.camera.updateProjectionMatrix();
  k.shadow.mapSize.set(1536,1536);k.shadow.radius=5;k.shadow.bias=-.0006;k.shadow.normalBias=.004;
  const fill=new THREE.DirectionalLight('#8fd6dc',.75);fill.position.set(-2,1.8,1.4);h.scene.add(fill);
  const rim=new THREE.DirectionalLight('#ffb48c',3.2);rim.position.set(-1.6,2.4,-1.9);h.scene.add(rim);
  const b={head:h,glow,THREE,level:0};
  // lip sync from the real voice
  const gain=b.input=ctx.createGain(),an=ctx.createAnalyser();an.fftSize=512;const buf=new Uint8Array(512);
  const delay=ctx.createDelay(1);delay.delayTime.value=.09;gain.connect(delay).connect(ctx.destination);gain.connect(an);
  let lip=null;
  try{
    await ctx.audioWorklet.addModule(here('headworklet.min.mjs'));
    lip=new HeadAudio(ctx,{visemeMinMs:90,parameterData:{vadGateActiveDb:-42,vadGateInactiveDb:-58}});
    await lip.loadModel(here('model-en-mixed.bin'));gain.connect(lip);
    lip.onvalue=(k,v)=>{const m=h.mtAvatar[k];if(m)Object.assign(m,{newvalue:v,needsUpdate:true})};
  }catch(e){console.warn('lip sync off',e);lip=null}
  let quiet=0,talk=false,t=0;
  const hb=h.armature.getObjectByName('Head'),hp=new THREE.Vector3();let cx=null,rest=null;
  h.opt.update=dt=>{
    hb.getWorldPosition(hp);cx=cx===null?hp.x:cx+(hp.x-cx)*Math.min(1,dt/380);
    if(h.cameraClock===null||h.cameraClock>1000){h.controls.target.x=cx;h.camera.position.x=cx;h.camera.lookAt(h.controls.target)}
    if(h.cameraEnd){h.cameraEnd.x=cx;h.controlsEnd.x=cx}
    t+=dt;lip?.update(dt);
    an.getByteTimeDomainData(buf);let s=0;for(const v of buf)s+=(v-128)**2;
    b.level+=(Math.min(1,Math.sqrt(s/512)/30)-b.level)*.3;
    glow.value=.12+.06*Math.sin(t/900)+b.level*1.2;
    if(b.level>.05){quiet=0;if(!talk){talk=true;h.stateName='speaking';h.makeEyeContact(2500);h.speakWithHands(0,.55)}}
    else if(talk&&(quiet+=dt)>450){talk=false;h.stateName='idle';h.makeEyeContact(3000)}
    if(!lip){const m=h.mtAvatar.viseme_aa;if(m)Object.assign(m,{newvalue:b.level*.7,needsUpdate:true})}
  };
  const M={happy:'happy',calm:'neutral',sad:'sad',angry:'angry',annoyed:'disgust',worried:'fear',warm:'love'},E={surprised:'😮',playful:'😉',laughing:'😂'};
  b.mood=m=>{if(E[m]){h.setMood('happy');h.playGesture(E[m],2.2)}else if(M[m])h.setMood(M[m])};
  b.gesture=(g,d=2)=>h.playGesture(g,d);
  b.fit=r=>h.setView('upper',r<.8?{cameraDistance:-.32,cameraY:.12}:{cameraDistance:-.9,cameraY:.07});
  b.look=ms=>h.makeEyeContact(ms);
  return b}
