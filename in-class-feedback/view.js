// Cockpit Sequencer · GÖRÜNTÜ — üç katman: dışarısı → ön cam (damla, çatlak, kir) → kokpit. Kuralları değiştirmez, yalnızca getFrame() çıktısını çizer.
import * as THREE from './vendor/three.module.js';

const V3 = THREE.Vector3, clamp = (n, a, b) => Math.max(a, Math.min(b, n)), mix = (a, b, k) => a + (b - a) * k;
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const NOISE = `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 h22(vec2 p){float n=h21(p);return vec2(n,h21(p+n+3.1));}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.;a*=.5;}return s;}`;

// Her zeminin ışığı ve havası
const MOOD = [
  { top: '#070b1f', mid: '#1b2b63', low: '#e2587a', fog: '#1a2348', hemi: '#5a74c8', ground: '#1c1a2c', amb: 0.85 },  // asfalt: gün batımı sonrası
  { top: '#04090f', mid: '#0d2a3b', low: '#2e8296', fog: '#0f2a38', hemi: '#4b93ad', ground: '#0b1a22', amb: 0.8 },   // ıslak: soğuk yağmur
  { top: '#0b0a22', mid: '#3b2350', low: '#ff9a4d', fog: '#4a2f3c', hemi: '#c08a86', ground: '#4a2b22', amb: 0.95 },  // kum: sıcak ufuk
  { top: '#05080e', mid: '#1b2836', low: '#7f9bb0', fog: '#1d2a35', hemi: '#7f98ad', ground: '#1a1d22', amb: 0.8 }    // çakıl: gri taş ocağı
].map((m) => Object.fromEntries(Object.entries(m).map(([k, v]) => [k, typeof v === 'string' ? new THREE.Color(v) : v])));

export function createView(canvas, DESIGN, options = {}) {
  const MPS = DESIGN.metersPerSecond, HALF = 4.2;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; renderer.autoClear = false;
  const scene = new THREE.Scene(), cabin = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(58, 1, 0.1, 420), eye = new THREE.PerspectiveCamera(58, 1, 0.02, 10);
  scene.fog = new THREE.FogExp2(0x1a2348, 0.011);

  // ---- ortam yansıması: boya, cam ve ıslak yol bunu yansıtır ----
  const makeEnv = (paint) => {
    const s = new THREE.Scene(), pm = new THREE.PMREMGenerator(renderer);
    s.add(new THREE.Mesh(new THREE.SphereGeometry(20, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: paint ? 'varying vec3 p;void main(){float h=p.y;vec3 c=mix(vec3(.02,.03,.07),vec3(.05,.1,.24),smoothstep(-.2,.7,h));c+=vec3(1.,.42,.36)*.8*exp(-abs(h-.03)*16.)*step(p.z,.2);c+=vec3(.1,.7,1.)*1.6*exp(-abs(h-.32)*40.)*step(.2,p.z);gl_FragColor=vec4(c,1.);}' : 'varying vec3 p;void main(){float h=p.y;gl_FragColor=vec4(vec3(.10+.95*exp(-abs(h-.02)*9.)*smoothstep(.4,-.6,p.z)+.12*smoothstep(0.,.8,h)),1.);}' })));
    if (paint) [[-7, 7, -4, 0x9fe8ff, 9], [8, 6, 3, 0xffc58a, 7]].forEach(([x, y, z, c, k]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(5, 0.35, 0.35), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k) })); m.position.set(x, y, z); s.add(m); });
    return pm.fromScene(s, 0.02).texture;
  };
  const env = makeEnv(true), groundEnv = makeEnv(false);
  scene.environment = cabin.environment = env;

  // ---- yolun kıvrılması: uzaktaki her nokta kamerada bükülür ----
  const bend = { value: new THREE.Vector2() };
  function bendy(m) {
    const before = m.onBeforeCompile;
    m.onBeforeCompile = (sh, r) => {
      if (before) before(sh, r); sh.uniforms.uBend = bend;
      sh.vertexShader = 'uniform vec2 uBend;\n' + sh.vertexShader.replace('#include <project_vertex>', `vec4 mvPosition=vec4(transformed,1.);
#ifdef USE_INSTANCING
mvPosition=instanceMatrix*mvPosition;
#endif
mvPosition=modelViewMatrix*mvPosition;float bz=mvPosition.z;mvPosition.x+=uBend.x*bz*bz;mvPosition.y+=uBend.y*bz*bz;gl_Position=projectionMatrix*mvPosition;`);
    };
    return m;
  }

  // ---- gökyüzü ve ufuk çizgisi ----
  const skyU = { uTop: { value: new THREE.Color() }, uMid: { value: new THREE.Color() }, uLow: { value: new THREE.Color() }, uFog: { value: scene.fog.color }, uKind: { value: new THREE.Vector4(1, 0, 0, 0) }, uTurn: { value: 0 }, uTime: { value: 0 } };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(380, 48, 24), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
    vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 p;uniform vec3 uTop,uMid,uLow,uFog;uniform vec4 uKind;uniform float uTurn,uTime;${NOISE}
float ridge(float a,float f,float o){return fbm(vec2(a*f+o,o));}
void main(){float el=p.y,az=atan(p.x,-p.z)+uTurn;
 vec3 c=mix(uMid,uTop,smoothstep(.04,.5,el));c=mix(uLow,c,smoothstep(-.03,.17,el));
 float cl=fbm(vec2(az*2.6+uTime*.004,el*13.));c=mix(c,mix(uLow,uFog,.35)*1.15,smoothstep(.48,.8,cl)*smoothstep(.02,.1,el)*smoothstep(.42,.12,el)*(.5+uKind.y*.5));
 vec2 g=vec2(az*190.,el*190.);float s=h21(floor(g));c+=vec3(.75,.88,1.)*step(.9955,s)*smoothstep(.34,.0,length(fract(g)-.5))*smoothstep(.1,.36,el)*(1.-uKind.y)*(.35+fract(s*913.));
 vec2 m=vec2(az-uTurn*.98-.42,el-.2);float md=length(m);c+=(vec3(1.,.93,.8)*smoothstep(.034,.030,md)*1.6+uLow*.45*exp(-md*9.))*(1.-uKind.y);
 for(int i=0;i<3;i++){float k=float(i),n=ridge(az,3.2+k*2.2,k*7.3),dn=.5+.5*sin(az*(3.+k*1.7)+k*2.)*.6+vn(vec2(az*5.,k))*.25,te=floor(ridge(az,4.,k*3.)*7.)/7.;
  float h=uKind.x*(n*.24-.02)+uKind.y*(n*.12+.01)+uKind.z*(dn*.085)+uKind.w*(te*.2-.01);h*=1.-k*.27;
  float e=smoothstep(h+.0015,h-.0015,el);vec3 lc=mix(uLow,uFog,.5+k*.24)*(.55-k*.14);lc+=uLow*.13*smoothstep(h-.03,h,el);c=mix(c,lc,e);}
 c=mix(c,uFog,smoothstep(.028,-.012,el));gl_FragColor=vec4(c,1.);}`
  }));
  sky.renderOrder = -10; scene.add(sky);

  // ---- zemin: dört yüzey tek malzemede, sınırlar gerçek mesafede ----
  const gU = { uTravel: { value: 0 }, uEdge: { value: [1e6, 1e6, 1e6] }, uType: { value: [0, 0, 0, 0] }, uTime: { value: 0 }, uTint: { value: new THREE.Color() } };
  const groundMat = bendy(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0, envMap: groundEnv, envMapIntensity: 1 }));
  { const wrap = groundMat.onBeforeCompile;
    groundMat.onBeforeCompile = (sh, r) => {
      wrap(sh, r); Object.assign(sh.uniforms, gU);
      sh.vertexShader = 'varying vec2 vG;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvG=vec2(position.x,-position.z);');
      sh.fragmentShader = `varying vec2 vG;uniform float uTravel,uTime,uEdge[3];uniform int uType[4];uniform vec3 uTint;${NOISE}
struct Surf{vec3 c;float r,h;};
vec3 cell(vec2 p){vec2 i=floor(p),f=fract(p);float d=9.,id=0.,d2=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(x,y),q=h22(i+o);float e=length(o+q-f);if(e<d){d2=d;d=e;id=h21(i+o+7.);}else if(e<d2)d2=e;}return vec3(d,id,d2-d);}
float mark(float x,float a,float w){return smoothstep(w+.03,w,abs(x-a));}
Surf surf(int t,vec2 p){float x=p.x,s=p.y,ax=abs(x),road=smoothstep(${(HALF + 0.25).toFixed(2)},${(HALF - 0.05).toFixed(2)},ax+(vn(p*1.4)-.5)*.25);Surf o;float n=fbm(p*.7),f=vn(p*22.);
 float dash=mark(x,0.,.075)*step(fract(s/9.),.45),line=max(dash,mark(ax,${(HALF - 0.45).toFixed(2)},.07))*(.75+.25*f);
 if(t==0){vec3 rc=mix(vec3(.055,.06,.075),vec3(.1,.105,.125),n)+f*.02;float wear=mark(ax,1.25,.55);rc*=1.-wear*.22;rc=mix(rc,vec3(.95,.93,.84),line);vec3 g=mix(vec3(.07,.06,.05),vec3(.17,.12,.08),n)+vec3(.05,.06,.02)*step(.62,vn(p*5.));o.c=mix(g,rc,road);o.r=mix(1.,.72-line*.3,road);o.h=mix(n*.35+f*.03,f*.006,road);}
 else if(t==1){float pud=smoothstep(.42,.6,fbm(p*vec2(.55,.22)+3.));vec3 rc=mix(vec3(.03,.036,.045),vec3(.012,.016,.022),pud);rc=mix(rc,vec3(.75,.85,.9),line*(1.-pud*.5));vec3 g=mix(vec3(.02,.04,.035),vec3(.04,.085,.06),n);o.c=mix(g,rc,road);o.r=mix(.55,mix(.26,.045,pud),road);float rip=sin(length(fract(p*1.1+h22(floor(p*1.1)))-.5)*34.-uTime*13.)*.0012;o.h=mix(n*.25,f*.0022*(1.-pud)+rip*pud,road);}
 else if(t==2){float far=smoothstep(18.,60.,s-uTravel),w=vn(p*vec2(.35,.5))*4.,rp=sin(s*5.2+w*2.4+x*1.1)*(1.-far);float rut=mark(ax,.95,.42);vec3 c=mix(vec3(.40,.19,.075),vec3(.74,.40,.17),n*.8+rp*.13);c*=1.-rut*.42;c+=f*.045*(1.-far);o.c=c;o.r=.97;o.h=(rp*.022+n*.4*smoothstep(3.,14.,ax))*(1.-rut)-rut*.05+f*.004;}
 else{float far=smoothstep(14.,52.,s-uTravel);vec3 v=cell(p*5.6),b=cell(p*1.5+4.);float rut=mark(ax,1.,.5),big=smoothstep(.36,.22,b.x)*step(.5,b.y)*smoothstep(2.6,4.4,ax);
  vec3 c=mix(vec3(.10,.112,.135),vec3(.30,.32,.35),v.y*v.y)*(.5+.5*smoothstep(0.,.2,v.z));c=mix(c,vec3(.165,.17,.185)*(.75+.5*f),road*.5+rut*.4);c=mix(c,vec3(.185,.2,.225)*(.6+n*.8),far);c=mix(c,vec3(.27,.29,.33)*(.6+b.y*.6),big*(1.-far*.6));c*=1.-rut*.28;c*=mix(1.12,.92,road);
  o.c=c*(.7+n*.6);o.r=.88;o.h=((.5-v.x)*.045*(1.-rut*.65)+big*.13)*(1.-far);}
 return o;}
` + sh.fragmentShader.replace('#include <map_fragment>', `vec2 gp=vec2(vG.x,vG.y+uTravel);float wob=(vn(vec2(vG.x*.7,gp.y*.5))-.5)*2.4;int ty=uType[0];for(int i=0;i<3;i++)if(gp.y+wob>uEdge[i])ty=uType[i+1];Surf sf=surf(ty,gp);diffuseColor.rgb=sf.c;`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=sf.r;')
        .replace('#include <lights_fragment_maps>', '#include <lights_fragment_maps>\nradiance*=uTint*1.9;iblIrradiance*=mix(vec3(.25),uTint,.5);')
        .replace('#include <normal_fragment_maps>', `{float fade=exp(-length(vViewPosition)*.045);vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);vec3 R1=cross(dy,normal),R2=cross(normal,dx);float det=dot(dx,R1);normal=normalize(abs(det)*normal-sign(det)*(dFdx(sf.h)*R1+dFdy(sf.h)*R2)*fade);}`);
    };
  }
  const groundGeo = new THREE.PlaneGeometry(260, 300, 26, 120).rotateX(-Math.PI / 2).translate(0, 0, -140);
  scene.add(new THREE.Mesh(groundGeo, groundMat));

  // ---- yol kenarı: her zeminin kendi dünyası ----
  function merge(list) { // [geometri, renk, matris] → köşe renkli tek geometri
    const pos = [], nor = [], col = [];
    list.forEach(([g, c, m]) => { const q = g.index ? g.toNonIndexed() : g.clone(); if (m) q.applyMatrix4(m); pos.push(...q.attributes.position.array); nor.push(...q.attributes.normal.array); const k = new THREE.Color(c); for (let i = 0; i < q.attributes.position.count; i++) col.push(k.r, k.g, k.b); });
    const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); o.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return o;
  }
  const at = (x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => new THREE.Matrix4().compose(new V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new V3(s, s, s));
  const rough = (g, k) => { const p = g.attributes.position, seen = new Map(); for (let i = 0; i < p.count; i++) { const key = [p.getX(i), p.getY(i), p.getZ(i)].map((v) => v.toFixed(3)).join(); if (!seen.has(key)) seen.set(key, 1 + (rnd() - 0.5) * k); const f = seen.get(key); p.setXYZ(i, p.getX(i) * f, p.getY(i) * f, p.getZ(i) * f); } g.computeVertexNormals(); return g; };
  const pine = (c) => merge([[new THREE.CylinderGeometry(0.12, 0.2, 1.4, 6), '#2a1c16', at(0, 0.7, 0)], ...[0, 1, 2, 3].map((i) => [rough(new THREE.ConeGeometry(1.75 - i * 0.38, 2.2 - i * 0.15, 9), 0.16), c, at(0, 1.9 + i * 1.25, 0, 0, i)])]);
  const cactus = merge([[new THREE.CapsuleGeometry(0.3, 2.6, 4, 10), '#3c6b4c', at(0, 1.6, 0)], [new THREE.CapsuleGeometry(0.18, 0.7, 4, 8), '#3c6b4c', at(0.5, 1.6, 0, 0, 0, Math.PI / 2)], [new THREE.CapsuleGeometry(0.18, 0.9, 4, 8), '#457a57', at(0.86, 2.1, 0)], [new THREE.CapsuleGeometry(0.16, 0.5, 4, 8), '#3c6b4c', at(-0.45, 2.1, 0, 0, 0, Math.PI / 2)], [new THREE.CapsuleGeometry(0.16, 0.6, 4, 8), '#457a57', at(-0.74, 2.45, 0)]]);
  const rock = (c) => merge([[rough(new THREE.IcosahedronGeometry(1, 1), 0.42), c, at(0, 0.45, 0)], [rough(new THREE.IcosahedronGeometry(0.5, 1), 0.42), c, at(1.1, 0.2, 0.5)]]);
  const mesa = merge([[rough(new THREE.CylinderGeometry(2.3, 3.4, 3.2, 9, 2), 0.14), '#a4583a', at(0, 1.6, 0)], [rough(new THREE.CylinderGeometry(1.7, 2.1, 1.6, 9, 1), 0.12), '#c4714a', at(0.1, 4, 0)]]);
  const lamp = merge([[new THREE.CylinderGeometry(0.06, 0.1, 7, 8), '#2b3238', at(0, 3.5, 0)], [new THREE.CylinderGeometry(0.05, 0.05, 2.4, 6), '#2b3238', at(1.1, 6.95, 0, 0, 0, Math.PI / 2)]]);
  const tower = merge([...[-0.5, 0.5].flatMap((x) => [-0.5, 0.5].map((z) => [new THREE.BoxGeometry(0.1, 8, 0.1), '#39434c', at(x, 4, z)])), ...[1, 2.6, 4.2, 5.8, 7.4].map((y) => [new THREE.BoxGeometry(1.1, 0.07, 1.1), '#39434c', at(0, y, 0)]), [new THREE.BoxGeometry(2, 0.9, 0.25), '#20272d', at(0, 8.4, 0)]]);
  const post = merge([[new THREE.BoxGeometry(0.12, 1, 0.07), '#c9ced4', at(0, 0.5, 0)]]);
  const std = () => bendy(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.88, flatShading: true, envMapIntensity: 0.5 }));
  const glowMat = (c, k) => bendy(new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), fog: true }));
  const RANGE = 238, STEP = 7, SLOTS = RANGE / STEP, scenery = new THREE.Group(); scene.add(scenery);
  const kinds = {
    pine: [pine('#16402f'), std()], wetpine: [pine('#0f3336'), std()], cactus: [cactus, std()], rock: [rock('#b9784f'), std()], grey: [rock('#7d868e'), std()], mesa: [mesa, std()], lamp: [lamp, std()], tower: [tower, std()], post: [post, std()],
    lampHead: [new THREE.BoxGeometry(0.9, 0.12, 0.32), glowMat('#ffd7a0', 9)], towerHead: [new THREE.BoxGeometry(1.8, 0.7, 0.05), glowMat('#cfeaff', 6)], reflector: [new THREE.BoxGeometry(0.1, 0.16, 0.09), glowMat('#ff8a3c', 5)], reflectorL: [new THREE.BoxGeometry(0.1, 0.16, 0.09), glowMat('#37e6ff', 5)],
    streak: [new THREE.PlaneGeometry(1.5, 13).rotateX(-Math.PI / 2), bendy(new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffc98a').multiplyScalar(0.55), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, alphaMap: softTex() }))]
  };
  function softTex() { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(0.35, '#777'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); }
  const PER = SLOTS * 2 * 2, pool = {};
  Object.entries(kinds).forEach(([k, [g, m]]) => { const o = new THREE.InstancedMesh(g, m, PER); o.frustumCulled = false; for (let i = 0; i < PER; i++) o.setMatrixAt(i, new THREE.Matrix4().makeScale(0, 0, 0)); scenery.add(o); pool[k] = o; });
  const slots = Array.from({ length: SLOTS }, (_, i) => ({ i, s: i * STEP })), none = new THREE.Matrix4().makeScale(0, 0, 0);
  let plan = null;
  const typeAt = (m) => { if (!plan) return 0; const z = plan.find((q) => m < q.end * MPS); return (z || plan[plan.length - 1]).type; };
  function put(k, n, x, y, z, s = 1, ry = 0) { pool[k].setMatrixAt(n, at(x, y, z, 0, ry, 0, s)); }
  function dress(slot) {
    Object.values(pool).forEach((o) => { for (let q = 0; q < 4; q++) o.setMatrixAt(slot.i * 4 + q, none); o.instanceMatrix.needsUpdate = true; });
    const t = typeAt(slot.s), z = -slot.s;
    [-1, 1].forEach((side, w) => {
      const n = slot.i * 4 + w * 2, far = 7.5 + rnd() * 9, far2 = 17 + rnd() * 26;
      if (t === 0) { put('post', n, side * 5, 0, z); put(side < 0 ? 'reflectorL' : 'reflector', n, side * 5, 0.86, z + 0.03); if (rnd() < 0.75) put('pine', n, side * (far + 2), 0, z + rnd() * 5, 0.7 + rnd() * 0.7, rnd() * 6); if (rnd() < 0.8) put('pine', n + 1, side * far2, 0, z + rnd() * 5, 0.9 + rnd() * 0.9, rnd() * 6); }
      if (t === 1) { if (slot.i % 4 === (side > 0 ? 0 : 2)) { put('lamp', n, side * 6, 0, z, 1, side > 0 ? Math.PI : 0); put('lampHead', n, side * 3.9, 6.86, z); put('streak', n, side * 2.6, 0.03, z + 5); } else if (rnd() < 0.55) put('wetpine', n, side * (far + 3), 0, z, 0.8 + rnd() * 0.7, rnd() * 6); if (rnd() < 0.7) put('wetpine', n + 1, side * far2, 0, z, 1 + rnd() * 0.8, rnd() * 6); }
      if (t === 2) { if (rnd() < 0.34) put('cactus', n, side * (far + 1), 0, z, 0.7 + rnd() * 0.7, rnd() * 6); else if (rnd() < 0.5) put('rock', n, side * far, 0, z, 0.35 + rnd() * 0.7, rnd() * 6); if (rnd() < 0.16) put('mesa', n + 1, side * (30 + rnd() * 45), -0.4, z, 1.4 + rnd() * 1.6, rnd() * 6); }
      if (t === 3) { put('grey', n, side * (6 + rnd() * 5), -0.1, z, 0.4 + rnd() * 1.1, rnd() * 6); put('grey', n + 1, side * far2, -0.3, z, 1.4 + rnd() * 3, rnd() * 6); if (slot.i % 8 === (side > 0 ? 1 : 5)) { put('tower', n, side * 11, 0, z); put('towerHead', n, side * 11, 8.4, z + 0.16); } }
    });
  }

  // ---- ışık: farlar, gök, kapağın üstündeki parıltı ----
  const hemi = new THREE.HemisphereLight(0xffffff, 0x222222, 1), moon = new THREE.DirectionalLight(0xbfd0ff, 0.55); moon.position.set(6, 9, -12); scene.add(hemi, moon);
  const car = new THREE.Group(); scene.add(car);
  [-0.62, 0.62].forEach((x) => { const l = new THREE.SpotLight(0xfff0d2, 420, 130, 0.42, 0.85, 1.25); l.position.set(x, 0.85, -2.2); l.target.position.set(x * 2.6, -0.3, -26); car.add(l, l.target); });

  // kaput: kapaktaki kırmızı hot rod, krem şerit ve kompresör
  {
    const paint = new THREE.MeshPhysicalMaterial({ color: 0xb5170f, roughness: 0.32, metalness: 0.25, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.5 }), cream = new THREE.MeshPhysicalMaterial({ color: 0xf0e2c0, roughness: 0.4, clearcoat: 1, clearcoatRoughness: 0.1, envMapIntensity: 1.1 }), chrome = new THREE.MeshStandardMaterial({ color: 0xd9dee3, roughness: 0.14, metalness: 1, envMapIntensity: 1.9 }), dark = new THREE.MeshStandardMaterial({ color: 0x08090b, roughness: 0.6 });
    const shell = (w0, w1, mat, lift, x0 = 0) => { const g = new THREE.PlaneGeometry(1, 1, 28, 20), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) * 2, v = p.getY(i) + 0.5, w = mix(w0, w1, v), x = x0 + u * w; p.setXYZ(i, x, 1.115 - 0.26 * Math.pow(Math.abs(x) / 0.95, 2.2) - 0.015 * v - 0.2 * Math.pow(v, 7) + lift, -1.1 - v * 1.7); } g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.material.side = THREE.DoubleSide; return m; };
    car.add(shell(0.95, 0.74, paint, 0), shell(0.1, 0.085, cream, 0.004, -0.2), shell(0.1, 0.085, cream, 0.004, 0.2));
    const b = new THREE.Group(); b.position.set(0, 1.105, -2.0); b.name = 'blower';
    b.add(new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.12, 0.36), chrome)); for (let i = 0; i < 6; i++) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.33, 0.016, 0.03), chrome); r.position.set(0, 0.055, -0.14 + i * 0.056); b.add(r); }
    const top = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.24, 6, 18).rotateZ(Math.PI / 2), chrome); top.position.set(0, 0.145, 0.02); b.add(top);
    [-0.12, 0, 0.12].forEach((x) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 18).rotateX(Math.PI / 2), dark); o.position.set(x, 0.145, -0.055); b.add(o); }); car.add(b);
    [-1, 1].forEach((s) => { const f = new THREE.Mesh(new THREE.SphereGeometry(0.4, 32, 20), paint); f.scale.set(0.82, 0.62, 1.7); f.position.set(s * 1.16, 0.82, -2.3); const h = new THREE.Mesh(new THREE.SphereGeometry(0.13, 24, 16), chrome); h.scale.set(1, 1, 1.5); h.position.set(s * 0.84, 1.02, -2.62); car.add(f, h); });
  }

  // ---- parçacıklar: yanlış lastiğin izi ----
  const N = 700, P = { pos: new Float32Array(N * 3), col: new Float32Array(N * 4), size: new Float32Array(N), v: new Float32Array(N * 3), life: new Float32Array(N), max: new Float32Array(N), grow: new Float32Array(N), g: new Float32Array(N), kind: new Float32Array(N), next: 0 };
  function points() {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); g.setAttribute('aCol', new THREE.BufferAttribute(new Float32Array(N * 4), 4)); g.setAttribute('aSize', new THREE.BufferAttribute(new Float32Array(N), 1)); g.setAttribute('aKind', new THREE.BufferAttribute(new Float32Array(N), 1));
    const o = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uH: { value: 700 } },
      vertexShader: 'attribute vec4 aCol;attribute float aSize,aKind;varying vec4 c;varying float k;uniform float uH;void main(){c=aCol;k=aKind;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=min(aSize*uH/max(.3,-m.z),uH*.9);}',
      fragmentShader: `varying vec4 c;varying float k;${NOISE}void main(){vec2 q=gl_PointCoord-.5;q.y=-q.y;float d=length(q),a;vec3 col=c.rgb;
if(k>1.5){float s=fract(c.r*91.7+c.g*37.3),an=atan(q.y,q.x)+s*6.3,rr=.30+.15*vn(vec2(an*1.3+s*40.,s*9.));a=smoothstep(rr,rr-.05,d);float f=floor(vn(vec2(an*.8+s*20.,2.))*4.)/4.;col*=.35+.55*f+1.1*max(0.,dot(q,vec2(-.6,.9)));}
else if(k>.5){a=smoothstep(.5,.2,d);col*=.7+1.2*smoothstep(.2,.0,length(q-vec2(-.12,.14)));}
else{vec2 w=q*3.2+c.rg*50.;float n=fbm(w);a=pow(max(0.,1.-d*2.),1.35)*smoothstep(.12,.72,n+.28*(1.-d*2.));col*=.72+.6*n;}
a*=c.a;if(a<.004)discard;gl_FragColor=vec4(col,a);}` })); o.frustumCulled = false; scene.add(o); return o;
  }
  const soft = points();
  // kıvılcım: hızı kadar uzayan parlak çizgi
  const SN = 260, sparkGeo = new THREE.BufferGeometry(), SP = { p: new Float32Array(SN * 3), v: new Float32Array(SN * 3), life: new Float32Array(SN), next: 0 };
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(SN * 6), 3)); sparkGeo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(SN * 6), 3));
  const sparks = new THREE.LineSegments(sparkGeo, new THREE.LineBasicMaterial({ vertexColors: true, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false })); sparks.frustumCulled = false; scene.add(sparks);
  function spark(x, y, z, vx, vy, vz, life) { const i = SP.next; SP.next = (i + 1) % SN; SP.p.set([x, y, z], i * 3); SP.v.set([vx, vy, vz], i * 3); SP.life[i] = life; }
  function moveSparks(dt) {
    const q = sparkGeo.attributes.position.array, c = sparkGeo.attributes.color.array;
    for (let i = 0; i < SN; i++) {
      const j = i * 3, k = i * 6, on = SP.life[i] > 0; SP.life[i] -= dt; if (on) { SP.v[j + 1] -= 9.5 * dt; for (let n = 0; n < 3; n++) SP.p[j + n] += SP.v[j + n] * dt; if (SP.p[j + 1] < 0.02) { SP.p[j + 1] = 0.02; SP.v[j + 1] *= -0.45; } }
      const h = on ? Math.min(1, SP.life[i] * 3.2) : 0; for (let n = 0; n < 3; n++) { q[k + n] = SP.p[j + n]; q[k + 3 + n] = SP.p[j + n] - SP.v[j + n] * 0.042; c[k + n] = [13, 5.2, 1.2][n] * h; c[k + 3 + n] = [5, 0.9, 0.1][n] * h * 0.4; }
    }
    sparkGeo.attributes.position.needsUpdate = sparkGeo.attributes.color.needsUpdate = true;
  }
  function emit(kind, x, y, z, vx, vy, vz, life, size, grow, g, r, gg, b, a) {
    const i = P.next; P.next = (i + 1) % N; P.pos.set([x, y, z], i * 3); P.v.set([vx, vy, vz], i * 3); P.col.set([r, gg, b, a], i * 4); P.life[i] = P.max[i] = life; P.size[i] = size; P.grow[i] = grow; P.g[i] = g; P.kind[i] = kind;
  }
  let debt = 0;
  // Ön tekerlekler kaputun iki yanında (x = ±1.55). Her zemin başka bir şey fırlatır.
  function trouble(type, k, dt, speed) {
    if (k <= 0) return; debt += dt * k; const R = Math.random;
    while (debt > 0.01) { debt -= 0.01;
      const side = R() < 0.5 ? -1 : 1, wx = side * (1.55 + R() * 0.35), wz = -4.6 - R() * 0.7;
      if (type === 0) { // çivili ya da yanlış lastik asfaltta: kıvılcım ve yanık lastik dumanı
        for (let i = 0; i < 4; i++) spark(wx, 0.2, wz, side * (R() * 3.4 - 0.9), 1.5 + R() * 5.2, 0.5 + R() * 5, 0.4 + R() * 0.6);
        if (R() < 0.6) emit(0, wx + side * 0.1, 0.5, wz, side * (0.2 + R() * 0.9), 0.9 + R() * 1.2, 1 + R() * 1.6, 1.5 + R() * 0.8, 0.6, 1.7, -0.3, 0.15, 0.145, 0.185, 0.42);
      }
      if (type === 1) { // su kanatları: iki yandan yükselip cama vurur
        emit(0, wx, 0.25, wz, side * (0.3 + R() * 2.4), 2.6 + R() * 3, 1 + R() * 3.6, 0.8 + R() * 0.35, 0.36 + R() * 0.3, 1.8, 7.2, 0.55, 0.78, 0.88, 0.5);
        emit(1, wx, 0.3, wz, side * (R() * 3 - 1.6), 3 + R() * 3.6, 2.4 + R() * 5, 0.9, 0.022 + R() * 0.03, 0, 9.5, 0.8, 1, 1.1, 0.85);
      }
      if (type === 2) { // kum bulutu
        if (R() < 0.7) emit(0, wx - side * R() * 0.9, 0.4, wz, side * (R() * 1.6 - 0.6), 0.9 + R() * 1.9, 0.8 + R() * 1.8, 1.6 + R() * 0.8, 0.6 + R() * 0.5, 1.7, 0.4, 0.62, 0.33, 0.13, 0.34);
        emit(1, wx, 0.3, wz, side * (R() * 2.4 - 0.9), 2.4 + R() * 3, 1.4 + R() * 3.4, 0.9, 0.014 + R() * 0.018, 0, 8.5, 1, 0.66, 0.33, 0.9);
      }
      if (type === 3) { // taşlar yoldan sıçrayıp cama gelir
        { const tone = 0.13 + R() * 0.2; emit(2, (R() - 0.5) * 3.6, 0.2, -7.4 + R() * 1.8, (R() - 0.5) * 1.5, 4 + R() * 3, 5.2 + R() * 3.8, 1.05, 0.05 + R() * R() * 0.17, 0, 9.6, tone, tone * 1.05, tone * 1.17, 1); }
        if (R() < 0.35) emit(0, wx, 0.4, wz, side * 0.6, 1.1, 1.4, 1.2, 0.55, 1.5, 0.4, 0.24, 0.26, 0.3, 0.3);
      }
    }
  }
  function moveParticles(dt, calm) { // calm: doğru lastik takıldı, iz hemen dağılsın
    const a = soft.geometry.attributes, A = a.position.array, C = a.aCol.array, Z = a.aSize.array, K = a.aKind.array;
    for (let i = 0; i < N; i++) {
      const j = i * 3, q = i * 4;
      if (P.life[i] > 0) { P.life[i] -= calm ? dt * 4 : dt; P.v[j + 1] -= P.g[i] * dt; P.pos[j] += P.v[j] * dt; P.pos[j + 1] += P.v[j + 1] * dt; P.pos[j + 2] += P.v[j + 2] * dt; if (P.pos[j + 1] < 0.03) { P.pos[j + 1] = 0.03; P.v[j + 1] *= -0.35; } P.size[i] += P.grow[i] * dt; }
      const k = clamp(P.life[i] / P.max[i], 0, 1) || 0, fade = P.life[i] > 0 && P.pos[j + 2] < -0.9 ? Math.min(1, k * 2.4) * Math.min(1, (1 - k) * 8 + 0.1) : 0;
      Z[i] = fade ? P.size[i] : 0; if (!fade) continue;
      A[j] = P.pos[j]; A[j + 1] = P.pos[j + 1]; A[j + 2] = P.pos[j + 2]; C[q] = P.col[q]; C[q + 1] = P.col[q + 1]; C[q + 2] = P.col[q + 2]; C[q + 3] = P.col[q + 3] * (P.kind[i] ? 1 : fade); K[i] = P.kind[i];
    }
    a.position.needsUpdate = a.aSize.needsUpdate = a.aCol.needsUpdate = a.aKind.needsUpdate = true; moveSparks(dt);
  }
  // yağmur çizgileri
  const RN = 900, rainGeo = new THREE.BufferGeometry(), rp = new Float32Array(RN * 6), re = new Float32Array(RN * 2);
  for (let i = 0; i < RN; i++) { const x = (rnd() - 0.5) * 34, y = rnd() * 14, z = -rnd() * 44; rp.set([x, y, z, x, y, z], i * 6); re[i * 2 + 1] = 1; }
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rp, 3)); rainGeo.setAttribute('e', new THREE.BufferAttribute(re, 1));
  const rainU = { uTime: { value: 0 }, uAmt: { value: 0 }, uGo: { value: 0 } }, rain = new THREE.LineSegments(rainGeo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: rainU, vertexShader: 'attribute float e;uniform float uTime,uGo;varying float d;void main(){vec3 p=position;p.y=mod(p.y-uTime*15.,14.);p.z=-mod(-p.z-uGo,44.);p+=e*vec3(.02,-.55,.42);d=1.-e;vec4 m=modelViewMatrix*vec4(p,1.);d*=smoothstep(44.,8.,-m.z);gl_Position=projectionMatrix*m;}', fragmentShader: 'varying float d;uniform float uAmt;void main(){gl_FragColor=vec4(vec3(.5,.75,.9),d*.5*uAmt);}' })); rain.frustumCulled = false; scene.add(rain);

  // ---- ön cam: damla, su, kir, çatlak; ayrıca parlama ----
  const rt = (o = {}) => new THREE.WebGLRenderTarget(4, 4, Object.assign({ type: THREE.HalfFloatType }, o)), target = rt({ samples: 4 }), b1 = rt({ depthBuffer: false }), b2 = rt({ depthBuffer: false });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), post2 = new THREE.Scene(); quad.frustumCulled = false; post2.add(quad);
  const VS = 'varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}', pass = (u, fs) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: fs, depthTest: false, depthWrite: false, toneMapped: false });
  const bright = pass({ t: { value: null } }, 'varying vec2 uv0;uniform sampler2D t;void main(){vec3 c=min(texture2D(t,uv0).rgb,vec3(14.));float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.75,1.8,l),1.);}');
  const blur = pass({ t: { value: null }, d: { value: new THREE.Vector2() } }, 'varying vec2 uv0;uniform sampler2D t;uniform vec2 d;void main(){vec3 c=vec3(0.);float w=0.;for(int i=-7;i<=7;i++){float k=exp(-float(i*i)/20.);c+=texture2D(t,uv0+d*float(i)).rgb*k;w+=k;}gl_FragColor=vec4(c/w,1.);}');
  // çatlaklar: r = çizgi, g = parlak kenar, b = parça numarası (kırılma)
  function crackTexture(stage) {
    seed = 91; const S = 1024, c = document.createElement('canvas'); c.width = S * 1.75; c.height = S; const x = c.getContext('2d'), W = c.width; x.fillStyle = '#000'; x.fillRect(0, 0, W, S);
    const hits = [[0.76, 0.34, 0.16], [0.2, 0.46, 0.3], [0.62, 0.2, 0.42], [0.86, 0.66, 0.36], [0.4, 0.3, 0.66], [0.5, 0.45, 1.3]].slice(0, [0, 1, 3, 5, 6][stage]);
    x.globalCompositeOperation = 'lighter'; x.lineCap = 'round';
    hits.forEach(([hx, hy, r], n) => {
      const cx = hx * W, cy = hy * S, R = r * S * (stage === 1 ? 0.55 : 1), arms = 9 + Math.floor(rnd() * 6), ends = [];
      const g = x.createRadialGradient(cx, cy, 0, cx, cy, 34); g.addColorStop(0, 'rgba(255,255,0,1)'); g.addColorStop(0.35, 'rgba(120,200,0,.7)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(cx - 40, cy - 40, 80, 80);
      for (let a = 0; a < arms; a++) { let an = a / arms * 6.283 + rnd() * 0.4, px = cx, py = cy; const L = R * (0.45 + rnd() * 0.75), path = [[px, py]], q = 9; for (let i = 0; i < q; i++) { an += (rnd() - 0.5) * 0.2; px += Math.cos(an) * L / q; py += Math.sin(an) * L / q; path.push([px, py]); if (rnd() < 0.2) { let bx = px, by = py, ba = an + (rnd() < 0.5 ? 1 : -1) * (0.5 + rnd() * 0.6); x.strokeStyle = 'rgba(190,120,0,.8)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(bx, by); for (let j = 0; j < 4; j++) { ba += (rnd() - 0.5) * 0.5; bx += Math.cos(ba) * L * 0.07; by += Math.sin(ba) * L * 0.07; x.lineTo(bx, by); } x.stroke(); } } ends.push(path);
        [['rgba(70,0,0,.55)', 7], ['rgba(255,60,0,1)', 2.3], ['rgba(0,230,0,.9)', 1]].forEach(([s, w], o) => { x.strokeStyle = s; x.lineWidth = w; x.beginPath(); path.forEach(([u, v], i) => (i ? x.lineTo(u + o * 0.8, v - o * 0.8) : x.moveTo(u, v))); x.stroke(); }); }
      for (let ring = 1; ring < 5; ring++) ends.forEach((p, a) => { if (rnd() < 0.2 + ring * 0.13) return; const q = ends[(a + 1) % arms], k = Math.min(p.length - 1, ring + (rnd() < 0.4 ? 1 : 0)); x.strokeStyle = 'rgba(220,150,0,.75)'; x.lineWidth = 1.4; x.beginPath(); x.moveTo(...p[k]); x.lineTo(...q[k]); x.stroke(); });
    });
    const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t;
  }
  const cracks = [0, 1, 2, 3, 4].map(crackTexture);
  const glassU = { t: { value: target.texture }, bl: { value: b1.texture }, cr: { value: cracks[0] }, uAspect: { value: 1 }, uTime: { value: 0 }, uRain: { value: 0 }, uWater: { value: 0 }, uDirt: { value: 0 }, uDust: { value: new THREE.Vector4(0.5, 0.265, 0.1, 0) }, uStage: { value: 0 }, uHit: { value: 0 }, uWipe: { value: 9 }, uPx: { value: new THREE.Vector2() }, uExp: { value: 1.05 }, uOff: { value: 0 } };
  const glass = pass(glassU, `varying vec2 uv0;uniform sampler2D t,bl,cr;uniform float uAspect,uTime,uRain,uWater,uDirt,uStage,uHit,uWipe,uExp,uOff;uniform vec4 uDust;uniform vec2 uPx;${NOISE}
vec3 aces(vec3 x){x*=uExp*.92;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
vec2 drops(vec2 p,float n,float amt){vec2 g=p*n,i=floor(g),f=fract(g)-.5;vec2 r=h22(i+n);float on=step(1.-amt,r.x),life=fract(uTime*(.10+.12*r.y)+r.y*9.);float z=(.10+.30*r.y)*smoothstep(0.,.12,life)*smoothstep(1.,.72,life);vec2 q=f-(r-.5)*.5;q.x*=1.12;float d=length(q);return on*step(d,z)*q/max(z,.001)*smoothstep(z,z*.35,d)*1.6*step(.001,z)+on*step(d,z)*q*.8;}
vec2 runs(vec2 p,float amt){vec2 g=p*vec2(13.,2.1);float cx=floor(g.x),r=h21(vec2(cx,3.));g.y+=uTime*(.35+r*.75)+r*20.;vec2 i=vec2(cx,floor(g.y)),f=vec2(fract(g.x)-.5,fract(g.y));vec2 h=h22(i);float on=step(1.-amt*.75,h.x),x=(h.y-.5)*.45+sin(f.y*9.+h.x*6.)*.06;vec2 q=vec2(f.x-x,(f.y-.28)*5.2);float d=length(q),hd=smoothstep(.24,.05,d),tr=smoothstep(.10,.02,abs(f.x-x))*smoothstep(.28,.4,f.y)*smoothstep(1.,.5,f.y);return on*(q*hd*2.4+vec2((f.x-x)*5.*tr,0.));}
float wiped(vec2 p){float c=1.;for(int i=0;i<2;i++){vec2 o=vec2(i==0?-.50:.22,-.25),d=p-o;float a=atan(d.y,d.x),l=length(d);float rest=3.02,sw=uWipe;float th=mix(rest,.5,sw<1.?sw:2.-sw);float inside=smoothstep(.48,.52,a)*step(a,rest)*smoothstep(.12,.15,l)*smoothstep(.62,.6,l);float since=sw<1.?(a>th?(a-th)*.45:1.3):(a<th?(th-a)*.45:1.3+0.);float s=clamp(since,0.,1.);if(uWipe<2.)c=min(c,mix(1.,smoothstep(0.,.9,s),inside));}return c;}
void main(){vec2 p=(uv0-.5)*vec2(uAspect,1.);float keep=wiped(p);float R=uRain*keep;
 vec2 n=(drops(p,16.,R*.55)+drops(p+3.7,29.,R*.62)+drops(p+9.1,52.,R*.6)*.6+runs(p,R))*step(.001,R);
 float w1=fbm(vec2(p.x*5.,p.y*2.2+uTime*1.5)),w2=fbm(vec2(p.x*9.+4.,p.y*3.4+uTime*2.6));vec2 water=vec2(w1-.47,w2-.47)*uWater;
 vec4 k=texture2D(cr,uv0);vec2 e=vec2(1./1792.,1./1024.)*1.5;vec2 ck=vec2(texture2D(cr,uv0+vec2(e.x,0.)).r-texture2D(cr,uv0-vec2(e.x,0.)).r,texture2D(cr,uv0+vec2(0.,e.y)).r-texture2D(cr,uv0-vec2(0.,e.y)).r)*step(.5,uStage);
 vec3 v=vec3(9.);float id=0.;vec2 sh=vec2(0.);if(uStage>3.5){vec2 g=p*8.5+vec2(vn(p*3.)*1.4,vn(p*3.+9.)*1.4),gi=floor(g),best=vec2(0.);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=gi+vec2(x,y),q=o+h22(o);float d=length(q-g);if(d<v.x){v.x=d;best=q;id=h21(o);}}v.y=9.;for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){vec2 o=gi+vec2(x,y),q=o+h22(o);if(length(q-best)>.001)v.y=min(v.y,dot(.5*(best+q)-g,normalize(q-best)));}sh=(h22(vec2(id*91.,id*17.))-.5)*.07;}
 vec2 off=n*.055+water*.11+ck*.022+sh;off.x/=uAspect;vec2 uv=clamp(uv0+off,.002,.998);
 float bz=uWater*.0065+uDust.a*.0022;vec3 c=vec3(0.);if(bz>.0004){for(int i=0;i<12;i++){float a=float(i)*2.4,r=sqrt(float(i)/12.);c+=texture2D(t,clamp(uv+vec2(cos(a)/uAspect,sin(a))*r*bz,.002,.998)).rgb;}c/=12.;}else{vec2 ca=(uv-.5)*.0016;c=vec3(texture2D(t,uv+ca).r,texture2D(t,uv).g,texture2D(t,uv-ca).b);}
 vec3 b=texture2D(bl,uv).rgb;c+=b*(.85+uWater*.5);c+=length(n)*.05*vec3(.6,.85,1.)+max(0.,dot(n,vec2(-.5,.7)))*.10*vec3(.7,.9,1.);
 c=mix(c,vec3(.16,.27,.33)+b*.6,uWater*.34*(.6+w1));
 if(uDust.a>.003){vec2 fl=p*vec2(1.7,2.3)+vec2(uTime*.55,-uTime*.35);float d1=fbm(fl),d2=fbm(fl*2.1+d1*2.4+vec2(uTime*1.2,0.));float veil=smoothstep(.22,.85,d1*.55+d2*.65);c=mix(c,uDust.rgb*(.45+.95*d2)+b*.3,uDust.a*(.12+.46*veil));float pile=-.185+.045*vn(vec2(p.x*3.,2.))+.02*vn(vec2(p.x*14.,uTime*.4))+uDust.a*.035;c=mix(c,uDust.rgb*(.55+.35*vn(p*170.)+.25*h21(floor(p*420.))),smoothstep(.012,-.012,p.y-pile)*smoothstep(.1,.5,uDust.a));}
 float edge=smoothstep(.25,1.05,length(p*vec2(.95,1.35))),gr=smoothstep(.58-.28*uDirt,.86,fbm(p*3.1+5.)*.6+vn(p*42.)*.16+edge*.55);c=mix(c,vec3(.075,.06,.045)+b*.22,gr*min(.82,uDirt*1.05)*(1.-.75*step(uWipe,2.)*(1.-keep)));
 if(uStage>.5){float lit=.25+dot(c,vec3(.33))*1.6;c=mix(c,c*.35,min(1.,k.r*.8));c+=k.g*vec3(.75,.9,1.)*lit*(.9+uHit*3.);if(uStage>3.5){c*=.4+.95*id;c+=(smoothstep(.022,.0,v.y)*.85+smoothstep(.07,.0,v.y)*.12*step(.5,id))*vec3(.62,.8,.92)*lit;}}
 c*=1.-.42*pow(length((uv0-.5)*vec2(1.05,1.1))*1.25,2.6);c*=1.-uOff*.55;c=aces(c);c=pow(c,vec3(1./2.2));c+=(h21(uv0*uPx+fract(uTime)*61.)-.5)*.022;gl_FragColor=vec4(c,1.);}`);

  // ---- kokpit ----
  const cock = new THREE.Group(); cabin.add(cock);
  const skin = new THREE.MeshStandardMaterial({ color: 0x14171d, roughness: 0.62, metalness: 0.1, envMapIntensity: 0.75 }), trim = new THREE.MeshStandardMaterial({ color: 0xb8c0c8, roughness: 0.22, metalness: 1, envMapIntensity: 1.4 }), leather = new THREE.MeshStandardMaterial({ color: 0x0b0c0f, roughness: 0.5, envMapIntensity: 0.9 }), redPaint = new THREE.MeshPhysicalMaterial({ color: 0x9d150e, roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.12, envMapIntensity: 1.2 });
  const neon = new THREE.MeshBasicMaterial({ color: 0x27dcff }), piece = (g, m, x, y, z, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); cock.add(o); return o; };
  const slab = (pts, w, m) => { const s = new THREE.Shape(); pts.forEach(([a, b], i) => (i ? s.lineTo(a, b) : s.moveTo(a, b))); const g = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 4 }).translate(0, 0, -w / 2).rotateY(Math.PI / 2); return new THREE.Mesh(g, m); };
  // torpido: üstü yumuşak, yüzü sürücüye bakar
  const dash = slab([[0.98, -0.235], [0.80, -0.225], [0.705, -0.243], [0.725, -0.27], [0.74, -0.75], [1.05, -0.75]], 3.6, skin); cock.add(dash);
  const face = slab([[0.695, -0.256], [0.648, -0.41], [0.63, -0.75], [0.66, -0.75], [0.71, -0.256]], 3.5, redPaint); cock.add(face);
  piece(new THREE.BoxGeometry(3.5, 0.0055, 0.0055), neon, 0, -0.2525, -0.6805); piece(new THREE.BoxGeometry(3.5, 0.007, 0.007), trim, 0, -0.264, -0.679);
  piece(new THREE.BoxGeometry(3.2, 0.0025, 0.0035), new THREE.MeshStandardMaterial({ color: 0xb8301f, roughness: 0.7 }), 0, -0.2135, -0.785);
  { const slot = new THREE.MeshStandardMaterial({ color: 0x040506, roughness: 1 }); piece(new THREE.BoxGeometry(1.5, 0.004, 0.034), slot, 0.35, -0.2165, -0.875, 0.05); for (let i = 0; i < 46; i++) piece(new THREE.BoxGeometry(0.004, 0.006, 0.034), skin, -0.38 + i * 0.0325, -0.2145, -0.875, 0.05); }
  // göstergeler
  function dial(max, label, marks, warn) {
    const c = document.createElement('canvas'); c.width = c.height = 384; const x = c.getContext('2d'), o = 192; x.fillStyle = '#04070b'; x.beginPath(); x.arc(o, o, 190, 0, 7); x.fill(); const g = x.createRadialGradient(o, o, 40, o, o, 190); g.addColorStop(0, 'rgba(20,120,160,.34)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fill();
    for (let i = 0; i <= marks * 5; i++) { const a = 2.36 + i / (marks * 5) * 4.71, big = i % 5 === 0, hotz = i / (marks * 5) > warn; x.strokeStyle = hotz ? '#ff5a3c' : '#9eeeff'; x.lineWidth = big ? 6 : 2.5; x.beginPath(); x.moveTo(o + Math.cos(a) * 172, o + Math.sin(a) * 172); x.lineTo(o + Math.cos(a) * (big ? 146 : 158), o + Math.sin(a) * (big ? 146 : 158)); x.stroke(); if (big) { x.fillStyle = hotz ? '#ff8a6c' : '#d9f8ff'; x.font = '700 31px Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(Math.round(max * i / (marks * 5))), o + Math.cos(a) * 116, o + Math.sin(a) * 116); } }
    x.fillStyle = '#5fcfe6'; x.font = '700 20px Arial'; x.fillText(label, o, 288); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  }
  const needles = [];
  [[-0.47, dial(200, 'KM/H', 5, 2), 0.082], [-0.265, dial(8, 'RPM ×1000', 8, 0.8), 0.082]].forEach(([x, tex, r]) => {
    const g = new THREE.Group(); g.position.set(x, -0.248, -0.672); g.rotation.x = -0.3; cock.add(g);
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(r + 0.012, r + 0.02, 0.05, 40).rotateX(Math.PI / 2).translate(0, 0, -0.026), skin), new THREE.Mesh(new THREE.TorusGeometry(r + 0.006, 0.006, 10, 48), trim), new THREE.Mesh(new THREE.CircleGeometry(r, 48), new THREE.MeshBasicMaterial({ map: tex })));
    const n = new THREE.Group(), b = new THREE.Mesh(new THREE.PlaneGeometry(r * 0.86, 0.0045).translate(r * 0.34, 0, 0.004), new THREE.MeshBasicMaterial({ color: 0xff5a36 })); n.add(b, new THREE.Mesh(new THREE.CircleGeometry(0.011, 20).translate(0, 0, 0.006), skin)); g.add(n); needles.push(n);
  });
  // direksiyon
  const wheel = new THREE.Group(); wheel.position.set(-0.37, -0.382, -0.53); wheel.rotation.x = -0.42; cock.add(wheel); const spin = new THREE.Group(); wheel.add(spin);
  spin.add(new THREE.Mesh(new THREE.TorusGeometry(0.172, 0.0155, 16, 72), leather)); [0.0, 2.45, 3.83].forEach((a, i) => { const s = new THREE.Mesh(new THREE.BoxGeometry(0.155, 0.03, 0.007).translate(0.09, 0, 0), trim); s.rotation.z = [-0.12, Math.PI + 0.12, -Math.PI / 2][i]; spin.add(s); });
  spin.add(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.046, 0.03, 32).rotateX(Math.PI / 2), redPaint), new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.004, 8, 32).translate(0, 0, 0.016), trim)); const mk = new THREE.Mesh(new THREE.TorusGeometry(0.172, 0.0162, 16, 6, 0.13).rotateZ(Math.PI / 2 - 0.065), new THREE.MeshStandardMaterial({ color: 0xe9d3a2, roughness: 0.8, envMapIntensity: 0.3 })); spin.add(mk);
  // ikaz lambası: göstergelerin yanındaki amber lamba
  const lampMat = new THREE.MeshPhysicalMaterial({ color: 0x7a3d06, roughness: 0.18, clearcoat: 1, emissive: 0xff9a1f, emissiveIntensity: 0.02, envMapIntensity: 1.3 }), beacon = new THREE.Group(); beacon.position.set(-0.085, -0.225, -0.7); beacon.rotation.x = -0.25; cock.add(beacon);
  beacon.add(new THREE.Mesh(new THREE.CylinderGeometry(0.033, 0.036, 0.055, 32).rotateX(Math.PI / 2).translate(0, 0, -0.03), skin), new THREE.Mesh(new THREE.TorusGeometry(0.031, 0.0045, 10, 40), trim), new THREE.Mesh(new THREE.SphereGeometry(0.029, 24, 12).scale(1, 1, 0.42), lampMat));
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(0.27, 0.27).translate(0, 0, 0.03), new THREE.MeshBasicMaterial({ color: 0xff9a2a, map: softTex(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false })); beacon.add(glow);
  const lampLight = new THREE.PointLight(0xffa22e, 0, 2.2, 1.6); lampLight.position.set(-0.085, -0.15, -0.6); cock.add(lampLight);
  // direkler, tavan, ayna, silecekler
  const mirrorMat = new THREE.ShaderMaterial({ uniforms: { a: skyU.uMid, b: skyU.uLow, m: gU.uTravel }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 u;uniform vec3 a,b;uniform float m;${NOISE}void main(){float h=.46+.1*fbm(vec2(u.x*9.+2.,1.));vec3 c=mix(b*.9,a*.8,smoothstep(.45,1.,u.y));c=mix(c*.0+vec3(.012,.014,.022),c,smoothstep(h-.02,h+.02,u.y));float d=max(.46-u.y,.001),x=(u.x-.5)/d;c+=vec3(.55,.55,.5)*step(u.y,.45)*smoothstep(.06,.03,abs(x))*step(fract(.35/d-m*.11),.5)*.5;gl_FragColor=vec4(pow(c,vec3(1./2.2)),1.);}` });
  [-1, 1].forEach((s) => { const o = new THREE.Mesh(new THREE.BoxGeometry(0.11, 1.5, 0.1), skin); o.position.set(s * 1.02, 0.12, -0.8); o.rotation.set(0.35, s * 0.35, s * 0.3); cock.add(o); });
  const roof = piece(new THREE.BoxGeometry(3, 0.1, 0.3), skin, 0, 0.475, -0.72, 0.3); const mirror = new THREE.Group(); mirror.position.set(0.02, 0.298, -0.66); mirror.rotation.y = -0.05; cock.add(mirror);
  mirror.add(new THREE.Mesh(new THREE.CapsuleGeometry(0.034, 0.17, 6, 16).rotateZ(Math.PI / 2).scale(1, 1, 0.45), leather), new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.046), mirrorMat).translateZ(0.0165)); piece(new THREE.CylinderGeometry(0.006, 0.006, 0.1, 8), trim, 0.02, 0.37, -0.68);
  const wipers = [0, 1].map(() => { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.BoxGeometry(0.47, 0.007, 0.006).translate(0.375, 0, 0), leather), new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.004, 0.004).translate(0.2, 0.006, 0.006), trim)); g.visible = false; cabin.add(g); return g; });
  cabin.add(new THREE.HemisphereLight(0x7fa7d8, 0x20141a, 0.9)); const cy = new THREE.PointLight(0x1fd2ff, 0.5, 1.6, 1.6); cy.position.set(-0.36, -0.12, -0.42); cock.add(cy); const outside = new THREE.DirectionalLight(0xffffff, 0.8); outside.position.set(0.3, 1.4, -2.4); cabin.add(outside);

  // ---- lastik görselleri: düğmelerde gerçek model ----
  function tireImages(size = 220) {
    const s = new THREE.Scene(), c = new THREE.PerspectiveCamera(26, 1, 0.1, 20); s.environment = env; c.position.set(3.5, 0.9, 4.7); c.lookAt(0, 0, 0); const k = new THREE.DirectionalLight(0xffffff, 3.2); k.position.set(3, 5, 4); const f = new THREE.DirectionalLight(0x35dfff, 3); f.position.set(-4, 0, 2); s.add(k, f, new THREE.HemisphereLight(0xaec6e6, 0x15171c, 1.5));
    const rubber = new THREE.MeshStandardMaterial({ color: 0x23262c, roughness: 0.72 }), groove = new THREE.MeshStandardMaterial({ color: 0x07080a, roughness: 1 }), steel = new THREE.MeshStandardMaterial({ color: 0xcfd6dc, roughness: 0.34, metalness: 0.55 }), wall = new THREE.MeshStandardMaterial({ color: 0xe9dfc8, roughness: 0.7 });
    const r2 = new THREE.WebGLRenderTarget(size, size, { samples: 4, colorSpace: THREE.SRGBColorSpace }), out = [];
    for (let t = 0; t < 4; t++) {
      const g = new THREE.Group(), prof = [[0.62, -0.36], [0.86, -0.4], [0.98, -0.34], [1.02, -0.2], [1.03, 0], [1.02, 0.2], [0.98, 0.34], [0.86, 0.4], [0.62, 0.36]].reverse().map(([a, b]) => new THREE.Vector2(a, b)); g.add(new THREE.Mesh(new THREE.LatheGeometry(prof, 72).rotateX(Math.PI / 2), rubber));
      g.add(new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.035, 8, 64).translate(0, 0, 0.385), wall), new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.5, 48, 1, true).rotateX(Math.PI / 2), groove), new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.035, 10, 64).translate(0, 0, 0.35), steel), new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.16, 28).rotateX(Math.PI / 2).translate(0, 0, 0.26), steel));
      for (let i = 0; i < 5; i++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.13, 0.07).translate(0.34, 0, 0.24), steel); sp.rotation.z = i / 5 * 6.283 + 0.3; g.add(sp); }
      const ring = (n, geo, m, fn) => { for (let i = 0; i < n; i++) { const h = new THREE.Group(), b = new THREE.Mesh(geo, m); fn(b, i); h.rotation.z = i / n * 6.283; h.add(b); g.add(h); } };
      if (t === 1) { ring(34, new THREE.BoxGeometry(0.03, 0.045, 0.3), groove, (b) => { b.position.set(1.022, 0, 0.17); b.rotation.x = 0.55; }); ring(34, new THREE.BoxGeometry(0.03, 0.045, 0.3), groove, (b) => { b.position.set(1.022, 0, -0.17); b.rotation.x = -0.55; }); g.add(new THREE.Mesh(new THREE.CylinderGeometry(1.036, 1.036, 0.05, 72, 1, true).rotateX(Math.PI / 2), groove)); }
      if (t === 2) { ring(20, new THREE.BoxGeometry(0.15, 0.19, 0.26), rubber, (b, i) => { b.position.set(1.06, 0, i % 2 ? 0.25 : 0.2); }); ring(20, new THREE.BoxGeometry(0.15, 0.17, 0.24), rubber, (b, i) => { b.position.set(1.06, 0.1, i % 2 ? -0.08 : -0.2); }); }
      if (t === 3) { ring(28, new THREE.BoxGeometry(0.07, 0.15, 0.17), rubber, (b, i) => { b.position.set(1.04, 0, i % 2 ? 0.22 : 0.04); }); ring(28, new THREE.CylinderGeometry(0.018, 0.026, 0.09, 8).rotateZ(-Math.PI / 2), steel, (b, i) => { b.position.set(1.1, 0, i % 2 ? 0.22 : 0.04); }); }
      g.rotation.y = 0.62; s.add(g); renderer.setRenderTarget(r2); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(s, c);
      const px = new Uint8Array(size * size * 4); renderer.readRenderTargetPixels(r2, 0, 0, size, size, px); const cv = document.createElement('canvas'); cv.width = cv.height = size; const im = cv.getContext('2d').createImageData(size, size), T = (v) => { v = Math.pow(v / 255, 2.2) * 1.5; v = clamp((v * (2.51 * v + 0.03)) / (v * (2.43 * v + 0.59) + 0.14), 0, 1); return Math.pow(v, 1 / 2.2) * 255; };
      for (let y = 0; y < size; y++) for (let q = 0; q < size; q++) { const a = ((size - 1 - y) * size + q) * 4, b = (y * size + q) * 4; im.data[b] = T(px[a]); im.data[b + 1] = T(px[a + 1]); im.data[b + 2] = T(px[a + 2]); im.data[b + 3] = px[a + 3]; } cv.getContext('2d').putImageData(im, 0, 0); out.push(cv.toDataURL()); s.remove(g);
    }
    renderer.setRenderTarget(null); r2.dispose(); return out;
  }

  // ---- her kare ----
  const lerpMood = { k: [1, 0, 0, 0] }, st = { t: 0, trouble: [0, 0, 0, 0], water: 0, dust: 0, rain: 0, wipe: 0, drift: 0, hit: 0, stage: 0, turn: 0, off: 0, jolt: 0, rpm: 0.12, v: 0 };
  let W = 0, H = 0, limit = options.maxRatio || 1.6;
  function resize() {
    const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1, dpr = Math.min(devicePixelRatio || 1, limit); if (w === W && h === H) return; W = w; H = h; renderer.setPixelRatio(dpr); renderer.setSize(w, h, false);
    const pw = Math.round(w * dpr), ph = Math.round(h * dpr); target.setSize(pw, ph); b1.setSize(pw >> 2, ph >> 2); b2.setSize(pw >> 2, ph >> 2); glassU.uPx.value.set(pw, ph); glassU.uAspect.value = w / h;
    const a = w / h; cam.aspect = eye.aspect = a; cam.fov = eye.fov = a < 0.9 ? 74 : 58; cam.updateProjectionMatrix(); eye.updateProjectionMatrix(); soft.material.uniforms.uH.value = ph / (2 * Math.tan(cam.fov * Math.PI / 360));
  }
  function setPlan(p) { plan = p; slots.forEach((s) => { s.s = s.i * STEP; dress(s); }); st.trouble.fill(0); P.life.fill(0); SP.life.fill(0); st.stage = 0; st.water = st.dust = st.rain = st.wipe = st.jolt = st.off = st.drift = 0; }
  const cA = new THREE.Color(), cW = new THREE.Color(0.5, 0.6, 0.75);
  function draw(f, dt, still) {
    resize(); dt = Math.min(dt, 0.05); st.t += dt; const m = f.travel * MPS, go = f.phase === 'running' ? f.speed : 0, ease = (k) => 1 - Math.exp(-dt * k);
    // zemin sınırları
    const zi = plan.findIndex((z) => m < z.end * MPS), i0 = zi < 0 ? plan.length - 1 : zi; gU.uTravel.value = m; gU.uTime.value = st.t; for (let i = 0; i < 4; i++) { const z = plan[Math.min(plan.length - 1, i0 + i)]; gU.uType.value[i] = z.type; if (i < 3) gU.uEdge.value[i] = i0 + i < plan.length - 1 ? z.end * MPS : 1e7; }
    scenery.position.z = m; slots.forEach((s) => { if (s.s < m - 6) { s.s += RANGE; dress(s); } });
    // hava
    for (let i = 0; i < 4; i++) lerpMood.k[i] += ((i === f.type ? 1 : 0) - lerpMood.k[i]) * ease(2.2); const blend = (key, to) => { to.setRGB(0, 0, 0); let sum = 0; lerpMood.k.forEach((k, i) => { sum += k; cA.copy(MOOD[i][key]).multiplyScalar(k); to.add(cA); }); to.multiplyScalar(1 / sum); };
    blend('top', skyU.uTop.value); blend('mid', skyU.uMid.value); blend('low', skyU.uLow.value); blend('fog', scene.fog.color); blend('hemi', hemi.color); blend('ground', hemi.groundColor); gU.uTint.value.copy(skyU.uLow.value).lerp(cW, 0.25); hemi.intensity = 1.5; skyU.uKind.value.set(...lerpMood.k); skyU.uTime.value = st.t; scene.fog.density = 0.0095 + lerpMood.k[1] * 0.006 + st.dust * 0.02;
    const curve = Math.sin(m * 0.0052) * 0.6 + Math.sin(m * 0.0121 + 1.3) * 0.4; bend.value.set(curve * 0.0011, Math.sin(m * 0.0043 + 0.6) * 0.00034 - 0.00008); st.turn += curve * go * dt * 0.05; skyU.uTurn.value = st.turn;
    // yanlış lastik: her zeminin kendi tepkisi
    const live = f.phase === 'running' ? f.intensity : 0; for (let i = 0; i < 4; i++) st.trouble[i] += ((i === f.type ? live : 0) - st.trouble[i]) * ease(i === f.type && live > st.trouble[i] ? 14 : 7);
    if (f.phase === 'running') trouble(f.type, live, dt, go); moveParticles(f.phase === 'paused' ? 0 : dt, f.phase === 'running' && live === 0);
    st.water += ((st.trouble[1] > 0.02 ? st.trouble[1] : 0) - st.water) * ease(5); st.dust += (st.trouble[2] - st.dust) * ease(st.trouble[2] > st.dust ? 3 : 7); st.rain += ((f.type === 1 ? 0.62 + st.trouble[1] * 0.38 : 0) - st.rain) * ease(f.type === 1 ? 1.6 : 0.8);
    rainU.uAmt.value = lerpMood.k[1]; rainU.uTime.value = st.t; rainU.uGo.value = m; rain.visible = lerpMood.k[1] > 0.03;
    const wiping = st.rain > 0.12 && f.phase !== 'disabled'; st.wipe = wiping || (st.wipe > 0.02 && st.wipe < 1.98) ? (st.wipe + dt * 1.55) % 2 : 0;
    // sarsıntı
    const T = still ? 0.12 : 1, r = Math.random; if (st.trouble[3] > 0.3 && r() < dt * 9 * st.trouble[3]) { st.jolt = 1; } st.jolt *= Math.exp(-dt * 9); const buzz = (st.trouble[0] * 0.011 + st.trouble[3] * 0.009 + lerpMood.k[3] * 0.0022 * go + lerpMood.k[2] * 0.001 * go + 0.0006) * T, sx = (Math.sin(st.t * 71) + Math.sin(st.t * 113)) * buzz, sy = (Math.sin(st.t * 83 + 1) + Math.sin(st.t * 127)) * buzz + st.jolt * 0.035 * T * Math.sin(st.t * 60);
    st.drift += (Math.sin(st.t * 1.9) * st.trouble[1] * 1.15 - st.drift) * ease(3); const roll = -curve * 0.022 * go - st.drift * 0.035 * T, bob = Math.sin(st.t * 5.2) * 0.008 * go * T;
    cam.position.set(0.1 + st.drift, 1.45 + sy * 0.7 + bob - st.trouble[2] * 0.07, 0); cam.rotation.set(-0.045 + sy * 0.22, st.drift * -0.05 + sx * 0.1, roll, 'YXZ'); car.position.set(st.drift + sx * 0.7, sy * 0.9 + bob * 0.4 - st.trouble[2] * 0.05, 0); car.rotation.set(Math.sin(st.t * 38) * 0.0012 * (1 + st.trouble[0] * 4), st.drift * -0.05, roll * 0.6); sky.position.copy(cam.position);
    cock.position.set(sx * 1.1, sy * 1.2 + bob * 0.4, 0); cock.rotation.z = roll * 0.25;
    // göstergeler ve direksiyon
    const revs = f.phase === 'ready' ? 0.12 : f.phase === 'disabled' || f.phase === 'finished' ? 0 : 0.42 + go * 0.18 + st.trouble[2] * 0.42 + Math.sin(st.t * 3) * 0.015; st.rpm += (revs - st.rpm) * ease(4); const needle = (n, v) => { n.rotation.z = -(2.36 + clamp(v, 0, 1) * 4.71); }; st.v += (go - st.v) * ease(3.2); needle(needles[0], st.v * 0.62 + (go ? Math.sin(st.t * 9) * 0.004 : 0)); needle(needles[1], st.rpm);
    spin.rotation.z = -curve * 0.75 * go + st.drift * 0.6 + sx * 3 + st.jolt * 0.12 * Math.sin(st.t * 40);
    const lit = f.ahead >= 0 && (still || Math.floor(st.t * 5) % 2 === 0); lampMat.emissiveIntensity = lit ? 2.6 : 0.03; lampLight.intensity = lit ? 0.6 : 0; glow.visible = lit; neon.color.setHex(f.phase === 'disabled' ? 0x1b2a30 : 0x27dcff); cy.intensity = f.phase === 'disabled' ? 0.05 : 0.5;
    // cam
    if (f.stage !== st.stage) { if (f.stage > st.stage) st.hit = 1; st.stage = f.stage; } st.hit *= Math.exp(-dt * 3.5); st.off += ((f.phase === 'disabled' ? 1 : 0) - st.off) * ease(2.5);
    glassU.cr.value = cracks[f.stage]; glassU.uStage.value = f.stage; glassU.uHit.value = st.hit; glassU.uTime.value = st.t; glassU.uRain.value = st.rain; glassU.uWater.value = st.water; glassU.uDust.value.w = st.dust; glassU.uDirt.value = clamp((f.damage - 0.8) / DESIGN.breakdownSeconds, 0, 1); glassU.uWipe.value = st.rain > 0.12 ? st.wipe : 9; glassU.uOff.value = st.off;
    wipers.forEach((w, i) => { w.visible = st.wipe > 0; const th = mix(3.02, 0.5, st.wipe < 1 ? st.wipe : 2 - st.wipe), d = 1.02, hh = Math.tan(eye.fov * Math.PI / 360) * d * 2; w.position.set([-0.5, 0.22][i] * hh, -0.25 * hh, -d); w.rotation.z = th; w.scale.setScalar(hh); });

    renderer.setRenderTarget(target); renderer.setClearColor(scene.fog.color, 1); renderer.clear(); renderer.render(scene, cam);
    const run = (mat, to) => { quad.material = mat; renderer.setRenderTarget(to); renderer.render(post2, flat); };
    bright.uniforms.t.value = target.texture; run(bright, b1); for (let i = 0; i < 2; i++) { const s = 1 + i * 1.6; blur.uniforms.t.value = b1.texture; blur.uniforms.d.value.set(s / b1.width, 0); run(blur, b2); blur.uniforms.t.value = b2.texture; blur.uniforms.d.value.set(0, s / b1.height); run(blur, b1); }
    run(glass, null); renderer.clearDepth(); renderer.render(cabin, eye);
  }
  function lighter() { limit = Math.max(0.6, limit * 0.8); W = 0; }
  return { draw, setPlan, tireImages, lighter, renderer };
}
