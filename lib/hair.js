// Hair: a few hundred guide strands, each grown into a lock of fine ribbons in the browser.
export async function makeHair(THREE,url,light,quality=1,G0={eye:1.7405,cz:-.035,top:1.745,s:1}){
  const ey=G0.eye.toFixed(4),cz=G0.cz.toFixed(4),sc=G0.s.toFixed(3);
  const b=await (await fetch(url)).arrayBuffer(),h=new Float32Array(b,0,8),G=h[0],K=h[1],lo=h.slice(2,5),hi=h.slice(5,8),lay=new Uint8Array(b,32,G),q=new Uint16Array(b,32+G+((4-G%4)%4)-0,G*K*3);
  const P=new Float32Array(G*K*3);for(let i=0;i<P.length;i++)P[i]=lo[i%3]+q[i]/65535*(hi[i%3]-lo[i%3]);
  let sd=9;const R=()=>(sd=sd*16807%2147483647)/2147483647,N=()=>(R()+R()+R()-1.5)*1.15;
  const C=Math.round(15*quality),T=G*C,nv=T*K*2,pos=new Float32Array(nv*3),tan=new Float32Array(nv*3),nor=new Float32Array(nv*3),inf=new Float32Array(nv*4),idx=new Uint32Array(T*(K-1)*6);let v=0,ii=0;
  const v3=()=>new THREE.Vector3(),t=v3(),n=v3(),s=v3(),c=v3(),p=v3(),a=v3(),e=v3();
  for(let k=0;k<C;k++)for(let g=0;g<G;g++){
    const oa=N(),ob=N(),wob=R()*6.3,wa=R()*.0011,fly=R()<.07?1:0,len=1-R()*R()*.22,tone=R(),wd=(.00052+R()*.00034)/Math.sqrt(quality),b0=v;
    for(let j=0;j<K;j++){
      const f=j/(K-1)*len*(K-1),j0=Math.min(K-2,Math.floor(f)),fr=f-j0,o=(g*K+j0)*3;
      a.fromArray(P,o);e.fromArray(P,o+3);c.copy(a).lerp(e,fr);t.copy(e).sub(a).normalize();
      n.set(c.x,(c.y-G0.top)*(c.y>G0.top?1:.05),c.z-G0.cz).normalize();s.crossVectors(t,n).normalize();n.crossVectors(s,t).normalize();
      const u=j/(K-1),sp=.0036+.0030*Math.sin(Math.min(1,u*1.5)*Math.PI*.5)-.0042*Math.pow(u,3),ww=wa*Math.sin(u*22+wob)*Math.min(1,u*4)+fly*.006*u*Math.sin(wob+u*7);
      p.copy(c).addScaledVector(s,oa*sp+ww).addScaledVector(n,Math.abs(ob)*sp*.55+(fly?.004*u:0));
      const w=wd*(1-.75*Math.pow(u,5))*Math.min(1,.06+u*8);
      for(let m=-1;m<2;m+=2){pos[v*3]=p.x+s.x*w*m;pos[v*3+1]=p.y+s.y*w*m;pos[v*3+2]=p.z+s.z*w*m;t.toArray(tan,v*3);n.toArray(nor,v*3);inf[v*4]=u;inf[v*4+1]=tone;inf[v*4+2]=lay[g]/255*.6+Math.min(1,Math.abs(ob))*.4;inf[v*4+3]=m;v++}
      if(j<K-1){const q0=b0+j*2;idx[ii++]=q0;idx[ii++]=q0+1;idx[ii++]=q0+2;idx[ii++]=q0+1;idx[ii++]=q0+3;idx[ii++]=q0+2}
    }}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('normal',new THREE.BufferAttribute(nor,3));geo.setAttribute('tang',new THREE.BufferAttribute(tan,3));geo.setAttribute('inf',new THREE.BufferAttribute(inf,4));geo.setIndex(new THREE.BufferAttribute(idx,1));
  const U={uSway:{value:v3()},uT:{value:0}};
  const SW=`uniform vec3 uSway;uniform float uT;
  vec3 sway(vec3 p,float u){float d=max(0.,${ey}-.005-p.y);float k=d*d*9.;vec3 q=p+uSway*k;q.x+=sin(uT*1.1+p.y*18.+p.z*9.)*.0011*k*3.;q.z+=cos(uT*.9+p.x*20.)*.0009*k*3.;return q;}`;
  const mat=new THREE.MeshStandardMaterial({color:'#fff',side:THREE.DoubleSide,roughness:1});
  mat.onBeforeCompile=S=>{Object.assign(S.uniforms,U,light);
    S.vertexShader='attribute vec3 tang;attribute vec4 inf;varying vec3 vT;varying vec4 vI;varying vec3 vO;\n'+SW+'\n'+S.vertexShader.replace('#include <begin_vertex>','vec3 transformed=sway(position,inf.x);vT=normalize((modelViewMatrix*vec4(tang,0.)).xyz);vI=inf;vO=position;');
    S.fragmentShader=`varying vec3 vT;varying vec4 vI;varying vec3 vO;uniform vec3 uKey,uRim,uFill,uKeyC,uRimC,uFillC;
    float ks(vec3 T,vec3 H,float e){float d=dot(T,H);return smoothstep(-1.,0.,d)*pow(sqrt(max(0.,1.-d*d)),e);}
    float kd(vec3 T,vec3 L){float d=dot(T,L);return sqrt(max(0.,1.-d*d));}
    `+S.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 T=normalize(vT),V=normalize(vViewPosition),Nn=normalize(vNormal);if(dot(Nn,V)<0.)Nn=-Nn;
      vec3 T1=normalize(T+Nn*(.09+.10*(vI.y-.5))),T2=normalize(T-Nn*(.13+.16*(vI.y-.5)));
      vec3 lk=normalize((viewMatrix*vec4(uKey,0.)).xyz),lr=normalize((viewMatrix*vec4(uRim,0.)).xyz),lf=normalize((viewMatrix*vec4(uFill,0.)).xyz);
      vec3 base=mix(vec3(.0065,.0038,.0030),vec3(.019,.0102,.0068),vI.y*.7+.3*vI.x);base=mix(base,vec3(.046,.022,.012),smoothstep(.5,1.,vI.x)*.5);
      float ao=mix(.36,1.,vI.z)*mix(.82,1.,smoothstep(0.,.14,vI.x));ao*=mix(.42,1.,smoothstep(.055,.105,length(vec2(vO.x,vO.z-(${cz})))/${sc}));
      float sh=1.;
      #if NUM_DIR_LIGHT_SHADOWS>0
      sh=getShadow(directionalShadowMap[0],directionalLightShadows[0].shadowMapSize,directionalLightShadows[0].shadowIntensity,directionalLightShadows[0].shadowBias,directionalLightShadows[0].shadowRadius,vDirectionalShadowCoord[0]);
      #endif
      float wk=clamp(dot(Nn,lk)*.6+.4,0.,1.),wr=clamp(dot(Nn,lr)*.6+.4,0.,1.),wf=clamp(dot(Nn,lf)*.5+.5,0.,1.);sh=mix(.35,1.,sh);
      vec3 o=base*(uKeyC*kd(T,lk)*wk*sh*1.5+uFillC*kd(T,lf)*wf*1.2+uRimC*kd(T,lr)*wr*.7+vec3(.50,.52,.56));
      vec3 hk=normalize(lk+V),hr=normalize(lr+V),hf=normalize(lf+V);
      o+=uKeyC*wk*sh*(vec3(.040,.034,.029)*ks(T1,hk,110.)+(base*2.4+.003)*ks(T2,hk,22.));
      o+=uFillC*wf*(vec3(.018)*ks(T1,hf,70.)+base*1.2*ks(T2,hf,16.));
      float edge=pow(1.-clamp(dot(Nn,V),0.,1.),2.2);o+=uRimC*wr*(vec3(.040,.026,.018)*ks(T1,hr,40.)+base*2.6*edge);
      outgoingLight=o*ao;
      #include <opaque_fragment>`)};
  const mesh=new THREE.Mesh(geo,mat);mesh.castShadow=true;mesh.receiveShadow=true;mesh.frustumCulled=false;
  mesh.customDepthMaterial=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,side:THREE.DoubleSide});
  // every lock keeps its share when density drops on slow phones
  const density=f=>geo.setDrawRange(0,Math.max(4,Math.round(C*f))*G*(K-1)*6);
  return{mesh,U,density}}
