import * as THREE from 'three';
import gsap from 'gsap';
import {
  particleVertex,
  particleFragment,
  structureVertex,
  structureFragment,
  hazeVertex,
  hazeFragment,
} from './shaders';

export type IntroPhase =
  | 'loading'
  | 'wireframe'
  | 'particles'
  | 'reveal'
  | 'hero'
  | 'done';

export interface SceneCallbacks {
  onPhase?: (phase: IntroPhase, progress: number) => void;
  onProjectClick?: (id: string) => void;
  onProjectHover?: (id: string | null) => void;
}

interface Keyframe {
  pos: [number, number, number];
  target: [number, number, number];
}

const SCROLL_KEYS: Keyframe[] = [
  { pos: [0, 0, 12], target: [0, 0, 0] }, // 01 intro
  { pos: [5.5, 1.5, 9], target: [0, 0.6, 0] }, // 02 about
  { pos: [-6, 2.6, 8.5], target: [0, 0.6, 0] }, // 03 experience
  { pos: [0, -1.6, 13.5], target: [0, 0, 0] }, // 04 projects
  { pos: [7, 3, 9.5], target: [0, 1, 0] }, // 05 skills
  { pos: [-5.5, -3, 10.5], target: [0, -0.6, 0] }, // 06 education
  { pos: [6.5, -1.5, 11], target: [0, 0.3, 0] }, // 07 certifications
  { pos: [0, 0, 21], target: [0, 0, 0] }, // 08 contact
];

const PROJECT_IDS = ['drowsiness', 'empire', 'attendance', 'resume', 'disaster'];

const isMobile = () =>
  typeof window !== 'undefined' &&
  (window.innerWidth < 820 || /Mobi|Android|iPhone/i.test(navigator.userAgent));

const reduceMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function smoothstep(t: number) {
  return t * t * (3 - 2 * t);
}

/** Sample random points across a geometry's triangles. */
function sampleSurface(geo: THREE.BufferGeometry, count: number): Float32Array {
  const pos = geo.getAttribute('position');
  const triCount = pos.count / 3;
  const out = new Float32Array(count * 3);
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  for (let i = 0; i < count; i++) {
    const t = (Math.random() * triCount) | 0;
    a.fromBufferAttribute(pos, t * 3);
    b.fromBufferAttribute(pos, t * 3 + 1);
    c.fromBufferAttribute(pos, t * 3 + 2);
    let u = Math.random();
    let v = Math.random();
    if (u + v > 1) {
      u = 1 - u;
      v = 1 - v;
    }
    const w = 1 - u - v;
    out[i * 3] = a.x * w + b.x * u + c.x * v;
    out[i * 3 + 1] = a.y * w + b.y * u + c.y * v;
    out[i * 3 + 2] = a.z * w + b.z * u + c.z * v;
  }
  return out;
}

function buildPoints(
  scattered: Float32Array,
  targets: Float32Array,
  size: number
): THREE.BufferGeometry {
  const n = targets.length / 3;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(scattered, 3));
  geo.setAttribute('aTarget', new THREE.BufferAttribute(targets, 3));
  const scale = new Float32Array(n);
  const rand = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    scale[i] = 0.6 + Math.random() * size;
    rand[i] = Math.random();
  }
  geo.setAttribute('aScale', new THREE.BufferAttribute(scale, 1));
  geo.setAttribute('aRandom', new THREE.BufferAttribute(rand, 1));
  return geo;
}

export class PortfolioScene {
  private container: HTMLElement;
  private cb: SceneCallbacks;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private clock = new THREE.Clock();

  private introObj = { wire: 0, formation: 0, reveal: 0 };
  private introTl: gsap.core.Timeline | null = null;
  private introDone = false;

  private formationPts!: THREE.Points;
  private ambientPts!: THREE.Points;
  private wire!: THREE.LineSegments;
  private wireMat!: THREE.LineBasicMaterial;
  private core!: THREE.Mesh;
  private coreMat!: THREE.ShaderMaterial;
  private rings: THREE.Line[] = [];
  private floaters: THREE.Object3D[] = [];
  private projectMeshes: THREE.Object3D[] = [];

  private scrollProgress = 0;
  private targetPointer = new THREE.Vector2(0, 0);
  private pointer = new THREE.Vector2(0, 0);
  private raycaster = new THREE.Raycaster();
  private hoveredId: string | null = null;

  private raf = 0;
  private disposed = false;
  private mobile: boolean;

  constructor(container: HTMLElement, cb: SceneCallbacks = {}) {
    this.container = container;
    this.cb = cb;
    this.mobile = isMobile();

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.mobile,
      alpha: false,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, this.mobile ? 1.5 : 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    // igloo-style grey-blue field, kept deep enough for white type to stay legible
    this.renderer.setClearColor(0x252b35, 1);
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x252b35, 0.026);

    this.camera = new THREE.PerspectiveCamera(
      46,
      window.innerWidth / window.innerHeight,
      0.1,
      200
    );
    this.camera.position.set(0, 6, 34);

    this.buildLights();
    this.buildHaze();
    this.buildStructure();
    this.buildParticles();
    this.buildFloaters();
    this.buildProjectMeshes();

    window.addEventListener('resize', this.onResize);
    window.addEventListener('pointermove', this.onPointerMove, { passive: true });
    window.addEventListener('pointerdown', this.onPointerDown);

    this.animate();
  }

  // ------------------------------------------------ build

  private buildLights() {
    this.scene.add(new THREE.AmbientLight(0x5a7691, 0.55));
    const key = new THREE.DirectionalLight(0xdfeaf5, 1.15);
    key.position.set(5, 8, 6);
    this.scene.add(key);
    const fill = new THREE.DirectionalLight(0x40607f, 0.6);
    fill.position.set(-6, -3, -4);
    this.scene.add(fill);
    const p1 = new THREE.PointLight(0x86b4e6, 18, 40);
    p1.position.set(4, 3, 5);
    this.scene.add(p1);
    const p2 = new THREE.PointLight(0x6f8fb5, 14, 40);
    p2.position.set(-5, -2, -3);
    this.scene.add(p2);
  }

  private buildHaze() {
    const geo = new THREE.SphereGeometry(70, 32, 32);
    const mat = new THREE.ShaderMaterial({
      vertexShader: hazeVertex,
      fragmentShader: hazeFragment,
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uTop: { value: new THREE.Color(0x39424f) },
        uBottom: { value: new THREE.Color(0x1d232c) },
      },
    });
    this.hazeMat = mat;
    const mesh = new THREE.Mesh(geo, mat);
    this.scene.add(mesh);
  }
  private hazeMat!: THREE.ShaderMaterial;

  private buildStructure() {
    // ---- progressive wireframe shell
    const shell = new THREE.IcosahedronGeometry(3.4, 2);
    const wireGeo = new THREE.WireframeGeometry(shell);
    this.wireMat = new THREE.LineBasicMaterial({
      color: 0x9fc0e0,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    });
    this.wire = new THREE.LineSegments(wireGeo, this.wireMat);
    this.wire.geometry.setDrawRange(0, 0);
    this.scene.add(this.wire);
    this.wireTotal = wireGeo.getAttribute('position').count;
    shell.dispose();

    // ---- inner glowing core
    const coreGeo = new THREE.IcosahedronGeometry(1.7, 1);
    this.coreMat = new THREE.ShaderMaterial({
      vertexShader: structureVertex,
      fragmentShader: structureFragment,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uColorA: { value: new THREE.Color(0x1b2b3d) },
        uColorB: { value: new THREE.Color(0x9fc4e6) },
        uReveal: { value: 0 },
        uTime: { value: 0 },
      },
    });
    this.core = new THREE.Mesh(coreGeo, this.coreMat);
    this.scene.add(this.core);

    // ---- orbiting rings (connected systems)
    const ringSpecs: [number, number, number][] = [
      [4.6, 0.02, 0],
      [5.4, 0.015, 1],
      [6.2, 0.012, 2],
    ];
    ringSpecs.forEach(([r, tube, i]) => {
      const g = new THREE.TorusGeometry(r, tube, 3, 140);
      const m = new THREE.LineBasicMaterial({
        color: i === 1 ? 0x7fa6c9 : 0x5f7f9f,
        transparent: true,
        opacity: 0.4,
        depthWrite: false,
      });
      const line = new THREE.LineLoop(
        new THREE.BufferGeometry().setFromPoints(
          g.getAttribute('position')
            ? Array.from({ length: g.getAttribute('position').count }, (_, k) =>
                new THREE.Vector3().fromBufferAttribute(
                  g.getAttribute('position') as THREE.BufferAttribute,
                  k
                )
              )
            : []
        ),
        m
      );
      line.rotation.x = Math.PI / 2 + i * 0.5;
      line.rotation.y = i * 0.7;
      this.scene.add(line);
      this.rings.push(line);
      g.dispose();
    });
  }
  private wireTotal = 0;

  private buildParticles() {
    const ambientCount = this.mobile ? 1500 : 4200;
    const formationCount = this.mobile ? 2400 : 6000;

    // ---- ambient drifting field
    const ambPos = new Float32Array(ambientCount * 3);
    for (let i = 0; i < ambientCount; i++) {
      const r = 14 + Math.random() * 34;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      ambPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      ambPos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.7;
      ambPos[i * 3 + 2] = r * Math.cos(phi);
    }
    const ambGeo = buildPoints(ambPos, ambPos, 1.1);
    const ambMat = new THREE.ShaderMaterial({
      vertexShader: particleVertex,
      fragmentShader: particleFragment,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uFormation: { value: 1 },
        uSize: { value: 26 },
        uPixelRatio: { value: this.renderer.getPixelRatio() },
        uPointer: { value: new THREE.Vector3() },
        uColor: { value: new THREE.Color(0x9dbcd8) },
        uOpacity: { value: 0.5 },
      },
    });
    this.ambientPts = new THREE.Points(ambGeo, ambMat);
    this.scene.add(this.ambientPts);

    // ---- formation particles (scattered -> structure surface)
    const shell = new THREE.IcosahedronGeometry(3.4, 3);
    const targets = sampleSurface(shell, formationCount);
    shell.dispose();
    const scattered = new Float32Array(formationCount * 3);
    for (let i = 0; i < formationCount; i++) {
      const r = 24 + Math.random() * 26;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      scattered[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      scattered[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      scattered[i * 3 + 2] = r * Math.cos(phi);
    }
    const fGeo = buildPoints(scattered, targets, 1.4);
    const fMat = new THREE.ShaderMaterial({
      vertexShader: particleVertex,
      fragmentShader: particleFragment,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uFormation: { value: 0 },
        uSize: { value: 34 },
        uPixelRatio: { value: this.renderer.getPixelRatio() },
        uPointer: { value: new THREE.Vector3() },
        uColor: { value: new THREE.Color(0xbcd6ee) },
        uOpacity: { value: 0.85 },
      },
    });
    this.formationPts = new THREE.Points(fGeo, fMat);
    this.scene.add(this.formationPts);
  }

  private buildFloaters() {
    const geos: THREE.BufferGeometry[] = [
      new THREE.OctahedronGeometry(0.5, 0),
      new THREE.TetrahedronGeometry(0.5, 0),
      new THREE.BoxGeometry(0.7, 0.7, 0.7),
      new THREE.TorusGeometry(0.45, 0.12, 6, 24),
      new THREE.IcosahedronGeometry(0.5, 0),
      new THREE.DodecahedronGeometry(0.45, 0),
      new THREE.OctahedronGeometry(0.4, 0),
      new THREE.TetrahedronGeometry(0.42, 0),
    ];
    geos.forEach((g, i) => {
      const edges = new THREE.EdgesGeometry(g);
      const mat = new THREE.LineBasicMaterial({
        color: 0x8fb2d4,
        transparent: true,
        opacity: 0.7,
      });
      const obj = new THREE.LineSegments(edges, mat);
      const angle = (i / geos.length) * Math.PI * 2;
      const radius = 6.5 + (i % 3) * 1.6;
      obj.position.set(
        Math.cos(angle) * radius,
        Math.sin(angle * 1.7) * 3.4,
        Math.sin(angle) * radius
      );
      obj.userData = {
        angle,
        radius,
        speed: 0.06 + Math.random() * 0.08,
        bob: Math.random() * Math.PI * 2,
        baseY: obj.position.y,
      };
      this.scene.add(obj);
      this.floaters.push(obj);
      g.dispose();
      edges.dispose();
    });
  }

  private buildProjectMeshes() {
    const geos = [
      new THREE.OctahedronGeometry(0.62, 0),
      new THREE.IcosahedronGeometry(0.6, 0),
      new THREE.BoxGeometry(0.8, 0.8, 0.8),
      new THREE.TetrahedronGeometry(0.68, 0),
      new THREE.DodecahedronGeometry(0.58, 0),
    ];
    geos.forEach((g, i) => {
      const group = new THREE.Group();
      const solid = new THREE.Mesh(
        g,
        new THREE.MeshStandardMaterial({
          color: 0x16222f,
          emissive: 0x1d3a55,
          metalness: 0.7,
          roughness: 0.35,
          transparent: true,
          opacity: 0.85,
        })
      );
      const wire = new THREE.LineSegments(
        new THREE.EdgesGeometry(g),
        new THREE.LineBasicMaterial({ color: 0xa9c9e8, transparent: true, opacity: 0.9 })
      );
      group.add(solid, wire);
      const angle = (i / geos.length) * Math.PI * 2 + 0.4;
      group.position.set(Math.cos(angle) * 5.2, Math.sin(angle * 1.3) * 2.4, Math.sin(angle) * 5.2);
      group.userData = {
        projectId: PROJECT_IDS[i],
        angle,
        radius: 5.2,
        speed: 0.1,
        baseScale: 1,
      };
      this.scene.add(group);
      this.projectMeshes.push(group);
      g.dispose();
    });
  }

  // ------------------------------------------------ intro

  startIntro(): Promise<void> {
    return new Promise((resolve) => {
      if (this.introDone) {
        resolve();
        return;
      }
      const setPhase = (p: IntroPhase, prog: number) => this.cb.onPhase?.(p, prog);

      if (reduceMotion()) {
        this.skipIntro();
        resolve();
        return;
      }

      const o = this.introObj;
      const tl = gsap.timeline({
        paused: true,
        onUpdate: () => {
          const p = tl.progress();
          setPhase(this.phaseFromProgress(p), p);
        },
        onComplete: () => {
          this.introDone = true;
          setPhase('done', 1);
          resolve();
        },
      });

      // PHASE 2 — wireframe formation
      tl.to(o, { wire: 1, duration: 1.5, ease: 'power2.inOut' }, 0);
      tl.to(
        this.camera.position,
        { x: 0, y: 2.4, z: 21, duration: 1.5, ease: 'power2.inOut' },
        0
      );

      // PHASE 3 — particle formation
      tl.to(o, { formation: 1, duration: 1.7, ease: 'power2.out' }, 1.5);
      tl.to(
        this.camera.position,
        { x: 4.5, y: 1.2, z: 15.5, duration: 1.7, ease: 'power2.inOut' },
        1.5
      );

      // PHASE 4 — solid reveal
      tl.to(o, { reveal: 1, duration: 1.4, ease: 'power2.out' }, 3.2);
      tl.to(this.wireMat, { opacity: 0.16, duration: 1.4, ease: 'power2.out' }, 3.2);
      tl.to(
        this.camera.position,
        { x: 0, y: 0.6, z: 11.5, duration: 1.4, ease: 'power2.inOut' },
        3.2
      );

      // PHASE 5 — hero settle
      tl.to(
        this.camera.position,
        { x: 0, y: 0, z: 12, duration: 1.3, ease: 'power3.out' },
        4.6
      );

      this.introTl = tl;
      tl.play(0);
    });
  }

  private phaseFromProgress(p: number): IntroPhase {
    if (p < 0.26) return 'wireframe';
    if (p < 0.55) return 'particles';
    if (p < 0.8) return 'reveal';
    return 'hero';
  }

  skipIntro() {
    if (this.introDone) return;
    if (this.introTl) {
      this.introTl.kill();
      this.introTl = null;
    }
    this.introObj.wire = 1;
    this.introObj.formation = 1;
    this.introObj.reveal = 1;
    this.wireMat.opacity = 0.16;
    this.camera.position.set(0, 0, 12);
    this.applyIntroState();
    this.introDone = true;
    this.cb.onPhase?.('done', 1);
  }

  // ------------------------------------------------ scroll + pointer

  setScroll(progress: number) {
    this.scrollProgress = THREE.MathUtils.clamp(progress, 0, 1);
  }

  private onPointerMove = (e: PointerEvent) => {
    this.targetPointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    this.targetPointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
    this.updateHover(e);
  };

  private updateHover(e: PointerEvent) {
    if (!this.introDone) return;
    const el = e.target as HTMLElement;
    if (el && el.closest('a, button, .content, .hud, .mobile-nav, .modal-wrap')) {
      if (this.hoveredId) {
        this.hoveredId = null;
        this.cb.onProjectHover?.(null);
      }
      return;
    }
    const ndc = new THREE.Vector2(
      (e.clientX / window.innerWidth) * 2 - 1,
      -((e.clientY / window.innerHeight) * 2 - 1)
    );
    this.raycaster.setFromCamera(ndc, this.camera);
    const hits = this.raycaster.intersectObjects(this.projectMeshes, true);
    const id = hits.length
      ? (this.findProjectId(hits[0].object) as string | undefined) ?? null
      : null;
    if (id !== this.hoveredId) {
      this.hoveredId = id;
      this.cb.onProjectHover?.(id);
      document.body.style.cursor = id ? 'pointer' : '';
    }
  }

  private findProjectId(obj: THREE.Object3D | null): string | null {
    let o: THREE.Object3D | null = obj;
    while (o) {
      if (o.userData && o.userData.projectId) return o.userData.projectId as string;
      o = o.parent;
    }
    return null;
  }

  private onPointerDown = (e: PointerEvent) => {
    if (!this.introDone) return;
    const el = e.target as HTMLElement;
    if (el && el.closest('a, button, .content, .hud, .mobile-nav, .modal-wrap')) return;
    const ndc = new THREE.Vector2(
      (e.clientX / window.innerWidth) * 2 - 1,
      -((e.clientY / window.innerHeight) * 2 - 1)
    );
    this.raycaster.setFromCamera(ndc, this.camera);
    const hits = this.raycaster.intersectObjects(this.projectMeshes, true);
    if (hits.length) {
      const id = this.findProjectId(hits[0].object);
      if (id) this.cb.onProjectClick?.(id);
    }
  };

  private onResize = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, this.mobile ? 1.5 : 2));
    (this.ambientPts.material as THREE.ShaderMaterial).uniforms.uPixelRatio.value =
      this.renderer.getPixelRatio();
    (this.formationPts.material as THREE.ShaderMaterial).uniforms.uPixelRatio.value =
      this.renderer.getPixelRatio();
  };

  // ------------------------------------------------ loop

  private applyIntroState() {
    const { wire, formation, reveal } = this.introObj;
    this.wire.geometry.setDrawRange(0, Math.floor(this.wireTotal * wire));
    this.wireMat.opacity = 0.16 + 0.4 * (1 - reveal) * (wire > 0 ? 1 : 0);
    (this.formationPts.material as THREE.ShaderMaterial).uniforms.uFormation.value = formation;
    this.coreMat.uniforms.uReveal.value = reveal;
    this.core.visible = reveal > 0.01;
    this.rings.forEach((r) => {
      ((r.material as THREE.LineBasicMaterial).opacity = 0.4 * reveal);
    });
    // fade ambient in slightly after load
    (this.ambientPts.material as THREE.ShaderMaterial).uniforms.uOpacity.value =
      0.15 + 0.35 * Math.min(1, wire + 0.3);
  }

  private animate = () => {
    if (this.disposed) return;
    this.raf = requestAnimationFrame(this.animate);
    const t = this.clock.getElapsedTime();
    const dt = Math.min(this.clock.getDelta(), 0.05);

    // shader time
    (this.ambientPts.material as THREE.ShaderMaterial).uniforms.uTime.value = t;
    (this.formationPts.material as THREE.ShaderMaterial).uniforms.uTime.value = t;
    this.coreMat.uniforms.uTime.value = t;
    this.hazeMat.uniforms.uTime.value = t;

    this.applyIntroState();

    // pointer easing
    this.pointer.lerp(this.targetPointer, 0.06);

    if (this.introDone) {
      this.updateCameraFromScroll();
    }

    // structure motion
    this.core.rotation.y += dt * 0.15;
    this.core.rotation.x += dt * 0.05;
    this.wire.rotation.y += dt * 0.15;
    this.wire.rotation.x += dt * 0.05;
    this.rings.forEach((r, i) => {
      r.rotation.z += dt * (0.05 + i * 0.03);
      r.rotation.y += dt * 0.02 * (i % 2 ? 1 : -1);
    });

    // floaters
    this.floaters.forEach((f) => {
      const u = f.userData;
      u.angle += dt * u.speed;
      f.position.x = Math.cos(u.angle) * u.radius;
      f.position.z = Math.sin(u.angle) * u.radius;
      f.position.y = u.baseY + Math.sin(t * 0.6 + u.bob) * 0.5;
      f.rotation.x += dt * 0.4;
      f.rotation.y += dt * 0.3;
      const mat = (f as THREE.LineSegments).material as THREE.LineBasicMaterial;
      mat.opacity = 0.35 + 0.35 * this.introObj.reveal;
    });

    // project meshes — orbit + hover scale
    this.projectMeshes.forEach((g) => {
      const u = g.userData;
      u.angle += dt * u.speed;
      g.position.x = Math.cos(u.angle) * u.radius;
      g.position.z = Math.sin(u.angle) * u.radius;
      g.rotation.y += dt * 0.5;
      g.rotation.x += dt * 0.25;
      const isHover = this.hoveredId === u.projectId;
      const target = isHover ? 1.35 : 1;
      g.scale.lerp(new THREE.Vector3(target, target, target), 0.1);
    });

    // pointer parallax applied as camera offset
    if (this.introDone) {
      this.camera.position.x += this.pointer.x * 0.9;
      this.camera.position.y += this.pointer.y * 0.6;
      this.camera.lookAt(this.lookTarget);
    }

    this.renderer.render(this.scene, this.camera);
  };

  private lookTarget = new THREE.Vector3(0, 0, 0);

  private updateCameraFromScroll() {
    const n = SCROLL_KEYS.length;
    const f = this.scrollProgress * (n - 1);
    const i = Math.min(Math.floor(f), n - 2);
    const frac = smoothstep(THREE.MathUtils.clamp(f - i, 0, 1));
    const a = SCROLL_KEYS[i];
    const b = SCROLL_KEYS[i + 1];

    const px = THREE.MathUtils.lerp(a.pos[0], b.pos[0], frac);
    const py = THREE.MathUtils.lerp(a.pos[1], b.pos[1], frac);
    const pz = THREE.MathUtils.lerp(a.pos[2], b.pos[2], frac);

    const tx = THREE.MathUtils.lerp(a.target[0], b.target[0], frac);
    const ty = THREE.MathUtils.lerp(a.target[1], b.target[1], frac);
    const tz = THREE.MathUtils.lerp(a.target[2], b.target[2], frac);

    // ease camera toward scroll target for buttery motion
    this.camera.position.x += (px - this.camera.position.x) * 0.08;
    this.camera.position.y += (py - this.camera.position.y) * 0.08;
    this.camera.position.z += (pz - this.camera.position.z) * 0.08;
    this.lookTarget.x += (tx - this.lookTarget.x) * 0.08;
    this.lookTarget.y += (ty - this.lookTarget.y) * 0.08;
    this.lookTarget.z += (tz - this.lookTarget.z) * 0.08;
  }

  // ------------------------------------------------ dispose

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerdown', this.onPointerDown);
    document.body.style.cursor = '';
    this.scene.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (mesh.geometry) mesh.geometry.dispose();
      const mat = (mesh as unknown as { material?: THREE.Material | THREE.Material[] })
        .material;
      if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
      else if (mat) mat.dispose();
    });
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode) {
      this.renderer.domElement.parentNode.removeChild(this.renderer.domElement);
    }
  }
}
