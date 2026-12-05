import * as THREE from 'three';
import gsap from 'gsap';

/**
 * Original, from-scratch recreation of the igloo.inc opening language:
 * flat grey-blue field, thin white wireframe dome, drifting numbered cubes
 * and a luminous centre. The luminous centre is Yogesh's own photograph.
 */
export class IglooIntroScene {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private world = new THREE.Group();

  private dome!: THREE.LineSegments;
  private domeTotal = 0;
  private cubes: THREE.LineSegments[] = [];
  private numbers: THREE.Sprite[] = [];
  private photo!: THREE.Mesh;
  private photoMat!: THREE.MeshBasicMaterial;
  private glow!: THREE.Sprite;
  private glowMat!: THREE.SpriteMaterial;

  private state = { grow: 0, cubes: 0, photo: 0 };
  private tl: gsap.core.Timeline | null = null;
  private clock = new THREE.Clock();
  private raf = 0;
  private disposed = false;
  private completed = false;
  private pointer = new THREE.Vector2();
  private smoothPointer = new THREE.Vector2();
  private onComplete: () => void;
  private mobile: boolean;
  private photoBaseY = 3.05;
  private photoBaseScale = 0.82;

  constructor(container: HTMLElement, onComplete: () => void) {
    this.container = container;
    this.onComplete = onComplete;
    this.mobile = window.innerWidth < 820;

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setClearColor(0xa8acb8, 1);
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xa8acb8);

    this.camera = new THREE.PerspectiveCamera(
      46,
      window.innerWidth / window.innerHeight,
      0.1,
      120
    );
    if (this.mobile) {
      this.camera.position.set(0, 6.4, 22);
    } else {
      this.camera.position.set(0, 5.4, 13.5);
    }
    this.camera.lookAt(0, 1.1, 0);

    this.scene.add(this.world);
    this.buildDome();
    this.buildCubes();
    this.buildCentre();

    window.addEventListener('resize', this.onResize);
    window.addEventListener('pointermove', this.onPointerMove, { passive: true });
    this.animate();
  }

  // ---------------------------------------------------------- build

  private buildDome() {
    const geo = new THREE.SphereGeometry(3, 18, 9, 0, Math.PI * 2, 0, Math.PI / 2);
    const wire = new THREE.WireframeGeometry(geo);
    const mat = new THREE.LineBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
    });
    this.dome = new THREE.LineSegments(wire, mat);
    this.dome.geometry.setDrawRange(0, 0);
    this.world.add(this.dome);
    this.domeTotal = wire.getAttribute('position').count;

    // cylindrical brick body beneath the dome
    const bodyGeo = new THREE.CylinderGeometry(3, 3, 1.8, 18, 3, true);
    const bodyWire = new THREE.WireframeGeometry(bodyGeo);
    const body = new THREE.LineSegments(
      bodyWire,
      new THREE.LineBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.88,
        depthWrite: false,
      })
    );
    body.position.y = -0.9;
    this.world.add(body);
    this.body = body;

    // low entrance tunnel, like the reference igloo
    const tunnelGeo = new THREE.CylinderGeometry(0.95, 0.95, 2.2, 12, 2, true);
    const tunnelWire = new THREE.WireframeGeometry(tunnelGeo);
    const tunnel = new THREE.LineSegments(
      tunnelWire,
      new THREE.LineBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.7,
        depthWrite: false,
      })
    );
    tunnel.rotation.x = Math.PI / 2;
    tunnel.position.set(0.2, -0.7, 2.6);
    this.world.add(tunnel);
    this.tunnel = tunnel;

    // a slightly larger, fainter outer shell for depth
    const outer = new THREE.SphereGeometry(3.12, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2);
    const outerWire = new THREE.WireframeGeometry(outer);
    const outerMesh = new THREE.LineSegments(
      outerWire,
      new THREE.LineBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.28,
        depthWrite: false,
      })
    );
    this.world.add(outerMesh);
    this.outerShell = outerMesh;

    // thin ground rings
    for (let i = 0; i < 3; i++) {
      const pts: THREE.Vector3[] = [];
      const r = 3.2 + i * 0.9;
      for (let k = 0; k <= 96; k++) {
        const a = (k / 96) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * r, -0.05 - i * 0.02, Math.sin(a) * r));
      }
      const ring = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(pts),
        new THREE.LineBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.22 - i * 0.05,
          depthWrite: false,
        })
      );
      this.world.add(ring);
    }
  }
  private outerShell!: THREE.LineSegments;
  private body!: THREE.LineSegments;
  private tunnel!: THREE.LineSegments;

  private buildCubes() {
    const count = 9;
    for (let i = 0; i < count; i++) {
      const size = 0.75 + Math.random() * 0.7;
      const box = new THREE.BoxGeometry(size, size, size);
      const edges = new THREE.EdgesGeometry(box);
      const cube = new THREE.LineSegments(
        edges,
        new THREE.LineBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0,
          depthWrite: false,
        })
      );
      const a = (i / count) * Math.PI * 2 + Math.random() * 0.5;
      const r = 5.2 + Math.random() * 4.5;
      const target = new THREE.Vector3(
        Math.cos(a) * r,
        -2 + Math.random() * 8,
        Math.sin(a) * r
      );
      cube.userData.target = target;
      cube.userData.start = new THREE.Vector3(
        target.x * 2.6,
        target.y * 2.1 + 4,
        target.z * 2.6
      );
      cube.position.copy(cube.userData.start as THREE.Vector3);
      cube.rotation.set(Math.random(), Math.random(), Math.random());
      this.world.add(cube);
      this.cubes.push(cube);
      box.dispose();

      // tiny number label, like the reference
      const label = this.makeNumberLabel(String(i * 3 + 11).padStart(2, '0'));
      label.userData.target = target.clone().add(new THREE.Vector3(0.7, 0.55, 0));
      label.userData.start = (cube.userData.start as THREE.Vector3).clone();
      label.position.copy(label.userData.start as THREE.Vector3);
      this.world.add(label);
      this.numbers.push(label);
    }
  }

  private makeNumberLabel(text: string): THREE.Sprite {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 64;
    const ctx = c.getContext('2d')!;
    ctx.clearRect(0, 0, 128, 64);
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.font = '500 36px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 64, 32);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.SpriteMaterial({
      map: tex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const sprite = new THREE.Sprite(mat);
    sprite.scale.set(0.62, 0.31, 1);
    return sprite;
  }

  private buildCentre() {
    // soft radial glow behind the photograph
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const ctx = c.getContext('2d')!;
    const g = ctx.createRadialGradient(128, 128, 10, 128, 128, 128);
    g.addColorStop(0, 'rgba(255,255,255,0.95)');
    g.addColorStop(0.35, 'rgba(255,255,255,0.55)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    const glowTex = new THREE.CanvasTexture(c);
    this.glowMat = new THREE.SpriteMaterial({
      map: glowTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.glow = new THREE.Sprite(this.glowMat);
    this.glow.scale.set(4.9, 4.9, 1);
    if (this.mobile) {
      this.photoBaseY = 3.7;
      this.photoBaseScale = 1.08;
      this.glow.position.set(0, 3.7, -0.15);
      this.glow.scale.set(6.1, 6.1, 1);
    } else {
      this.glow.position.set(0, this.photoBaseY, -0.15);
    }
    this.world.add(this.glow);

    // the real photograph takes the place of the luminous orb
    const loader = new THREE.TextureLoader();
    const tex = loader.load('/photos/portrait-speaking.jpg');
    tex.colorSpace = THREE.SRGBColorSpace;
    this.photoMat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const h = 2.85;
    const w = h * (900 / 1600);
    this.photo = new THREE.Mesh(new THREE.PlaneGeometry(w, h), this.photoMat);
    this.photo.position.set(0, this.photoBaseY, 0.1);
    this.photo.scale.setScalar(this.photoBaseScale);
    this.world.add(this.photo);

    // thin frame around it
    const frame = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.PlaneGeometry(w + 0.1, h + 0.1)),
      new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 })
    );
    frame.position.copy(this.photo.position);
    frame.scale.copy(this.photo.scale);
    this.world.add(frame);
    this.photoFrame = frame;
  }
  private photoFrame!: THREE.LineSegments;

  // ---------------------------------------------------------- timeline

  start() {
    const s = this.state;
    const tl = gsap.timeline({
      onComplete: () => this.complete(),
    });

    // wireframe dome grows in
    tl.to(s, { grow: 1, duration: 3.1, ease: 'power2.out' }, 0.45);
    tl.to(
      this.outerShell.material as THREE.LineBasicMaterial,
      { opacity: 0.28, duration: 2.6, ease: 'power2.out' },
      1.1
    );

    // numbered cubes converge
    tl.to(s, { cubes: 1, duration: 2.8, ease: 'power3.out' }, 1.9);

    // photograph + glow reveal
    tl.to(s, { photo: 1, duration: 1.9, ease: 'power2.out' }, 4.7);
    if (this.mobile) {
      tl.to(
        this.camera.position,
        { x: 0.5, y: 5.8, z: 20.5, duration: 5.6, ease: 'power1.inOut' },
        0.5
      );
    } else {
      tl.to(
        this.camera.position,
        { x: 0.7, y: 4.7, z: 12.2, duration: 5.6, ease: 'power1.inOut' },
        0.5
      );
    }

    // hold, then hand over
    tl.to({}, { duration: 0.9 }, 8.1);

    this.tl = tl;
    tl.play(0);
  }

  skip() {
    if (this.completed) return;
    this.tl?.kill();
    this.tl = null;
    this.state.grow = 1;
    this.state.cubes = 1;
    this.state.photo = 1;
    this.complete();
  }

  private complete() {
    if (this.completed) return;
    this.completed = true;
    this.onComplete();
  }

  // ---------------------------------------------------------- loop

  private onPointerMove = (e: PointerEvent) => {
    this.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    this.pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
  };

  private onResize = () => {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  };

  private animate = () => {
    if (this.disposed) return;
    this.raf = requestAnimationFrame(this.animate);
    const t = this.clock.getElapsedTime();
    const dt = Math.min(this.clock.getDelta(), 0.05);
    const { grow, cubes, photo } = this.state;

    this.dome.geometry.setDrawRange(0, Math.floor(this.domeTotal * grow));
    const s = 0.42 + 0.58 * grow;
    this.dome.scale.setScalar(s);
    this.outerShell.scale.setScalar(s);
    this.body.scale.setScalar(s);
    this.tunnel.scale.setScalar(s);
    (this.body.material as THREE.LineBasicMaterial).opacity = 0.88 * grow;
    (this.tunnel.material as THREE.LineBasicMaterial).opacity = 0.7 * grow;

    this.cubes.forEach((cube, i) => {
      const start = cube.userData.start as THREE.Vector3;
      const target = cube.userData.target as THREE.Vector3;
      cube.position.lerpVectors(start, target, cubes);
      cube.rotation.y += dt * (0.12 + i * 0.015);
      cube.rotation.x += dt * 0.06;
      (cube.material as THREE.LineBasicMaterial).opacity = 0.62 * cubes;
      const label = this.numbers[i];
      const ls = label.userData.start as THREE.Vector3;
      const lt = label.userData.target as THREE.Vector3;
      label.position.lerpVectors(ls, lt, cubes);
      (label.material as THREE.SpriteMaterial).opacity = 0.85 * cubes;
    });

    this.photoMat.opacity = photo;
    this.glowMat.opacity = 0.5 * photo;
    (this.photoFrame.material as THREE.LineBasicMaterial).opacity = 0.7 * photo;
    this.photo.scale.setScalar(this.photoBaseScale + 0.18 * photo);
    this.photoFrame.scale.copy(this.photo.scale);
    this.photo.position.y = this.photoBaseY + Math.sin(t * 0.7) * 0.035 * photo;
    this.photoFrame.position.y = this.photo.position.y;

    this.world.rotation.y += dt * 0.045;
    this.smoothPointer.lerp(this.pointer, 0.045);
    this.camera.position.x += this.smoothPointer.x * 0.28;
    this.camera.position.y += this.smoothPointer.y * 0.18;
    this.camera.lookAt(0, 1.1, 0);

    this.renderer.render(this.scene, this.camera);
  };

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    this.tl?.kill();
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('pointermove', this.onPointerMove);
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.geometry) m.geometry.dispose();
      const mat = (m as unknown as { material?: THREE.Material | THREE.Material[] }).material;
      if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
      else if (mat) mat.dispose();
    });
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode) {
      this.renderer.domElement.parentNode.removeChild(this.renderer.domElement);
    }
  }
}
