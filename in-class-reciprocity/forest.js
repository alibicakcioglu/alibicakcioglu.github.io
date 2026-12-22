// Slow Light · ORMAN — gövdeler, dallar, yapraklar, sis, ay ve elindeki fener. Baykuşların konacağı yerleri de bu dosya verir.
import * as THREE from './vendor/three.module.js';
import { taper, join, rnd, jit, smooth, mix } from './owl.js?v=2';

const V3 = THREE.Vector3, C = (h) => new THREE.Color(h), v3 = (a) => new V3(...a), UP = new V3(0, 1, 0);
export const EYE = 1.6, MOON = new V3(-0.172, 0.318, -1).normalize();
export const NOISE = `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.;a*=.5;}return s;}
float rdg(vec2 p){float s=0.,a=.55;for(int i=0;i<4;i++){s+=a*(1.-abs(2.*vn(p)-1.));p=p*2.07+vec2(3.1,1.7);a*=.5;}return s;}`;

// ---- sis: aya doğru aydınlık, yere doğru koyulaşan. Bütün malzemeler bunu kullanır ----
export function moonFog() {
  const S = THREE.ShaderChunk, m = [MOON.x, MOON.y, MOON.z].map((n) => n.toFixed(4)).join();
  S.fog_pars_vertex = '#ifdef USE_FOG\nvarying float vFogDepth;varying vec3 vFogP;\n#endif'; S.fog_vertex = '#ifdef USE_FOG\nvFogDepth=-mvPosition.z;vFogP=mvPosition.xyz;\n#endif';
  S.fog_pars_fragment = '#ifdef USE_FOG\nuniform vec3 fogColor;varying float vFogDepth;varying vec3 vFogP;uniform float fogDensity;\n#endif';
  S.fog_fragment = `#ifdef USE_FOG
float fogD=max(vFogDepth-2.2,0.);float fogF=1.-exp(-fogDensity*fogDensity*fogD*fogD);float fogM=max(dot(normalize(vFogP),vec3(${m})),0.);
fogF=max(fogF,smoothstep(-.7,-1.75,vFogP.y)*smoothstep(3.2,10.,vFogDepth)*.72);
gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor*(.50+.95*pow(fogM,5.)+1.9*pow(fogM,40.)),fogF);
#endif`;
}

// ---- gökyüzü, ay ve uzak ağaç katmanları ----
export function createSky(U) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(60, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { uTime: U.uTime, uFog: U.uFog, uMoon: { value: MOON } },
    vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 p;uniform float uTime;uniform vec3 uFog,uMoon;${NOISE}
void main(){vec3 d=normalize(p);float el=asin(d.y),az=atan(d.x,-d.z);float md=acos(clamp(dot(d,uMoon),-1.,1.));
 vec3 c=mix(vec3(.020,.040,.095),vec3(.003,.007,.022),smoothstep(-.05,.75,el));
 vec2 g=vec2(az,el)*150.;float s=h21(floor(g));c+=vec3(.7,.85,1.)*step(.9935,s)*smoothstep(.32,.0,length(fract(g)-.5))*(.25+fract(s*771.))*smoothstep(.05,.3,el);
 float cl=fbm(vec2(az*2.2+uTime*.006,el*6.5)+3.);c+=vec3(.05,.08,.15)*smoothstep(.45,.85,cl)*(.35+1.6*exp(-md*3.2));
 vec2 mq=vec2(az-atan(uMoon.x,-uMoon.z),el-asin(uMoon.y))/.056;float r=length(mq),disc=smoothstep(1.02,.965,r);
 float mare=fbm(mq*1.7+8.)*.7+fbm(mq*4.3)*.3;vec3 mc=vec3(.86,.92,1.)*mix(1.,.62,smoothstep(.42,.62,mare))*(.82+.18*sqrt(max(0.,1.-r*r)));mc*=1.-.12*smoothstep(.45,.5,vn(mq*9.));
 c=mix(c,mc*1.25,disc*(1.-.35*smoothstep(.5,.85,cl)));c+=vec3(.42,.62,1.)*(exp(-md*11.)*.26+exp(-md*3.6)*.10);
 for(int i=0;i<4;i++){float k=float(i),f=mix(13.,4.6,k/3.),x=az*f+k*3.7;float cell=floor(x),q=h21(vec2(cell,k)),q2=h21(vec2(cell,k+9.));float w=(.045+.09*q2)*(1.+.5*smoothstep(.1,-.2,el))*(1.+.12*sin(el*40.+q*9.)),lean=el*(q-.5)*.8;
  float t=smoothstep(w+.018,w,abs(fract(x)-.5-(q-.5)*.5-lean))*step(.22,q2)*smoothstep(.055,.085,md);
  float tw=0.;for(int b=0;b<3;b++){float bb=float(b),y0=.02+.13*bb+.1*fract(q*17.+bb*.37),sd=mod(bb,2.)*2.-1.,xx=(fract(x)-.5-(q-.5)*.5)*sd;tw=max(tw,smoothstep(.012,.004,abs(el-y0-xx*.16-xx*xx*.12))*step(0.,xx)*smoothstep(.5,.3,xx));}
  float can=smoothstep(.50,.62,fbm(vec2(az*(9.+k*2.),el*(10.+k*2.))+k*11.)+smoothstep(.12,.55,el)*.55-.10*k*.4)*smoothstep(.06,.2,el)*smoothstep(.06,.17,md+.05*fbm(vec2(az*22.,el*22.)));
  float und=smoothstep(.012,-.012,el+.035-.02*k*0.-fbm(vec2(az*(16.-k*2.),k*5.))*.10);
  float a=max(max(t,tw*step(.22,q2)),max(can,und));
  vec3 mist=uFog*(.50+.95*pow(max(cos(md),0.),5.)+1.9*exp(-md*md*9.))*(1.15-k*.12);vec3 body=mix(mist,vec3(.004,.008,.016),.28+k*.19);
  c=mix(c,body,a*(.86+.04*k));c=mix(c,mist,(.30-.05*k)*smoothstep(.34,-.06,el));}
 gl_FragColor=vec4(c,1.);}` }));
  m.renderOrder = 1; m.position.y = EYE; return m; // en son çizilir: ağaçların arkasında kalan gökyüzü hesaplanmaz
}

// ---- kabuk, yosun ----
function barkMaterial(U, opt = {}) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.94, envMapIntensity: 0.4 });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uRim = U.uRim; sh.vertexShader = 'attribute vec2 bark;varying vec2 vB;varying vec3 vWN;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvB=bark;vWN=normalize(mat3(modelMatrix)*normal);');
    sh.fragmentShader = `varying vec2 vB;varying vec3 vWN;uniform vec3 uRim;float bh;${NOISE}\n` + sh.fragmentShader
      .replace('#include <map_fragment>', `vec2 q=vB*vec2(${(opt.fx || 9).toFixed(1)},${(opt.fy || 1.7).toFixed(1)});q.x+=(fbm(vB*vec2(1.6,.8))-.5)*2.6;float rd=rdg(q),fine=vn(vB*vec2(${(opt.fine || 40).toFixed(1)},11.)),big=fbm(vB*vec2(1.3,.5)+4.);float rd2=rdg(q*vec2(2.9,2.3)+9.);bh=rd*.62+rd2*.26+fine*.10;
vec3 bc=mix(vec3(.035,.026,.021),vec3(.26,.195,.145),smoothstep(.40,.92,bh));bc*=(.70+big*.6)*(.62+.62*smoothstep(.35,.8,rd2));bc=mix(bc,vec3(.20,.25,.24),smoothstep(.60,.72,fbm(vB*vec2(3.1,2.2)+11.))*.55*smoothstep(.5,.8,bh));
float ms=smoothstep(.30,.78,vWN.y*.75+(fbm(vB*4.+2.)-.42)*1.25+${(opt.moss || 0).toFixed(2)});vec3 mc=mix(vec3(.030,.055,.018),vec3(.15,.23,.055),vn(vB*90.)*.6+fbm(vB*14.)*.6);bc=mix(bc,mc,ms*.92);bh=mix(bh,.55+vn(vB*70.)*.34,ms);diffuseColor.rgb=bc;`)
      .replace('#include <normal_fragment_maps>', `{float fd=exp(-length(vViewPosition)*.10);vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition),R1=cross(dy,normal),R2=cross(normal,dx);float dt=dot(dx,R1);normal=normalize(abs(dt)*normal-sign(dt)*(dFdx(bh)*R1+dFdy(bh)*R2)*fd*${(opt.bump || 0.03).toFixed(3)});}`)
      .replace('#include <opaque_fragment>', '{float q=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));outgoingLight/=1.+max(q-1.1,0.)*.8;float e=pow(1.-saturate(abs(dot(normal,normalize(vViewPosition)))),3.);outgoingLight+=uRim*e*(.12+diffuseColor.rgb)*.8*smoothstep(-.6,.8,normal.y+.3);}\n#include <opaque_fragment>');
  };
  return m;
}
// Dal ve gövde: eğri boyunca incelen, budaklı tüp
function limb(points, r0, r1, { sides = 12, seg = 24, knot = 0.12, flare = 0, power = 0.8, tip = 0.08 } = {}) {
  const curve = new THREE.CatmullRomCurve3(points), L = curve.getLength(), fr = curve.computeFrenetFrames(seg), p = [], b = [], idx = [], ph = rnd() * 9;
  for (let i = 0; i <= seg; i++) { const t = i / seg, c = curve.getPointAt(t), r = mix(r0, r1, Math.pow(t, power)) * (1 + flare * Math.exp(-t * L * 2.6)) * (tip && t > 1 - tip ? Math.sqrt(Math.max(0.004, 1 - ((t - 1 + tip) / tip) ** 2)) : 1); for (let k = 0; k <= sides; k++) { const a = k / sides * 6.2832, w = 1 + knot * (Math.sin(a * 3 + ph + t * 7) * 0.5 + Math.sin(a * 5 - t * 13 + ph) * 0.3 + Math.sin(t * L * 9 + a * 2) * 0.35), o = fr.normals[i].clone().multiplyScalar(Math.cos(a) * r * w).addScaledVector(fr.binormals[i], Math.sin(a) * r * w); p.push(c.x + o.x, c.y + o.y, c.z + o.z); b.push(k / sides * 6.2832 * Math.max(r, 0.03), t * L); } }
  for (let i = 0; i < seg; i++) for (let k = 0; k < sides; k++) { const a = i * (sides + 1) + k, q = a + sides + 1; idx.push(a, a + 1, q, q, a + 1, q + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('bark', new THREE.Float32BufferAttribute(b, 2)); g.setIndex(idx); g.computeVertexNormals();
  const n = g.attributes.normal; for (let i = 0; i <= seg; i++) { const a = i * (sides + 1), z = a + sides, m = new V3(n.getX(a) + n.getX(z), n.getY(a) + n.getY(z), n.getZ(a) + n.getZ(z)).normalize(); n.setXYZ(a, m.x, m.y, m.z); n.setXYZ(z, m.x, m.y, m.z); } // dikiş izi kalmasın
  return { g, curve, r0, r1, power };
}
function fuse(list) { const p = [], n = [], b = [], i = []; list.forEach((g) => { const o = p.length / 3; for (const v of g.attributes.position.array) p.push(v); for (const v of g.attributes.normal.array) n.push(v); for (const v of g.attributes.bark.array) b.push(v); for (const v of g.index.array) i.push(v + o); }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('bark', new THREE.Float32BufferAttribute(b, 2)); g.setIndex(i); return g; }

// ---- yaprak ve eğrelti dokuları ----
function leafTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.translate(128, 0);
  const side = (s) => { x.moveTo(0, 250); x.bezierCurveTo(s * 20, 226, s * 46, 232, s * 54, 204); x.bezierCurveTo(s * 64, 196, s * 84, 184, s * 78, 158); x.bezierCurveTo(s * 98, 142, s * 104, 118, s * 82, 98); x.bezierCurveTo(s * 86, 70, s * 62, 58, s * 46, 50); x.bezierCurveTo(s * 36, 28, s * 14, 20, 0, 4); };
  x.fillStyle = '#c8c8c8'; x.beginPath(); side(1); x.closePath(); x.fill(); x.fillStyle = '#b4b4b4'; x.beginPath(); side(-1); x.closePath(); x.fill(); x.globalCompositeOperation = 'source-atop';
  for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${rnd() < 0.5 ? 0 : 255},${rnd() < 0.5 ? 0 : 255},0,.05)`; x.fillRect(jit(210), rnd() * 256, 5, 5); }
  x.strokeStyle = 'rgba(255,255,225,.8)'; x.lineWidth = 4; x.beginPath(); x.moveTo(0, 254); x.lineTo(0, 12); x.stroke(); x.lineWidth = 2; for (let i = 0; i < 7; i++) for (const s of [-1, 1]) { const y = 222 - i * 28; x.beginPath(); x.moveTo(0, y); x.quadraticCurveTo(s * 34, y - 12, s * 82, y - 44); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function fernTexture() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 1024; const x = c.getContext('2d'); x.strokeStyle = '#8a8f63'; x.lineWidth = 7; x.beginPath(); x.moveTo(256, 1024); x.lineTo(256, 14); x.stroke();
  for (let i = 0; i < 40; i++) { const y = 985 - i * 24.4, L = 236 * Math.sin(Math.min(1, (i + 4) / 13) * 1.57) * (1 - Math.pow(i / 41, 1.9)); for (const s of [-1, 1]) { const w = 13 * (1 - i / 60); for (let q = 0; q < 14; q++) { const k = q / 14, px = 256 + s * L * k, py = y - L * k * 0.34 - k * k * 20, r = w * (1 - k * 0.75) * 1.25; x.fillStyle = `rgb(${120 + k * 90},${134 + k * 88},${96 + k * 78})`; for (const v of [-1, 1]) { x.beginPath(); x.ellipse(px + s * 3, py + v * r * 0.62, r * 0.5, r * 0.95, s * v * -0.75, 0, 7); x.fill(); } } x.strokeStyle = '#a9ad83'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(256, y); x.quadraticCurveTo(256 + s * L * 0.5, y - L * 0.17 - 5, 256 + s * L, y - L * 0.34 - 20); x.stroke(); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function leafy(U, map, sway, matte = 0) { // ışığı arkadan geçiren, hafif sallanan yaprak
  const m = new THREE.MeshStandardMaterial({ map, alphaTest: 0.45, side: THREE.DoubleSide, roughness: matte ? 1 : 0.62, envMapIntensity: matte ? 0 : 0.6 });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uTime: U.uTime, uLamp: U.uLamp, uLampC: U.uLampC, uLampI: U.uLampI, uRim: U.uRim });
    sh.vertexShader = 'uniform float uTime;varying vec3 vWP;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
{vec3 o=vec3(instanceMatrix[3]);float w=sin(uTime*1.3+o.x*2.1+o.z)+.6*sin(uTime*2.9+o.y*5.+o.x*3.);transformed.z+=w*${sway.toFixed(3)}*position.y;transformed.x+=w*${(sway * 0.5).toFixed(3)}*position.y;}`).replace('#include <fog_vertex>', '#include <fog_vertex>\nvWP=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;');
    sh.fragmentShader = 'uniform vec3 uLamp,uLampC,uRim;uniform float uLampI;varying vec3 vWP;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', `{vec3 L=uLamp-vWP;float d=length(L);vec3 V=normalize(cameraPosition-vWP);float thru=pow(max(dot(-V,L/d),0.),3.);outgoingLight+=diffuseColor.rgb*vec3(1.15,1.2,.5)*uLampC*uLampI*thru*1.6/(.3+d*d);{float q=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));outgoingLight/=1.+max(q-1.1,0.)*.8;}outgoingLight+=uRim*diffuseColor.rgb*${matte ? '.10' : '.22'};${matte ? 'outgoingLight*=smoothstep(-.02,.42,vWP.y)*.85+.15;outgoingLight=min(outgoingLight,vec3(1.2));' : ''}}
#include <opaque_fragment>`);
  };
  return m;
}

// ---- sahne planı: yatay ve dikey ekran için ayrı dallar ----
const PLAN = {
  wide: {
    trunks: [[-3.05, -4.3, 0.44, 0.10], [3.2, -4.7, 0.5, -0.08], [-2.42, -8.7, 0.3, 0.05], [1.05, -9.6, 0.34, -0.04], [4.7, -9.2, 0.42, 0.05], [-5.2, -8.6, 0.4, 0.02], [2.6, -13, 0.4, 0], [-3.6, -12.4, 0.42, 0], [-0.6, -14, 0.4, 0.03], [6.9, -12.5, 0.5, 0], [-7.6, -12.8, 0.5, 0]],
    limbs: { // ad: noktalar (kameraya göre), kök ve uç yarıçapı
      lowL: [[[-3.0, 0.42, -4.3], [-2.2, 0.30, -4.05], [-1.35, -0.02, -3.75], [-0.62, -0.02, -3.5], [-0.12, 0.16, -3.3]], 0.10, 0.018],
      lowR: [[[3.1, 0.36, -4.7], [2.35, 0.2, -4.35], [1.6, -0.03, -4.0], [0.95, 0.05, -3.75], [0.52, 0.24, -3.6]], 0.11, 0.018],
      highL: [[[-3.05, 1.2, -4.4], [-2.2, 1.05, -4.8], [-1.3, 0.84, -5.0], [-0.55, 0.86, -5.0], [0.0, 1.04, -4.9]], 0.085, 0.015],
      highR: [[[3.2, 1.45, -4.8], [2.4, 1.1, -5.1], [1.6, 0.86, -5.3], [0.9, 0.94, -5.2], [0.45, 1.12, -5.1]], 0.085, 0.015],
      farL: [[[-5.2, 1.3, -8.6], [-4.4, 0.95, -8.9], [-3.6, 0.72, -9.0], [-2.9, 0.82, -9.0], [-2.42, 0.95, -8.75]], 0.08, 0.03], farM: [[[-2.42, 1.62, -8.7], [-1.5, 1.42, -8.9], [-0.5, 1.30, -9.0], [0.4, 1.42, -9.2], [1.05, 1.6, -9.55]], 0.07, 0.03],
      farR: [[[1.05, 1.0, -9.6], [2.0, 0.72, -9.3], [3.0, 0.62, -9.0], [3.9, 0.82, -9.0], [4.7, 1.05, -9.2]], 0.08, 0.05], farT: [[[4.7, 2.55, -9.2], [3.7, 2.3, -9.3], [2.8, 2.22, -9.4], [2.0, 2.4, -9.5]], 0.06, 0.02]
    },
    near: [['lowL', 0.66], ['lowR', 0.62], ['lowL', 0.33], ['highR', 0.62], ['highL', 0.55], ['highL', 0.93]],
    far: [['farM', 0.42], ['farR', 0.52], ['farL', 0.5], ['farT', 0.55], ['farL', 0.83], ['farR', 0.2]]
  },
  tall: {
    trunks: [[-1.42, -4.4, 0.34, 0.05], [1.5, -4.9, 0.38, -0.05], [-0.75, -9.0, 0.26, 0.04], [1.0, -9.8, 0.3, -0.03], [-2.5, -9.4, 0.36, 0], [2.7, -10.2, 0.4, 0], [0.2, -13.5, 0.4, 0], [-1.9, -13, 0.4, 0], [2.0, -14, 0.4, 0]],
    limbs: {
      lowL: [[[-1.4, 0.16, -4.4], [-1.05, 0.08, -4.1], [-0.62, -0.08, -3.85], [-0.28, -0.04, -3.7], [-0.02, 0.1, -3.6]], 0.085, 0.016],
      lowR: [[[1.5, 0.75, -4.9], [1.1, 0.62, -4.5], [0.7, 0.46, -4.2], [0.36, 0.5, -4.05], [0.08, 0.66, -4.0]], 0.085, 0.016],
      highL: [[[-1.4, 1.35, -4.5], [-1.0, 1.2, -4.7], [-0.6, 1.06, -4.8], [-0.2, 1.1, -4.8], [0.1, 1.26, -4.7]], 0.075, 0.014],
      highR: [[[1.5, 2.0, -4.9], [1.1, 1.85, -5.0], [0.7, 1.7, -5.1], [0.3, 1.74, -5.1], [0.0, 1.9, -5.0]], 0.075, 0.014],
      farL: [[[-2.5, 1.2, -9.4], [-1.9, 1.0, -9.2], [-1.3, 0.9, -9.1], [-0.75, 1.0, -9.0]], 0.07, 0.04], farM: [[[-0.75, 2.5, -9.0], [-0.2, 2.3, -9.2], [0.4, 2.24, -9.5], [1.0, 2.4, -9.8]], 0.06, 0.04],
      farR: [[[1.0, 1.5, -9.8], [1.6, 1.32, -9.9], [2.1, 1.36, -10], [2.7, 1.5, -10.2]], 0.07, 0.05], farT: [[[2.7, 3.6, -10.2], [2.0, 3.35, -10], [1.3, 3.3, -9.9], [0.7, 3.45, -9.9]], 0.06, 0.02]
    },
    near: [['lowL', 0.58], ['lowR', 0.54], ['highL', 0.44], ['highR', 0.44], ['highR', 0.84], ['highL', 0.88]],
    far: [['farM', 0.38], ['farR', 0.42], ['farL', 0.45], ['farT', 0.5], ['farL', 0.85], ['farM', 0.8]]
  }
};

export function createForest(U, tall, light) {
  const P = tall ? PLAN.tall : PLAN.wide, group = new THREE.Group(), limbs = {}, geo = [], farGeo = [], leaves = [], trunkGeo = [];
  P.trunks.forEach(([x, z, r, lean]) => { const g = limb([[x - lean * 1.5, -0.25, z], [x - lean * 0.6, 1.1, z + jit(0.06)], [x + jit(0.1), 2.7, z + jit(0.1)], [x + lean * 2 + jit(0.15), 4.6, z + jit(0.2)], [x + lean * 4, 7.6, z], [x + lean * 6, 12.5, z]].map(v3), r, r * 0.45, { sides: z > -6 ? 40 : 18, seg: z > -6 ? 60 : 22, knot: 0.10, flare: 0.75, tip: 0 }).g; trunkGeo.push(g); });
  Object.entries(P.limbs).forEach(([name, [pts, r0, r1]]) => {
    const near = !name.startsWith('far'), b = limb(pts.map((p) => new V3(p[0], p[1] + EYE, p[2])), r0, r1, { sides: near ? 14 : 8, seg: near ? 44 : 16, knot: 0.16, flare: 0.5 }); limbs[name] = b; (near ? geo : farGeo).push(b.g);
    const n = near ? 7 : 4, busy = [...P.near, ...P.far].filter(([k]) => k === name).map(([, t]) => t);
    for (let i = 0; i < n; i++) { // ince dallar ve uçlarındaki yapraklar
      const t = mix(0.12, 0.99, (i + rnd() * 0.6) / n), o = b.curve.getPointAt(t), up = rnd() < 0.42 && !busy.some((q) => Math.abs(q - t) < 0.17) ? 1 : -1, L = (near ? 0.42 : 0.7) * (0.6 + rnd() * 0.7), dir = new V3(jit(1.3), up * (0.35 + rnd() * 0.6), jit(1.1)).normalize(), e = o.clone().addScaledVector(dir, L).add(new V3(0, -0.10 * L, 0)), m = o.clone().lerp(e, 0.5).add(new V3(jit(0.08), 0.05, jit(0.08)));
      (near ? geo : farGeo).push(limb([o, m, e], mix(r0, r1, t) * 0.42 + 0.003, 0.003, { sides: 6, seg: 7, knot: 0.1 }).g); for (let k = 0; k < (near ? 15 : 9); k++) { const q = Math.pow(rnd(), 0.6), p = q < 0.5 ? o.clone().lerp(m, q * 2) : m.clone().lerp(e, q * 2 - 1); leaves.push([p.add(new V3(jit(0.10), jit(0.08), jit(0.10))), near ? 0.075 : 0.11]); }
    }
  });
  Object.entries(limbs).forEach(([name, b]) => { const near = !name.startsWith('far'), e = b.curve.getPointAt(0.965), d = b.curve.getTangentAt(0.98); [[0.5, 0.35], [-0.35, 0.3], [0.05, 0.42]].forEach(([a, L]) => { const k = near ? 1 : 1.5, dir = d.clone().add(new V3(jit(0.4), a, jit(0.5))).normalize(), q = e.clone().addScaledVector(dir, L * k), m = e.clone().lerp(q, 0.5).add(new V3(0, jit(0.05), jit(0.05))); (near ? geo : farGeo).push(limb([e, m, q], near ? 0.011 : 0.012, 0.0025, { sides: 6, seg: 8, knot: 0.12 }).g); for (let i = 0; i < 7; i++) leaves.push([(rnd() < 0.5 ? m : q).clone().add(new V3(jit(0.13), jit(0.11), jit(0.13))), near ? 0.075 : 0.11]); }); });
  // üstten sarkan yapraklar kadrajı çerçeveler
  const W = tall ? 1.35 : 3.1, T = tall ? 2.25 : 1.28; for (let i = 0; i < (tall ? 26 : 46); i++) { const k = i / (tall ? 25 : 45), x = mix(-W, W, k) + jit(0.2), edge = Math.pow(Math.abs(k - 0.5) * 2, 1.6), z = -3.2 - rnd() * 1.6, top = new V3(x, EYE + T + 0.55 + rnd() * 0.3, z), L = 0.35 + edge * (tall ? 0.7 : 0.75) + rnd() * 0.3, end = top.clone().add(new V3(jit(0.2), -L - 0.2, jit(0.2))); geo.push(limb([top, top.clone().lerp(end, 0.5).add(new V3(jit(0.1), 0, jit(0.1))), end], 0.008, 0.002, { sides: 5, seg: 6 }).g); for (let q = 0; q < 13; q++) leaves.push([top.clone().lerp(end, 0.25 + 0.75 * rnd()).add(new V3(jit(0.16), jit(0.08), jit(0.16))), 0.08]); }
  const near = new THREE.Mesh(fuse(geo), barkMaterial(U, { fx: 15, fy: 3.4, moss: 0.20, bump: 0.022 })), far = new THREE.Mesh(fuse(farGeo), near.material), trunks = new THREE.Mesh(fuse(trunkGeo), barkMaterial(U, { fx: 4.6, fy: 0.95, moss: 0.0, bump: 0.055, fine: 24 })); [near, far, trunks].forEach((m) => { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; group.add(m); });

  const spot = ([name, t]) => { const b = limbs[name], p = b.curve.getPointAt(t), r = mix(b.r0, b.r1, Math.pow(t, b.power)); return p.clone().add(new V3(0, r * 0.96, 0)); }, nearSpots = P.near.map(spot), farSpots = P.far.map(spot);
  const hides = (p) => [...nearSpots, ...farSpots].some((s) => { if (p.z < s.z - 0.12) return false; const k = s.z / p.z, x = p.x * k - s.x, y = (p.y - EYE) * k - (s.y - EYE); return Math.abs(x) < 0.32 && y > 0.04 && y < 0.74; }); for (let i = leaves.length - 1; i >= 0; i--) if (hides(leaves[i][0])) leaves.splice(i, 1);

  // yapraklar
  const leafGeo = new THREE.PlaneGeometry(1, 1, 2, 3).translate(0, 0.5, 0); { const p = leafGeo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, -Math.abs(p.getX(i)) * 0.35 - p.getY(i) ** 2 * 0.22); leafGeo.computeVertexNormals(); }
  const lf = new THREE.InstancedMesh(leafGeo, leafy(U, leafTexture(), 0.10), leaves.length), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), tint = [C('#5f7f38'), C('#3f6a45'), C('#8b8a3a'), C('#a0672c')];
  leaves.forEach(([p, s], i) => { E.set(-2.2 + jit(1.5), rnd() * 6.283, jit(1.4), 'YXZ'); M.compose(p, Q.setFromEuler(E), new V3().setScalar(s * (0.7 + rnd() * 0.7))); lf.setMatrixAt(i, M); lf.setColorAt(i, tint[rnd() < 0.5 ? 0 : rnd() < 0.6 ? 1 : rnd() < 0.7 ? 2 : 3].clone().multiplyScalar(0.6 + rnd() * 0.6)); }); lf.castShadow = lf.receiveShadow = true; lf.frustumCulled = false; group.add(lf);

  // yer: yosun, toprak ve eğreltiler
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(46, 30, 90, 60).rotateX(-Math.PI / 2).translate(0, 0, -14), new THREE.MeshStandardMaterial({ roughness: 0.98, envMapIntensity: 0.3 })); { const p = ground.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, Math.sin(x * 0.7 + z * 0.4) * 0.10 + Math.sin(x * 1.9 - z * 1.3) * 0.05 + smooth(4, 12, Math.abs(x)) * 0.5); } ground.geometry.computeVertexNormals(); }
  ground.material.onBeforeCompile = (sh) => { sh.vertexShader = 'varying vec2 vG;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvG=position.xz;'); sh.fragmentShader = `varying vec2 vG;float gh;${NOISE}\n` + sh.fragmentShader.replace('#include <map_fragment>', 'float a=fbm(vG*1.3),b=vn(vG*34.),k=vn(vG*11.);gh=a*.5+b*.22+k*.25;diffuseColor.rgb=mix(mix(vec3(.045,.032,.022),vec3(.12,.082,.05),b),mix(vec3(.022,.045,.014),vec3(.085,.14,.036),b),smoothstep(.40,.62,a));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.20,.105,.045)*(.5+k),step(.83,vn(vG*15.+3.))*.75);').replace('#include <normal_fragment_maps>', '{vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition),R1=cross(dy,normal),R2=cross(normal,dx);float dt=dot(dx,R1);normal=normalize(abs(dt)*normal-sign(dt)*(dFdx(gh)*R1+dFdy(gh)*R2)*exp(-length(vViewPosition)*.12)*.07);}'); };
  ground.receiveShadow = true; group.add(ground);
  const fr = [], frond = (yaw, L, w) => { const g = new THREE.PlaneGeometry(w, 1, 2, 8), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const t = p.getY(i) + 0.5, a = 0.35 + t * 1.55; p.setXYZ(i, p.getX(i), Math.sin(Math.min(a, 2.2)) * t * L * 0.72, (1 - Math.cos(a)) * t * L * 0.72 - Math.abs(p.getX(i)) * 0.12); } g.rotateY(yaw); fr.push(g); }; for (let i = 0; i < 9; i++) frond(i / 9 * 6.283 + jit(0.4), 0.8 + rnd() * 0.4, 0.42);
  const fg = new THREE.BufferGeometry(); { const p = [], u = [], ix = []; fr.forEach((g) => { const o = p.length / 3; p.push(...g.attributes.position.array); u.push(...g.attributes.uv.array); for (const v of g.index.array) ix.push(v + o); }); fg.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); fg.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); fg.setIndex(ix); fg.computeVertexNormals(); }
  const N = tall ? 54 : 88, ferns = new THREE.InstancedMesh(fg, leafy(U, fernTexture(), 0.03, 1), N); for (let i = 0; i < N; i++) { const z = -3.4 - Math.pow(rnd(), 1.3) * 8, x = jit(2) * (tall ? 0.45 : 0.85) * -z * 0.8 + jit(0.6), s = 0.65 + rnd() * 0.65; M.compose(new V3(x, -0.02, z), Q.setFromEuler(E.set(jit(0.25), rnd() * 6.283, jit(0.25))), new V3(s, s, s)); ferns.setMatrixAt(i, M); ferns.setColorAt(i, C(rnd() < 0.7 ? '#58803f' : '#7f8a3e').multiplyScalar(0.55 + rnd() * 0.5)); } ferns.receiveShadow = true; ferns.castShadow = !light; ferns.frustumCulled = false; group.add(ferns);

  // sis perdeleri ve fenerin sise düşen ışığı
  const mistMat = (k) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uTime: U.uTime, uFog: U.uFog, uLamp: U.uLamp, uLampC: U.uLampC, uLampI: U.uLampI, k: { value: k } }, vertexShader: 'varying vec2 u;varying vec3 w;void main(){u=uv;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}', fragmentShader: `varying vec2 u;varying vec3 w;uniform float uTime,uLampI,k;uniform vec3 uFog,uLamp,uLampC;${NOISE}void main(){float n=fbm(vec2(w.x*.55+uTime*(.05+k*.02)+k*7.,w.y*1.3-uTime*.02)),a=smoothstep(.30,.85,n+(.5-u.y)*.55)*smoothstep(1.,.55,u.y)*smoothstep(0.,.12,u.x)*smoothstep(1.,.88,u.x);float d=length(uLamp-w);vec3 c=uFog*1.5+uLampC*uLampI*.05/(.5+d*d);gl_FragColor=vec4(c,a*(.42-.05*k));}` });
  [-4.9, -6.6, -8.4, -11].forEach((z, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(-z * 3.4, 2.5 + i * 0.5), mistMat(i)); m.position.set(0, 0.7 + i * 0.22, z); m.renderOrder = 5 - i; group.add(m); });

  return { group, near: nearSpots, far: farSpots, leaves: lf };
}

// ---- asa ve fener ----
export function createLantern(U, sprite) {
  const staff = new THREE.Group(), wood = barkMaterial(U, { fx: 24, fy: 3.2, moss: -0.9, bump: 0.005, fine: 34 }), iron = new THREE.MeshStandardMaterial({ color: 0x2b2622, roughness: 0.42, metalness: 0.85, envMapIntensity: 1.1 }), brass = new THREE.MeshStandardMaterial({ color: 0xb98a45, roughness: 0.3, metalness: 1, envMapIntensity: 1.2 });
  // orijin: fenerin asıldığı kanca ucu
  const pole = limb([[0.62, -2.5, 0.55], [0.44, -1.35, 0.3], [0.30, -0.5, 0.08], [0.235, -0.12, 0.0], [0.215, 0.045, 0.0]].map(v3), 0.032, 0.021, { sides: 14, seg: 40, knot: 0.12 }).g, crook = limb([[0.222, -0.05, 0], [0.19, 0.055, 0.004], [0.12, 0.098, 0.004], [0.045, 0.082, 0.002], [0.0, 0.03, 0.0], [0.012, 0.0, 0]].map(v3), 0.019, 0.0085, { sides: 12, seg: 30, knot: 0.1 }).g, perch = limb([[0.13, 0.062, 0.0], [0.22, 0.05, 0.006], [0.32, 0.062, 0.004], [0.405, 0.088, -0.004]].map(v3), 0.019, 0.012, { sides: 12, seg: 18, knot: 0.12 }).g, twig = limb([[0.375, 0.08, 0], [0.42, 0.13, 0.012], [0.43, 0.175, 0.01]].map(v3), 0.008, 0.003, { sides: 6, seg: 8 }).g;
  const stick = new THREE.Mesh(fuse([pole, crook, perch, twig]), wood); stick.castShadow = false; stick.receiveShadow = false; staff.add(stick);
  { const cord = new THREE.MeshStandardMaterial({ color: 0x352010, roughness: 0.9, envMapIntensity: 0.5 }); for (let i = 0; i < 7; i++) { const o = new THREE.Mesh(new THREE.TorusGeometry(0.0225 + (i % 2) * 0.0008, 0.0042, 8, 30).rotateX(Math.PI / 2), cord); o.position.set(0.221 + i * 0.0014, 0.004 - i * 0.0082, 0); o.rotation.z = -0.1 + (i % 2) * 0.06; staff.add(o); } } // ip sargı
  const swing = new THREE.Group(); staff.add(swing); const add = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); swing.add(o); return o; };
  add(new THREE.TorusGeometry(0.013, 0.0025, 8, 20), iron, 0, -0.012); add(new THREE.TorusGeometry(0.011, 0.0022, 8, 20).rotateY(1.57), iron, 0, -0.031); add(new THREE.TorusGeometry(0.030, 0.0032, 8, 28), brass, 0, -0.068);
  const cy = -0.205; add(new THREE.LatheGeometry([[0.0, 0.113], [0.012, 0.112], [0.018, 0.104], [0.022, 0.092], [0.05, 0.076], [0.072, 0.062], [0.074, 0.056], [0.058, 0.055], [0, 0.056]].map(([a, b]) => new THREE.Vector2(a, b)), 32), iron, 0, cy); add(new THREE.LatheGeometry([[0, -0.066], [0.06, -0.066], [0.066, -0.071], [0.070, -0.084], [0.062, -0.092], [0, -0.092]].map(([a, b]) => new THREE.Vector2(a, b)).reverse(), 32), iron, 0, cy);
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + 0.26; add(new THREE.CylinderGeometry(0.0021, 0.0021, 0.124, 6), iron, Math.sin(a) * 0.0565, cy - 0.005, Math.cos(a) * 0.0565); } [0.028, -0.03].forEach((y) => add(new THREE.TorusGeometry(0.0565, 0.0018, 6, 36).rotateX(1.571), brass, 0, cy + y));
  const glassMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uLampC: U.uLampC, uLampI: U.uLampI, uMoon: U.uMoon }, vertexShader: 'varying vec3 n,v;varying float y;void main(){n=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);v=normalize(cameraPosition-w.xyz);y=position.y;gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: 'varying vec3 n,v;varying float y;uniform vec3 uLampC,uMoon;uniform float uLampI;void main(){float f=pow(1.-abs(dot(normalize(n),v)),2.2);vec3 c=uLampC*uLampI*(.18+1.1*f)*smoothstep(.075,-.02,abs(y))+vec3(.35,.55,.9)*f*.25;gl_FragColor=vec4(c,.16+.5*f);}' }); add(new THREE.CylinderGeometry(0.05, 0.05, 0.12, 36, 1, true), glassMat, 0, cy - 0.005);
  const wax = add(new THREE.CylinderGeometry(0.02, 0.022, 0.034, 20), new THREE.MeshStandardMaterial({ color: 0xf3dcb4, emissive: 0xff8a32, emissiveIntensity: 0.7, roughness: 0.6 }), 0, cy - 0.049);
  const flameU = { uTime: U.uTime, uLampI: U.uLampI, uLean: { value: 0 } }, flame = add(new THREE.PlaneGeometry(0.075, 0.11).translate(0, 0.032, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: flameU, vertexShader: 'varying vec2 u;uniform float uLean;void main(){u=uv;vec4 c=modelMatrix*vec4(0.,0.,0.,1.);vec3 r=normalize(vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]));vec3 p=c.xyz+r*(position.x+uLean*max(position.y,0.)*max(position.y,0.)*9.)+vec3(0.,position.y,0.);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}', fragmentShader: `varying vec2 u;uniform float uTime,uLampI;${NOISE}void main(){vec2 p=(u-vec2(.5,.16))*vec2(1.,1.25);float t=uTime*2.6,w=(vn(vec2(p.y*5.-t*2.,t))-.5)*.16*smoothstep(0.,.8,p.y);p.x+=w;float h=.70+.10*vn(vec2(t*1.7,3.)),r=.155*sqrt(max(0.,p.y/h*1.5+.12))*(1.-smoothstep(.1,h,p.y))*1.5;float d=smoothstep(r,r*.35,abs(p.x))*smoothstep(-.09,.0,p.y)*smoothstep(h,h*.55,p.y);vec3 c=mix(vec3(1.,.30,.05),vec3(1.,.78,.36),d)*d*7.;c+=vec3(1.,.93,.75)*smoothstep(r*.55,0.,abs(p.x))*smoothstep(.0,.12,p.y)*smoothstep(h*.72,h*.2,p.y)*9.;c+=vec3(.1,.25,1.)*smoothstep(.11,.0,length(p-vec2(0.,-.02)))*.8;gl_FragColor=vec4(c*min(1.,uLampI*.9),1.);}` }), 0, cy - 0.03);
  flame.renderOrder = 8; const halo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: sprite, color: 0xffa257, transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, fog: false })); halo.renderOrder = 7; halo.scale.setScalar(2.4);
  return { staff, swing, halo, flameU, wax, centre: new V3(0, cy + 0.0, 0), perch: new V3(0.262, 0.072, 0.0) };
}
