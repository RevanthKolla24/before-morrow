/*
Required Notice: Before Morrow, Copyright (c) 2026 Revanth Kolla (https://github.com/RevanthKolla24/before-morrow)
PolyForm Noncommercial 1.0.0 with an AI and Data Mining Condition: see LICENSE.
No AI training, fine-tuning, evaluation, or text and data mining.
*/
// Rendering core: shared light, fog, held time, wet stone, water, rain, and the final grade.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';

export const NL = 16, NZ = 7;
const v4 = n => Array.from({ length: n }, () => new THREE.Vector4());
export const U = {
  uT: { value: 0 }, uLampP: { value: v4(NL) }, uLampC: { value: v4(NL) },
  uZone: { value: v4(NZ) },       // x, z, radius, start time (start < 0: still held)
  uMirror: { value: null }, uMirrorM: { value: new THREE.Matrix4() }, uCarve: { value: null },
  uFlash: { value: 1 }, uBolt: { value: new THREE.Vector3(46, 74, -190) }, uCam: { value: new THREE.Vector3() },
};
U.uZone.value.forEach(z => z.set(0, 0, 0, -1));
export const CARVE = { x0: -72, z0: -4, w: 206, h: 24 };

export const GLSL = /* glsl */`
uniform float uT; uniform vec4 uLampP[${NL}]; uniform vec4 uLampC[${NL}]; uniform vec4 uZone[${NZ}];
uniform float uFlash; uniform vec3 uBolt;
float h11(float p){ p=fract(p*.1031); p*=p+33.33; p*=p+p; return fract(p); }
float h21(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<4;i++){ s+=a*vn(p); p=p*2.03+17.1; a*=.5; } return s; }
// seconds since time came back at this place; 0 while it is held
float localTime(vec2 p){ float t=0.; for(int i=0;i<${NZ};i++){ vec4 z=uZone[i]; if(z.w<0.) continue; float d=distance(p,z.xy); if(d<z.z) t=max(t,uT-z.w-d/9.); } return max(t,0.); }
vec3 fogCol(vec3 dir){ vec3 b=normalize(vec3(uBolt.x,14.,uBolt.z)); float k=pow(max(dot(normalize(vec3(dir.x,dir.y*.6,dir.z)),b),0.),5.);
  vec3 low=vec3(.018,.030,.062), hi=vec3(.010,.013,.034); return mix(low,hi,smoothstep(-.05,.45,dir.y))+vec3(.115,.150,.235)*k*(.45+.55*uFlash); }
float fogAmt(float d){ return 1.-exp(-pow(d*.0105,1.35)); }
vec3 lampLight(vec3 wp,vec3 n,float wrap){ vec3 s=vec3(0); for(int i=0;i<${NL};i++){ vec4 l=uLampP[i]; if(l.w<=0.) continue; vec3 d=l.xyz-wp; float r2=dot(d,d); if(r2>l.w*l.w*400.) continue;
  float a=l.w/(1.+r2*.16+r2*r2*.0012); s+=uLampC[i].rgb*a*max((dot(n,d)/sqrt(r2+1e-4)+wrap)/(1.+wrap),0.); } return s; }
`;

/** Matte solid used by everything built from geometry. Vertex colours, optional `glow` attribute. */
export function solid({ rim = 0.35, wrap = 0.35, side = THREE.FrontSide } = {}) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, side });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float glow; varying float vGlow; varying vec3 vWp; varying vec3 vWn;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow=glow; vWp=(modelMatrix*vec4(position,1.)).xyz; vWn=normalize(mat3(modelMatrix)*normal);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${GLSL}\nvarying float vGlow; varying vec3 vWp; varying vec3 vWn;`)
      .replace('#include <opaque_fragment>', `#include <opaque_fragment>
        vec3 wn=normalize(vWn)*(gl_FrontFacing?1.:-1.); vec3 vd=vWp-cameraPosition; float dist=length(vd); vd/=dist;
        float tex=.86+.28*fbm(vWp.xy*2.3+vWp.zz*1.7);
        vec3 alb=diffuseColor.rgb*tex; vec3 c=gl_FragColor.rgb*tex+alb*lampLight(vWp,wn,${wrap.toFixed(2)});
        float fr=pow(1.-max(dot(-vd,wn),0.),3.); vec3 bl=normalize(uBolt-vWp);
        c+=vec3(.42,.52,.80)*fr*${rim.toFixed(2)}*max(dot(wn,bl)*.6+.4,0.)*uFlash*.55;
        c=mix(c,diffuseColor.rgb*(1.+vGlow*2.2),clamp(vGlow,0.,1.));
        gl_FragColor.rgb=mix(c,fogCol(vd),fogAmt(dist)*(1.-.45*clamp(vGlow,0.,1.)));`);
  };
  m.customProgramCacheKey = () => `solid${rim}${wrap}`;
  return m;
}

/** Setts, puddles, and a mirror of the town in them. */
export function stone() {
  const m = new THREE.MeshLambertMaterial({ color: 0x232733 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; uniform mat4 uMirrorM; varying vec4 vMir;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvWp=(modelMatrix*vec4(position,1.)).xyz; vMir=uMirrorM*vec4(vWp,1.);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${GLSL}\nvarying vec3 vWp; varying vec4 vMir; uniform sampler2D uMirror;
      vec3 sett(vec2 p){ p.x+=.12*sin(p.y*.35); vec2 g=p*vec2(3.1,4.6); g.x+=.5*mod(floor(g.y),2.); vec2 id=floor(g),f=fract(g)-.5; float r=h21(id); vec2 q=abs(f+.08*(vec2(r,fract(r*7.))-.5)); float e=max(q.x*1.02,q.y*1.06); float dome=smoothstep(.5,.28,e); return vec3(dome,r,smoothstep(.5,.43,e)); }`)
      .replace('#include <opaque_fragment>', `#include <opaque_fragment>
        vec3 vd=vWp-cameraPosition; float dist=length(vd); vd/=dist; vec2 p=vWp.xz; float lod=exp(-dist*.06);
        vec3 st=sett(p); float e=.03; float dx=sett(p+vec2(e,0.)).x-st.x, dz=sett(p+vec2(0.,e)).x-st.x;
        float wet=smoothstep(.40,.62,fbm(p*.23+3.)); float pud=smoothstep(.55,.63,fbm(p*.31+9.))*smoothstep(.2,1.2,vWp.z);
        float lt=localTime(p); float rip=0.; vec2 rn=vec2(0);
        if(lt>0.){ for(int i=0;i<3;i++){ vec2 c=floor(p*1.7+float(i)*4.3); float r=h21(c+float(i)*9.7); float ph=fract(uT*1.1+r); vec2 q=fract(p*1.7+float(i)*4.3)-.5-(vec2(r,fract(r*13.))-.5)*.5; float d=length(q); float w=sin((d-ph*.5)*46.)*exp(-pow((d-ph*.5)*16.,2.))*(1.-ph)*min(lt,1.); rn+=normalize(q+1e-4)*w; rip+=abs(w);} }
        vec3 n=normalize(vec3(-dx*1.5*(1.-pud)*lod,1.,-dz*1.5*(1.-pud)*lod)+vec3(rn.x,0.,rn.y)*(.05+.10*pud));
        vec3 alb=mix(vec3(.050,.056,.076),vec3(.088,.086,.100),st.y)*mix(.28,1.,mix(1.,st.z,lod))*mix(1.,.62,wet);
        vec3 c=gl_FragColor.rgb*1.35*(alb/.02)*.55+alb*lampLight(vWp,n,.25)*1.25;
        float F=.035+.965*pow(1.-max(dot(-vd,n),0.),4.5); float gloss=mix(.20,1.,max(pud,wet*.55));
        vec2 uv=vMir.xy/vMir.w; vec2 off=n.xz*mix(.10,.05,pud)*(1.+2./(1.+dist*.2)); vec3 rf=vec3(0); float bl=mix(.020,.003,pud);
        rf+=texture2D(uMirror,uv+off).rgb*.4; rf+=texture2D(uMirror,uv+off+vec2(0.,bl)).rgb*.2; rf+=texture2D(uMirror,uv+off-vec2(0.,bl)).rgb*.2; rf+=texture2D(uMirror,uv+off+vec2(bl*.4,bl*1.8)).rgb*.1; rf+=texture2D(uMirror,uv+off+vec2(-bl*.4,-bl*1.8)).rgb*.1;
        c=mix(c,rf*1.05,clamp((F*1.5+.16*pud)*gloss,0.,.94)); c+=rip*.05*lampLight(vWp,vec3(0,1,0),1.);
        gl_FragColor.rgb=mix(c,fogCol(vd),fogAmt(dist));`);
  };
  return m;
}

/** The sea: held like cast glass until time comes back near it. */
export function sea() {
  return new THREE.ShaderMaterial({
    uniforms: U, vertexShader: `${GLSL} uniform mat4 uMirrorM; varying vec3 vWp; varying vec4 vMir; varying vec3 vN; varying float vLt;
      float wv(vec2 p,float t){ return .34*sin(p.x*.21+p.y*.33+t*.9)+.22*sin(-p.x*.37+p.y*.29+t*1.2+1.7)+.12*sin(p.x*.83+p.y*.41+t*1.8+.4)+.07*sin(-p.x*1.3+p.y*1.7+t*2.6); }
      void main(){ vec3 w=(modelMatrix*vec4(position,1.)).xyz; vLt=localTime(w.xz); float m=smoothstep(0.,3.,vLt); float near=smoothstep(0.,14.,w.z<2.?-w.z:w.z-5.); float A=mix(.35,1.25,near);
        #define H(q) (A*mix(wv(q,4.1),wv(q,4.1+uT),m))
        float h=H(w.xz); vec2 e=vec2(.35,0.); vN=normalize(vec3(h-H(w.xz+e.xy),.35,h-H(w.xz+e.yx))); w.y+=h; vWp=w; vMir=uMirrorM*vec4(w.x,0.,w.z,1.); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
    fragmentShader: `${GLSL} uniform sampler2D uMirror; varying vec3 vWp; varying vec4 vMir; varying vec3 vN; varying float vLt;
      void main(){ vec3 vd=vWp-cameraPosition; float dist=length(vd); vd/=dist; float t=vLt>0.?uT:0.; vec2 p=vWp.xz; float lod=exp(-dist*.03);
        vec2 g=vec2(vn(p*2.1+t*.5)-vn(p*2.1+vec2(.3,0.)+t*.5),vn(p*2.1+t*.5)-vn(p*2.1+vec2(0.,.3)+t*.5))+.5*vec2(vn(p*6.3-t)-vn(p*6.3+vec2(.3,0.)-t),vn(p*6.3-t)-vn(p*6.3+vec2(0.,.3)-t));
        vec3 n=normalize(vN+vec3(g.x,0.,g.y)*(.35+.5*lod)); float F=.03+.97*pow(1.-max(dot(-vd,n),0.),4.);
        vec3 r=reflect(vd,n); r.y=abs(r.y); vec3 sky=fogCol(r)*1.25; vec3 base=vec3(.006,.020,.030)+vec3(.010,.045,.055)*max(n.y-.8,0.)*2.; 
        vec3 bl=normalize(uBolt-vWp); float s1=pow(max(dot(r,bl),0.),220.), s2=pow(max(dot(r,bl),0.),18.);
        vec3 c=mix(base,sky,F)+vec3(.75,.84,1.)*uFlash*(s1*3.2+s2*.16);
        for(int i=0;i<${NL};i++){ vec4 l=uLampP[i]; if(l.w<=0.) continue; vec3 d=normalize(l.xyz-vWp); vec3 rr=reflect(vd,normalize(n*vec3(1.,1.,.35)+vec3(0.,.2,0.))); c+=uLampC[i].rgb*l.w*pow(max(dot(rr,d),0.),70.)*.75/(1.+.02*dot(l.xyz-vWp,l.xyz-vWp)); }
        float edge=smoothstep(3.2,0.,vWp.z<2.?-vWp.z:vWp.z-5.)*smoothstep(.45,.75,fbm(p*vec2(.9,1.6)+t*.2)); c+=edge*vec3(.10,.13,.16);
        gl_FragColor=vec4(mix(c,fogCol(vd),fogAmt(dist*.85)),1.); }`,
  });
}

export function sky() {
  return new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: U,
    vertexShader: 'varying vec3 vD; void main(){ vD=position; gl_Position=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position.z=gl_Position.w*.9999; }',
    fragmentShader: `${GLSL} varying vec3 vD; void main(){ vec3 d=normalize(vD); vec3 c=fogCol(d); float y=max(d.y,.02); vec2 p=d.xz/(y+.22)*1.5; float f=fbm(p*1.1+2.), g=fbm(p*2.7+f*1.8+7.);
      vec3 b=normalize(vec3(uBolt.x,uBolt.y*.8,uBolt.z)); float k=pow(max(dot(d,b),0.),7.); float edge=smoothstep(.35,.75,g)-smoothstep(.55,.95,g)*.6;
      c+=smoothstep(.0,.25,d.y)*(vec3(.012,.017,.036)*f+vec3(.30,.36,.56)*edge*k*uFlash+vec3(.05,.065,.12)*edge*pow(max(dot(d,b)*.5+.5,0.),3.)*uFlash); gl_FragColor=vec4(c,1.); }` });
}

/** Rain that hangs. Each drop starts to fall at the moment the ring of returning time reaches it. */
export function makeRain(count) {
  const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1);
  g.index = q.index; g.attributes.position = q.attributes.position; g.attributes.uv = q.attributes.uv;
  const a = new Float32Array(count * 4); for (let i = 0; i < a.length; i++) a[i] = Math.random();
  g.setAttribute('seed', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = count;
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: U,
    vertexShader: `${GLSL} attribute vec4 seed; uniform sampler2D uCarve; uniform vec3 uCam; varying vec2 vUv; varying vec3 vC; varying float vFall;
      void main(){ vec3 S=vec3(34.,13.,34.); vec3 b=seed.xyz*S; vec3 w; w.xz=mod(b.xz-uCam.xz,S.xz)-S.xz*.5+uCam.xz; float lt=localTime(w.xz); float sp=11.+4.*seed.w; float fall=sp*(lt-(1.-exp(-5.*lt))/5.);
        w.y=mod(b.y-fall,S.y)-2.; vFall=smoothstep(0.,.35,lt); w.x+=vFall*.05*(w.y); 
        vec2 cu=(w.xz-vec2(${CARVE.x0}.,${CARVE.z0}.))/vec2(${CARVE.w}.,${CARVE.h}.); float cv=texture2D(uCarve,cu).r; float hide=(1.-vFall)*step(.4,cv+.25*(seed.w-.5))*step(w.y,1.95+.25*seed.x);
        vec3 toC=cameraPosition-w; float d=length(toC); vec3 up=vec3(.05*vFall,1.,0.); vec3 rt=normalize(cross(up,toC)); float r=.008+.007*seed.w; float len=mix(r*(1.5+.8*seed.x),.42,vFall); float wd=mix(r,min(.0042,d*.0015),vFall); wd=max(wd,d*.00085); 
        w+=rt*position.x*2.*wd+up*position.y*2.*len; vUv=uv; vec3 L=lampLight(w,normalize(toC),1.); vec3 bl=normalize(uBolt-w); float back=pow(max(dot(-toC/d,bl)*.5+.5,0.),6.);
        vC=(L*.62+vec3(.55,.66,.95)*uFlash*(.10+.9*back))*mix(1.,.22,vFall)*(1.-hide)*smoothstep(17.,11.,d)*smoothstep(mix(.18,.4,vFall),mix(.7,2.2,vFall),d); if(w.y<-1.9||hide>.5) vC=vec3(0.); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
    fragmentShader: `varying vec2 vUv; varying vec3 vC; varying float vFall; void main(){ vec2 p=vUv*2.-1.; float t=mix(1.-.62*smoothstep(-.25,1.,p.y),1.,vFall); float e=1.-smoothstep(.55,1.,length(vec2(p.x/t,p.y))); float core=exp(-dot(p-vec2(-.3,.25),p-vec2(-.3,.25))*9.); float rim=smoothstep(.35,.85,length(p)); vec3 c=vC*(mix(.32+.5*rim,1.,vFall)*e+(1.-vFall)*core*2.4*e); gl_FragColor=vec4(c,1.); }` });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 5; return mesh;
}

export function glowSprite() {
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Color(1, .6, .25) }, k: { value: 1 } },
    vertexShader: 'varying vec2 v; uniform float k; void main(){ v=uv*2.-1.; vec4 m=modelViewMatrix*vec4(0.,0.,0.,1.); m.xy+=position.xy*vec2(length(modelMatrix[0].xyz)); gl_Position=projectionMatrix*m; }',
    fragmentShader: 'varying vec2 v; uniform vec3 c; uniform float k; void main(){ float r=length(v); float a=pow(max(1.-r,0.),2.6)*.42+exp(-r*r*70.)*.8; gl_FragColor=vec4(c*a*k,1.); }' });
}

export class Gfx {
  constructor(canvas) {
    this.r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    this.r.shadowMap.enabled = true; this.r.shadowMap.type = THREE.PCFSoftShadowMap; this.r.outputColorSpace = THREE.LinearSRGBColorSpace; this.r.info.autoReset = false;
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(60, 1, .08, 900);
    const d = this.key = new THREE.DirectionalLight(0xb9c8ff, 1.5); d.castShadow = true; d.shadow.mapSize.set(2048, 2048); Object.assign(d.shadow.camera, { left: -34, right: 34, top: 26, bottom: -26, near: 1, far: 190 }); d.shadow.bias = -.0006; d.shadow.normalBias = .05;
    this.scene.add(d, d.target, new THREE.HemisphereLight(0x33406e, 0x141824, 1.15));
    U.uCarve.value = this.carve = new THREE.DataTexture(new Uint8Array(1024 * 128), 1024, 128, THREE.RedFormat); this.carve.magFilter = this.carve.minFilter = THREE.LinearFilter; this.carve.needsUpdate = true;
    this.mirRT = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType }); this.mirCam = new THREE.PerspectiveCamera(); U.uMirror.value = this.mirRT.texture; this.noMirror = [];
    this.comp = new EffectComposer(this.r, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }));
    this.comp.addPass(new RenderPass(this.scene, this.cam)); this.bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), .62, .75, .82); this.comp.addPass(this.bloom);
    this.grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, t: { value: 0 }, hold: { value: 0 }, fade: { value: 1 }, dim: { value: 0 }, asp: { value: 1 }, pulse: { value: 0 } },
      vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }',
      fragmentShader: `varying vec2 v; uniform sampler2D tDiffuse; uniform float t,hold,fade,dim,asp,pulse; float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
        void main(){ vec2 c=v-.5; float r=dot(c,c); vec2 o=c*r*(.004+.035*pulse); vec3 x=vec3(texture2D(tDiffuse,v+o).r,texture2D(tDiffuse,v).g,texture2D(tDiffuse,v-o).b);
          x*=1.55; x=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14); float l=dot(x,vec3(.2126,.7152,.0722)); x=mix(vec3(l),x,1.12); x=mix(x,vec3(l)*vec3(.86,.93,1.1),hold); 
          x+=vec3(.010,.012,.026)*(1.-l); x*=1.-r*1.05; x=pow(max(x,0.),vec3(1./2.2)); x=mix(x,x*x*(3.-2.*x),.28); x+=(h(v*vec2(asp,1.)*900.+fract(t)*61.)-.5)*.035; x*=1.-.55*dim; gl_FragColor=vec4(x*fade,1.); }` });
    this.comp.addPass(this.grade); this.quality = 'high';
  }
  resize(w, h) { const hi = this.quality === 'high', pr = Math.min(devicePixelRatio || 1, hi ? 1.6 : 1, Math.sqrt((hi ? 3.2e6 : 1.7e6) / (w * h))); this.r.setPixelRatio(pr); this.r.setSize(w, h, false); this.comp.setPixelRatio(pr); this.comp.setSize(w, h); this.bloom.resolution.set(w * pr / 2, h * pr / 2); const k = this.quality === 'high' ? .6 : .35; this.mirRT.setSize(Math.max(4, w * pr * k | 0), Math.max(4, h * pr * k | 0)); this.cam.aspect = w / h; this.grade.uniforms.asp.value = w / h; this.cam.updateProjectionMatrix(); this.w = w; this.h = h; }
  mirror() { // planar reflection about y = 0
    const c = this.cam, m = this.mirCam; if (c.position.y < .1) return; c.updateMatrixWorld();
    const F = new THREE.Matrix4().makeScale(1, -1, 1); m.matrixAutoUpdate = false; m.matrixWorldAutoUpdate = false;
    m.matrixWorld.multiplyMatrices(F, c.matrixWorld).multiply(new THREE.Matrix4().makeScale(1, -1, 1)); m.matrixWorldInverse.copy(m.matrixWorld).invert(); m.projectionMatrix.copy(c.projectionMatrix);
    U.uMirrorM.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(m.projectionMatrix).multiply(m.matrixWorldInverse);
    const pl = new THREE.Plane(new THREE.Vector3(0, 1, 0), .02).applyMatrix4(m.matrixWorldInverse), cp = new THREE.Vector4(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant), P = m.projectionMatrix.elements;
    const qx = (Math.sign(cp.x) + P[8]) / P[0], qy = (Math.sign(cp.y) + P[9]) / P[5], qw = (1 + P[10]) / P[14], s = 2 / (cp.x * qx + cp.y * qy - cp.z + cp.w * qw); P[2] = cp.x * s; P[6] = cp.y * s; P[10] = cp.z * s + 1 - .003; P[14] = cp.w * s;
    m.projectionMatrixInverse.copy(m.projectionMatrix).invert();
    const vis = this.noMirror.map(o => o.visible); this.noMirror.forEach(o => { o.visible = false; }); const su = this.r.shadowMap.autoUpdate; this.r.shadowMap.autoUpdate = false;
    this.r.setRenderTarget(this.mirRT); this.r.clear(); this.r.render(this.scene, m); this.r.setRenderTarget(null); this.r.shadowMap.autoUpdate = su; this.noMirror.forEach((o, i) => { o.visible = vis[i]; });
  }
  render(t) { this.r.info.reset(); U.uCam.value.copy(this.cam.position); this.key.target.position.set(this.cam.position.x, 0, 4); this.key.position.copy(this.key.target.position).add(new THREE.Vector3(26, 42, -84)); this.grade.uniforms.t.value = t; this.mirror(); this.comp.render(); }
  stamp(x, z, rad = .5) { const W = 1024, H = 128, u = (x - CARVE.x0) / CARVE.w * W, v = (z - CARVE.z0) / CARVE.h * H, ru = rad / CARVE.w * W, rv = rad / CARVE.h * H, d = this.carve.image.data; let n = 0;
    for (let j = Math.floor(v - rv - 1); j <= v + rv + 1; j++) for (let i = Math.floor(u - ru - 1); i <= u + ru + 1; i++) { if (i < 0 || j < 0 || i >= W || j >= H) continue; const q = Math.hypot((i + .5 - u) / ru, (j + .5 - v) / rv), val = Math.max(0, Math.min(255, (1.45 - q) * 255)) | 0, k = j * W + i; if (val > d[k]) { if (d[k] < 100 && val >= 100) n++; d[k] = val; } }
    if (n) this.carve.needsUpdate = true; return n; }
}
export { THREE };
