// Slow Light · GÖRÜNTÜ — orman, fener ve altı baykuş. Kuralı değiştirmez: ruh hallerini okur, uçurur, baktırır, aydınlatır.
import * as THREE from './vendor/three.module.js';
import { createOwl, Plume, smooth, clamp, mix, rnd, jit } from './owl.js?v=2';
import { createForest, createLantern, createSky, moonFog, EYE, MOON, NOISE } from './forest.js?v=2';

const V3 = THREE.Vector3, DEPTH = 2.1;

export function createView(canvas, D, options = {}) {
  moonFog();
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, 1, 0.08, 90), lampColor = new THREE.Color(1, 0.70, 0.40), fog = new THREE.Color(0.013, 0.031, 0.070);
  scene.fog = new THREE.FogExp2(fog, 0.092);
  const U = { uTime: { value: 0 }, uLamp: { value: new V3(0, EYE, -DEPTH) }, uLampC: { value: lampColor }, uLampI: { value: 1 }, uMoon: { value: MOON }, uRim: { value: new THREE.Color(0.36, 0.56, 1).multiplyScalar(0.55) }, uFog: { value: scene.fog.color } };

  // ışıklar: ay arkadan, fener elinden
  const moon = new THREE.DirectionalLight(0x9cc2ff, 1.25); moon.position.copy(MOON).multiplyScalar(20); const hemi = new THREE.HemisphereLight(0x3c5c96, 0x0c0a08, 0.5); scene.add(moon, hemi);
  const spot = new THREE.SpotLight(lampColor, 15, 17, 1.24, 0.45, 1.7), near = new THREE.PointLight(lampColor, 0.9, 6, 1.7); spot.castShadow = true; spot.shadow.mapSize.setScalar(options.small ? 1024 : 2048); spot.shadow.camera.near = 0.14; spot.shadow.bias = -0.0007; spot.shadow.normalBias = 0.016; spot.shadow.radius = 2.5; scene.add(spot, spot.target, near);
  { const s = new THREE.Scene(), pm = new THREE.PMREMGenerator(renderer); s.add(new THREE.Mesh(new THREE.SphereGeometry(10, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { m: { value: MOON } }, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;uniform vec3 m;void main(){vec3 d=normalize(p);float a=max(dot(d,m),0.);gl_FragColor=vec4(vec3(.012,.022,.05)+vec3(.05,.09,.2)*smoothstep(-.2,1.,d.y)+vec3(.5,.7,1.)*(pow(a,60.)*5.+pow(a,6.)*.25)+vec3(1.,.55,.25)*pow(max(dot(d,vec3(0.,-.1,.99)),0.),18.)*.5,1.);}' }))); scene.environment = pm.fromScene(s, 0.02).texture; pm.dispose(); }

  const soft = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.18, 'rgba(255,255,255,.42)'); g.addColorStop(0.5, 'rgba(255,255,255,.09)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
  const sky = createSky(U), lantern = createLantern(U, soft); scene.add(sky, lantern.staff, lantern.halo);

  // ateş böcekleri ve ışıkta görünen toz
  const flyU = { uTime: U.uTime, uCalm: { value: 1 }, uLamp: U.uLamp, uLampI: U.uLampI, uLampC: U.uLampC, uPx: { value: 900 } };
  { const n = 210, p = new Float32Array(n * 3), k = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const fly = i < 60, z = fly ? -3.2 - rnd() * 7 : -1.2 - rnd() * 2.6; p.set([jit(2) * -z * 0.62, EYE + (fly ? -1.05 + rnd() * 2.1 : -0.9 + rnd() * 1.9), z], i * 3); k.set([rnd(), rnd(), rnd(), fly ? 1 : 0], i * 4); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('k', new THREE.BufferAttribute(k, 4));
    const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: flyU, vertexShader: 'attribute vec4 k;uniform float uTime,uCalm,uPx,uLampI;uniform vec3 uLamp,uLampC;varying vec3 c;void main(){float t=uTime*(.25+k.x*.35)+k.y*50.;vec3 p=position+vec3(sin(t)+.5*sin(t*2.3+k.z*9.),.6*sin(t*1.3+k.x*7.)+.25*sin(t*3.1),.6*cos(t*.9+k.z*5.))*mix(.12,.34,k.w);float d=length(p-uLamp);if(k.w>.5){float b=smoothstep(.15,1.,sin(uTime*(.8+k.x)+k.y*40.))*uCalm;c=mix(vec3(.62,1.,.22),vec3(.25,.95,1.),step(.72,k.z))*b*3.2;}else c=uLampC*uLampI*.34/(.16+d*d)*smoothstep(1.9,.4,d);vec4 q=viewMatrix*vec4(p,1.);gl_PointSize=uPx*mix(.0065+.008*k.x,.052,k.w)/-q.z;gl_Position=projectionMatrix*q;}', fragmentShader: 'varying vec3 c;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c*(smoothstep(.28,.0,d)+pow(max(1.-d,0.),3.)*.35),1.);}' })); m.frustumCulled = false; m.renderOrder = 9; scene.add(m); }

  // korkunca dökülen tüyler
  const FN = 40, plume = new Plume(); plume.add(new V3(), UPV(), new V3(0, 0, 1), 1, 0.34, { root: new THREE.Color('#8a8a8a'), tip: new THREE.Color('#ffffff'), bend: 0.35, soft: 0.3 }); function UPV() { return new V3(0, 1, 0); }
  const loose = new THREE.InstancedMesh(plume.geometry(), new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.9 }), FN), lf = Array.from({ length: FN }, () => ({ life: 0, p: new V3(), v: new V3(), r: new THREE.Euler(), s: 0.07, k: 0 })), NONE = new THREE.Matrix4().makeScale(0, 0, 0); let nextF = 0; loose.frustumCulled = false; for (let i = 0; i < FN; i++) { loose.setMatrixAt(i, NONE); loose.setColorAt(i, new THREE.Color(1, 1, 1)); } scene.add(loose);
  function shed(at, color, n, blast) { for (let i = 0; i < n; i++) { const f = lf[nextF = (nextF + 1) % FN]; f.life = 5 + rnd() * 2; f.p.copy(at).add(new V3(jit(0.25), 0.1 + rnd() * 0.3, jit(0.25))); f.v.set(jit(2.2) * blast, (0.5 + rnd()) * blast, jit(1.6) * blast + 0.5 * blast); f.r.set(rnd() * 6, rnd() * 6, rnd() * 6); f.s = 0.055 + rnd() * 0.05; f.k = rnd() * 9; loose.setColorAt(nextF, new THREE.Color(color).multiplyScalar(0.8 + rnd() * 0.3)); } loose.instanceColor.needsUpdate = true; }

  // ---- baykuşlar: ruh hali → yer; yer değişince uçuş ----
  const owls = D.names.map((_, i) => { const o = createOwl(i, U, i); scene.add(o.root); return Object.assign(o, { i, place: 'far', mood: 'watching', fly: null, yaw: 0, hold: 0 }); });
  let forest = null, tall = false;
  const camPos = () => cam.position, facing = (p, i, m) => Math.atan2(camPos().x - p.x, camPos().z - p.z) * 0.9 + [0.12, -0.16, 0.2, -0.1, 0.08, -0.05][i] + (m === 'wary' ? (i % 2 ? 0.6 : -0.6) : 0);
  const perchOf = (o, place, out = new V3()) => place === 'lantern' ? out.copy(lantern.perch).applyMatrix4(lantern.staff.matrixWorld) : out.copy((place === 'near' ? forest.near : forest.far)[o.i]);
  function escape(o) { const p = o.root.position, s = Math.sign(p.x || jit(1)), over = (p.z > -4.6 && o.i % 3 === 0); return over ? new V3(s * (0.75 + rnd() * 0.5), EYE + 0.75 + rnd() * 0.3, 1.1) : new V3(s * (3 + rnd() * 4), EYE + 1.6 + rnd() * 2, -10 - rnd() * 4); }
  function send(o, place, why) {
    const from = o.root.position.clone(), was = o.place; o.place = place;
    if (place === 'gone') { o.fly = { p: 0, from, to: escape(o), dur: 0.95 + rnd() * 0.35, end: 'gone', y0: o.yaw, wait: o.i * 0.035 }; return; }
    if (was === 'gone') { const t = perchOf(o, place); from.set(t.x + Math.sign(t.x || 1) * 2.5, t.y + 0.9, t.z - 4.5); o.root.position.copy(from); o.root.visible = true; }
    o.fly = { p: 0, from, to: null, dur: D.flightSeconds * (place === 'lantern' ? 0.86 : 1), end: place, y0: o.yaw, wait: why === 'curious' ? 0.28 : 0 };
  }
  const A = new V3(), B = new V3(), Cc = new V3(), E = new V3(), PV = new V3(), VEL = new V3();
  function flight(o, dt) {
    const f = o.fly; if (f.wait > 0) { f.wait -= dt; return null; } f.p = Math.min(1, f.p + dt / f.dur); const gone = f.end === 'gone', end = gone ? E.copy(f.to) : perchOf(o, f.end, E), t = gone ? f.p * f.p * 0.45 + f.p * 0.55 : f.p < 1 ? smooth(-0.12, 1.06, f.p) * 1.0 : 1, dist = f.from.distanceTo(end), u = clamp(t, 0, 1);
    A.lerpVectors(f.from, end, 0.3); A.y -= gone ? -0.35 : 0.10 * dist; B.lerpVectors(f.from, end, 0.78); B.y -= gone ? 0 : 0.085 * dist; if (!gone) B.y -= 0.05;
    const w = 1 - u; PV.copy(o.root.position); o.root.position.set(0, 0, 0).addScaledVector(f.from, w * w * w).addScaledVector(A, 3 * w * w * u).addScaledVector(B, 3 * w * u * u).addScaledVector(end, u * u * u);
    VEL.set(0, 0, 0).addScaledVector(Cc.subVectors(A, f.from), 3 * w * w).addScaledVector(Cc.subVectors(B, A), 6 * w * u).addScaledVector(Cc.subVectors(end, B), 3 * u * u);
    const dir = Math.atan2(VEL.x, VEL.z), last = gone ? dir : facing(end, o.i, o.mood), turn = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k, y1 = turn(turn(f.y0, dir, smooth(0, 0.22, f.p)), last, smooth(0.72, 0.98, f.p)), rate = dt > 0 ? Math.atan2(Math.sin(y1 - o.yaw), Math.cos(y1 - o.yaw)) / dt : 0; o.yaw = y1;
    const cruise = smooth(0, 0.2, f.p) * (gone ? 1 : 1 - smooth(0.66, 0.9, f.p)), flare = gone ? 0 : smooth(0.66, 0.86, f.p) * (1 - smooth(0.97, 1, f.p)), glide = gone ? 0 : smooth(0.34, 0.46, f.p) * (1 - smooth(0.58, 0.7, f.p));
    const ctx = { fly: f.p, pitchFly: 1.22 * cruise - 0.32 * flare, open: f.p > 0.985 && !gone ? 0 : 1, amp: mix(gone ? 0.95 : 0.8, 0.12, glide), rate: gone ? 30 : mix(23, 8, glide), flare, bank: clamp(-rate * 0.16, -0.7, 0.7) };
    if (f.p >= 1) { o.fly = null; if (gone) o.root.visible = false; else { o.hold = 1; o.settle(); if (f.end === 'lantern') { st.dip = 1; hooks.land && hooks.land(o.i); } } }
    return ctx;
  }

  // ---- görüntü zinciri ----
  const rt = (o = {}) => new THREE.WebGLRenderTarget(4, 4, Object.assign({ type: THREE.HalfFloatType }, o)), target = rt({ samples: 4 }), b1 = rt({ depthBuffer: false }), b2 = rt({ depthBuffer: false }), r1 = rt({ depthBuffer: false });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), post = new THREE.Scene(); quad.frustumCulled = false; post.add(quad);
  const pass = (u, fs) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: 'varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: fs, depthTest: false, depthWrite: false, toneMapped: false });
  const bright = pass({ t: { value: null } }, 'varying vec2 uv0;uniform sampler2D t;void main(){vec3 c=min(texture2D(t,uv0).rgb,vec3(12.));float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.8,2.2,l),1.);}');
  const blur = pass({ t: { value: null }, d: { value: new THREE.Vector2() } }, 'varying vec2 uv0;uniform sampler2D t;uniform vec2 d;void main(){vec3 c=vec3(0.);float w=0.;for(int i=-7;i<=7;i++){float k=exp(-float(i*i)/20.);c+=texture2D(t,uv0+d*float(i)).rgb*k;w+=k;}gl_FragColor=vec4(c/w,1.);}');
  const rays = pass({ t: { value: null }, m: { value: new THREE.Vector2(0.3, 0.8) }, a: { value: 1 } }, 'varying vec2 uv0;uniform sampler2D t;uniform vec2 m;uniform float a;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}void main(){vec2 d=(m-uv0)/30.;vec2 p=uv0+d*h(uv0*917.);float s=0.,w=1.;for(int i=0;i<30;i++){vec2 q=(p-m)*vec2(a,1.);float in0=smoothstep(.16,.02,length(q));s+=min(dot(texture2D(t,p).rgb,vec3(.33)),3.)*in0*w;p+=d;w*=.965;}gl_FragColor=vec4(vec3(s/30.),1.);}');
  const outU = { t: { value: target.texture }, bl: { value: b1.texture }, ry: { value: r1.texture }, uTime: U.uTime, uPx: { value: new THREE.Vector2() }, uAspect: { value: 1 }, uShock: { value: 0 }, uFade: { value: 1 }, uM: { value: new THREE.Vector2() } };
  const final = pass(outU, `varying vec2 uv0;uniform sampler2D t,bl,ry;uniform float uTime,uAspect,uShock,uFade;uniform vec2 uPx,uM;${NOISE}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 q=(uv0-.5)*vec2(uAspect,1.),e=(uv0-.5)*(.0014+.012*uShock)*dot(uv0-.5,uv0-.5)*4.;vec3 c=vec3(texture2D(t,uv0+e).r,texture2D(t,uv0).g,texture2D(t,uv0-e).b);
 c+=texture2D(bl,uv0).rgb*.62;float r=texture2D(ry,uv0).r;vec2 m=(uv0-uM)*vec2(uAspect,1.);c+=vec3(.42,.66,1.)*r*.52*exp(-length(m)*1.15)*(.6+.4*fbm(vec2(atan(m.y,m.x)*7.,uTime*.05)));
 float v=1.-.55*pow(length(q*vec2(.82/max(uAspect,.8),1.))*1.28,2.8);c*=max(v,.12);c*=1.18;c=mix(c,c*vec3(.86,.97,1.14),.55*smoothstep(.35,.0,dot(c,vec3(.33))));c*=uFade;c=aces(c);c=pow(c,vec3(1./2.2));c+=(h21(uv0*uPx+fract(uTime)*61.)-.5)*.020;gl_FragColor=vec4(c,1.);}`);

  // ---- her kare ----
  const st = { t: 0, th: 0, om: 0, vx: 0, lx: 0, ly: 0, px: 0, py: 0, load: 0, shut: 0, shock: 0, focus: 0, dip: 0, dipV: 0, gust: 0, fade: 0, lean: 0, calm: 1, dim: 0.035, count: 0 }, hooks = {};
  let W = 0, H = 0, limit = options.maxRatio || 1.6, shadowEvery = 1;
  const halfH = () => Math.tan(cam.fov * Math.PI / 360) * DEPTH;
  function resize() {
    const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1; if (w === W && h === H) return; const a = w / h, was = tall, dpr = Math.min(devicePixelRatio || 1, limit); W = w; H = h; tall = a < 0.86; renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); const pw = Math.round(w * dpr), ph = Math.round(h * dpr);
    target.setSize(pw, ph); [b1, b2, r1].forEach((x) => x.setSize(pw >> 2, ph >> 2)); outU.uPx.value.set(pw, ph); outU.uAspect.value = rays.uniforms.a.value = a; cam.aspect = a; cam.userData.fov = tall ? 58 : a < 1.35 ? 48 : 40; cam.fov = cam.userData.fov; cam.updateProjectionMatrix(); flyU.uPx.value = ph / (2 * Math.tan(cam.fov * Math.PI / 360));
    if (!forest || was !== tall) { if (forest) scene.remove(forest.group); forest = createForest(U, tall); scene.add(forest.group); owls.forEach((o) => { o.fly = null; if (o.place === 'near' || o.place === 'far') { perchOf(o, o.place, o.root.position); o.yaw = facing(o.root.position, o.i, o.mood); } }); }
  }
  const LP = new V3(), HP = new V3(), LOOK = new V3(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S3 = new V3();
  function draw(f, dt, still) {
    resize(); dt = Math.min(dt, 0.05); st.t += dt; U.uTime.value = st.t; const ease = (k) => 1 - Math.exp(-dt * k), calm = still ? 0.25 : 1;
    // fener: kanca elini izler, fener onun altında sallanır
    const hh = halfH(), cap = tall ? hh * 0.18 : -hh * 0.24; st.load += ((f.guest >= 0 && owls[f.guest].fly === null ? 1 : f.guest >= 0 ? 0.6 : 0) - st.load) * ease(2.6); const capX = Math.max(0.05, hh * W / H - 0.45), y = mix(f.lamp.y, Math.min(f.lamp.y, cap), st.load), x = mix(f.lamp.x, Math.min(f.lamp.x, capX), st.load); st.dipV += (-st.dip * 0 - st.dipV * 7 - st.gust * 90) * dt + st.dip * -0.55; st.gust += st.dipV * dt; st.dip = 0;
    const nvx = dt > 0 ? (x - st.px) / dt : 0, ax = clamp((nvx - st.vx) / Math.max(dt, 0.008), -26, 26); st.vx += (nvx - st.vx) * ease(18); st.px = x; for (let n = 0; n < 3; n++) { const h = dt / 3; st.om += (-(9.8 / 0.235) * Math.sin(st.th) - 1.9 * st.om - (ax / 0.235) * Math.cos(st.th) * 0.42) * h; st.th = clamp(st.th + st.om * h, -1.15, 1.15); }
    const sway = Math.sin(st.t * 0.9) * 0.004 * calm; cam.position.set(x * 0.05 + sway, EYE + y * 0.03 + Math.sin(st.t * 0.7) * 0.004 * calm, 0); st.focus += ((f.guest >= 0 ? 1 : 0) - st.focus) * ease(1.6); st.shock *= Math.exp(-dt * 3.2);
    cam.fov = cam.userData.fov - st.focus * (tall ? 3 : 0.6); cam.updateProjectionMatrix(); cam.rotation.set(0.036 + y * 0.012 + st.shock * Math.sin(st.t * 47) * 0.006 * calm, -x * 0.018 - st.focus * x * 0.03 + st.shock * Math.sin(st.t * 39) * 0.006 * calm, 0, 'YXZ'); cam.updateMatrixWorld();
    lantern.staff.position.set(x, EYE + y + 0.205 + st.gust, -DEPTH); lantern.staff.rotation.set(0, 0, -x * 0.05 + clamp(st.vx * 0.012, -0.05, 0.05)); lantern.swing.rotation.set(Math.sin(st.t * 1.4) * 0.03, 0, st.th - lantern.staff.rotation.z + Math.sin(st.t * 1.1) * 0.02); lantern.staff.updateMatrixWorld(true); LP.set(0, -0.215, 0).applyMatrix4(lantern.swing.matrixWorld);
    U.uLamp.value.copy(LP); st.lean += (clamp(-st.vx * 0.5 - st.th * 0.4, -1.4, 1.4) - st.lean) * ease(9); lantern.flameU.uLean.value = st.lean;
    // ışık: titrer, hızda sönükleşir, göz kırpınca bir an kapanır
    if (st.shut > 0) st.shut = Math.max(0, st.shut - dt / 0.36); const lid = st.shut > 0 ? Math.sin(Math.PI * st.shut) : 0, flick = 1 + (Math.sin(st.t * 11.3) * 0.5 + Math.sin(st.t * 17.9 + 1) * 0.3 + Math.sin(st.t * 29) * 0.2) * 0.05 * calm; st.dim += ((f.phase === 'closed' ? 0.10 : f.phase === 'ready' ? 0.035 : 1) - st.dim) * ease(f.phase === 'closed' ? 0.9 : 1.7);
    const I = flick * (1 - 0.93 * Math.min(1, lid * 1.5)) * st.dim * (1 - 0.22 * Math.min(1, st.shock)); U.uLampI.value = I; spot.intensity = 15 * I; near.intensity = mix(0.95, 2.6, st.load) * I; spot.position.copy(LP); spot.target.position.set(LP.x * 0.75, LP.y - 0.12, LP.z - 3); near.position.set(LP.x + st.load * 0.06, LP.y + mix(0.02, 0.16, st.load), LP.z + mix(0.12, 0.62, st.load)); lantern.halo.position.copy(LP); lantern.halo.quaternion.copy(cam.quaternion); lantern.halo.material.opacity = 0.15 * I; lantern.wax.material.emissiveIntensity = 0.7 * I;
    // baykuşlar
    owls.forEach((o) => {
      const d = f.owls[o.i], place = d.place; if (d.mood !== o.mood) { o.mood = d.mood; o.settle(); } if (place !== o.place && !(o.fly && o.fly.p < 0.06 && o.fly.wait <= 0)) send(o, place, d.mood); if (!o.root.visible && !o.fly) return;
      let ctx = o.fly ? flight(o, dt) : null; if (!ctx) { ctx = { fly: -1 }; if (!o.fly) { perchOf(o, o.place, o.root.position); const want = facing(o.root.position, o.i, o.mood); o.yaw += Math.atan2(Math.sin(want - o.yaw), Math.cos(want - o.yaw)) * ease(3); } }
      o.root.rotation.y = o.yaw; o.root.updateMatrixWorld(true); LOOK.copy(o.mood === 'visiting' && (d.since < 5 || Math.sin(d.since * 0.8) > -0.5) ? cam.position : LP); if (o.fly && o.fly.p > 0) LOOK.copy(o.root.position).add(Cc.set(Math.sin(o.yaw), 0.05, Math.cos(o.yaw)));
      o.update(dt, Object.assign(ctx, { mood: d.mood, since: d.since, look: LOOK, lampDist: o.root.position.distanceTo(LP), asleep: f.phase === 'closed' ? d.since > 0.4 + o.i * 0.35 : d.mood === 'visiting' && f.stillFor > D.boredSeconds, balance: o.place === 'lantern' && !o.fly ? clamp(-ax * 0.012 - st.vx * 0.12 + st.gust * 4, -0.5, 0.5) : 0 }));
      if (o.casts !== (o.place !== 'far' || !!o.fly)) { o.casts = o.place !== 'far' || !!o.fly; o.root.traverse((m) => { if (m.isMesh && m.userData.cast === undefined) m.userData.cast = m.castShadow; if (m.isMesh) m.castShadow = o.casts && m.userData.cast; }); }
      o.eyes.forEach((e) => { e.m.uniforms.uGlow.value = o.place === 'far' ? (d.mood === 'wary' ? 0.75 : f.phase === 'ready' ? 1.7 : 1.15) : 0.7; });
    });
    // düşen tüyler
    lf.forEach((p, i) => { if (p.life <= 0) return; p.life -= dt; const s = st.t * 2.2 + p.k; p.v.x += (Math.sin(s) * 0.42 - p.v.x) * ease(2.2); p.v.y += (-0.34 - p.v.y) * ease(2.6); p.v.z += (Math.cos(s * 0.8) * 0.2 - p.v.z) * ease(2.2); p.p.addScaledVector(p.v, dt); p.r.x += dt * 1.3; p.r.y += dt * 0.9; p.r.z = Math.sin(s) * 0.9 + 1.4; loose.setMatrixAt(i, p.life <= 0 || p.p.y < 0.05 ? NONE : M.compose(p.p, Q.setFromEuler(p.r), S3.setScalar(p.s))); }); loose.instanceMatrix.needsUpdate = true;
    st.calm += ((f.memory && f.owls.some((o) => o.mood === 'away' || o.mood === 'wary') ? 0.12 : 1) - st.calm) * ease(f.gesture === 'rush' ? 9 : 0.7); flyU.uCalm.value = st.calm * st.dim; st.fade += (1 - st.fade) * ease(1.6); outU.uFade.value = st.fade; outU.uShock.value = st.shock;

    renderer.shadowMap.autoUpdate = false; if (st.count++ % shadowEvery === 0) renderer.shadowMap.needsUpdate = true;
    renderer.setRenderTarget(target); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, cam);
    const run = (m, to) => { quad.material = m; renderer.setRenderTarget(to); renderer.render(post, flat); }; HP.copy(MOON).multiplyScalar(50).add(cam.position).project(cam); rays.uniforms.m.value.set(HP.x * 0.5 + 0.5, HP.y * 0.5 + 0.5); outU.uM.value.copy(rays.uniforms.m.value);
    rays.uniforms.t.value = target.texture; run(rays, b2); blur.uniforms.t.value = b2.texture; blur.uniforms.d.value.set(0.6 / b1.width, 0.6 / b1.height); run(blur, r1);
    bright.uniforms.t.value = target.texture; run(bright, b1); for (let i = 0; i < 2; i++) { const s = 1 + i * 1.7; blur.uniforms.t.value = b1.texture; blur.uniforms.d.value.set(s / b1.width, 0); run(blur, b2); blur.uniforms.t.value = b2.texture; blur.uniforms.d.value.set(0, s / b1.height); run(blur, b1); } run(final, null);
  }

  // ---- olaylar: kuralın verdiği karşılıkların görünen kısmı ----
  function react(e) {
    if (e.you === 'blink') { st.shut = 1; (e.who || []).forEach((i, n) => owls[i].blinkAt(0.42 + n * 0.2)); }
    if (e.they === 'away') { st.shock = 1; owls.forEach((o) => { if (o.root.visible) shed(o.root.position, o.K.pattern === 'streaks' || o.K.pattern === 'bars' ? o.K.back : o.K.breast, o.place === 'far' ? 2 : 6, o.place === 'far' ? 0.6 : 1.3); }); }
    if (e.they === 'visiting' || e.they === 'leave') { const o = owls[e.owl]; shed(o.root.position, o.K.breast, 1, 0.3); }
  }
  const P2 = new V3(), screenOf = (i) => { const o = owls[i]; P2.copy(o.head()); P2.y += o.K.size * 0.3; P2.project(cam); return { x: (P2.x * 0.5 + 0.5) * W, y: (0.5 - P2.y * 0.5) * H, seen: o.root.visible, size: o.K.size / Math.max(0.6, cam.position.distanceTo(o.root.position)) }; };
  // işaretçi → fenerin asılı olduğu düzlem
  function toPlane(cx, cy) { const hh = Math.tan(cam.userData.fov * Math.PI / 360) * DEPTH, hw = hh * W / H; return clampLamp((cx / W * 2 - 1) * hw, (1 - cy / H * 2) * hh + 0.036 * DEPTH); }
  function clampLamp(x, y) { const hh = Math.tan(cam.userData.fov * Math.PI / 360) * DEPTH, hw = hh * W / H; return { x: clamp(x, -hw * 0.86, hw * (tall ? 0.6 : 0.8)), y: clamp(y, -hh * (tall ? 0.42 : H < 460 ? 0.06 : 0.4), hh * 0.66) }; }
  const unit = () => 2 * Math.tan(cam.userData.fov * Math.PI / 360) * DEPTH / H; // bir piksel kaç metre
  function lighter() { limit = Math.max(0.6, limit * 0.8); if (limit < 1.05) shadowEvery = 2; W = 0; }
  resize();
  return { draw, react, screenOf, toPlane, clampLamp, unit, lighter, hooks, renderer, owls, state: st };
}
