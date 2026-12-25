class M extends AudioWorkletProcessor{
  constructor(){super();this.r=sampleRate/16000;this.p=0;this.s=0;this.n=0;this.o=new Int16Array(640);this.i=0}
  process(a){
    const c=a[0][0];if(!c)return true;
    for(let k=0;k<c.length;k++){
      this.s+=c[k];this.n++;this.p++;
      if(this.p>=this.r){
        this.p-=this.r;const v=Math.max(-1,Math.min(1,this.s/this.n));this.s=0;this.n=0;
        this.o[this.i++]=v<0?v*32768:v*32767;
        if(this.i===640){const b=this.o.buffer;this.port.postMessage(b,[b]);this.o=new Int16Array(640);this.i=0}
      }
    }
    return true}
}
registerProcessor('mic16',M);
