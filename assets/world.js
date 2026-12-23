// 집·로봇·노벨이 3D. 페이지와 따로 도는 일꾼(Web Worker)에서 돌아가고, 안 되는 브라우저에선 페이지에서 그대로 돕니다.
// HOST: 일꾼이면 화면 요소를 흉내 내는 대리 객체(assets/world-worker.js), 페이지면 진짜 document/window
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js";

/* three.js RoomEnvironment (MIT) — 일꾼에선 importmap이 없어서 여기에 그대로 둠 */
/**
 * https://github.com/google/model-viewer/blob/master/packages/model-viewer/src/three-components/EnvironmentScene.ts
 */


class RoomEnvironment extends THREE.Scene {

	constructor() {

		super();

		const geometry = new THREE.BoxGeometry();
		geometry.deleteAttribute( 'uv' );

		const roomMaterial = new THREE.MeshStandardMaterial( { side: THREE.BackSide } );
		const boxMaterial = new THREE.MeshStandardMaterial();

		const mainLight = new THREE.PointLight( 0xffffff, 900, 28, 2 );
		mainLight.position.set( 0.418, 16.199, 0.300 );
		this.add( mainLight );

		const room = new THREE.Mesh( geometry, roomMaterial );
		room.position.set( - 0.757, 13.219, 0.717 );
		room.scale.set( 31.713, 28.305, 28.591 );
		this.add( room );

		const box1 = new THREE.Mesh( geometry, boxMaterial );
		box1.position.set( - 10.906, 2.009, 1.846 );
		box1.rotation.set( 0, - 0.195, 0 );
		box1.scale.set( 2.328, 7.905, 4.651 );
		this.add( box1 );

		const box2 = new THREE.Mesh( geometry, boxMaterial );
		box2.position.set( - 5.607, - 0.754, - 0.758 );
		box2.rotation.set( 0, 0.994, 0 );
		box2.scale.set( 1.970, 1.534, 3.955 );
		this.add( box2 );

		const box3 = new THREE.Mesh( geometry, boxMaterial );
		box3.position.set( 6.167, 0.857, 7.803 );
		box3.rotation.set( 0, 0.561, 0 );
		box3.scale.set( 3.927, 6.285, 3.687 );
		this.add( box3 );

		const box4 = new THREE.Mesh( geometry, boxMaterial );
		box4.position.set( - 2.017, 0.018, 6.124 );
		box4.rotation.set( 0, 0.333, 0 );
		box4.scale.set( 2.002, 4.566, 2.064 );
		this.add( box4 );

		const box5 = new THREE.Mesh( geometry, boxMaterial );
		box5.position.set( 2.291, - 0.756, - 2.621 );
		box5.rotation.set( 0, - 0.286, 0 );
		box5.scale.set( 1.546, 1.552, 1.496 );
		this.add( box5 );

		const box6 = new THREE.Mesh( geometry, boxMaterial );
		box6.position.set( - 2.193, - 0.369, - 5.547 );
		box6.rotation.set( 0, 0.516, 0 );
		box6.scale.set( 3.875, 3.487, 2.986 );
		this.add( box6 );


		// -x right
		const light1 = new THREE.Mesh( geometry, createAreaLightMaterial( 50 ) );
		light1.position.set( - 16.116, 14.37, 8.208 );
		light1.scale.set( 0.1, 2.428, 2.739 );
		this.add( light1 );

		// -x left
		const light2 = new THREE.Mesh( geometry, createAreaLightMaterial( 50 ) );
		light2.position.set( - 16.109, 18.021, - 8.207 );
		light2.scale.set( 0.1, 2.425, 2.751 );
		this.add( light2 );

		// +x
		const light3 = new THREE.Mesh( geometry, createAreaLightMaterial( 17 ) );
		light3.position.set( 14.904, 12.198, - 1.832 );
		light3.scale.set( 0.15, 4.265, 6.331 );
		this.add( light3 );

		// +z
		const light4 = new THREE.Mesh( geometry, createAreaLightMaterial( 43 ) );
		light4.position.set( - 0.462, 8.89, 14.520 );
		light4.scale.set( 4.38, 5.441, 0.088 );
		this.add( light4 );

		// -z
		const light5 = new THREE.Mesh( geometry, createAreaLightMaterial( 20 ) );
		light5.position.set( 3.235, 11.486, - 12.541 );
		light5.scale.set( 2.5, 2.0, 0.1 );
		this.add( light5 );

		// +y
		const light6 = new THREE.Mesh( geometry, createAreaLightMaterial( 100 ) );
		light6.position.set( 0.0, 20.0, 0.0 );
		light6.scale.set( 1.0, 0.1, 1.0 );
		this.add( light6 );

	}

	dispose() {

		const resources = new Set();

		this.traverse( ( object ) => {

			if ( object.isMesh ) {

				resources.add( object.geometry );
				resources.add( object.material );

			}

		} );

		for ( const resource of resources ) {

			resource.dispose();

		}

	}

}

function createAreaLightMaterial( intensity ) {

	const material = new THREE.MeshBasicMaterial();
	material.color.setScalar( intensity );
	return material;

}

export function start(HOST) {
    const { document, window, history, localStorage, location, matchMedia, getComputedStyle, ResizeObserver, IntersectionObserver, addEventListener } = HOST;
    const devicePixelRatio = HOST.dpr, requestAnimationFrame = HOST.raf;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const canvas = HOST.canvas, canvasBox = document.getElementById("world");   // canvas: 그리는 곳(일꾼이면 OffscreenCanvas), canvasBox: 화면의 자리
    const statusEl = document.getElementById("status");
    const status2 = document.getElementById("status2");
    const say = (t) => { statusEl.textContent = t; status2.textContent = t; };

    let renderer;
    try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true }); }
    catch (e) { if (HOST.worker) throw e; document.documentElement.classList.add("no-webgl"); }
    if (renderer) run();

    function run() {
      const css = getComputedStyle(document.documentElement);
      const BG = new THREE.Color(css.getPropertyValue("--bg").trim());
      const INK = new THREE.Color(css.getPropertyValue("--ink").trim());
      const SIG = new THREE.Color(css.getPropertyValue("--signal").trim());
      const UNSEEN = new THREE.Color("#DAD4CA");     // 로봇이 아직 못 본 물체 색
      // 폰이나 느린 기기에서는 해상도·그림자·조명 수를 줄여서 가볍게
      const LITE = matchMedia("(pointer: coarse)").matches || (navigator.hardwareConcurrency || 8) <= 4 || /[?&]lite/.test(location.search);   // 폰·느린 기기: 해상도·그림자·조명 수를 줄임
      // 그래픽 성능에 맞춰 단계별로 가볍게: [해상도 배율, 초당 장수]. 버벅이면 다음 단계로 내려감(다시 올리지는 않음)
      const QUAL = [[1.5, 30], [1.25, 30], [1, 30], [1, 24], [0.8, 20], [0.65, 15], [0.5, 10]];
      const glx = renderer.getContext(), dri = glx.getExtension("WEBGL_debug_renderer_info");
      const gpuName = String(glx.getParameter(dri ? dri.UNMASKED_RENDERER_WEBGL : glx.RENDERER) || "");
      const SOFT = /swiftshader|llvmpipe|softpipe|software|basic render/i.test(gpuName) && !/[?&]gpu/.test(location.search);   // 그래픽카드 없이 CPU로 그리는 경우
      let qi = SOFT ? 5 : LITE ? 2 : 0, FPS = QUAL[qi][1];
      renderer.setPixelRatio(Math.min(devicePixelRatio, QUAL[qi][0]));
      let shadowDirty = true, shadowAt = -1e9;                       // 그림자는 매 장면이 아니라 가끔만 다시 그림
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFShadowMap;                  // PCFSoft보다 셰이더가 가벼움(radius로 부드럽게)
      renderer.shadowMap.autoUpdate = false;
      renderer.toneMapping = THREE.NeutralToneMapping;              // 색은 살리고 밝은 곳만 부드럽게 눌러 줌
      renderer.toneMappingExposure = 1.0;

      const scene = new THREE.Scene();
      // 방 안에서 반사되는 은은한 빛(환경광): 그림자 쪽도 부드럽게 밝아지고 물체 가장자리에 입체감이 생김
      const pmrem = new THREE.PMREMGenerator(renderer);
      scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environmentIntensity = 0.3;
      const hemi = new THREE.HemisphereLight(0xFFF2E0, 0xCDBFA8, 0.9); scene.add(hemi);   // 따뜻한 실내광
      const sun = new THREE.DirectionalLight(0xFFEBCF, 2.4);          // 창으로 들어오는 오후 햇빛
      sun.position.set(-3, 10, 5);
      sun.castShadow = true;
      sun.shadow.mapSize.set(LITE ? 1024 : 2048, LITE ? 1024 : 2048);
      Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 7, bottom: -7, near: 1, far: 30 });
      sun.shadow.bias = -0.0005;
      sun.shadow.radius = 3;
      sun.shadow.camera.layers.enable(1);
      scene.add(sun);

      const OVERLAY = 1;
      const toOverlay = (o) => o.traverse((c) => c.layers.set(OVERLAY));

      /* =========================================================
         1. 집 구조: 가로 12m × 세로 8m
            위쪽: About(서재) · Papers(서재/도서관) · Contact(현관)
            아래쪽: 복도(Hall)
         ========================================================= */
      const walls = [];
      const seg = (x1, z1, x2, z2) => walls.push({ x1, z1, x2, z2 });
      seg(-6, -4, 6, -4); seg(6, -4, 6, 4); seg(6, 4, -6, 4); seg(-6, 4, -6, -4);
      const doors = [-3.8, 0, 3.8], half = 0.55;
      let x0 = -6;
      for (const d of doors) { seg(x0, 1.5, d - half, 1.5); x0 = d + half; }
      seg(x0, 1.5, 6, 1.5);
      seg(-2, -4, -2, 1.5); seg(2, -4, 2, 1.5);

      const floor = new THREE.Mesh(new THREE.PlaneGeometry(12, 8), new THREE.MeshStandardMaterial({ roughness: 0.82, metalness: 0,  color: "#F4EEE4" }));
      floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
      scene.add(floor);
      // 방마다 바닥 색: 서재·도서관은 나무 바닥, 현관은 돌 타일, 복도는 밝은 원목
      const floorTex = (base, line, step, tile) => {
        const cv = document.createElement("canvas"); cv.width = cv.height = 256;
        const cx = cv.getContext("2d"); cx.fillStyle = base; cx.fillRect(0, 0, 256, 256);
        cx.strokeStyle = line; cx.lineWidth = 2;
        for (let y = 0; y <= 256; y += step) { cx.beginPath(); cx.moveTo(0, y); cx.lineTo(256, y); cx.stroke(); }
        if (tile) for (let x = 0; x <= 256; x += step) { cx.beginPath(); cx.moveTo(x, 0); cx.lineTo(x, 256); cx.stroke(); }
        else for (let y = 0; y < 256; y += step) { const o = (y / step % 2) * 80 + 40; for (let x = o; x < 256; x += 160) { cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x, y + step); cx.stroke(); } }
        const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
      };
      for (const [x1, z1, x2, z2, base, line, step, tile] of [
        [-6, -4, -2, 1.5, "#EDE0CB", "#E0CFB4", 32, false],   // About
        [-2, -4, 2, 1.5, "#EADBC2", "#DCC8A8", 32, false],     // Papers
        [2, -4, 6, 1.5, "#E6E2DA", "#D3CDC2", 64, true],       // Contact
        [-6, 1.5, 6, 4, "#F2EADD", "#E6DACA", 32, false]       // Hall
      ]) {
        const w = x2 - x1, d = z2 - z1, tex = floorTex(base, line, step, tile);
        tex.repeat.set(w / 2, d / 2);
        const f = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ roughness: 0.82, metalness: 0,  map: tex }));
        f.rotation.x = -Math.PI / 2; f.position.set((x1 + x2) / 2, 0.002, (z1 + z2) / 2); f.receiveShadow = true;
        scene.add(f);
      }
      const wallMat = new THREE.MeshStandardMaterial({ roughness: 0.82, metalness: 0,  color: "#D8CDBB", transparent: true, opacity: 0.62, depthWrite: false });
      const EYE_ONLY = 2;
      const tallWallMat = new THREE.MeshStandardMaterial({ roughness: 0.82, metalness: 0,  color: "#EFE7DA" });
      for (const w of walls) {
        const L = Math.hypot(w.x2 - w.x1, w.z2 - w.z1);
        const m = new THREE.Mesh(new THREE.BoxGeometry(L + 0.1, 1.9, 0.1), wallMat);
        m.position.set((w.x1 + w.x2) / 2, 0.95, (w.z1 + w.z2) / 2);
        m.layers.set(1);                                    // 위에서 보는 화면 전용 (로봇 카메라는 2.4m 벽)
        m.renderOrder = 2;
        m.rotation.y = -Math.atan2(w.z2 - w.z1, w.x2 - w.x1);
        m.castShadow = m.receiveShadow = true;
        scene.add(m);
        // 로봇 카메라에만 보이는 실제 높이(2.4m)의 벽. 위에서 보는 화면은 방 안이 보이도록 낮은 벽만 보임
        const tall = new THREE.Mesh(new THREE.BoxGeometry(L + 0.09, 2.4, 0.09), tallWallMat);
        tall.position.set(m.position.x, 1.2, m.position.z);
        tall.rotation.y = m.rotation.y;
        tall.layers.set(EYE_ONLY);
        scene.add(tall);
      }

      /* =========================================================
         2. 가구 (박스/원기둥 조합으로 모양이 알아보이게)
         ========================================================= */
      let seed = 7;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const B = (w, h, d) => new THREE.BoxGeometry(w, h, d);
      const C = (rt, rb, h, s = 20) => new THREE.CylinderGeometry(rt, rb, h, s);
      const WOOD = "#A97C55", DARK = "#3B3E3A", FABRIC = "#60748F", GREEN = "#55804D", WHITE = "#F3F3EE", METAL = "#8E918B";
      function part(g, geo, color, x, y, z, ry = 0, rx = 0, rz = 0) {
        const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ roughness: 0.82, metalness: 0,  color: UNSEEN.clone() }));
        m.userData.real = new THREE.Color(color);
        m.position.set(x, y, z); m.rotation.set(rx, ry, rz);
        m.castShadow = m.receiveShadow = true;
        g.add(m); return m;
      }
      const make = {
        table(g, w, d, h, color = WOOD) {
          part(g, B(w, 0.05, d), color, 0, h - 0.025, 0);
          for (const sx of [-1, 1]) for (const sz of [-1, 1]) part(g, B(0.05, h - 0.05, 0.05), color, sx * (w / 2 - 0.06), (h - 0.05) / 2, sz * (d / 2 - 0.06));
        },
        chair(g) {
          part(g, B(0.44, 0.05, 0.44), WOOD, 0, 0.45, 0);
          part(g, B(0.38, 0.04, 0.38), "#6E6A8F", 0, 0.495, 0.01);
          for (const sx of [-1, 1]) for (const sz of [-1, 1]) part(g, B(0.04, 0.43, 0.04), WOOD, sx * 0.19, 0.215, sz * 0.19);
          part(g, B(0.44, 0.42, 0.04), WOOD, 0, 0.68, -0.2);
        },
        officeChair(g) {
          part(g, C(0.28, 0.28, 0.04), DARK, 0, 0.03, 0);
          part(g, C(0.03, 0.03, 0.4), METAL, 0, 0.25, 0);
          part(g, B(0.5, 0.08, 0.5), DARK, 0, 0.48, 0);
          part(g, B(0.48, 0.55, 0.06), DARK, 0, 0.82, -0.23);
        },
        desk(g) {
          make.table(g, 1.4, 0.7, 0.75);
          part(g, B(0.4, 0.66, 0.6), WOOD, 0.45, 0.33, 0);                     // 서랍장
          part(g, B(0.3, 0.015, 0.01), METAL, 0.45, 0.45, 0.305);
          part(g, B(0.3, 0.015, 0.01), METAL, 0.45, 0.22, 0.305);
          part(g, B(0.06, 0.12, 0.06), DARK, -0.1, 0.81, -0.18);
          part(g, B(0.64, 0.38, 0.03), DARK, -0.1, 1.06, -0.18);
          part(g, B(0.6, 0.34, 0.005), "#4C6FB8", -0.1, 1.06, -0.163);        // 화면
          part(g, B(0.42, 0.02, 0.14), WHITE, -0.1, 0.76, 0.1);
          part(g, B(0.08, 0.02, 0.1), WHITE, 0.22, 0.76, 0.12);
          part(g, C(0.04, 0.035, 0.09), "#C9573F", 0.5, 0.8, 0.12);           // 머그
          part(g, C(0.07, 0.07, 0.02), DARK, -0.55, 0.76, -0.15);              // 스탠드
          part(g, B(0.02, 0.36, 0.02), DARK, -0.55, 0.93, -0.12, 0, 0.25);
          part(g, C(0.03, 0.08, 0.09), WHITE, -0.55, 1.1, -0.02, 0, 0.9);
        },
        laptopDesk(g) {
          make.table(g, 1.0, 0.6, 0.74);
          part(g, B(0.34, 0.02, 0.24), METAL, 0, 0.75, 0.05);
          part(g, B(0.34, 0.23, 0.012), METAL, 0, 0.86, -0.08, 0, -0.25);
          part(g, B(0.3, 0.19, 0.004), "#3B4E6E", 0, 0.862, -0.072, 0, -0.25);
          part(g, B(0.2, 0.05, 0.28), WHITE, 0.33, 0.765, 0.0, 0.3);
        },
        whiteboard(g) {
          for (const s of [-1, 1]) part(g, B(0.04, 1.7, 0.04), METAL, s * 0.62, 0.85, 0);
          for (const s of [-1, 1]) part(g, B(0.04, 0.04, 0.5), METAL, s * 0.62, 0.03, 0);
          part(g, B(1.3, 0.85, 0.03), WHITE, 0, 1.22, 0);
          part(g, B(1.34, 0.03, 0.05), METAL, 0, 0.8, 0.02);
          part(g, B(0.5, 0.015, 0.005), "#2D4BF0", -0.25, 1.42, 0.017, 0, 0, 0.1);
          part(g, B(0.35, 0.015, 0.005), DARK, -0.3, 1.3, 0.017);
          part(g, B(0.3, 0.3, 0.005), "#C9573F", 0.3, 1.25, 0.017, 0, 0, 0.785);
        },
        globe(g) {
          part(g, C(0.08, 0.1, 0.03), DARK, 0, 0.015, 0);
          part(g, C(0.012, 0.012, 0.12), DARK, 0, 0.08, 0);
          part(g, new THREE.SphereGeometry(0.13, 20, 14), "#4C7DA8", 0, 0.27, 0);
          part(g, new THREE.TorusGeometry(0.15, 0.008, 6, 30), METAL, 0, 0.27, 0, H, 0, 0.4);
        },
        stool(g) {
          part(g, C(0.19, 0.19, 0.05), WOOD, 0, 0.62, 0);
          for (let k = 0; k < 3; k++) { const a = k * 2.094; part(g, B(0.03, 0.62, 0.03), WOOD, Math.cos(a) * 0.12, 0.3, Math.sin(a) * 0.12, 0, Math.sin(a) * 0.12, -Math.cos(a) * 0.12); }
          part(g, new THREE.TorusGeometry(0.13, 0.012, 6, 24), WOOD, 0, 0.25, 0, 0, H);
        },
        printer(g) {
          make.cabinet(g, 0.6, 0.7, 0.45, "#8E918B");
          part(g, B(0.46, 0.22, 0.36), WHITE, 0, 0.81, 0);
          part(g, B(0.3, 0.01, 0.2), WHITE, 0, 0.93, 0.05, 0, -0.2);
        },
        bookStack(g) {
          const cols = ["#3E5C8A", "#8A3E3E", "#D8C9A3", "#3E6B57"];
          let y = 0;
          for (let i = 0; i < 6; i++) { const h = 0.05 + rnd() * 0.04; part(g, B(0.3 - rnd() * 0.06, h, 0.22), cols[i % 4], (rnd() - 0.5) * 0.04, y + h / 2, 0, (rnd() - 0.5) * 0.4); y += h; }
        },
        mirror(g) {
          part(g, B(0.56, 1.7, 0.05), WOOD, 0, 0.85, 0);
          part(g, B(0.46, 1.58, 0.01), "#C9D6DE", 0, 0.87, 0.03);
          part(g, B(0.04, 0.04, 0.4), WOOD, 0, 0.02, -0.15);
        },
        shoeRack(g) {
          for (const s of [-1, 1]) part(g, B(0.03, 0.5, 0.32), WOOD, s * 0.4, 0.25, 0);
          for (const y of [0.05, 0.27, 0.49]) part(g, B(0.8, 0.02, 0.32), WOOD, 0, y, 0);
          const sc = ["#2E2E2E", "#C9573F", WHITE, "#3E5C8A"];
          for (let k = 0; k < 4; k++) for (const sh of [-0.05, 0.05]) part(g, B(0.08, 0.08, 0.26), sc[k], -0.28 + k * 0.19 + sh, k % 2 ? 0.32 : 0.1, 0);
        },
        console(g) {
          make.table(g, 1.0, 0.3, 0.8, DARK);
          part(g, C(0.06, 0.09, 0.28), "#B8C4C9", -0.25, 0.94, 0);
          part(g, new THREE.IcosahedronGeometry(0.1, 0), GREEN, -0.25, 1.12, 0);
          part(g, B(0.22, 0.03, 0.14), "#D8C9A3", 0.2, 0.815, 0);
        },
        dock(g) {
          part(g, B(0.56, 0.06, 0.4), DARK, 0, 0.03, 0);
          part(g, B(0.56, 0.36, 0.08), DARK, 0, 0.21, 0.16);
          part(g, B(0.3, 0.03, 0.01), "#2D4BF0", 0, 0.3, 0.115);
        },
        bin(g) { part(g, C(0.15, 0.12, 0.38), METAL, 0, 0.19, 0); },
        roundSide(g, withMug) {
          part(g, C(0.26, 0.26, 0.03), WOOD, 0, 0.55, 0);
          part(g, C(0.025, 0.025, 0.54), DARK, 0, 0.27, 0);
          part(g, C(0.18, 0.2, 0.03), DARK, 0, 0.015, 0);
          if (withMug) { part(g, C(0.045, 0.04, 0.1), WHITE, 0.08, 0.615, 0.03); part(g, B(0.18, 0.02, 0.24), "#3E5C8A", -0.06, 0.575, -0.02, 0.3); }
        },
        flowerTable(g) {
          make.roundSide(g, false);
          part(g, C(0.06, 0.08, 0.2), "#B8C4C9", 0, 0.67, 0);
          part(g, new THREE.IcosahedronGeometry(0.11, 0), "#C9573F", 0.03, 0.82, 0);
          part(g, new THREE.IcosahedronGeometry(0.08, 0), "#E2C15A", -0.06, 0.8, 0.04);
        },
        coffeeTable(g) {
          make.table(g, 1.0, 0.55, 0.42, DARK);
          part(g, B(0.9, 0.02, 0.45), WOOD, 0, 0.12, 0);
          part(g, B(0.24, 0.03, 0.3), "#D8C9A3", 0.2, 0.435, 0, 0.2);
          part(g, C(0.05, 0.04, 0.1), WHITE, -0.25, 0.47, 0.05);
        },
        sofa(g, w, d, color = FABRIC, pillows = true) {
          part(g, B(w, 0.3, d), color, 0, 0.15, 0);
          const n = w > 1.2 ? 2 : 1, cw = (w - 0.32) / n;
          for (let i = 0; i < n; i++) part(g, B(cw - 0.02, 0.13, d - 0.24), color, -w / 2 + 0.16 + cw * (i + 0.5), 0.36, 0.05);
          part(g, B(w, 0.45, 0.2), color, 0, 0.64, -d / 2 + 0.1);
          for (const s of [-1, 1]) part(g, B(0.16, 0.6, d), color, s * (w / 2 - 0.08), 0.3, 0);
          if (pillows) part(g, B(0.34, 0.3, 0.1), "#D8C9A3", -w / 2 + 0.38, 0.6, -d / 2 + 0.26, 0, -0.25, 0.15);
        },
        bookshelf(g, w, h, d, single) {
          for (const s of [-1, 1]) part(g, B(0.03, h, d), WOOD, s * (w / 2 - 0.015), h / 2, 0);
          part(g, B(w, h, 0.02), WOOD, 0, h / 2, -d / 2 + 0.01);
          const levels = single ? 3 : 5;
          const ys = single ? [0, 0.24, 0.74, 1] : null;           // 논문 칸(가운데)을 높게 해서 책이 크게 보이게
          for (let i = 0; i <= levels; i++) part(g, B(w, 0.03, d), WOOD, 0, 0.015 + (ys ? ys[i] : i / levels) * (h - 0.03), 0);
          const cols = ["#3E5C8A", "#8A3E3E", "#D8C9A3", "#3E6B57", "#2E2E2E", "#B39B5E", "#6E6A8F"];
          if (single) return;                             // 논문이 한 편이라 책장은 비우고 책 한 권은 따로(MUSHROOM)
          for (let i = 0; i < levels; i++) {
            let x = -w / 2 + 0.05;
            const y0 = 0.03 + i * (h - 0.03) / levels;
            while (x < w / 2 - 0.12) {
              const bw = 0.035 + rnd() * 0.05, bh = 0.17 + rnd() * 0.13;
              if (rnd() > 0.12) part(g, B(bw, bh, d * 0.78), cols[(rnd() * cols.length) | 0], x + bw / 2, y0 + bh / 2, 0.02);
              x += bw + 0.006;
            }
          }
        },
        paperBook(g, w, h, d) {                           // 첫 논문(MUSHROOM): 가운데 칸 왼쪽에 표지가 앞을 보게 세움
          const y0 = 0.03 + 0.24 * (h - 0.03), lv = 0.5 * (h - 0.03) - 0.03;
          const t = -0.08, bh = Math.min(0.82, lv - 0.04), bw = bh * 0.75, yc = y0 + bh / 2 + 0.005, zc = d / 2 - 0.1;
          const bx = -w / 2 + 0.06 + bw / 2;
          part(g, B(bw, bh, 0.05), "#3E5C8A", bx, yc, zc, 0, t);
          // 표지 전체에 그림을 입힘: 위에 버섯, 아래에 MUSHROOM
          const cv = document.createElement("canvas"); cv.width = 512; cv.height = Math.round(512 * bh / bw);
          const cx = cv.getContext("2d"), W = cv.width, Hh = cv.height;
          cx.fillStyle = "#2F4A6B"; cx.fillRect(0, 0, W, Hh);
          cx.fillStyle = "#EEE9DC"; cx.fillRect(18, 18, W - 36, Hh - 36);
          const mx = W / 2, my = Hh * 0.43;
          cx.fillStyle = "#F3EBD8"; cx.strokeStyle = "#1D1F1C"; cx.lineWidth = 8;
          cx.beginPath(); cx.moveTo(mx - 46, my); cx.quadraticCurveTo(mx - 58, my + 120, mx - 60, my + 140); cx.lineTo(mx + 60, my + 140); cx.quadraticCurveTo(mx + 58, my + 120, mx + 46, my); cx.closePath(); cx.fill(); cx.stroke();
          cx.fillStyle = "#C8442F";
          cx.beginPath(); cx.moveTo(mx - 170, my + 10); cx.bezierCurveTo(mx - 170, my - 170, mx + 170, my - 170, mx + 170, my + 10); cx.closePath(); cx.fill(); cx.stroke();
          cx.fillStyle = "#FFFFFF";
          for (const [ox, oy, r] of [[-90, -40, 24], [0, -95, 28], [85, -35, 22], [-30, -20, 16], [45, -80, 14]]) { cx.beginPath(); cx.arc(mx + ox, my + oy, r, 0, 6.2832); cx.fill(); }
          cx.fillStyle = "#1D1F1C"; cx.font = "800 92px Archivo, 'Helvetica Neue', Arial, sans-serif";
          cx.textAlign = "center"; cx.textBaseline = "middle"; cx.fillText("MUSHROOM", mx, Hh * 0.84, W - 60);
          const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
          const fz = 0.027;
          const lab = part(g, B(bw - 0.02, bh - 0.02, 0.004), "#FFFFFF", bx, yc - fz * Math.sin(t), zc + fz * Math.cos(t), 0, t);
          lab.material.map = tex; lab.castShadow = false;
        },
        painting(g, w, h, kind) {                         // 벽에 거는 액자(앞면 = +z). 그림은 캔버스로 그림
          const cv = document.createElement("canvas"); cv.width = 256; cv.height = Math.round(256 * h / w);
          const cx = cv.getContext("2d"), W = cv.width, Hh = cv.height;
          if (kind === "sea") {                            // 바다와 해
            const gr = cx.createLinearGradient(0, 0, 0, Hh); gr.addColorStop(0, "#F6D7A7"); gr.addColorStop(0.55, "#F2B48A"); gr.addColorStop(0.56, "#4F7CA3"); gr.addColorStop(1, "#2E4E6E");
            cx.fillStyle = gr; cx.fillRect(0, 0, W, Hh);
            cx.fillStyle = "#FFF1D6"; cx.beginPath(); cx.arc(W * 0.68, Hh * 0.42, Hh * 0.13, 0, 6.2832); cx.fill();
            cx.fillStyle = "rgba(255,241,214,0.5)"; for (let i = 0; i < 5; i++) cx.fillRect(W * 0.6 - i * 6, Hh * (0.6 + i * 0.07), W * 0.16 + i * 12, 3);
          } else if (kind === "blocks") {                  // 색면 추상화
            cx.fillStyle = "#F3EDE2"; cx.fillRect(0, 0, W, Hh);
            for (const [c, x, y, ww, hh] of [["#C8442F", 0.08, 0.1, 0.42, 0.5], ["#2D4BF0", 0.55, 0.1, 0.37, 0.28], ["#E8B54A", 0.55, 0.44, 0.37, 0.46], ["#1D1F1C", 0.08, 0.66, 0.42, 0.24]]) { cx.fillStyle = c; cx.fillRect(x * W, y * Hh, ww * W, hh * Hh); }
          } else if (kind === "map") {                     // 방 배치도 포스터(연구 주제)
            cx.fillStyle = "#1F2A3A"; cx.fillRect(0, 0, W, Hh);
            cx.strokeStyle = "#9CC3E6"; cx.lineWidth = 3;
            for (const [x, y, ww, hh] of [[0.1, 0.12, 0.35, 0.3], [0.5, 0.12, 0.4, 0.3], [0.1, 0.47, 0.8, 0.18], [0.1, 0.7, 0.5, 0.2], [0.65, 0.7, 0.25, 0.2]]) cx.strokeRect(x * W, y * Hh, ww * W, hh * Hh);
            cx.fillStyle = "#F2B48A"; for (const [x, y] of [[0.25, 0.27], [0.7, 0.25], [0.45, 0.56], [0.35, 0.8], [0.77, 0.8]]) { cx.beginPath(); cx.arc(x * W, y * Hh, 7, 0, 6.2832); cx.fill(); }
            cx.strokeStyle = "#F2B48A"; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(0.25 * W, 0.27 * Hh); cx.lineTo(0.45 * W, 0.56 * Hh); cx.lineTo(0.7 * W, 0.25 * Hh); cx.moveTo(0.45 * W, 0.56 * Hh); cx.lineTo(0.35 * W, 0.8 * Hh); cx.lineTo(0.77 * W, 0.8 * Hh); cx.stroke();
          } else {                                         // 산과 숲
            const gr = cx.createLinearGradient(0, 0, 0, Hh); gr.addColorStop(0, "#DCEBF0"); gr.addColorStop(1, "#F5EFE3");
            cx.fillStyle = gr; cx.fillRect(0, 0, W, Hh);
            cx.fillStyle = "#7E9C8A"; cx.beginPath(); cx.moveTo(0, Hh * 0.75); cx.lineTo(W * 0.3, Hh * 0.3); cx.lineTo(W * 0.55, Hh * 0.62); cx.lineTo(W * 0.75, Hh * 0.38); cx.lineTo(W, Hh * 0.7); cx.lineTo(W, Hh); cx.lineTo(0, Hh); cx.fill();
            cx.fillStyle = "#4E6B57"; cx.fillRect(0, Hh * 0.82, W, Hh * 0.18);
          }
          const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
          part(g, B(w + 0.06, h + 0.06, 0.035), DARK, 0, 1.4, 0.018);
          const art = part(g, B(w, h, 0.004), "#FFFFFF", 0, 1.4, 0.037); art.material.map = tex; art.castShadow = false;
        },
        cat(g) {                                          // 노벨이(포스텍 고양이): 갈색 고등어 무늬, 하얀 가슴·주둥이·발, 초록 눈
          const fur = "#A88A58", white = "#F2E5CD", pink = "#E49A9A", dark = "#2A2018";
          const sleep = new THREE.Group(), walk = new THREE.Group(); g.add(sleep, walk);
          // 털 무늬: 등은 진하고, 옆구리엔 물결 줄무늬, 배는 하얗게 (공 모양: 위=등, 아래=배, 앞=u 0.5)
          let faceDone; window.__faceP = new Promise((r) => { faceDone = r; });   // 오프닝은 얼굴 그림이 다 받아진 뒤에 시작
          const FACE_TEX = new THREE.Texture(); FACE_TEX.flipY = false; FACE_TEX.repeat.y = -1; FACE_TEX.offset.y = 1;   // 일꾼에서도 되게 ImageBitmap으로 받음(위아래는 UV로 뒤집음)
          fetch(new URL("assets/nobel-face.webp", HOST.base)).then((r) => r.blob()).then((b) => createImageBitmap(b)).then((bm) => { FACE_TEX.image = bm; FACE_TEX.needsUpdate = true; faceDone(); }, faceDone);
          FACE_TEX.colorSpace = THREE.SRGBColorSpace; FACE_TEX.anisotropy = 8;
          // 털 무늬: 노벨이 그림과 같은 색과 붓 느낌(부드러운 가장자리의 굵은 줄 + 밝은 결)으로 그림
          const PAL = { back: "#7E6440", base: "#B39361", light: "#D2B27A", stripe: "rgba(84,64,38,0.78)", cream: "#F0E2C8" };
          function furTex(kind) {
            const W = 1024, H = 512, cv = document.createElement("canvas"); cv.width = W; cv.height = H; const x = cv.getContext("2d");
            const rnd = (() => { let q = kind.length * 977 + 13; return () => (q = (q * 16807) % 2147483647) / 2147483647; })();
            if (kind === "ring") {                                          // 꼬리: 연한 갈색 바탕에 진한 고리
              x.fillStyle = PAL.base; x.fillRect(0, 0, W, H);
              x.filter = "blur(3px)"; x.fillStyle = "rgba(84,64,38,0.85)";
              for (let k = 0; k < 6; k++) x.fillRect(0, (k + 0.3) / 6 * H, W, H / 14);
              x.filter = "none";
            } else {
              const g = x.createLinearGradient(0, 0, 0, H);                 // 등은 진하게 → 옆구리 → 배는 크림색
              g.addColorStop(0, PAL.back); g.addColorStop(0.2, "#9A7B4E"); g.addColorStop(0.42, PAL.base); g.addColorStop(0.6, PAL.light); g.addColorStop(0.7, PAL.cream); g.addColorStop(1, PAL.cream);
              x.fillStyle = g; x.fillRect(0, 0, W, H);
              const n = kind === "body" ? 13 : kind === "head" ? 16 : 6, vEnd = kind === "body" ? 0.6 : 0.5;
              x.filter = "blur(2.5px)"; x.lineCap = "round";
              for (let k = 0; k < n; k++) {                                 // 등에서 배 쪽으로 가늘어지는 물결 줄무늬
                const u0 = (k + rnd() * 0.5) / n * W;
                for (let v = 0.03; v < vEnd; v += 0.025) {
                  const taper = 1 - v / vEnd;
                  x.strokeStyle = PAL.stripe; x.lineWidth = (kind === "head" ? 9 : 16) * (0.45 + taper);
                  x.beginPath(); x.moveTo(u0 + Math.sin(v * 9 + k) * 14, v * H); x.lineTo(u0 + Math.sin((v + 0.03) * 9 + k) * 14, (v + 0.03) * H); x.stroke();
                }
              }
              x.filter = "blur(1px)"; x.strokeStyle = "rgba(232,208,160,0.45)"; x.lineWidth = 3;   // 밝은 털결
              for (let k = 0; k < 90; k++) { const u = rnd() * W, v = 0.08 + rnd() * 0.5; x.beginPath(); x.moveTo(u, v * H); x.lineTo(u + (rnd() - 0.5) * 8, (v + 0.035) * H); x.stroke(); }
              x.filter = "none";
            }
            const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
          }
          // 몸통 털: 공의 축을 머리-꼬리 방향으로 눕혀서, 줄무늬가 등줄기에서 옆구리로 흘러내리게 (실제 노벨이처럼 가늘고 촘촘한 고등어 무늬)
          // u: 몸 둘레 (0=등, 0.25/0.75=옆구리, 0.5=배), v: 머리(0) → 꼬리(1)
          function bodyTex() {
            const W = 1024, H = 512, cv = document.createElement("canvas"); cv.width = W; cv.height = H; const x = cv.getContext("2d");
            let q = 7; const rnd = () => (q = (q * 16807) % 2147483647) / 2147483647;
            const g = x.createLinearGradient(0, 0, W, 0);
            for (const [u, c] of [[0, "#6E5638"], [0.08, "#8E7048"], [0.18, PAL.base], [0.28, PAL.light], [0.36, PAL.cream], [0.64, PAL.cream], [0.72, PAL.light], [0.82, PAL.base], [0.92, "#8E7048"], [1, "#6E5638"]]) g.addColorStop(u, c);
            x.fillStyle = g; x.fillRect(0, 0, W, H);
            x.filter = "blur(6px)";                                          // 따뜻한 주황빛·회색빛 얼룩
            for (let k = 0; k < 70; k++) { const side = rnd() < 0.5 ? rnd() * 0.3 : 1 - rnd() * 0.3; x.fillStyle = rnd() < 0.5 ? "rgba(196,140,80,0.35)" : "rgba(120,110,95,0.3)"; x.beginPath(); x.ellipse(side * W, rnd() * H, 18 + rnd() * 30, 10 + rnd() * 16, 0, 0, 6.2832); x.fill(); }
            x.filter = "blur(1.6px)"; x.lineCap = "round";
            x.strokeStyle = "rgba(58,42,26,0.8)"; x.lineWidth = 14;          // 등줄기 진한 선
            for (const u0 of [0, W]) { x.beginPath(); x.moveTo(u0, 0); x.lineTo(u0, H); x.stroke(); }
            for (let k = 0; k < 18; k++) {                                   // 가는 물결 줄무늬: 등에서 옆구리로, 뒤로 살짝 기울며 끊어지기도 함
              const v0 = (0.08 + k / 18 * 0.88 + (rnd() - 0.5) * 0.02) * H, w0 = 5 + rnd() * 5;
              for (const dir of [1, -1]) {
                let u = dir > 0 ? 0 : W, v = v0;
                const len = (0.24 + rnd() * 0.08) * W;
                for (let t = 0; t < len; t += 6) {
                  const nu = u + dir * 6, nv = v + 0.9 + Math.sin(t * 0.03 + k) * 1.6;
                  if (rnd() > 0.06) {
                    x.strokeStyle = `rgba(62,46,28,${0.75 * (1 - t / len) + 0.1})`; x.lineWidth = w0 * (1 - 0.6 * t / len);
                    x.beginPath(); x.moveTo(u, v); x.lineTo(nu, nv); x.stroke();
                  }
                  u = nu; v = nv;
                }
              }
            }
            x.filter = "blur(0.8px)"; x.strokeStyle = "rgba(235,212,170,0.35)"; x.lineWidth = 2;   // 밝은 털결
            for (let k = 0; k < 160; k++) { const u = (rnd() < 0.5 ? rnd() * 0.33 : 1 - rnd() * 0.33) * W, v = rnd() * H; x.beginPath(); x.moveTo(u, v); x.lineTo(u + (rnd() - 0.5) * 6, v + 7); x.stroke(); }
            x.filter = "none";
            const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
          }
          const tCoat = bodyTex();
          const coat = (grp, r, px, py, pz, sx, sy, sz) => {                // 축을 눕힌 공(머리-꼬리 방향) + 털 텍스처
            const geo = new THREE.SphereGeometry(r, 40, 28); geo.rotateZ(-Math.PI / 2);
            const m = part(grp, geo, fur, px, py, pz); m.scale.set(sx, sy, sz); return mat(m, tCoat);
          };
          const tBody = furTex("body"), tHead = furTex("head"), tRing = furTex("ring"), tCheek = furTex("cheek");
          const mat = (m, tex) => { m.material.map = tex; m.userData.real = new THREE.Color("#FFFFFF"); return m; };
          const S = (grp, r, c, x, y, z, sx = 1, sy = 1, sz = 1, seg = 20) => { const p = part(grp, new THREE.SphereGeometry(r, seg, Math.round(seg * 0.75)), c, x, y, z); p.scale.set(sx, sy, sz); return p; };
          const furS = (grp, r, x, y, z, sx, sy, sz, tex = tBody) => mat(S(grp, r, fur, x, y, z, sx, sy, sz, 24), tex);

          // 외곽선: 뒷면만 보이는 살짝 큰 껍데기 → 그림처럼 테두리가 생김
          const outl = (m, k = 1.045) => {
            const o = new THREE.Mesh(m.geometry, new THREE.MeshBasicMaterial({ color: UNSEEN.clone(), side: THREE.BackSide }));
            o.userData.real = new THREE.Color("#4A3828"); o.userData.outline = true;
            o.position.copy(m.position); o.quaternion.copy(m.quaternion); o.scale.copy(m.scale).multiplyScalar(k);
            m.parent.add(o); return m;
          };
          function head(grp, x, y, z, sleepy) {
            const h = new THREE.Group(); h.position.set(x, y, z); h.userData.isHead = true; grp.add(h);
            const hm = coat(h, 0.095, 0, 0, 0, 0.95, 0.88, 1.02);                             // 머리도 몸과 같은 털(줄무늬가 이마에서 뒤통수로)                       // 머리는 테두리 없이 몸과 이어지게
            // 얼굴: 노벨이 그림의 얼굴을 앞쪽에 정면 투영으로 입힘 (뒤쪽 절반엔 안 보이게)
            const fg = hm.geometry.clone(), fp = fg.attributes.position, fu = fg.attributes.uv;
            for (let i = 0; i < fp.count; i++) {
              if (fp.getX(i) < 0.03) { fu.setXY(i, 0, 1); continue; }
              fu.setXY(i, 0.5 - fp.getZ(i) / 0.19 / 0.96, 0.5 + fp.getY(i) / 0.19 / 0.92 - 0.02);
            }
            const face = part(h, fg, "#FFFFFF", 0, 0, 0); face.scale.copy(hm.scale).multiplyScalar(1.004);
            face.material.map = FACE_TEX; face.material.transparent = true; face.material.depthWrite = false; face.castShadow = false;
            for (const s of [-1, 1]) {
              // 귀: 짧고 밑동이 넓은 세모, 바깥으로 살짝 벌어짐 + 끝은 둥글게
              const ear = new THREE.Group(); ear.position.set(-0.012, 0.058, s * 0.05); ear.rotation.set(s * 0.38, 0, -0.12); h.add(ear);
              const eo = outl(part(ear, new THREE.ConeGeometry(0.05, 0.062, 20), fur, 0, 0.026, 0), 1.06); eo.scale.set(0.42, 1, 1);
              ear.children[ear.children.length - 1].scale.set(0.46, 1.06, 1.08);
              const ei = part(ear, new THREE.ConeGeometry(0.034, 0.044, 16), pink, 0.01, 0.02, 0); ei.scale.set(0.3, 1, 1);
            }
            // 수염: 짧고 가는 흰 선
            const pts = [];
            for (const s of [-1, 1]) for (let k = 0; k < 3; k++) {
              const y0 = -0.03 - k * 0.007;
              pts.push(new THREE.Vector3(0.082, y0, s * 0.035), new THREE.Vector3(0.088, y0 - 0.004 + k * 0.005, s * (0.095 + k * 0.004)));
            }
            h.scale.setScalar(sleepy === "walk" ? 0.78 : 0.8);                                                           // 머리를 크게 → 아기 고양이 비율
            const wh = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: "#FFFFFF", transparent: true, opacity: 0.7 }));
            wh.visible = false;                                                                 // 수염은 그림 속 수염을 씀
            h.add(wh);
            return h;
          }
          function tailChain(grp, x, y, z, pts) {                         // 꼬리: 점점 가늘어지는 마디 + 고리 무늬, 끝은 진하게
            const t = new THREE.Group(); t.position.set(x, y, z); grp.add(t);
            let px = 0, py = 0, pz = 0;
            pts.forEach(([dx, dy, dz], i) => {
              const r = 0.021 - i * 0.0018, a = new THREE.Vector3(px, py, pz), b = new THREE.Vector3(px + dx, py + dy, pz + dz), L = a.distanceTo(b);
              const seg = part(t, C(r * 0.92, r, L, 10), i % 2 ? "#8E6E4E" : fur, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
              seg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
              S(t, r * 0.95, i === pts.length - 1 ? "#4A3826" : fur, b.x, b.y, b.z, 1, 1, 1, 10);
              px = b.x; py = b.y; pz = b.z;
            });
            return t;
          }

          // ── 식빵 자세로 쉬는 노벨이 ──
          { const bd = coat(sleep, 0.15, -0.05, 0.1, 0, 1.28, 0.64, 0.6); bd.rotation.z = 0.12; outl(bd, 1.02); }   // 몸: 앞(어깨)이 살짝 올라가게 기울임                    // 길고 날씬한 몸
          for (const s of [-1, 1]) outl(coat(sleep, 0.065, -0.13, 0.07, s * 0.045, 1.25, 0.95, 0.62), 1.03);   // 뒷다리 허벅지                    // 식빵 몸
          S(sleep, 0.05, "#E8D4AE", 0.112, 0.128, 0, 0.55, 0.9, 0.7, 36);                 // 턱 밑 작은 크림색 털(앞치마처럼 크지 않게)                         // 크림색 가슴: 얼굴 턱과 이어짐                      // 하얀 가슴
          for (const s of [-1, 1]) {                                                  // 가슴 아래에서 뻗어 나온 앞다리 + 하얀 발
            outl(S(sleep, 0.027, PAL.base, 0.1, 0.028, s * 0.036, 2.0, 0.95, 0.85, 18), 1.06);
            outl(S(sleep, 0.022, white, 0.16, 0.019, s * 0.036, 1.35, 0.8, 1.05, 16), 1.08);
          }   // 앞발
          head(sleep, 0.14, 0.205, 0, false);
          {                                                                       // 몸을 감싸고 앞발 옆에서 끝나는 꼬리 (바닥 위에)
            const cv = new THREE.CatmullRomCurve3([[-0.22, 0.03, 0.02], [-0.25, 0.026, 0.075], [-0.14, 0.022, 0.105], [0.0, 0.022, 0.11], [0.09, 0.022, 0.095], [0.15, 0.024, 0.068]].map(p => new THREE.Vector3(...p)));
            const tg = new THREE.TubeGeometry(cv, 48, 0.021, 12, false), pa = tg.attributes.position, n = tg.attributes.normal, uv = tg.attributes.uv;
            for (let i = 0; i < pa.count; i++) {                               // 끝으로 갈수록 가늘게
              const t = uv.getX(i), c = cv.getPointAt(t), k = 1 - 0.35 * t;
              pa.setXYZ(i, c.x + (pa.getX(i) - c.x) * k, c.y + (pa.getY(i) - c.y) * k, c.z + (pa.getZ(i) - c.z) * k);
            }
            tg.computeVertexNormals();
            const tl = part(sleep, tg, fur, 0, 0, 0); mat(tl, tRing); outl(tl, 1.0); sleep.children[sleep.children.length - 1].visible = false; tRing.wrapS = tRing.wrapT = THREE.RepeatWrapping; tRing.repeat.set(1, 1);
            tl.material.map = tRing.clone(); tl.material.map.rotation = Math.PI / 2; tl.material.map.repeat.set(1, 1.2); tl.material.map.needsUpdate = true;
            S(sleep, 0.0155, "#4A3826", 0.15, 0.024, 0.068, 1, 1, 1, 14);       // 진한 꼬리 끝
          }   // 몸에 감은 꼬리

          // ── 걷는 노벨이 ──
          outl(coat(walk, 0.1, -0.01, 0.23, 0, 1.9, 0.85, 0.65), 1.03);                        // 몸 (한 덩어리로 매끈하게)
          S(walk, 0.05, "#E8D4AE", 0.17, 0.235, 0, 0.6, 0.85, 0.8);                  // 턱 밑 크림색 털
          const wh = head(walk, 0.2, 0.31, 0, false);
          furS(walk, 0.06, 0.14, 0.27, 0, 1.2, 1.1, 0.95).rotation.z = -0.6;          // 목
          const legs = [];
          for (const [lx, lz, front] of [[0.12, 0.05, 1], [0.12, -0.05, 1], [-0.14, 0.055, 0], [-0.14, -0.055, 0]]) {
            const hip = new THREE.Group(); hip.position.set(lx, 0.2, lz); walk.add(hip);
            if (!front) S(hip, 0.045, fur, 0.0, -0.01, 0, 1.1, 1.3, 0.75, 16);        // 뒷다리 허벅지
            part(hip, C(0.024, 0.019, 0.17, 12), fur, 0, -0.095, 0);
            S(hip, 0.026, white, 0.012, -0.183, 0, 1.4, 0.65, 1.05, 12);              // 하얀 발
            legs.push(hip);
          }
          const tail = tailChain(walk, -0.22, 0.25, 0, [[-0.06, 0.03, 0], [-0.05, 0.07, 0], [-0.02, 0.08, 0], [0.01, 0.07, 0], [0.03, 0.05, 0]]);   // 물음표처럼 올린 꼬리
          walk.visible = false;
          sleep.scale.setScalar(1.25); walk.scale.setScalar(1.25);
          g.userData.cat = { sleep, walk, legs, tail, head: wh };
          // 지브리풍 만화 음영: 빛을 3단계로 끊어서 칠함
          const gm = new THREE.DataTexture(new Uint8Array([172, 172, 172, 255, 218, 218, 218, 255, 255, 255, 255, 255]), 3, 1);
          gm.minFilter = gm.magFilter = THREE.NearestFilter; gm.needsUpdate = true;
          g.traverse((m) => {
            if (!m.isMesh || !m.material.isMeshStandardMaterial) return;
            const o = m.material;
            for (let q = m.parent; q && q !== g; q = q.parent) if (q.userData.isHead) m.castShadow = false;   // 머리 그림자가 몸을 어둡게 덮지 않게
            m.material = new THREE.MeshToonMaterial({ color: o.color, map: o.map, gradientMap: gm, transparent: o.transparent, opacity: o.opacity, depthWrite: o.depthWrite });
          });
        },
        vase(g) {
          part(g, C(0.06, 0.08, 0.22, 16), "#3E6B57", 0, 0.11, 0);
          for (const [a, h, c] of [[0, 0.32, "#E8B54A"], [2.1, 0.28, "#C8442F"], [4.2, 0.3, "#F3EDE2"]]) {
            part(g, C(0.004, 0.004, h, 4), "#55804D", Math.cos(a) * 0.02, 0.22 + h / 2, Math.sin(a) * 0.02);
            part(g, new THREE.SphereGeometry(0.035, 8, 6), c, Math.cos(a) * 0.03, 0.22 + h, Math.sin(a) * 0.03);
          }
        },
        plant(g, s = 1) {
          part(g, C(0.17 * s, 0.13 * s, 0.34 * s), METAL, 0, 0.17 * s, 0);
          part(g, new THREE.IcosahedronGeometry(0.33 * s, 0), GREEN, 0, 0.66 * s, 0);
          part(g, new THREE.IcosahedronGeometry(0.22 * s, 0), GREEN, 0.14 * s, 0.95 * s, 0.06 * s);
        },
        floorLamp(g) {
          part(g, C(0.17, 0.17, 0.03), DARK, 0, 0.015, 0);
          part(g, C(0.015, 0.015, 1.45), DARK, 0, 0.74, 0);
          const shade = part(g, C(0.12, 0.22, 0.26), WHITE, 0, 1.55, 0);
          shade.material.emissive = new THREE.Color("#FFC98A"); shade.material.emissiveIntensity = 0.35;   // 켜진 스탠드 갓
        },
        rug(g, w, d) { part(g, B(w, 0.012, d), "#B8A27E", 0, 0.006, 0); },
        coatRack(g) {
          part(g, C(0.2, 0.22, 0.04), DARK, 0, 0.02, 0);
          part(g, C(0.025, 0.025, 1.7), DARK, 0, 0.85, 0);
          part(g, B(0.36, 0.03, 0.03), DARK, 0, 1.62, 0);
          part(g, B(0.03, 0.03, 0.36), DARK, 0, 1.62, 0);
          part(g, B(0.34, 0.66, 0.14), "#2F4A6B", 0.12, 1.25, 0);
        },
        cabinet(g, w, h, d, color = WHITE) {
          part(g, B(w, h, d), color, 0, h / 2, 0);
          part(g, B(w - 0.06, 0.015, 0.01), METAL, 0, h * 0.5, d / 2 + 0.006);
        },
        bench(g, w, d, bag) {
          part(g, B(w, 0.06, d), WOOD, 0, 0.45, 0);
          for (const s of [-1, 1]) part(g, B(0.05, 0.42, d), WOOD, s * (w / 2 - 0.08), 0.21, 0);
          if (bag) { part(g, B(0.32, 0.38, 0.18), "#3E6B57", -w / 4, 0.67, 0, 0.2); part(g, B(0.2, 0.15, 0.05), "#3E6B57", -w / 4 + 0.02, 0.6, 0.1, 0.2); }
        },
        door(g) {
          part(g, B(1.1, 2.1, 0.08), DARK, 0, 1.05, 0);
          part(g, B(0.92, 2.0, 0.06), WOOD, 0, 1.0, 0.03);
          part(g, new THREE.SphereGeometry(0.04, 12, 8), METAL, 0.36, 1.0, 0.08);
        },
        sideTable(g) {
          make.table(g, 0.5, 0.5, 0.62);
          part(g, B(0.26, 0.05, 0.19), WHITE, 0, 0.645, 0);
          part(g, B(0.24, 0.02, 0.17), "#E2D8BE", 0.02, 0.68, 0.01, 0.2);
        },
        umbrellaStand(g) {
          part(g, C(0.12, 0.11, 0.45), DARK, 0, 0.225, 0);
          part(g, C(0.015, 0.015, 0.8), "#7A2E2E", 0.03, 0.55, 0.02, 0);
          part(g, C(0.015, 0.015, 0.75), "#2F4A6B", -0.04, 0.52, -0.02);
        },
        readingTable(g) {
          make.table(g, 1.4, 0.8, 0.74);
          part(g, B(0.24, 0.05, 0.32), WHITE, -0.35, 0.765, 0, 0.15);
          part(g, B(0.22, 0.03, 0.3), WHITE, -0.05, 0.755, 0.08, -0.1);
          part(g, B(0.42, 0.02, 0.28), "#8A3E3E", 0.15, 0.75, -0.1, 0.1);    // 펼친 책
          part(g, B(0.2, 0.025, 0.27), WHITE, 0.05, 0.762, -0.1, 0.1, 0, -0.05);
          part(g, B(0.2, 0.025, 0.27), WHITE, 0.25, 0.762, -0.08, 0.1, 0, 0.05);
        }
      };

      // 창문과 바닥에 떨어지는 햇빛, 스탠드 조명
      const glassMat = new THREE.MeshBasicMaterial({ color: "#CFE3F2" });
      const frameMat = new THREE.MeshStandardMaterial({ roughness: 0.82, metalness: 0,  color: "#F7F3EC" });
      const curtainMat = new THREE.MeshStandardMaterial({ roughness: 0.82, metalness: 0,  color: "#D9B48C" });
      const sunMat = new THREE.MeshBasicMaterial({ color: "#FFE2A8", transparent: true, opacity: 0.32, depthWrite: false });
      function windowAt(x, z, facing, w = 1.2) {                     // facing: 방 안쪽 방향(+1이면 +z)
        const g = new THREE.Group(); g.position.set(x, 0, z);
        const fz = facing * 0.056;
        const add = (geo, mat, px, py, pz) => { const m = new THREE.Mesh(geo, mat); m.position.set(px, py, pz); g.add(m); return m; };
        add(new THREE.BoxGeometry(w + 0.1, 0.8, 0.02), frameMat, 0, 1.3, fz);
        const gl = add(new THREE.PlaneGeometry(w - 0.04, 0.7), glassMat, 0, 1.3, fz + facing * 0.012);   // 유리는 방 안쪽에서만 보임(밖에서 보면 밤에 검은 판처럼 떠 보여서)
        if (facing < 0) gl.rotation.y = Math.PI;
        add(new THREE.BoxGeometry(0.04, 0.72, 0.02), frameMat, 0, 1.3, fz + facing * 0.02);
        add(new THREE.BoxGeometry(w + 0.18, 0.04, 0.08), frameMat, 0, 0.9, fz + facing * 0.03);   // 창턱
        for (const sx of [-1, 1]) add(new THREE.BoxGeometry(0.16, 1.05, 0.03), curtainMat, sx * (w / 2 + 0.12), 1.22, fz + facing * 0.05);   // 커튼
        add(new THREE.BoxGeometry(w + 0.6, 0.025, 0.025), frameMat, 0, 1.76, fz + facing * 0.06);   // 커튼봉
        const patch = add(new THREE.PlaneGeometry(w * 1.05, 1.1), sunMat, 0.35, 0.004, facing * 0.75);
        patch.rotation.x = -Math.PI / 2; patch.rotation.z = -0.25;
        g.traverse((m) => { if (m.isMesh) m.castShadow = false; });
        scene.add(g);
      }
      windowAt(-3.2, -4, 1, 1.0);     // About 책상 옆
      windowAt(4.3, -4, 1, 1.1);      // Contact
      windowAt(-3.0, 4, -1, 1.4);     // Hall
      windowAt(3.0, 4, -1, 1.4);
      const lamps = [];
      for (const [x, z] of [[-5.65, -3.6]]) {   // 스탠드와 협탁 위 따뜻한 불빛
        const l = new THREE.PointLight(0xFFC98A, 1.4, 3.0, 1.6); l.position.set(x, 1.45, z); scene.add(l); lamps.push(l);
      }

      // [id, 방, 이름(감지 클래스), 신뢰도, x, z, 회전, 만들기, 밟고 지나갈 수 있음]
      const H = Math.PI / 2;
      const SPEC = [
        // About: 서재
        ["desk", "about", "desk", 0.94, -4.4, -3.5, 0, (g) => make.desk(g)],
        ["ochair", "about", "chair", 0.91, -4.55, -2.75, Math.PI, (g) => make.officeChair(g)],
        ["lamp", "about", "lamp", 0.86, -5.65, -3.6, 0, (g) => make.floorLamp(g)],
        ["bin", "about", "trash bin", 0.72, -3.35, -3.62, 0, (g) => make.bin(g)],
        ["plant1", "about", "plant", 0.89, -2.4, -3.6, 0, (g) => make.plant(g)],
        ["shelf3", "about", "bookshelf", 0.90, -2.24, -1.7, -H, (g) => make.bookshelf(g, 1.0, 1.25, 0.32)],
        ["sofa", "about", "sofa", 0.95, -5.55, -0.9, H, (g) => make.sofa(g, 1.7, 0.8)],
        ["ctable", "about", "coffee table", 0.83, -4.35, -0.85, H, (g) => make.coffeeTable(g)],
        ["side1", "about", "side table", 0.76, -5.55, 0.3, 0, (g) => make.roundSide(g, true)],
        ["rug", "about", "rug", 0.78, -4.3, -0.85, 0, (g) => make.rug(g, 2.1, 1.5), true],
        ["achair2", "about", "armchair", 0.86, -2.7, 0.75, -H, (g) => make.sofa(g, 0.85, 0.8, "#6E7F6A", false)],
        ["plant4", "about", "plant", 0.87, -5.55, 1.1, 0, (g) => make.plant(g, 0.85)],
        ["art1", "about", "painting", 0.91, -5.93, -0.9, H, (g) => make.painting(g, 1.0, 0.62, "sea")],
        ["cat", "about", "cat", 0.93, -4.8, 0.0, -0.85, (g) => make.cat(g)],   // 소파와 테이블 사이(로봇 길을 막지 않는 자리)
        ["vase1", "about", "vase", 0.80, -4.35, -0.85, 0, (g) => { make.vase(g); g.children.forEach((c) => c.position.y += 0.42); }],

        // Papers: 도서관
        ["shelf1", "papers", "bookshelf", 0.97, 0, -3.78, 0, (g) => make.bookshelf(g, 2.8, 1.8, 0.38, true)],
        ["mushroom", "papers", "1st paper", 0.99, 0, -3.78, 0, (g) => make.paperBook(g, 2.8, 1.8, 0.38)],
        ["rtable", "papers", "table", 0.92, 0, -1.25, 0, (g) => make.readingTable(g)],
        ["globe", "papers", "globe", 0.81, 0.5, -1.37, 0, (g) => { g.position.y = 0; make.globe(g); g.children.forEach((c) => c.position.y += 0.74); }],
        ["chair1", "papers", "chair", 0.88, -0.4, -0.6, Math.PI, (g) => make.chair(g)],
        ["chair2", "papers", "chair", 0.90, 0.4, -0.6, Math.PI, (g) => make.chair(g)],
        ["board", "papers", "whiteboard", 0.95, 1.72, -2.85, -H, (g) => make.whiteboard(g)],
        ["printer", "papers", "printer", 0.86, 1.62, -0.75, -H, (g) => make.printer(g)],
        ["stool", "papers", "stool", 0.79, -1.55, 0.95, 0, (g) => make.stool(g)],
        ["armchair", "papers", "armchair", 0.84, 1.45, 0.75, -H, (g) => make.sofa(g, 0.9, 0.85, "#8C6D5A", false)],
        ["lamp2", "papers", "lamp", 0.83, 0.8, 1.22, 0, (g) => make.floorLamp(g)],
        ["rug2", "papers", "rug", 0.72, 0, -1.0, 0, (g) => make.rug(g, 2.3, 1.9), true],
        ["poster", "papers", "poster", 0.88, -1.93, -2.0, H, (g) => make.painting(g, 0.7, 0.95, "map")],
        ["plant5", "papers", "plant", 0.86, -1.6, -3.5, 0, (g) => make.plant(g, 0.95)],

        // Contact: 현관
        ["door", "contact", "door", 0.96, 5.94, -1.5, -H, (g) => make.door(g)],
        ["rack", "contact", "coat rack", 0.81, 5.5, -3.5, 0, (g) => make.coatRack(g)],
        ["shoes", "contact", "cabinet", 0.87, 5.7, 0.4, -H, (g) => make.cabinet(g, 1.0, 0.9, 0.45)],
        ["bench1", "contact", "bench", 0.90, 3.4, -3.65, 0, (g) => make.bench(g, 1.3, 0.4, true)],
        ["mail", "contact", "mail", 0.79, 2.55, -1.0, 0, (g) => make.sideTable(g)],
        ["mirror", "contact", "mirror", 0.83, 2.45, -2.6, H, (g) => make.mirror(g)],
        ["shoerack", "contact", "shoe rack", 0.85, 2.24, 0.75, H, (g) => make.shoeRack(g)],
        ["plant3", "contact", "plant", 0.88, 5.55, 1.15, 0, (g) => make.plant(g, 0.9)],
        ["mat", "contact", "doormat", 0.74, 5.45, -1.5, 0, (g) => make.rug(g, 0.7, 1.0), true],
        ["ftable", "contact", "round table", 0.88, 3.45, -0.15, 0, (g) => make.flowerTable(g)],
        ["rug3", "contact", "rug", 0.70, 4.1, -1.0, 0, (g) => make.rug(g, 1.8, 1.4), true],
        ["art2", "contact", "painting", 0.89, 2.95, -3.93, 0, (g) => make.painting(g, 0.55, 0.7, "blocks")],

        // Hall: 복도
        ["dock", "hall", "charging dock", 0.93, 0, 3.78, Math.PI, (g) => make.dock(g)],
        ["bench2", "hall", "bench", 0.89, -1.6, 3.72, 0, (g) => make.bench(g, 1.2, 0.4)],
        ["console", "hall", "console table", 0.84, -3.4, 3.8, 0, (g) => make.console(g)],
        ["plant2", "hall", "plant", 0.90, -5.55, 3.55, 0, (g) => make.plant(g, 1.15)],
        ["cab", "hall", "cabinet", 0.85, 2.8, 3.75, Math.PI, (g) => make.cabinet(g, 0.9, 0.8, 0.4, "#C9B79A")],
        ["bin2", "hall", "trash bin", 0.70, 4.3, 3.75, 0, (g) => make.bin(g)],
        ["umbrella", "hall", "umbrella stand", 0.77, 5.6, 3.65, 0, (g) => make.umbrellaStand(g)],
        ["runner", "hall", "rug", 0.71, -2.6, 2.75, 0, (g) => make.rug(g, 2.6, 0.8), true],
        ["runner2", "hall", "rug", 0.71, 2.6, 2.75, 0, (g) => make.rug(g, 2.6, 0.8), true],
        ["art3", "hall", "painting", 0.90, -0.55, 3.93, Math.PI, (g) => make.painting(g, 0.6, 0.45, "hills")],
        ["art4", "hall", "painting", 0.88, 1.2, 3.93, Math.PI, (g) => make.painting(g, 0.75, 0.5, "blocks")]
      ];
      const objects = SPEC.map(([id, room, cls, conf, x, z, ry, build, walkable]) => {
        const g = new THREE.Group();
        build(g);
        g.position.set(x, 0, z); g.rotation.y = ry;
        scene.add(g); g.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(g);
        const meshes = []; g.traverse((m) => m.isMesh && meshes.push(m));
        return { id, room, cls, conf, x, z, g, box, meshes, walkable: !!walkable, seen: false, t: 0 };
      });
      const byId = Object.fromEntries(objects.map((o) => [o.id, o]));

      // 메인 화면에도 '지금 카메라에 잡힌 물체'를 3D 박스와 라벨로 표시
      // 물체 종류마다 다른 색(같은 종류는 같은 색). 흰 글씨가 잘 읽히는 진한 색만 씀
      const PALETTE = ["#2D4BF0", "#D9480F", "#2B8A3E", "#C2255C", "#7048E8", "#0B7285", "#B8860B", "#E03131", "#1971C2", "#5C940D", "#AE3EC9", "#495057", "#D6336C", "#087F5B"];
      const clsColor = {};
      for (const o of objects) if (!(o.cls in clsColor)) clsColor[o.cls] = PALETTE[Object.keys(clsColor).length % PALETTE.length];
      clsColor["1st paper"] = "#E03131";
      for (const o of objects) {
        o.color = clsColor[o.cls];
        const detMat = new THREE.LineBasicMaterial({ color: o.color });
        const size = o.box.getSize(new THREE.Vector3()), c = o.box.getCenter(new THREE.Vector3());
        const box = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(size.x + 0.06, size.y + 0.04, size.z + 0.06)), detMat);
        box.position.copy(c); box.visible = false; box.renderOrder = 3;
        box.traverse((q) => q.layers.set(1));
        scene.add(box); o.det = box;
        o.top = new THREE.Vector3(o.box.min.x - 0.03, o.box.max.y + 0.02, o.box.max.z + 0.03);
      }

      const ROOMS = {
        about:   { name: "About",   landmark: "desk",   goal: [-4.4, -1.85], face: -H, node: [-4.0, -1.25] },
        papers:  { name: "Papers",  landmark: "shelf1", frame: true, goal: [0.0, -2.3],  face: -H, node: [0.0, -1.25] },
        contact: { name: "Contact", landmark: "ftable", goal: [5.1, -1.5],   face: Math.PI, node: [4.0, -1.25] },   // 현관 문 앞에서 방 안쪽을 바라봄
        hall:    { name: "Hall",                                                        node: [0.0, 2.75] }
      };
      const roomAt = (x, z) => z > 1.5 ? "hall" : x < -2 ? "about" : x < 2 ? "papers" : "contact";

      /* =========================================================
         3. 경로 계획 (A*)
         ========================================================= */
      const RES = 0.1, GW = 120, GH = 80, INFL = 0.3;
      const blocked = new Uint8Array(GW * GH), wallOnly = new Uint8Array(GW * GH);
      const ccx = (i) => -6 + (i + 0.5) * RES, ccz = (j) => -4 + (j + 0.5) * RES;
      const distSeg = (px, pz, w) => {
        const ex = w.x2 - w.x1, ez = w.z2 - w.z1;
        const t = Math.max(0, Math.min(1, ((px - w.x1) * ex + (pz - w.z1) * ez) / (ex * ex + ez * ez)));
        return Math.hypot(px - (w.x1 + t * ex), pz - (w.z1 + t * ez));
      };
      for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
        const px = ccx(i), pz = ccz(j);
        let b = walls.some((w) => distSeg(px, pz, w) < INFL);
        wallOnly[j * GW + i] = b ? 1 : 0;
        if (!b) b = objects.some((o) => !o.walkable && px > o.box.min.x - 0.28 && px < o.box.max.x + 0.28 && pz > o.box.min.z - 0.28 && pz < o.box.max.z + 0.28);
        blocked[j * GW + i] = b ? 1 : 0;
      }
      const cellOf = (x, z) => [Math.max(0, Math.min(GW - 1, Math.floor((x + 6) / RES))), Math.max(0, Math.min(GH - 1, Math.floor((z + 4) / RES)))];
      const isFree = (x, z) => { const [i, j] = cellOf(x, z); return !blocked[j * GW + i]; };
      function nearestFree(i, j) {
        for (let r = 0; r < 25; r++)
          for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) {
            const a = i + di, b = j + dj;
            if (a >= 0 && b >= 0 && a < GW && b < GH && !blocked[b * GW + a]) return [a, b];
          }
        return [i, j];
      }
      function los(a, b) {
        const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.05);
        for (let k = 1; k < n; k++) if (!isFree(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n)) return false;
        return true;
      }
      // 가구 때문에 길이 안 나오면 벽만 피하는 길로 다시 찾음(절대 벽을 뚫고 가지 않게)
      function plan(from, to) {
        const r = search(from, to, blocked);
        return r || search(from, to, wallOnly) || [from];
      }
      function search(from, to, blocked, losF = los) {
        const [si, sj] = nearestFree(...cellOf(...from)), [gi, gj] = nearestFree(...cellOf(...to));
        const N = GW * GH, g = new Float32Array(N).fill(Infinity), came = new Int32Array(N).fill(-1), done = new Uint8Array(N);
        const heap = [], hf = [];
        const push = (n, f) => {
          heap.push(n); hf.push(f); let k = heap.length - 1;
          while (k > 0) { const p = (k - 1) >> 1; if (hf[p] <= hf[k]) break; [heap[p], heap[k]] = [heap[k], heap[p]]; [hf[p], hf[k]] = [hf[k], hf[p]]; k = p; }
        };
        const pop = () => {
          const top = heap[0], ln = heap.pop(), lf = hf.pop();
          if (heap.length) {
            heap[0] = ln; hf[0] = lf; let k = 0;
            for (;;) { const l = 2 * k + 1, r = l + 1; let m = k;
              if (l < heap.length && hf[l] < hf[m]) m = l; if (r < heap.length && hf[r] < hf[m]) m = r;
              if (m === k) break; [heap[m], heap[k]] = [heap[k], heap[m]]; [hf[m], hf[k]] = [hf[k], hf[m]]; k = m; }
          }
          return top;
        };
        const s = sj * GW + si, goal = gj * GW + gi;
        const h = (i, j) => Math.hypot(i - gi, j - gj);
        g[s] = 0; push(s, h(si, sj));
        while (heap.length) {
          const n = pop(); if (done[n]) continue; done[n] = 1;
          if (n === goal) break;
          const i = n % GW, j = (n / GW) | 0;
          for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
            if (!di && !dj) continue;
            const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= GW || b >= GH) continue;
            const m = b * GW + a; if (blocked[m] || done[m]) continue;
            if (di && dj && (blocked[j * GW + a] || blocked[b * GW + i])) continue;
            const ng = g[n] + (di && dj ? 1.4142 : 1);
            if (ng < g[m]) { g[m] = ng; came[m] = n; push(m, ng + h(a, b)); }
          }
        }
        if (!done[goal]) return null;
        const cells = []; for (let n = goal; n !== -1; n = came[n]) cells.push([ccx(n % GW), ccz((n / GW) | 0)]);
        cells.reverse();
        const pts = [from, ...cells.slice(1, -1), to];
        const out = [pts[0]]; let i = 0;
        while (i < pts.length - 1) { let j = pts.length - 1; while (j > i + 1 && !losF(pts[i], pts[j])) j--; out.push(pts[j]); i = j; }
        return out;
      }

      /* =========================================================
         4. 로봇 (작은 휴머노이드: 다리·팔·머리 관절, 머리에 카메라)
         ========================================================= */
      const robot = new THREE.Group();
      const sigMat = new THREE.MeshStandardMaterial({ roughness: 0.82, metalness: 0,  color: SIG });
      const darkMat = new THREE.MeshStandardMaterial({ roughness: 0.82, metalness: 0,  color: INK });
      const lightMat = new THREE.MeshStandardMaterial({ roughness: 0.82, metalness: 0,  color: "#E9EAE4" });
      const HIP_Y = 0.42, LEG = 0.19, ARM = 0.14;
      const mesh = (geo, mat, x, y, z, parent) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m; };
      const joint = (x, y, z, parent) => { const j = new THREE.Group(); j.position.set(x, y, z); parent.add(j); return j; };
      const body = joint(0, 0, 0, robot);                              // 걸을 때 위아래·좌우로 흔들리는 몸
      mesh(B(0.11, 0.07, 0.17), darkMat, 0, HIP_Y + 0.02, 0, body);   // 골반
      const chest = joint(0, HIP_Y + 0.06, 0, body);
      mesh(B(0.13, 0.2, 0.2), lightMat, 0, 0.1, 0, chest);           // 몸통
      mesh(B(0.02, 0.09, 0.12), sigMat, 0.07, 0.12, 0, chest);       // 가슴 패널
      mesh(C(0.025, 0.025, 0.05, 12), darkMat, 0, 0.225, 0, chest);   // 목
      const headJ = joint(0, 0.28, 0, chest);
      mesh(B(0.13, 0.12, 0.15), lightMat, 0, 0, 0, headJ);           // 머리
      mesh(B(0.02, 0.05, 0.12), darkMat, 0.066, 0.01, 0, headJ);     // 바이저
      const lensM = mesh(C(0.025, 0.025, 0.03, 16), sigMat, 0.08, 0.01, 0, headJ); lensM.rotation.z = H;
      const legs = [], arms = [];
      for (const sz of [-1, 1]) {
        const hip = joint(0, HIP_Y, sz * 0.055, body);
        mesh(B(0.06, LEG, 0.06), darkMat, 0, -LEG / 2, 0, hip);
        const knee = joint(0, -LEG, 0, hip);
        mesh(B(0.055, LEG, 0.055), lightMat, 0, -LEG / 2, 0, knee);
        const ankle = joint(0, -LEG, 0, knee);
        mesh(B(0.12, 0.035, 0.065), darkMat, 0.02, -0.02, 0, ankle);
        legs.push({ hip, knee, ankle });
        const sh = joint(0, 0.18, sz * 0.125, chest);
        mesh(B(0.045, ARM, 0.045), lightMat, 0, -ARM / 2, 0, sh);
        const el = joint(0, -ARM, 0, sh);
        mesh(B(0.04, 0.12, 0.04), darkMat, 0, -0.06, 0, el);
        sh.rotation.x = sz * 0.08;
        arms.push({ sh, el, sz });
      }
      robot.traverse((m) => { if (m.isMesh) m.castShadow = true; });
      toOverlay(robot);
      robot.traverse((c) => c.layers.enable(3));                    // 3인칭 소개 화면에서만 쓰는 층
      scene.add(robot);
      // 걸음새: 이동 거리와 제자리 회전에 맞춰 위상을 돌리고, 관절 각도를 계산
      const gait = { p: 0, w: 0, bob: 0, wave: 0, t: 0 };
      function pose() {
        const p = gait.p, w = gait.w, sp = Math.sin(p), cp = Math.cos(p);
        legs.forEach((L, i) => {
          const s = i ? -1 : 1, ph = s * sp, swing = Math.max(0, s * cp);
          L.hip.rotation.z = w * (0.42 * ph + 0.12 * swing);
          L.knee.rotation.z = -w * 0.75 * swing;
          L.ankle.rotation.z = w * (0.35 * swing - 0.15 * ph);
        });
        arms.forEach((A, i) => {
          const s = i ? 1 : -1;
          A.sh.rotation.z = w * 0.4 * s * sp;
          A.el.rotation.z = 0.25 + w * 0.2;
          A.sh.rotation.x = A.sz * 0.08;
          A.el.rotation.x = 0;
          if (i === 1 && gait.wave > 0) {                               // 처음 소개할 때 오른팔로 손 흔들기
            const k = gait.wave;
            A.sh.rotation.x = A.sz * (0.08 - 2.6 * k);
            A.sh.rotation.z = 0;
            A.el.rotation.z = 0;
            A.el.rotation.x = -A.sz * k * (0.5 + 0.45 * Math.sin(gait.t * 9));
          }
        });
        gait.bob = w * 0.014 * (Math.abs(cp) - 0.6);
        body.position.y = gait.bob - w * 0.01;
        body.position.z = w * 0.012 * sp;
        chest.rotation.x = -w * 0.04 * sp;
        chest.rotation.z = -w * 0.05;                                   // 걸을 때 살짝 앞으로 기울임
        headJ.rotation.x = w * 0.04 * sp;                               // 머리는 흔들림을 덜어 줌
      }
      pose();

      const eye = new THREE.PerspectiveCamera(62, 1.6, 0.05, 30);   // 로봇 카메라
      eye.layers.enable(2);
      // 시작할 때 로봇 카메라 칸에서 로봇을 3인칭으로 한 바퀴 돌며 보여 줌
      const orbitCam = new THREE.PerspectiveCamera(50, 1.6, 0.05, 30);
      orbitCam.layers.mask = eye.layers.mask; orbitCam.layers.enable(3);
      const ORBIT = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 5.5;    // 초
      const orbiting = () => !introDone && time < ORBIT;
      let orbitR = 0;
      const FLY = 1.4;                                                  // 마지막에 머리 뒤로 날아 들어가는 시간
      const ease = (u) => u * u * (3 - 2 * u);
      const _p = new THREE.Vector3(), _t = new THREE.Vector3(), _ep = new THREE.Vector3(), _et = new THREE.Vector3();
      function placeOrbit() {
        const T = ORBIT - FLY;
        const e = ease(Math.min(1, time / T));
        const a = state.h + 0.35 + e * (Math.PI * 3 - 0.35);           // 앞쪽에서 시작해 한 바퀴 돌고 로봇 등 뒤에서 끝남
        const want = Math.min(1.9 - 0.5 * e, wallHit(Math.cos(a), Math.sin(a)) - 0.2);   // 벽 밖으로 나가지 않게
        orbitR = orbitR ? orbitR + (want - orbitR) * 0.15 : want;
        const r = Math.max(0.6, orbitR);
        _p.set(state.x + Math.cos(a) * r, 0.9 - 0.15 * Math.sin(e * Math.PI), state.z + Math.sin(a) * r);
        _t.set(state.x, 0.55, state.z);
        let fov = THREE.MathUtils.clamp(THREE.MathUtils.radToDeg(2 * Math.atan(0.7 / r)), 55, 95);   // 가까우면 넓게 봐서 몸 전체가 들어오게
        const f = ease(THREE.MathUtils.clamp((time - T) / FLY, 0, 1));
        if (f > 0) {                                                     // 등 뒤에서 머리 속 카메라 자리로 이어 붙임
          _ep.set(state.x + Math.cos(state.h) * 0.1, 0.76 + gait.bob, state.z + Math.sin(state.h) * 0.1);
          _et.set(state.x + Math.cos(state.h) * 2, 0.6, state.z + Math.sin(state.h) * 2);
          _p.lerp(_ep, f); _t.lerp(_et, f);
          fov += (62 - fov) * f;
        }
        const inHead = Math.hypot(_p.x - state.x, _p.y - 0.72, _p.z - state.z) < 0.32;
        if (inHead) orbitCam.layers.disable(3); else orbitCam.layers.enable(3);   // 머리 속으로 들어가면 로봇 몸은 안 보이게
        orbitCam.fov = fov; orbitCam.aspect = eye.aspect; orbitCam.updateProjectionMatrix();
        orbitCam.position.copy(_p); orbitCam.lookAt(_t);
      }
      let FOV_H = 2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(31)) * 1.6);
      const RANGE = 5.2;

      // 바닥에 그려지는 카메라 시야
      const FAN = 36;
      const fanPos = new Float32Array((FAN + 1) * 3 + 3);
      const fanGeo = new THREE.BufferGeometry();
      fanGeo.setAttribute("position", new THREE.BufferAttribute(fanPos, 3));
      const idx = []; for (let k = 0; k < FAN; k++) idx.push(0, k + 1, k + 2);
      fanGeo.setIndex(idx);
      const fan = new THREE.Mesh(fanGeo, new THREE.MeshBasicMaterial({ color: SIG, transparent: true, opacity: 0.13, depthWrite: false, side: THREE.DoubleSide }));
      fan.renderOrder = 1;
      toOverlay(fan); scene.add(fan);

      const pathLine = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineDashedMaterial({ color: SIG, dashSize: 0.12, gapSize: 0.09 }));
      toOverlay(pathLine); scene.add(pathLine);

      /* =========================================================
         5. 메모리 그래프: 물체 노드 · 장소 노드 · 관계 엣지
         ========================================================= */
      const ROOM_Y = 1.25, objY = (o) => o.box.max.y + 0.35;
      const graph = new THREE.Group(); scene.add(graph);
      const nodes = {};               // id → { mesh, born, kind }
      const pulses = [];              // 메모리에 새로 기록될 때 미니맵에 퍼지는 원
      const links = new Set();        // "a|b"
      const roomNodeEls = {};
      document.querySelectorAll(".node").forEach((el) => { roomNodeEls[el.dataset.node] = el; });
      const nodeGeoS = new THREE.SphereGeometry(0.06, 16, 12), nodeGeoL = new THREE.SphereGeometry(0.12, 20, 14);
      const nodePos = (id) => nodes[id].pos;

      function addNode(id, kind, pos, born) {
        if (nodes[id]) return false;
        const mesh = new THREE.Mesh(kind === "room" ? nodeGeoL : nodeGeoS, new THREE.MeshBasicMaterial({ color: SIG.clone() }));
        mesh.position.copy(pos);
        graph.add(mesh); toOverlay(mesh);
        nodes[id] = { mesh, born, kind, pos };
        if (born > 0) pulses.push({ x: pos.x, z: pos.z, born, big: kind === "room" });
        return true;
      }
      function addLink(a, b) {
        const k = a < b ? a + "|" + b : b + "|" + a;
        if (links.has(k)) return false;
        links.add(k); return true;
      }
      function ensureRoom(r, born) {
        const p = ROOMS[r].node;
        if (addNode("room:" + r, "room", new THREE.Vector3(p[0], ROOM_Y, p[1]), born)) {
          roomNodeEls[r].classList.add("on");
          graphDirty = true;
        }
      }
      // RGB 한 장으로 보는 위치 추정: 카메라에서 멀수록, 특히 깊이(시선) 방향으로 오차가 큼
      const gauss = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.2832 * v); };
      function measure(o) {
        const dx = o.x - state.x, dz = o.z - state.z, d = Math.max(0.5, Math.hypot(dx, dz));
        const ux = dx / d, uz = dz / d, sd = 0.16 + 0.12 * d, sl = 0.06 + 0.02 * d;
        const along = gauss() * sd, lat = gauss() * sl;
        const cl = (v, m) => Math.max(-m, Math.min(m, v));
        return { x: cl(o.x + ux * along - uz * lat, 5.85), z: cl(o.z + uz * along + ux * lat, 3.85), s: Math.hypot(sd, sl) };
      }
      // 새로 볼 때마다 분산 가중 평균으로 위치를 갱신 → 점점 정확한 자리로 이동
      function refine(o) {
        const m = measure(o), vm = m.s * m.s, ve = o.sig * o.sig;
        o.ex = (o.ex / ve + m.x / vm) / (1 / ve + 1 / vm);
        o.ez = (o.ez / ve + m.z / vm) / (1 / ve + 1 / vm);
        o.sig = Math.sqrt(1 / (1 / ve + 1 / vm));
        o.n++;
        nodes[o.id].pos.set(o.ex, objY(o), o.ez);
        placeRoom(o.room);
      }
      function placeRoom(r) {}                              // 장소 노드는 방 중앙에 고정 (물체만 위치가 갱신됨)
      function observe(o, born) {
        if (o.seen) return;
        o.seen = true;
        const m = measure(o);
        o.ex = m.x; o.ez = m.z; o.sig = m.s; o.n = 1; o.lastObs = born;
        ensureRoom(o.room, born);
        addNode(o.id, "obj", new THREE.Vector3(o.ex, objY(o), o.ez), born);
        placeRoom(o.room);
        addLink(o.id, "room:" + o.room);
        // 같은 방 안에서 가까운 물체끼리 '옆에 있음' 관계
        for (const p of objects) if (p !== o && p.seen && p.room === o.room && Math.hypot(p.x - o.x, p.z - o.z) < 1.5) addLink(o.id, p.id);
        graphDirty = true; memDirty = true;
      }

      const edgeMat = new THREE.LineBasicMaterial({ color: INK, transparent: true, opacity: 0.3 });
      const dropMat = new THREE.LineDashedMaterial({ color: INK, transparent: true, opacity: 0.25, dashSize: 0.06, gapSize: 0.06 });
      let edges = null, drops = null, graphDirty = false, memDirty = false;
      function rebuildGraph() {
        const e = [];
        for (const k of links) {
          const [a, b] = k.split("|");
          if (!nodes[a] || !nodes[b]) continue;
          e.push(nodes[a].mesh.position.clone(), nodes[b].mesh.position.clone());
        }
        const d = [];
        for (const o of objects) if (o.seen) d.push(nodes[o.id].mesh.position.clone(), new THREE.Vector3(o.x, o.box.max.y + 0.03, o.z));
        if (edges) { graph.remove(edges); edges.geometry.dispose(); }
        if (drops) { graph.remove(drops); drops.geometry.dispose(); }
        edges = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(e), edgeMat);
        drops = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(d), dropMat);
        drops.computeLineDistances();
        toOverlay(edges); toOverlay(drops);
        graph.add(edges, drops);
        graphDirty = false;
      }

      /* =========================================================
         6. 시야 판정: 카메라 화각 안 + 벽에 안 가림
         ========================================================= */
      // 벽 두께와 문틀을 고려해서, 시선 판정용 벽은 양 끝을 15cm씩 늘림 (문틀을 스치는 시선은 막힘)
      const sightWalls = walls.map((w) => {
        const L = Math.hypot(w.x2 - w.x1, w.z2 - w.z1), ux = (w.x2 - w.x1) / L, uz = (w.z2 - w.z1) / L, e = 0.15;
        return { x1: w.x1 - ux * e, z1: w.z1 - uz * e, x2: w.x2 + ux * e, z2: w.z2 + uz * e };
      });
      function blockedByWall(ax, az, bx, bz) {
        const dx = bx - ax, dz = bz - az;
        for (const w of sightWalls) {
          const ex = w.x2 - w.x1, ez = w.z2 - w.z1, den = dx * ez - dz * ex;
          if (Math.abs(den) < 1e-9) continue;
          const fx = w.x1 - ax, fz = w.z1 - az;
          const t = (fx * ez - fz * ex) / den, u = (fx * dz - fz * dx) / den;
          if (t > 0.001 && t < 0.999 && u >= -0.001 && u <= 1.001) return true;
        }
        return false;
      }
      function inView(px, pz) {
        const dx = px - state.x, dz = pz - state.z, d = Math.hypot(dx, dz);
        if (d > RANGE || d < 0.1) return false;
        let a = Math.atan2(dz, dx) - state.h; a = Math.atan2(Math.sin(a), Math.cos(a));
        if (Math.abs(a) > FOV_H / 2) return false;
        return !blockedByWall(state.x, state.z, px, pz);
      }
      // 실제 로봇 카메라 화면(시야 사각뿔) 안에 들어오고, 벽에 가리지 않은 물체만 '보임'
      const frustum = new THREE.Frustum(), pv = new THREE.Matrix4();
      let poseKey = "";
      function updateEye() {
        const key = state.x.toFixed(3) + "," + state.z.toFixed(3) + "," + state.h.toFixed(4) + "," + eye.aspect.toFixed(3) + "," + state.look.toFixed(3) + "," + gait.bob.toFixed(4);
        if (key === poseKey) return;
        poseKey = key;
        const fov = 62 + (state.focusFov - 62) * state.look;          // 도착하면 랜드마크가 화면에 꽉 차게 화각·각도를 맞춤
        if (Math.abs(eye.fov - fov) > 1e-3) { eye.fov = fov; eye.updateProjectionMatrix(); }
        FOV_H = 2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(eye.fov / 2)) * eye.aspect);
        eye.position.set(state.x + Math.cos(state.h) * 0.1, 0.76 + gait.bob, state.z + Math.sin(state.h) * 0.1);
        eye.lookAt(state.x + Math.cos(state.h) * 2, 0.6 + (state.focusY - 0.6) * state.look, state.z + Math.sin(state.h) * 2);
        eye.updateMatrixWorld();
        pv.multiplyMatrices(eye.projectionMatrix, eye.matrixWorldInverse);
        frustum.setFromProjectionMatrix(pv);
      }
      /* 보임 판정 = 로봇 카메라 화면을 실제로 그려 보고, 화면에 일정 픽셀 이상 찍힌 물체만.
         물체마다 고유 색으로 칠한 장면(벽·바닥은 검정)을 작은 화면에 렌더링해서 픽셀을 셈 */
      const ID_W = 120, ID_H = 90, MIN_PX = 10;
      const idRT = new THREE.WebGLRenderTarget(ID_W, ID_H);
      const idScene = new THREE.Scene(); idScene.background = new THREE.Color(0x000000);
      const idBlack = new THREE.MeshBasicMaterial({ color: 0x000000 });
      objects.forEach((o, i) => {
        const mat = new THREE.MeshBasicMaterial();
        mat.color.setRGB(((i + 1) & 255) / 255, (((i + 1) >> 8) & 255) / 255, 0, THREE.LinearSRGBColorSpace);
        o.g.traverse((m) => {
          if (!m.isMesh) return;
          const c = new THREE.Mesh(m.geometry, mat);
          c.matrixAutoUpdate = false; c.matrix.copy(m.matrixWorld);
          idScene.add(c); (o.idc ||= []).push([c, m]);        // 움직이는 물체(고양이)는 나중에 위치를 다시 맞춤
        });
      });
      for (const w of walls) {
        const L = Math.hypot(w.x2 - w.x1, w.z2 - w.z1);
        const m = new THREE.Mesh(new THREE.BoxGeometry(L + 0.1, 2.4, 0.1), idBlack);
        m.position.set((w.x1 + w.x2) / 2, 1.2, (w.z1 + w.z2) / 2);
        m.rotation.y = -Math.atan2(w.z2 - w.z1, w.x2 - w.x1);
        idScene.add(m);
      }
      { const f = new THREE.Mesh(new THREE.PlaneGeometry(12, 8), idBlack); f.rotation.x = -Math.PI / 2; idScene.add(f); }
      const idBuf = new Uint8Array(ID_W * ID_H * 4), idCount = new Uint16Array(objects.length + 1);
      let catTrack = null, catTrackLost = false, catMoving = false; const follow = { path: [], at: -9 };               // 걷는 노벨이 위치(로봇이 따라봄), 움직이는 중인지
      let idSeen = new Set(), idKey = "", idAt = -1;
      function idPass(force) {
        updateEye();
        const now = performance.now();
        if (!force && ((poseKey === idKey && !catMoving) || now - idAt < 90)) return;
        idKey = poseKey; idAt = now;
        const prev = renderer.getRenderTarget();
        renderer.setRenderTarget(idRT);
        renderer.render(idScene, eye);
        renderer.setRenderTarget(prev);
        if (!force && renderer.readRenderTargetPixelsAsync) {          // 기다리지 않고 읽음: 결과는 한 박자 늦게 반영(화면이 멈추지 않음)
          if (idPending) return; idPending = true;
          renderer.readRenderTargetPixelsAsync(idRT, 0, 0, ID_W, ID_H, idBuf).then(() => { idPending = false; idCount_(); }, () => { idPending = false; });
          return;
        }
        renderer.readRenderTargetPixels(idRT, 0, 0, ID_W, ID_H, idBuf);
        idCount_();
      }
      let idPending = false;
      function idCount_() {
        idCount.fill(0);
        for (let i = 0; i < idBuf.length; i += 4) { const id = idBuf[i] + (idBuf[i + 1] << 8); if (id) idCount[id]++; }
        idSeen = new Set();
        objects.forEach((o, i) => {
          if (idCount[i + 1] >= MIN_PX && Math.hypot(o.x - state.x, o.z - state.z) < RANGE) idSeen.add(o);
        });
      }
      function visible(o) { return idSeen.has(o); }
      function wallHit(dx, dz) {
        let best = RANGE;
        for (const w of walls) {
          const ex = w.x2 - w.x1, ez = w.z2 - w.z1, den = dx * ez - dz * ex;
          if (Math.abs(den) < 1e-9) continue;
          const fx = w.x1 - state.x, fz = w.z1 - state.z;
          const t = (fx * ez - fz * ex) / den, u = (fx * dz - fz * dx) / den;
          if (t > 0 && t < best && u >= 0 && u <= 1) best = t;
        }
        return best;
      }

      /* =========================================================
         7. 움직임: 먼저 돌고 → 가속해서 가고 → 감속해서 멈추고 → 목표를 바라봄
         ========================================================= */
      const state = { x: 0, z: 3.0, h: H, v: 0, path: [], target: null, face: null, wait: 0, spin: 0, vtrip: 3, acc: 7, look: 0, focus: 0, focusY: 0.6, focusFov: 62 };
      const TURN = 2.6;                                   // 몸 돌리는 속도(천천히: 화면이 덜 끊겨 보임)
      let perceiving = false, slowTrip = false;          // 처음 2초는 아무것도 기억하지 않음
      const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

      function setPath(p, target) {
        state.path = p.slice(1); state.target = target; state.v = 0; state.spin = 0;
        let L = 0; for (let i = 1; i < p.length; i++) L += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
        state.vtrip = 1.1; state.acc = 1.6;               // 항상 같은 속도로 천천히
        slowTrip = false;
        state.face = target && ROOMS[target] ? ROOMS[target].face : null;
        const g = new THREE.BufferGeometry().setFromPoints(p.map(([x, z]) => new THREE.Vector3(x, 0.02, z)));
        pathLine.geometry.dispose(); pathLine.geometry = g; pathLine.computeLineDistances(); pathLine.visible = true;
        if (reduce) {                       // 움직임 줄이기: 경로를 따라가며 즉시 관찰하고 도착
          let prev = p[0];
          for (const q of p.slice(1)) {
            const n = Math.ceil(Math.hypot(q[0] - prev[0], q[1] - prev[1]) / 0.3);
            for (let k = 1; k <= n; k++) {
              state.x = prev[0] + (q[0] - prev[0]) * k / n; state.z = prev[1] + (q[1] - prev[1]) * k / n;
              state.h = Math.atan2(q[1] - prev[1], q[0] - prev[0]);
              idPass(true); objects.forEach((o) => visible(o) && observe(o, -10));
            }
            prev = q;
          }
          if (state.face != null) state.h = state.face;
          idPass(true); objects.forEach((o) => visible(o) && observe(o, -10));
          state.path = []; state.face = null; arrive();
        }
      }
      function arrive() {
        pathLine.visible = false;
        const t = state.target; state.target = null;
        if (t === "hunt") { huntArrive(); save(); return; }
        const askO = t && t.startsWith("obj:") ? byId[t.slice(4)] : null;
        if (askO || (t && ROOMS[t] && ROOMS[t].frame)) {
          // 도착한 물체(Papers면 책장, 질문이면 그 물체)가 화면에 꽉 차도록 화각과 고개 각도를 정함
          const bx = new THREE.Box3().setFromObject(askO ? askO.g : byId[ROOMS[t].landmark].g), c = bx.getCenter(new THREE.Vector3()), sz = bx.getSize(new THREE.Vector3());
          const ex = state.x + Math.cos(state.h) * 0.1, ez = state.z + Math.sin(state.h) * 0.1;
          const dist = Math.max(0.5, Math.hypot(Math.max(bx.min.x - ex, 0, ex - bx.max.x), Math.max(bx.min.z - ez, 0, ez - bx.max.z)));
          const aimY = THREE.MathUtils.clamp(c.y, 0.35, 1.2);
          const halfV = Math.atan((Math.max(bx.max.y - aimY, aimY - bx.min.y) + 0.1) / dist);
          const halfW = Math.atan((Math.max(sz.x, sz.z) / 2 + 0.1) / dist / eye.aspect);
          state.focusY = 0.76 + (aimY - 0.76) * 1.9 / dist;
          state.focusFov = THREE.MathUtils.clamp(THREE.MathUtils.radToDeg(2 * Math.max(halfV, halfW)) * (askO ? 1.35 : 1), askO ? 30 : 45, 80);
          state.focus = 1;
        }
        if (askO) { askDone(askO); save(); return; }
        if (t && ROOMS[t]) {
          say(`At ${ROOMS[t].name}: found the ${byId[ROOMS[t].landmark].cls}.`);
        }
        save();
      }
      let askFocus = null;
      window.goTo = (id) => {
        askFocus = null; hunt.on = false;
        history.replaceState(null, "", "#" + id);
        state.focus = 0;
        const r = ROOMS[id];
        say(nodes["room:" + id] ? `Heading to ${r.name} (remembered).` : `Looking for ${r.name}…`);
        if (Math.hypot(r.goal[0] - state.x, r.goal[1] - state.z) < 0.2) {
          state.path = []; state.target = id; state.face = r.face; state.wait = 0; state.spin = 0;
          if (reduce) { state.h = r.face; state.face = null; arrive(); }
          return;
        }
        setPath(plan([state.x, state.z], r.goal), id);
      };

      function remaining() {
        let d = 0, px = state.x, pz = state.z;
        for (const [x, z] of state.path) { d += Math.hypot(x - px, z - pz); px = x; pz = z; }
        return d;
      }
      let lastRoom = roomAt(state.x, state.z);
      const trail = [], trailT = []; let travelled = 0;
      function step(dt) {
        const px0 = state.x, pz0 = state.z, ph0 = state.h;
        stepMove(dt);
        const dist = Math.hypot(state.x - px0, state.z - pz0), turn = Math.abs(wrap(state.h - ph0));
        gait.p = (gait.p + dist / 0.42 * 6.2832 + turn * 1.6) % 62.832;   // 걸음 하나 ≈ 21cm, 제자리 회전도 발을 디딤
        const target = Math.min(1, dist / Math.max(dt, 1e-3) / 0.5 + (turn > 1e-4 ? 0.55 : 0));
        gait.w += (target - gait.w) * Math.min(1, dt * 6);
        if (gait.w < 0.02 && target === 0) {                            // 멈추면 다리를 모으며 선 자세로
          gait.p += (Math.round(gait.p / Math.PI) * Math.PI - gait.p) * Math.min(1, dt * 8);
        }
        gait.t += dt;
        if (time >= ORBIT && window.__startLook) window.__startLook();
        gait.wave += ((orbiting() && time > 1.0 && time < ORBIT - FLY - 0.2 ? 1 : 0) - gait.wave) * Math.min(1, dt * 5);
        pose();
      }
      // 로봇이 노벨이를 피함(고양이는 로봇을 신경 쓰지 않음)
      const dodge = { at: -9, cap: Infinity, pass: -9 };
      // 노벨이 주변을 잠깐 막고 돌아가는(앞지르는) 길 찾기. 노벨이가 가는 쪽 앞도 조금 더 막음
      function passCat(c, r) {
        const goal = state.path[state.path.length - 1], ch = -c.g.rotation.y, tmp = [];
        const ox = c.x + Math.cos(ch) * 0.15, oz = c.z + Math.sin(ch) * 0.15, [ci, cj] = cellOf(ox, oz), R = Math.ceil(r / RES) + 1;
        for (let dj = -R; dj <= R; dj++) for (let di = -R; di <= R; di++) {
          const a = ci + di, b = cj + dj, k = b * GW + a;
          if (a < 0 || b < 0 || a >= GW || b >= GH || blocked[k] || Math.hypot(di, dj) * RES > r) continue;
          if (Math.hypot(ccx(a) - state.x, ccz(b) - state.z) < 0.25) continue;   // 로봇이 서 있는 칸은 막지 않음
          blocked[k] = 1; tmp.push(k);
        }
        const np = search([state.x, state.z], goal, blocked);
        for (const k of tmp) blocked[k] = 0;
        if (!np) return false;
        let L = 0; for (let i = 1; i < np.length; i++) L += Math.hypot(np[i][0] - np[i - 1][0], np[i][1] - np[i - 1][1]);
        if (L > remaining() + 2.5) return false;                // 너무 멀리 돌아가야 하면 포기
        state.path = np.slice(1); return true;
      }
      function catInWay(dt) {
        dodge.cap = Infinity;
        const c = byId.cat; if (!c || !c.g.userData.cat.walk.visible) return false;   // 자는 노벨이는 길 지도에 이미 막혀 있음
        const cx = c.x - state.x, cz = c.z - state.z, cd = Math.hypot(cx, cz);
        const ahead = (cx * Math.cos(state.h) + cz * Math.sin(state.h)) > 0;
        const same = Math.cos(-c.g.rotation.y - state.h) > 0.3;   // 노벨이가 로봇과 같은 쪽으로 걸어가는 중
        let px = state.x, pz = state.z, along = 0, hit = false;  // 앞으로 2m 안의 길이 노벨이 0.5m 안을 지나는지
        for (const [x, z] of state.path) {
          const n = Math.ceil(Math.hypot(x - px, z - pz) / 0.1);
          for (let k = 1; k <= n && along < 2; k++) { const qx = px + (x - px) * k / n, qz = pz + (z - pz) * k / n; along += Math.hypot(x - px, z - pz) / n; if (Math.hypot(qx - c.x, qz - c.z) < 0.5) hit = true; }
          px = x; pz = z; if (along >= 2) break;
        }
        if (!hit) return false;
        if (time - dodge.at >= 0.4) {                          // 옆으로 비켜서 앞질러 감 (넉넉하게 → 좁게 순서로 시도)
          dodge.at = time;
          if (passCat(c, 0.5) || passCat(c, 0.38)) { dodge.pass = time; return false; }
          dodge.pass = -9;
        }
        if (time - dodge.pass < 0.6) return false;             // 비켜 가는 길 위: 속도 줄이지 않고 그대로 앞지름
        if (same && ahead) {                                   // 앞지를 틈이 없으면 멈추지 않고 노벨이 속도로 뒤따름
          dodge.cap = cd > 0.9 ? 0.6 : cd > 0.6 ? 0.3 : 0;
          return cd < 0.45;
        }
        return cd < (ahead ? 1.0 : 0.65);                      // 가로질러 가는 노벨이: 지나갈 때까지 잠깐 기다림
      }
      function stepMove(dt) {
        state.look += (state.focus - state.look) * Math.min(1, dt * 2.2);
        if (Math.abs(state.focus - state.look) < 0.002) state.look = state.focus;
        if (state.spin > 0) {                               // 처음: 제자리에서 한 바퀴 둘러보기
          const prog = 1 - state.spin / (state.spinAll || Math.PI * 2);   // 천천히 출발해서 천천히 멈춤
          const s = Math.min(state.spin, dt * Math.max(0.2, 1.2 * Math.sin(Math.PI * prog)));
          state.h = wrap(state.h + s); state.spin -= s;
          if (state.spin <= 0) { if (hunt.on && hunt.phase === "scan") huntScanDone(); else { say("Ready."); if (window.__afterIntro) window.__afterIntro(); } }
        } else if (state.path.length && catInWay(dt)) {     // 노벨이가 바로 앞을 지나가는 중: 멈춰서 기다림
          state.v = 0;
        } else if (state.path.length) {
          const [tx, tz] = state.path[0];
          const dx = tx - state.x, dz = tz - state.z, d = Math.hypot(dx, dz);
          const diff = wrap(Math.atan2(dz, dx) - state.h);
          if (Math.abs(diff) > 0.3 && state.v < 0.05) {     // 멈춘 상태에서 먼저 방향 맞추기
            state.v = 0;
            state.h = wrap(state.h + Math.sign(diff) * Math.min(Math.abs(diff), TURN * dt * Math.min(1, Math.abs(diff) * 2 + 0.3)));
          } else {
            state.h = wrap(state.h + diff * Math.min(1, dt * 9));
            const vmax = Math.min(state.vtrip, dodge.cap, Math.sqrt(2 * state.acc * Math.max(remaining(), 0)) + 0.05);
            const corner = state.path.length > 1 ? Math.max(0.6, Math.cos(diff)) : 1;
            state.v = Math.min(vmax * corner, state.v + state.acc * dt);
            const mv = Math.min(d, state.v * dt);
            if (d > 1e-5) { state.x += dx / d * mv; state.z += dz / d * mv; }
            if (d - mv < 0.01) {
              state.path.shift();
              if (!state.path.length) { state.v = 0; if (state.face == null) state.wait = 0.25; }
            }
          }
        } else if (state.face != null) {                     // 도착 후 목표 물체 바라보기
          const diff = wrap(state.face - state.h);
          state.h = wrap(state.h + Math.sign(diff) * Math.min(Math.abs(diff), TURN * dt * Math.min(1, Math.abs(diff) * 2 + 0.3)));
          if (Math.abs(diff) < 0.01) { state.face = null; state.wait = 0.3; }
        } else if (state.wait > 0) {                          // 잠깐 보고 나서 내용 열기
          state.wait -= dt;
          if (state.wait <= 0 && state.target) arrive();
        } else if (catTrack) {                                // 노벨이가 걸어가면 일정 거리를 두고 따라가며 바라봄(트래킹)
          const [cx, cz] = catTrack, dc = Math.hypot(cx - state.x, cz - state.z);
          if (catTrackLost) {                                 // 안 보임: 마지막으로 본 자리까지 직접 가서(모퉁이 돌아) 노벨이가 가던 쪽을 봄
            if (time - follow.at > 0.8 && (!follow.path.length || follow.lostAt !== cx + cz)) { follow.at = time; follow.lostAt = cx + cz; follow.path = dc > 0.3 ? plan([state.x, state.z], [cx, cz]).slice(1) : []; }
          } else if (dc > 1.9 && time - follow.at > 0.8) {    // 멀어지면 노벨이 쪽 1.4m 지점까지 길을 다시 찾음
            follow.at = time;
            const gx = cx + (state.x - cx) / dc * 1.4, gz = cz + (state.z - cz) / dc * 1.4;
            follow.path = plan([state.x, state.z], [gx, gz]).slice(1);
          }
          let aim = catTrackLost && dc < 0.5 ? catTrack[2] : Math.atan2(cz - state.z, cx - state.x), go = false;
          if (follow.path.length && (catTrackLost || dc > 1.3)) {
            const [fx, fz] = follow.path[0];
            if (Math.hypot(fx - state.x, fz - state.z) < 0.1) follow.path.shift();
            else { aim = Math.atan2(fz - state.z, fx - state.x); go = true; }
          } else follow.path = [];
          const diff = wrap(aim - state.h);
          state.h = wrap(state.h + Math.sign(diff) * Math.min(Math.abs(diff), dt * 1.6 * Math.min(1, Math.abs(diff) * 3)));
          if (go && Math.abs(diff) < 0.5) {
            const [fx, fz] = follow.path[0], d = Math.hypot(fx - state.x, fz - state.z), mv = Math.min(d, (catTrackLost ? 0.8 : 0.5) * dt);
            state.x += (fx - state.x) / d * mv; state.z += (fz - state.z) / d * mv;
          }
        } else if (follow.path.length) follow.path = [];
        const lt = trail[trail.length - 1];
        const moved = lt ? Math.hypot(state.x - lt[0], state.z - lt[1]) : 1;
        if (moved > 0.15) {                                    // 지나간 길을 공간 메모리에 기록
          if (lt) travelled += moved;
          trail.push([+state.x.toFixed(2), +state.z.toFixed(2)]); trailT.push(time);
          if (trail.length > 900) { trail.shift(); trailT.shift(); }
          memDirty = true;
        }
        const r = roomAt(state.x, state.z);
        if (r !== lastRoom && perceiving) {                   // 방을 지나가면 장소끼리 연결
          ensureRoom(r, time); ensureRoom(lastRoom, time);
          if (addLink("room:" + r, "room:" + lastRoom)) { graphDirty = true; memDirty = true; }
          lastRoom = r;
        }
      }

      /* =========================================================
         8. 기억 저장/복원
         ========================================================= */
      const STORE = "robot-scene-graph-v1";
      let resetting = false;
      const PERSIST = false;                              // 방문할 때마다 빈 기억에서 시작
      function save() {
        if (!PERSIST || resetting) return;
        try {
          localStorage.setItem(STORE, JSON.stringify({
            seen: objects.filter((o) => o.seen).map((o) => o.id),
            rooms: Object.keys(nodes).filter((k) => k.startsWith("room:")).map((k) => k.slice(5)),
            links: [...links], pose: [state.x, state.z, state.h],
            trail: trail.slice(-600), travelled
          }));
        } catch (e) {}
      }
      function restore() {
        try {
          const m = JSON.parse(localStorage.getItem(STORE) || "null");
          if (!m || !m.seen.length) return false;
          m.rooms.forEach((r) => ROOMS[r] && ensureRoom(r, -10));
          m.seen.forEach((id) => byId[id] && observe(byId[id], -10));
          m.links.forEach((k) => links.add(k));
          objects.forEach((o) => { if (o.seen) o.t = 0.99; });
          if (m.pose && isFree(m.pose[0], m.pose[1])) { [state.x, state.z, state.h] = m.pose; lastRoom = roomAt(state.x, state.z); }
          if (m.trail) { trail.push(...m.trail); trailT.push(...m.trail.map(() => 0)); }
          travelled = m.travelled || 0;
          return true;
        } catch (e) { return false; }
      }
      document.getElementById("reset").addEventListener("click", () => {
        resetting = true;                                  // 지운 뒤 다시 저장되지 않게
        try { localStorage.removeItem(STORE); } catch (e) {}
        location.replace(location.pathname);               // 처음 상태로 다시 시작
      });

      /* =========================================================
         9. 화면 맞추기 (오른쪽 카드 안에서만)
         ========================================================= */
      const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
      camera.layers.enable(OVERLAY);
      const viewEl = document.getElementById("view"), camEl = document.getElementById("cam"), cardEl = document.querySelector(".card");
      let W = 1, Hh = 1, camRect = { x: 0, y: 0, w: 0, h: 0 };
      const TILT = THREE.MathUtils.degToRad(36);
      // 3D 장면의 물체에 마우스를 올리면 이름이 뜸
      const tip = document.createElement("div"); tip.className = "tip"; cardEl.appendChild(tip);
      const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
      const pickables = []; objects.forEach((o) => o.meshes.forEach((m) => { m.userData.o = o; pickables.push(m); }));
      let hoverO = null;
      viewEl.addEventListener("pointermove", (ev) => {
        const r = canvasBox.getBoundingClientRect();
        ndc.set((ev.clientX - r.left) / r.width * 2 - 1, -(ev.clientY - r.top) / r.height * 2 + 1);
        ray.setFromCamera(ndc, camera);
        const hit = ray.intersectObjects(pickables, false)[0];
        const o = hit ? hit.object.userData.o : null;
        hoverO = o;
        if (!o) { tip.style.opacity = 0; viewEl.style.cursor = ""; return; }
        const c = cardEl.getBoundingClientRect();
        tip.textContent = o.seen ? o.caption : `${o.cls} · not seen yet`;
        tip.style.borderColor = o.color; tip.style.setProperty("--c", o.color);
        tip.style.transform = `translate(${ev.clientX - c.left + 12}px, ${ev.clientY - c.top - 30}px)`;
        tip.style.opacity = 1; viewEl.style.cursor = o === byId.cat ? "pointer" : "help";
      });
      viewEl.addEventListener("pointerleave", () => { tip.style.opacity = 0; hoverO = null; viewEl.style.cursor = ""; });
      // 노벨이 카드: 장면에서 노벨이를 누르거나 'Nobel' 버튼을 누르면 정면 모습과 이름 말풍선을 띄움
      const nob = { el: null, r: null, cam: null, on: false };
      function openNobel() {
        const ct = byId.cat; if (!ct) return;
        if (!nob.el) {
          nob.el = document.createElement("div"); nob.el.className = "nob-pop"; nob.el.hidden = true;
          nob.el.innerHTML = '<div class="nob-box" role="dialog" aria-label="Nobel, POSTECH campus cat"><div class="nob-name"><b>Nobel</b><span>POSTECH\'s campus cat</span></div><button type="button" class="nob-x" aria-label="Close">×</button></div>';
          document.body.appendChild(nob.el);
          nob.box = nob.el.querySelector(".nob-box"); nob.cv = HOST.bitmapCanvas(nob.box);   // 카드 그림: 일꾼이면 그린 뒤 그림만 페이지로 보냄
          nob.r = new THREE.WebGLRenderer({ canvas: nob.cv.canvas, antialias: true }); nob.r.setPixelRatio(Math.min(devicePixelRatio, 2));
          nob.r.toneMapping = renderer.toneMapping; nob.r.toneMappingExposure = renderer.toneMappingExposure; nob.r.shadowMap.enabled = true; nob.r.setClearColor(BG);
          nob.cam = new THREE.PerspectiveCamera(34, 1.3, 0.05, 30);
          nob.el.addEventListener("click", (e) => { if (e.target === nob.el || e.target.closest(".nob-x")) closeNobel(); });
          addEventListener("keydown", (e) => { if (e.key === "Escape" && nob.on) closeNobel(); });
        }
        nob.on = true; nob.el.hidden = false; requestAnimationFrame(nobTick);
      }
      function closeNobel() { nob.on = false; if (nob.el) nob.el.hidden = true; }
      const nobV = new THREE.Vector3();
      function nobTick() {
        if (!nob.on) return;
        const ct = byId.cat, cu = ct.g.userData.cat, box = nob.box;
        const w = box.clientWidth || 360, h = Math.round(w / 1.3);
        nob.r.setSize(w, h, false); nob.cam.aspect = w / h; nob.cam.updateProjectionMatrix();
        if (cu.walk.visible) cu.head.getWorldPosition(nobV); else ct.g.localToWorld(nobV.set(0.14, 0.205, 0));
        const hh = -ct.g.rotation.y + 0.15, d = 0.95;                 // 노벨이 정면에서 살짝 옆
        nob.cam.position.set(nobV.x + Math.cos(hh) * d, nobV.y + 0.12, nobV.z + Math.sin(hh) * d);
        nob.cam.lookAt(nobV.x, nobV.y - 0.06, nobV.z);
        const ms = objects.flatMap((o) => o.meshes).filter((m) => m.userData.real), saved = ms.map((m) => m.material.color.clone());
        for (const m of ms) m.material.color.copy(m.userData.real);           // 카드에선 아직 못 본 물체도 원래 색으로
        nob.r.render(scene, nob.cam); nob.cv.present();
        ms.forEach((m, i) => m.material.color.copy(saved[i]));
        requestAnimationFrame(nobTick);
      }
      viewEl.addEventListener("click", (ev) => {                      // 노벨이를 누르면(터치 포함) 노벨이 카드
        const r = canvasBox.getBoundingClientRect();
        ndc.set((ev.clientX - r.left) / r.width * 2 - 1, -(ev.clientY - r.top) / r.height * 2 + 1);
        ray.setFromCamera(ndc, camera);
        const hit = ray.intersectObjects(pickables, false)[0];
        if (hit && hit.object.userData.o === byId.cat) openNobel();
      });
      const rel = (el) => { const r = el.getBoundingClientRect(), v = cardEl.getBoundingClientRect(); return { x: r.left - v.left - cardEl.clientLeft, y: r.top - v.top - cardEl.clientTop, w: r.width, h: r.height }; };
      let layoutN = 0; const earlyLog = [];
      function layout() {
        W = cardEl.clientWidth; Hh = cardEl.clientHeight;
        if (++layoutN < 300) { const v = rel(viewEl); (window.__mlog || ((t) => earlyLog.push(t)))(`layout #${layoutN}: card ${W}x${Hh}, view ${v.w.toFixed(1)}x${v.h.toFixed(1)} at ${v.x.toFixed(1)},${v.y.toFixed(1)}`); }
        renderer.setSize(W, Hh, false);
        camera.aspect = W / Hh;
        const v = rel(viewEl);
        const region = (v.h < 200 || v.w < 320) ? { x: v.x + 12, y: v.y + 26, w: v.w - 22, h: v.h - 32 } : { x: v.x + 8, y: v.y + 30, w: v.w - 16, h: v.h - 40 };
        const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
        const fw = region.w / W, fh = region.h / Hh;
        const D = Math.max(12.6 / (fw * 2 * tan * camera.aspect), (8.2 * Math.cos(TILT) + 2.3 * Math.sin(TILT)) / (fh * 2 * tan)) * 1.02;
        const look = new THREE.Vector3(0, 0.6, 0.1);
        camera.position.set(look.x, look.y + D * Math.cos(TILT), look.z + D * Math.sin(TILT));
        camera.lookAt(look);
        camera.setViewOffset(W, Hh, W / 2 - (region.x + region.w / 2), Hh / 2 - (region.y + region.h / 2), W, Hh);
        camera.updateProjectionMatrix();
        camRect = rel(camEl);
        if (camRect.w) { eye.aspect = camRect.w / camRect.h; eye.updateProjectionMatrix(); poseKey = ""; }
      }
      new ResizeObserver(layout).observe(cardEl);
      layout();

      /* =========================================================
         10. 로봇 카메라 화면의 박스
         ========================================================= */
      const bbs = objects.map((o) => {
        const d = document.createElement("div"); d.className = "bb"; d.style.borderColor = o.color;
        const s = document.createElement("span"); s.style.background = o.color; d.appendChild(s);
        camEl.appendChild(d); return d;
      });
      const camTag = document.createElement("div"); camTag.className = "camtag"; camTag.textContent = "3rd-person view"; camEl.appendChild(camTag);
      const corner = new THREE.Vector3();
      // 책장 앞에 붙어 화각을 바꿨을 때는 책장 박스를 숨기고 그 안의 물체(1st paper)만 보여 줌
      const closeUp = (o) => state.focus > 0 && (askFocus ? o !== askFocus : o.id === "shelf1");
      function drawBoxes() {
        const cw = camRect.w, ch = camRect.h, placed = [];
        objects.forEach((o, i) => {
          const el = bbs[i];
          if (!o.seen || !visible(o) || o.walkable || closeUp(o)) { el.style.display = "none"; return; }
          let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity, front = false;
          const b = o.box;
          for (let k = 0; k < 8; k++) {
            corner.set(k & 1 ? b.max.x : b.min.x, k & 2 ? b.max.y : b.min.y, k & 4 ? b.max.z : b.min.z).project(eye);
            if (corner.z < 1) front = true;
            const px = (corner.x + 1) / 2 * cw, py = (1 - corner.y) / 2 * ch;
            x1 = Math.min(x1, px); x2 = Math.max(x2, px); y1 = Math.min(y1, py); y2 = Math.max(y2, py);
          }
          x1 = Math.max(1, x1); y1 = Math.max(1, y1); x2 = Math.min(cw - 1, x2); y2 = Math.min(ch - 1, y2);
          if (!front || x2 - x1 < 8 || y2 - y1 < 8) { el.style.display = "none"; return; }
          el.style.display = "block";
          el.style.opacity = Math.min(1, Math.max(0, (time - ORBIT) / 0.6));   // 소개가 끝나고 박스가 서서히 나타남
          el.style.left = x1 + "px"; el.style.top = y1 + "px";
          el.style.width = (x2 - x1) + "px"; el.style.height = (y2 - y1) + "px";
          el.firstChild.textContent = `${o.cls} ${o.conf.toFixed(2)}`;
          const inside = y1 < 14;
          el.firstChild.style.bottom = inside ? "auto" : "100%";
          el.firstChild.style.top = inside ? "0" : "auto";
          const lw = el.firstChild.offsetWidth;                 // 이름표가 카메라 화면 밖으로 잘리지 않게
          el.firstChild.style.left = Math.min(-1.5, cw - x1 - lw) + "px";
          // 이름표끼리 겹치면 아래로 내려서 둘 다 읽히게
          const lh = el.firstChild.offsetHeight, lx = x1 + Math.min(-1.5, cw - x1 - lw);
          let ly = inside ? y1 : y1 - lh;
          for (let k = 0; k < placed.length; k++) {
            const q = placed[k];
            if (lx < q.x + q.w && q.x < lx + lw && ly < q.y + q.h && q.y < ly + lh) { ly = q.y + q.h; k = -1; }
          }
          el.firstChild.style.bottom = "auto"; el.firstChild.style.top = (ly - y1) + "px";
          placed.push({ x: lx, y: ly, w: lw, h: lh });
        });
      }

      /* =========================================================
         11. 공간 그래프: 좌표 평면 위에 노드가 하나씩 추가되고,
             다시 볼수록 추정 위치가 실제 위치로 옮겨감 (원 = 불확실성)
             표시 좌표 (x, y) = (x, -z), 단위 m
         ========================================================= */
      const svg = document.getElementById("sg"), logEl = document.getElementById("log"), gstat = document.getElementById("gstat");
      const NS = "http://www.w3.org/2000/svg";
      const mk = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };
      const fmt = (v) => (Math.abs(v) < 0.05 ? 0 : v).toFixed(1).replace("-", "−");
      const xy = (x, z) => `(${fmt(x)}, ${fmt(-z)})`;
      let G = null, items = {}, gEdges = [], drawnLinks = new Set(), boxes = [], logCount = 0;

      function setupGraph() {
        const w = svg.clientWidth || 400, h = Math.round(w * 0.7);
        svg.setAttribute("viewBox", `0 0 ${w} ${h}`); svg.style.height = h + "px";
        svg.innerHTML = "";
        const mini = w < 220;
        svg.classList.toggle("mini", mini);
        const L = mini ? 2 : 30, B = mini ? 2 : 22, T = mini ? 2 : 14, Rr = mini ? 2 : 14;
        const sc = Math.min((w - L - Rr) / 12.4, (h - T - B) / 8.4);
        const ox = L + (w - L - Rr - 12.4 * sc) / 2 + 6.2 * sc, oy = T + (h - T - B - 8.4 * sc) / 2 + 4.2 * sc;
        const X = (x) => ox + x * sc, Y = (z) => oy + z * sc;
        const grid = mk("g", {}, svg);
        for (let x = -6; x <= 6; x++) mk("line", { class: "gridl", x1: X(x), y1: Y(-4.2), x2: X(x), y2: Y(4.2) }, grid);
        for (let z = -4; z <= 4; z++) mk("line", { class: "gridl", x1: X(-6.2), y1: Y(z), x2: X(6.2), y2: Y(z) }, grid);
        if (!mini) for (let x = -6; x <= 6; x += 2) mk("text", { class: "tick", x: X(x), y: Y(4.2) + 15, "text-anchor": "middle" }, grid).textContent = fmt(x).replace(".0", "");
        if (!mini) for (let z = -4; z <= 4; z += 2) mk("text", { class: "tick", x: X(-6.2) - 6, y: Y(z) + 3.5, "text-anchor": "end" }, grid).textContent = fmt(-z).replace(".0", "");
        if (!mini) mk("text", { class: "axis", x: X(6.2) + 4, y: Y(4.2) + 4, "text-anchor": "start" }, grid).textContent = "x";
        if (!mini) mk("text", { class: "axis", x: X(-6.2) + 4, y: Y(-4.2) - 3, "text-anchor": "start" }, grid).textContent = "y";
        for (const wl of walls) mk("line", { class: "wall", x1: X(wl.x1), y1: Y(wl.z1), x2: X(wl.x2), y2: Y(wl.z2) }, grid);
        const fov = mk("path", { class: "fov" }, svg);
        const uL = mk("g", {}, svg), eL = mk("g", {}, svg), nL = mk("g", {}, svg), tL = mk("g", {}, svg);
        const rob = mk("path", { class: "robot", d: mini ? "M5 0 L-3 -3.5 L-2 0 L-3 3.5 Z" : "M8 0 L-5 -5.5 L-3 0 L-5 5.5 Z" }, svg);
        G = { w, h, X, Y, sc, uL, eL, nL, tL, fov, rob, mini, rh: mini ? 3.5 : 5.5, or: mini ? 2.2 : 4.2 };
        items = {}; gEdges = []; drawnLinks = new Set(); boxes = [];
        syncGraph(false);
      }

      function placeLabel(px, py, text, size, r) {
        const tw = text.length * size * 0.56, th = size + 2;
        const cands = [[r + 4, size * 0.35, "start"], [-r - 4, size * 0.35, "end"], [0, -r - 5, "middle"], [0, r + size + 2, "middle"],
                       [r + 3, -r - 2, "start"], [-r - 3, -r - 2, "end"], [r + 3, r + size, "start"], [-r - 3, r + size, "end"]];
        for (const [dx, dy, anchor] of cands) {
          const tx = px + dx, ty = py + dy;
          const x0 = anchor === "start" ? tx : anchor === "end" ? tx - tw : tx - tw / 2;
          const bx = { x0: x0 - 1, y0: ty - size, x1: x0 + tw + 1, y1: ty - size + th };
          if (bx.x0 < 0 || bx.x1 > G.w || bx.y0 < 0 || bx.y1 > G.h - (G.mini ? 1 : 18)) continue;
          if (boxes.some((o) => !(bx.x1 < o.x0 || bx.x0 > o.x1 || bx.y1 < o.y0 || bx.y0 > o.y1))) continue;
          boxes.push(bx);
          return { dx, dy, anchor };
        }
        return null;
      }

      function addLog(name, kind, pos, sig) {
        logCount++;
        const li = document.createElement("li");
        li.className = "fresh";
        li.innerHTML = `<span class="n">${logCount}</span><span><b>${name}</b>${kind === "room" ? " (place)" : ""}<span class="xy">at ${xy(pos.x, pos.z)} m${sig ? " ±" + sig.toFixed(1) : ""}</span></span>`;
        logEl.prepend(li);
        while (logEl.children.length > 6) logEl.lastChild.remove();
        setTimeout(() => li.classList.remove("fresh"), 2200);
      }

      function syncGraph(animate) {
        if (!G) return;
        const { X, Y } = G;
        const order = Object.keys(nodes).sort((a, b) => ((nodes[b].kind === "room") - (nodes[a].kind === "room")) || (nodes[a].born - nodes[b].born));
        for (const id of order) {
          if (items[id]) continue;
          const n = nodes[id], isRoom = n.kind === "room", o = isRoom ? null : byId[id];
          const px = X(n.pos.x), py = Y(n.pos.z), anim = animate && n.born > 0 && !reduce;
          const it = { id, isRoom, o, dx: n.pos.x, dz: n.pos.z };
          if (!isRoom) it.unc = mk("circle", { class: "unc", cx: px, cy: py, r: o.sig * G.sc }, G.uL);
          if (anim) it.ring = mk("circle", { class: "ring", cx: px, cy: py, r: (isRoom ? 8 : 5) * (G.mini ? 0.5 : 1) }, G.nL);
          it.shape = isRoom
            ? mk("rect", { class: "p" + (anim ? " born" : ""), x: px - G.rh, y: py - G.rh, width: G.rh * 2, height: G.rh * 2 }, G.nL)
            : mk("circle", { class: "o" + (anim ? " born" : ""), cx: px, cy: py, r: G.or }, G.nL);
          const name = isRoom ? ROOMS[id.slice(5)].name : o.cls;
          it.title = mk("title", {}, it.shape);
          { const q = G.mini ? 3 : 6; boxes.push({ x0: px - q, y0: py - q, x1: px + q, y1: py + q }); }
          const at = G.mini ? (isRoom ? placeLabel(px, py, name, 8, 4) : null) : placeLabel(px, py, isRoom ? name + " (−0.0, −0.0)" : name, isRoom ? 12 : 11, isRoom ? 6.5 : 5);
          it.lab = at || { dx: 6, dy: 4, anchor: "start" };
          {
            it.text = mk("text", { class: (isRoom ? "plbl" : "lbl") + (anim ? " born-t" : ""), x: px + it.lab.dx, y: py + it.lab.dy, "text-anchor": it.lab.anchor }, G.tL);
            if (!at) it.text.style.display = "none";
            it.text.appendChild(document.createTextNode(name));
            if (isRoom) { it.xyEl = mk("tspan", { class: "pxy", dx: 4 }, it.text); }
          }
          items[id] = it;
          if (animate && n.born > 0) addLog(name, n.kind, n.pos, isRoom ? 0 : o.sig);
        }
        for (const k of links) {
          if (drawnLinks.has(k)) continue;
          const [a, b] = k.split("|");
          if (!items[a] || !items[b]) continue;
          drawnLinks.add(k);
          const isPlace = a.startsWith("room:") && b.startsWith("room:");
          const el = mk("line", { class: isPlace ? "e-place" : "e-obj" }, G.eL);
          gEdges.push({ el, a, b, born: animate && !reduce ? time : -10 });
        }
        moveGraph(1);
      }

      // 노드가 움직이니 이름표 자리를 주기적으로 다시 잡음 (장소 → 먼저 본 물체 순)
      function relayoutLabels() {
        if (!G) return;
        const { X, Y } = G;
        boxes = [];
        const list = Object.values(items).sort((a, b) => (b.isRoom - a.isRoom) || (nodes[a.id].born - nodes[b.id].born));
        for (const it of list) { const px = X(it.dx), py = Y(it.dz); { const q = G.mini ? 3 : 6; boxes.push({ x0: px - q, y0: py - q, x1: px + q, y1: py + q }); } }
        for (const it of list) {
          if (!it.text) continue;
          const px = X(it.dx), py = Y(it.dz);
          const name = it.isRoom ? ROOMS[it.id.slice(5)].name + " " + xy(it.dx, it.dz) : it.o.cls;
          const at = G.mini ? (it.isRoom ? placeLabel(px, py, ROOMS[it.id.slice(5)].name, 8, 4) : null) : placeLabel(px, py, name, it.isRoom ? 12 : 11, it.isRoom ? 6.5 : 5);
          if (at) { it.lab = at; it.text.style.display = ""; it.text.setAttribute("text-anchor", at.anchor); }
          else it.text.style.display = "none";
        }
      }

      // 표시 위치를 추정 위치 쪽으로 부드럽게 옮김
      function moveGraph(k) {
        if (!G) return;
        const { X, Y, sc } = G;
        let sum = 0, cnt = 0, nObj = 0, nPlace = 0;
        for (const id in items) {
          const it = items[id], n = nodes[id];
          it.dx += (n.pos.x - it.dx) * k; it.dz += (n.pos.z - it.dz) * k;
          const px = X(it.dx), py = Y(it.dz);
          if (it.isRoom) { it.shape.setAttribute("x", px - G.rh); it.shape.setAttribute("y", py - G.rh); nPlace++; }
          else {
            it.shape.setAttribute("cx", px); it.shape.setAttribute("cy", py);
            it.unc.setAttribute("cx", px); it.unc.setAttribute("cy", py); it.unc.setAttribute("r", Math.max(2, it.o.sig * sc).toFixed(1));
            sum += it.o.sig; cnt++; nObj++;
          }
          if (it.ring) { it.ring.setAttribute("cx", px); it.ring.setAttribute("cy", py); }
          if (it.text) { it.text.setAttribute("x", px + it.lab.dx); it.text.setAttribute("y", py + it.lab.dy); }
          const label = `${xy(it.dx, it.dz)}`;
          if (it.xyEl && it.xyEl.textContent !== label) it.xyEl.textContent = label;
          it.title.textContent = it.isRoom ? `${ROOMS[id.slice(5)].name} ${label} m` : `${it.o.cls} ${label} m, ±${it.o.sig.toFixed(2)} m after ${it.o.n} views`;
        }
        for (const e of gEdges) {
          const A = items[e.a], Bn = items[e.b];
          const x1 = X(A.dx), y1 = Y(A.dz), x2 = X(Bn.dx), y2 = Y(Bn.dz);
          e.el.setAttribute("x1", x1); e.el.setAttribute("y1", y1); e.el.setAttribute("x2", x2); e.el.setAttribute("y2", y2);
          if (e.born > 0) {                                // 새 엣지는 그려지듯이
            const p = Math.min(1, (time - e.born) / 0.7), len = Math.hypot(x2 - x1, y2 - y1);
            e.el.style.strokeDasharray = len; e.el.style.strokeDashoffset = len * (1 - p);
            if (p >= 1) { e.born = -10; e.el.style.strokeDasharray = ""; e.el.style.strokeDashoffset = ""; }
          }
        }
        gstat.textContent = `${nPlace} places, ${nObj} objects, mean ±${cnt ? (sum / cnt).toFixed(2) : "0.00"} m, ${travelled.toFixed(0)} m path`;
      }

      function syncRobot() {
        if (!G) return;
        const { X, Y, sc } = G, rx = X(state.x), ry = Y(state.z), deg = state.h * 180 / Math.PI;
        G.rob.setAttribute("transform", `translate(${rx.toFixed(1)} ${ry.toFixed(1)}) rotate(${deg.toFixed(1)})`);
        const r = RANGE * 0.55 * sc, a0 = state.h - FOV_H / 2, a1 = state.h + FOV_H / 2;
        G.fov.setAttribute("d", `M${rx} ${ry} L${rx + Math.cos(a0) * r} ${ry + Math.sin(a0) * r} A${r} ${r} 0 0 1 ${rx + Math.cos(a1) * r} ${ry + Math.sin(a1) * r} Z`);
      }
      new ResizeObserver(() => { const w = svg.clientWidth; if (G && Math.abs(w - G.w) > 2) setupGraph(); }).observe(svg);

      // 지나간 길 (바닥 위 파란 선)
      const TRAIL_MAX = 900;
      const trailPos = new Float32Array(TRAIL_MAX * 3);
      const trailGeo = new THREE.BufferGeometry();
      trailGeo.setAttribute("position", new THREE.BufferAttribute(trailPos, 3));
      const trailLine = new THREE.Line(trailGeo, new THREE.LineBasicMaterial({ color: SIG, transparent: true, opacity: 0.45 }));
      trailLine.frustumCulled = false;
      toOverlay(trailLine); scene.add(trailLine);
      let trailCount = -1;
      function syncTrail() {
        if (trail.length === trailCount) return;
        const n = Math.min(trail.length, TRAIL_MAX), off = trail.length - n;
        for (let i = 0; i < n; i++) trailPos.set([trail[off + i][0], 0.025, trail[off + i][1]], i * 3);
        trailGeo.setDrawRange(0, n);
        trailGeo.attributes.position.needsUpdate = true;
        trailCount = trail.length;
      }

      /* =========================================================
         12. 시작
         ========================================================= */
      let time = 0, last = performance.now(), saveAt = 0, edgesAt = 0, labelsAt = 0;
      const proj = new THREE.Vector3();
      const roomOfHash = () => { const h = location.hash.slice(1); return ROOMS[h] && h !== "hall" ? h : "about"; };


      /* =========================================================
         13. 질문하면 기억으로 찾아가기
             물체마다 캡션(색, 방, 옆에 있는 것, 벽/위)을 갖고, 질문의 단어를 이름·동의어·캡션과 맞춰 고름
         ========================================================= */
      const COLORS = { red: "#C8442F", orange: "#D9894A", yellow: "#E8B54A", green: "#55804D", blue: "#3E5C8A", navy: "#2F4A6B", purple: "#6E6A8F", pink: "#C2255C", brown: "#A97C55", beige: "#D8C9A3", white: "#F3F3EE", grey: "#8E918B", black: "#2E2E2E" };
      const COLOR2 = [...Object.entries(COLORS), ["blue", "#60748F"], ["blue", "#2F4A6B"]];
      const colorName = (c) => { let best = "", d = 1e9; for (const [k, hex] of COLOR2) { const q = new THREE.Color(hex); const e = (q.r - c.r) ** 2 + (q.g - c.g) ** 2 + (q.b - c.b) ** 2; if (e < d) { d = e; best = k; } } return best; };
      const roomName = (r) => (ROOMS[r] ? ROOMS[r].name : "the hall");
      const CAP = {                                     // 직접 쓴 캡션(나머지는 자동으로 만듦)
        mushroom: "my first paper, the MUSHROOM book with a red mushroom on the cover, standing on the bookshelf in Papers",
        cat: "Nobel, the POSTECH campus cat, napping between the sofa and the coffee table in About",
        art1: "a painting of the sea at sunset above the blue sofa in About",
        poster: "a dark blue poster of a room map with nodes, on the wall in Papers",
        art2: "a colourful abstract painting with red, blue and yellow blocks in Contact",
        dock: "the robot's charging dock in the hall",
        board: "a whiteboard on the wall in Papers",
        globe: "a globe on the reading table in Papers",
        art3: "a small painting of green hills and a pale sky on the wall in the hall",
        art4: "a colourful abstract painting with red, blue and yellow blocks on the wall in the hall",
        door: "the wooden front door in Contact",
        mail: "a small side table with letters (mail) in Contact",
        sofa: "a blue sofa under the sea painting in About"
      };
      const CATS = { "앉을": ["chair", "sofa", "armchair", "bench", "stool"], "불": ["lamp"], "그림": ["painting", "poster"], sit: ["chair", "sofa", "armchair", "bench", "stool"], seat: ["chair", "sofa", "armchair", "bench", "stool"], light: ["lamp"], read: ["1st paper", "bookshelf", "table"], art: ["painting", "poster"], picture: ["painting", "poster"], pet: ["cat"], animal: ["cat"], flower: ["vase", "plant"], green: ["plant"], charge: ["charging dock"], write: ["whiteboard", "desk"], exit: ["door"], leave: ["door"] };
      const SYN = { couch: "sofa", kitty: "cat", kitten: "cat", nobel: "cat", "노벨": "cat", "노벨이": "cat", paper: "1st paper", mushroom: "1st paper", book: "1st paper", publication: "1st paper", iclr: "1st paper", painting: "painting", art: "painting", picture: "painting", poster: "poster", map: "poster", bin: "trash bin", trash: "trash bin", garbage: "trash bin", shelf: "bookshelf", books: "bookshelf", board: "whiteboard", dock: "charging dock", charger: "charging dock", flowers: "vase", vase: "vase", mat: "doormat", carpet: "rug", "고양이": "cat", "책": "1st paper", "논문": "1st paper", "의자": "chair", "소파": "sofa", "책상": "desk", "문": "door", "화분": "plant", "그림": "painting", "스탠드": "lamp", "책장": "bookshelf", "거울": "mirror", "지구본": "globe", "충전기": "charging dock" };
      const STOP = new Set("where is the a an my of to in on at me find show go take please can you what which that it near with by 어디 어디있어 어딨어 어디야 찾아줘 보여줘 있어".split(" "));
      const WIN = [[-3.2, -4], [4.3, -4], [-3.0, 4], [3.0, 4]];
      for (const o of objects) {                        // 자동 캡션
        let big = o.meshes[0]; for (const m of o.meshes) if (m.geometry.boundingSphere || m.geometry.computeBoundingSphere(), m.geometry.boundingSphere.radius > big.geometry.boundingSphere.radius) big = m;
        const col = colorName(big.userData.real || new THREE.Color("#888"));
        const near = objects.filter((p) => p !== o && !p.walkable && p.room === o.room).sort((a, b) => Math.hypot(a.x - o.x, a.z - o.z) - Math.hypot(b.x - o.x, b.z - o.z))[0];
        const under = objects.find((p) => p !== o && !p.walkable && o.box.min.y > 0.25 && o.box.min.y < p.box.max.y + 0.06 && o.x > p.box.min.x && o.x < p.box.max.x && o.z > p.box.min.z && o.z < p.box.max.z);
        const wall = o.box.min.y > 0.6 && !under;
        const nearWin = WIN.some(([x, z]) => Math.hypot(x - o.x, z - o.z) < 1.6);
        o.caption = CAP[o.id] || `a ${col} ${o.cls} ${under ? "on the " + under.cls : wall ? "on the wall" : near ? "next to the " + near.cls : ""} in ${roomName(o.room)}${nearWin ? ", near the window" : ""}`.replace(/\s+/g, " ");
        o.words = new Set((o.caption + " " + o.cls).toLowerCase().split(/[^a-z0-9가-힣]+/).filter(Boolean));
      }
      const askEl = document.getElementById("ask"), askQ = document.getElementById("askq"), askAns = document.getElementById("askans");
      const ago = (t) => { const s = Math.max(1, Math.round(time - t)); return s < 60 ? `${s}s ago` : `${Math.round(s / 60)} min ago`; };
      const near1 = (a, b) => {                         // 오타 하나까지 같은 단어로 봄 (4글자 이상)
        if (a === b) return true; if (a.length < 4 || Math.abs(a.length - b.length) > 1) return false;
        let i = 0, j = 0, e = 0; while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; continue; } if (++e > 1) return false; if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; } }
        return e + (a.length - i) + (b.length - j) <= 1;
      };
      const VOCAB = [...new Set([...Object.keys(SYN), ...Object.keys(CATS), ...objects.flatMap((o) => [...o.words])])];
      const fix = (w) => VOCAB.includes(w) ? w : (VOCAB.find((v) => near1(w, v)) || w);
      function interpret(q) {                           // 질문 → 물체 하나 (자리만 바꾸면 VLM으로 교체 가능)
        const toks = q.toLowerCase().split(/[^a-z0-9가-힣]+/).filter((w) => w && !STOP.has(w)).map((w) => (SYN[w] || CATS[w]) ? w : w.replace(/(이|가|은|는|을|를|에|의|좀)$/, "")).filter(Boolean).map(fix);
        let best = null, bs = 0;
        for (const o of objects) {
          let sc = 0;
          for (const w of toks) {
            const syn = SYN[w] || SYN[w.replace(/s$/, "")];
            if (o.cls === w || o.cls === w.replace(/s$/, "") || o.cls === syn || o.cls.split(" ").includes(w)) sc += 4;
            if (CATS[w] && CATS[w].includes(o.cls)) sc += 3;
            if (o.words.has(w)) sc += 1;
            for (const r in ROOMS) if (w === r || w === ROOMS[r].name.toLowerCase()) sc += o.room === r ? 1.5 : -1;
          }
          if (o.walkable) sc -= 0.5;
          if (sc > 0) sc += (o.seen ? 0.4 : 0) - Math.hypot(o.x - state.x, o.z - state.z) * 0.02;
          if (sc > bs) { bs = sc; best = o; }
        }
        return bs >= 1 ? best : null;
      }
      function standFor(o) {                            // 물체 앞에 설 자리: 벽에 붙은 건 앞쪽, 나머지는 로봇 쪽에서
        const c = o.box.getCenter(new THREE.Vector3()), sz = o.box.getSize(new THREE.Vector3());
        const ry = o.g.rotation.y, fx = Math.sin(ry), fz = Math.cos(ry);
        const wallish = ["painting", "poster", "whiteboard", "bookshelf", "1st paper", "desk", "door", "mirror", "cabinet", "coat rack", "bench", "console table", "charging dock", "shoe rack"].includes(o.cls);
        let dx = wallish ? fx : state.x - c.x, dz = wallish ? fz : state.z - c.z; const L = Math.hypot(dx, dz) || 1; dx /= L; dz /= L;
        const d = THREE.MathUtils.clamp(Math.max(sz.x, sz.z) / 2 + 0.75, 1.0, 1.7);
        let gx = c.x + dx * d, gz = c.z + dz * d;
        const [i, j] = nearestFree(...cellOf(gx, gz)); gx = ccx(i); gz = ccz(j);
        return { gx, gz, face: Math.atan2(c.z - gz, c.x - gx) };
      }
      function ask(q) {
        q = q.trim(); if (!q) return;
        if (!introDone) { introDone = true; clearTimeout(introTimer); window.__afterIntro = null; perceiving = true; state.spin = 0; }
        const o = interpret(q);
        hunt.on = false;
        if (o === cat) { startHunt(); return; }
        if (!o) { askAns.innerHTML = `I don't know that one yet. Try <b>cat</b>, <b>desk</b>, <b>globe</b> or <b>my first paper</b>.`; say("I don't understand."); return; }
        const { gx, gz, face } = standFor(o);
        askFocus = o; state.focus = 0;
        askAns.innerHTML = o.seen
          ? `I remember <b>${o.caption}</b> (seen ${ago(o.lastObs)}). Going there…`
          : `I haven't seen a <b>${o.cls}</b> yet. Let me look in ${roomName(o.room)}…`;
        say(o.seen ? `Going to the ${o.cls} (remembered).` : `Looking for a ${o.cls}…`);
        setPath(plan([state.x, state.z], [gx, gz]), "obj:" + o.id);
        state.face = face;
      }
      function askDone(o) {
        if (o === cat && hunt.on) { huntArrive(); return; }
        askAns.innerHTML = `Here it is: <b>${o.caption}</b>.`;
        say(`Found the ${o.cls}.`);
      }
      askEl.addEventListener("submit", (e) => { e.preventDefault(); ask(askQ.value); });
      askAns.addEventListener("click", (e) => { const b = e.target.closest("button[data-q]"); if (b) { askQ.value = b.dataset.q; ask(b.dataset.q); } });

      // 시작 순서: 로봇 카메라 칸에서 3인칭으로 로봇을 한 바퀴 보여 줌(손 흔들기) → 제자리 한 바퀴 → About까지 천천히 이동
      try { localStorage.removeItem(STORE); } catch (e) {}
      say("Hi! Starting up…");
      let introDone = false, introTimer = 0;
      function finishIntro(id) {
        if (introDone) return;
        introDone = true; clearTimeout(introTimer); window.__afterIntro = null;
        perceiving = true; state.spin = 0;
        slowTrip = !id;                                   // 스스로 가는 첫 이동만 천천히
        window.goTo(id || roomOfHash());
      }
      let lookStarted = false;
      window.__startLook = () => {                          // 3인칭 소개가 끝나면 프레임 시간 기준으로 바로 시작
        if (lookStarted || introDone) return; lookStarted = true;
        perceiving = true;
        if (reduce) { for (let a = 0; a < 24; a++) { state.h = wrap(state.h + Math.PI / 12); idPass(true); objects.forEach((o) => visible(o) && observe(o, -10)); } finishIntro(); return; }
        say("Looking around…");
        state.spin = Math.PI * 2;
        state.spinAll = state.spin;
        window.__afterIntro = () => finishIntro();
      };
      window.robotGo = (id) => { if (!introDone) finishIntro(id); else window.goTo(id); };
      /* =========================================================
         14. 풀스크린 오프닝
         ========================================================= */
      // 벽에 건 그림·포스터는 앞면이 보이는 쪽에서만 그림. 집 밖에서 보면 뒷면이 검은 네모로 떠 보여서 숨김
      const wallHung = objects.filter((o) => o.box.min.y > 0.6 && ["painting", "poster", "mirror", "whiteboard"].includes(o.cls));
      const camW = new THREE.Vector3();
      scene.onBeforeRender = (r, sc, cam) => {
        cam.getWorldPosition(camW);
        for (const o of wallHung) {
          const ry = o.g.rotation.y, fx = Math.sin(ry), fz = Math.cos(ry);
          o.g.visible = (camW.x - o.x) * fx + (camW.z - o.z) * fz > 0;
        }
      };
      const renderOverview = () => renderer.render(scene, camera);
      const QS = new URLSearchParams(location.search);
      // 2) 방문자의 실제 시각에 맞춘 빛: 아침 햇살 → 한낮 → 노을 → 밤(스탠드 불)
      const headLight = new THREE.SpotLight(0xEEF3FF, 0, 6, 0.5, 0.85, 1.6);
      {
        // 로봇 헤드라이트: 어두워지면 머리에서 앞쪽으로 빛을 비춤
        headLight.target.position.set(0, 0, 0); scene.add(headLight, headLight.target);
        // 천장 조명: 방마다 테이블 위에 펜던트 등. 저녁이 되면 켜짐
        const ceil = [], bulbs = [], pools = [];
        // 불빛이 바닥에 동그랗게 번지는 자국 (가운데가 밝고 가장자리로 갈수록 사라짐)
        const poolTex = (() => { const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d");
          const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.45, "rgba(255,255,255,0.45)"); gr.addColorStop(1, "rgba(255,255,255,0)");
          g.fillStyle = gr; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
        const poolGeo = new THREE.PlaneGeometry(2.4, 2.4);
        const cordMat = new THREE.MeshStandardMaterial({ color: "#3A3530", roughness: 0.6 });
        const shadeMat = new THREE.MeshStandardMaterial({ color: "#EDE4D6", roughness: 0.7, side: THREE.DoubleSide });
        for (const [x, z] of [
          [-4.35, -0.85], [-4.4, -2.9], [-3.0, 0.6],                 // About
          [0, -1.25], [0, -3.0], [-1.0, 0.5], [1.0, 0.5],            // Papers
          [3.45, -0.15], [4.3, -2.7], [5.0, 0.6],                    // Contact
          [-4.6, 2.75], [-1.6, 2.75], [1.6, 2.75], [4.6, 2.75]       // Hall
        ]) {
          const g = new THREE.Group(); g.position.set(x, 0, z);
          const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.3, 6), cordMat); cord.position.y = 2.25;
          const shade = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.13, 24, 1, true), shadeMat); shade.position.y = 2.06;
          const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), new THREE.MeshStandardMaterial({ color: "#FFF4E0", emissive: new THREE.Color("#FFD9A0"), emissiveIntensity: 0 }));
          bulb.position.y = 2.0; bulbs.push(bulb.material);
          g.add(cord, shade, bulb); scene.add(g);
          if (ceil.length < 1 || [[0, -1.25], [3.45, -0.15], [-1.6, 2.75]].some(([a, b]) => a === x && b === z)) {   // 실제 빛은 방마다 하나씩만(빛이 많을수록 준비·그리기가 무거워짐). 나머지는 바닥 불빛 자국으로
            const l = new THREE.PointLight(0xFFCF96, 0, 5.2, 1.6); l.position.set(x, 1.95, z); scene.add(l); ceil.push(l);
          }
          const pool = new THREE.Mesh(poolGeo, new THREE.MeshBasicMaterial({ map: poolTex, color: "#FFC27A", transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
          pool.rotation.x = -Math.PI / 2; pool.position.set(x, 0.05, z); scene.add(pool); pools.push(pool.material);
        }
        // [시각, 해 색, 해 세기, [방위, 높이], 하늘빛, 바닥빛, 은은한 빛 세기, 환경광, 스탠드, 스탠드 갓, 햇빛 자국 색, 햇빛 자국 진하기, 유리창, 천장등, 전구]
        const N = ["#7C93D8", 0.3, [-0.4, 0.9], "#3A4262", "#221E1C", 0.45, 0.05, 3.2, 1.8, "#9DB4FF", 0.0, "#1B2440", 10, 3.2];
        const KEYS = [
          [0, ...N], [5.0, ...N],
          [6.3, "#FFB98C", 1.2, [1.35, 0.12], "#8E97B8", "#4A4038", 0.45, 0.12, 2.0, 1.0, "#FFC9A0", 0.25, "#E8B59A", 4.0, 1.4],
          [7.6, "#FFD2A0", 3.0, [1.15, 0.3], "#EEF1F6", "#BFB09C", 0.74, 0.22, 0.4, 0.2, "#FFE2B8", 0.5, "#DCE9F4", 0, 0],
          [10, "#FFF1DE", 2.6, [0.7, 0.75], "#F4F2EE", "#CDBFA8", 0.85, 0.3, 0.2, 0.15, "#FFF0CC", 0.35, "#D3E6F6", 0, 0],
          [13, "#FFFAF2", 2.6, [0.0, 1.2], "#FFFAF4", "#CDBFA8", 1.0, 0.34, 0.2, 0.15, "#FFF6DE", 0.2, "#D0E5F7", 0, 0],
          [16, "#FFE6C2", 2.5, [-0.75, 0.6], "#FFF0DE", "#C9B9A2", 0.85, 0.3, 0.3, 0.2, "#FFE2AE", 0.38, "#E2E2D8", 0, 0],
          [17.8, "#FF9850", 3.4, [-1.25, 0.17], "#E8BFA0", "#86705C", 0.46, 0.2, 1.4, 0.7, "#FFA860", 0.6, "#FFB27A", 1.5, 0.6],
          [19.0, "#C8606A", 0.7, [-1.45, 0.04], "#6E6690", "#3A302E", 0.38, 0.1, 2.8, 1.5, "#FF8A6A", 0.12, "#4E4F82", 7.5, 2.6],
          [20.5, ...N], [24, ...N]
        ];
        const shades = []; scene.traverse((m) => { if (m.isMesh && m.material.emissive && m.material.emissiveIntensity > 0 && !bulbs.includes(m.material)) shades.push(m.material); });
        const c1 = new THREE.Color(), c2 = new THREE.Color();
        const mixC = (a, b, t, out) => out.copy(c1.set(a)).lerp(c2.set(b), t);
        // 오른쪽 위 시계 버튼: 누르면 시간 막대가 열리고, 끌어서 낮·밤을 직접 바꿀 수 있음
        const tag = document.createElement("button"); tag.type = "button"; tag.className = "fx-clock"; tag.title = "Change the time of day";
        const pop = document.createElement("div"); pop.className = "fx-pop"; pop.hidden = true;
        const STEPS = [["Morning", 7.6], ["Day", 13], ["Evening", 17.8], ["Night", 22]];
        const popBtns = STEPS.map(([n, h]) => { const b = document.createElement("button"); b.type = "button"; b.textContent = n; b.addEventListener("click", () => { manual = h; applyLight(); }); b.h = h; return b; });
        const nowBtn = document.createElement("button"); nowBtn.type = "button"; nowBtn.className = "now"; nowBtn.textContent = "Now"; popBtns.push(nowBtn);
        pop.append(...popBtns);
        viewEl.append(tag, pop);
        let manual = QS.get("hour") != null ? parseFloat(QS.get("hour")) : null;
        tag.addEventListener("click", () => { pop.hidden = !pop.hidden; });
        nowBtn.addEventListener("click", () => { manual = null; applyLight(); });
        const st = document.createElement("style");
        st.textContent = `.fx-clock { position: absolute; right: 0.6rem; bottom: 0.45rem; z-index: 3; font: inherit; font-size: 0.75rem; font-weight: 600; color: var(--ink); font-variant-numeric: tabular-nums; background: var(--bg); border: 1px solid var(--line); border-radius: 4px; padding: 0.2rem 0.5rem; cursor: pointer; }
          .fx-clock:hover, .fx-clock:focus-visible { border-color: var(--ink); }
          .fx-clock::before { content: "◐ "; }
          .fx-pop { position: absolute; right: 0.6rem; bottom: 2.15rem; z-index: 3; display: flex; gap: 0.25rem; align-items: center; background: var(--bg); border: 1px solid var(--line); border-radius: 4px; padding: 0.25rem; }
          .fx-pop[hidden] { display: none; }
          .fx-pop button { font: inherit; font-size: 0.75rem; background: none; border: 1px solid transparent; border-radius: 3px; padding: 0.1rem 0.45rem; cursor: pointer; color: var(--ink); }
          .fx-pop button:hover { border-color: var(--line); }
          .fx-pop button[aria-pressed="true"] { background: var(--ink); color: var(--bg); }
          .fx-pop .now { border-color: var(--line); margin-left: 0.2rem; }`;
        document.head.appendChild(st);
        const phase = (h) => h < 5.2 || h >= 21 ? "night" : h < 7.5 ? "sunrise" : h < 11 ? "morning" : h < 15 ? "midday" : h < 17.4 ? "afternoon" : h < 19 ? "golden hour" : "dusk";
        function applyLight() {
          shadowDirty = true;
          const now = new Date();
          const h = manual != null ? manual : now.getHours() + now.getMinutes() / 60;
          popBtns.forEach((b) => b.setAttribute("aria-pressed", b.h != null ? String(manual === b.h) : String(manual == null)));
          let k = 0; while (k < KEYS.length - 2 && KEYS[k + 1][0] <= h) k++;
          const A = KEYS[k], B = KEYS[k + 1], t = Math.min(1, Math.max(0, (h - A[0]) / (B[0] - A[0])));
          const L = (i) => A[i] + (B[i] - A[i]) * t;
          mixC(A[1], B[1], t, sun.color); sun.intensity = L(2);
          const az = A[3][0] + (B[3][0] - A[3][0]) * t, el = A[3][1] + (B[3][1] - A[3][1]) * t;
          sun.position.set(Math.sin(az) * Math.cos(el) * 12, Math.sin(el) * 12 + 1.5, Math.cos(az) * Math.cos(el) * 8 + 2);
          mixC(A[4], B[4], t, hemi.color); mixC(A[5], B[5], t, hemi.groundColor); hemi.intensity = L(6);
          scene.environmentIntensity = L(7);
          for (const l of lamps) l.intensity = L(8);
          for (const m of shades) m.emissiveIntensity = L(9);
          mixC(A[10], B[10], t, sunMat.color); sunMat.opacity = L(11);
          mixC(A[12], B[12], t, glassMat.color);
          for (const l of ceil) l.intensity = L(13);
          for (const m of bulbs) m.emissiveIntensity = L(14);
          headLight.intensity = 3.2 * Math.min(1, L(13) / 8);
          for (const m of pools) m.opacity = Math.min(0.5, L(13) / 10 * 0.5);
          const hh = Math.floor(h) % 24, mm = Math.floor((h % 1) * 60);
          tag.textContent = `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")} · ${phase(h)}`;
        }
        applyLight(); setInterval(applyLight, 60000);
      }

      /* =========================================================
         15. 고양이가 가끔 다른 방으로 감 → 로봇은 예전 자리에서 못 찾고, 다시 보면 기억을 고침
             (MUSHROOM의 '물건이 옮겨진' 상황)
         ========================================================= */
      const cat = byId.cat;
            let catPath = [], catLeg = true, catGoal = [0, 0], catWait = 0, catNext = 8, catFrom = cat.room, catWalkT = 0, catGone = false, catWake = 0, catRest = 1, catH = 0, catV = 0;
      function setCatPose(walking) {
        const cu = cat.g.userData.cat; cu.walk.visible = walking; cu.sleep.visible = !walking;
        for (const [c, m] of cat.idc) { let v = true; for (let q = m; q && q !== cat.g; q = q.parent) if (!q.visible) v = false; c.visible = v; }
      }
      function moveCatTo(x, z) {
        cat.g.position.x = x; cat.g.position.z = z;
        cat.g.updateMatrixWorld(true);
        cat.box.setFromObject(cat.g); cat.x = x; cat.z = z; cat.room = roomAt(x, z);
        cat.box.getCenter(cat.det.position);
        for (const [c, m] of cat.idc) c.matrix.copy(m.matrixWorld);
      }
      setCatPose(false);
      // 고양이 전용 지도: 벽에서 0.3m, 가구에서 0.42m(몸 길이 절반) 이상 떨어진 곳만 다님
      const catGrid = new Uint8Array(GW * GH);
      for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
        const px = ccx(i), pz = ccz(j), M = 0.42;
        catGrid[j * GW + i] = walls.some((w) => distSeg(px, pz, w) < 0.3) || objects.some((o) => o !== cat && !o.walkable && px > o.box.min.x - M && px < o.box.max.x + M && pz > o.box.min.z - M && pz < o.box.max.z + M) ? 1 : 0;
      }
      const catFree = (x, z) => { const [i, j] = cellOf(x, z); return !catGrid[j * GW + i]; };
      function catLos(a, b) {
        const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.05);
        for (let k = 1; k < n; k++) if (!catFree(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n)) return false;
        return true;
      }
      // 노벨이 몸(반지름 약 0.32m)이 가구나 벽에 닿지 않는 자리인지
      function catFits(x, z) {
        const pts = [[x, z]]; for (let k = 0; k < 12; k++) pts.push([x + Math.cos(k * 0.5236) * 0.32, z + Math.sin(k * 0.5236) * 0.32]);
        return pts.every(([px, pz]) =>
          !walls.some((w) => distSeg(px, pz, w) < 0.06) &&
          !objects.some((o) => o !== cat && !o.walkable && px > o.box.min.x - 0.03 && px < o.box.max.x + 0.03 && pz > o.box.min.z - 0.03 && pz < o.box.max.z + 0.03));
      }
      if (!catFits(cat.x, cat.z) || !catFree(cat.x, cat.z)) {                         // 처음 자리가 소파·테이블과 겹치면 가장 가까운 빈자리로
        let best = null, bd = 9;
        for (let dz = -1.2; dz <= 1.2; dz += 0.05) for (let dx = -1.2; dx <= 1.2; dx += 0.05) {
          const x = cat.x + dx, z = cat.z + dz, d = Math.hypot(dx, dz);
          if (d < bd && roomAt(x, z) === cat.room && catFits(x, z) && catFree(x, z)) { bd = d; best = [x, z]; }
        }
        if (best) { moveCatTo(best[0], best[1]); }
      }
      function relinkCat() {                              // 고양이와 이어진 엣지를 지우고 새 방과 다시 연결
        for (const k of [...links]) if (k.split("|").includes("cat")) links.delete(k);
        for (let i = gEdges.length - 1; i >= 0; i--) {
          const e = gEdges[i];
          if (e.a === "cat" || e.b === "cat") { e.el.remove(); drawnLinks.delete(e.a < e.b ? e.a + "|" + e.b : e.b + "|" + e.a); gEdges.splice(i, 1); }
        }
        ensureRoom(cat.room, time);
        addLink("cat", "room:" + cat.room);
        for (const p of objects) if (p !== cat && p.seen && p.room === cat.room && Math.hypot(p.x - cat.x, p.z - cat.z) < 1.5) addLink("cat", p.id);
        graphDirty = true;
      }
      const setStale = (on) => { const it = items.cat; if (it) for (const e of [it.shape, it.unc]) e.classList.toggle("stale", on); };
      // 노벨이는 로봇이 다니는 길(문, 방 목적지, 지금 가는 경로)에는 눕지 않고, 가구나 벽 옆에 붙어서 쉼
      function offRoute(x, z) {
        if (doors.some(d => Math.hypot(x - d, z - 1.5) < 1.1)) return false;
        if (Object.values(ROOMS).some(r => r.goal && Math.hypot(x - r.goal[0], z - r.goal[1]) < 1.0)) return false;
        if (state.path.some(([px, pz]) => Math.hypot(x - px, z - pz) < 0.6)) return false;
        const [i, j] = cellOf(x, z); let edge = false;
        for (let dj = -4; dj <= 4 && !edge; dj++) for (let di = -4; di <= 4; di++) { const a = i + di, b = j + dj; if (a >= 0 && b >= 0 && a < GW && b < GH && blocked[b * GW + a]) { edge = true; break; } }
        return edge;
      }
      // 자는 노벨이 자리는 로봇 경로 계획에서 막아 둠 (로봇과 겹치지 않게)
      let catCells = [];
      function catBlock(on) {
        for (const k of catCells) blocked[k] = 0; catCells = [];
        if (!on) return;
        const [i, j] = cellOf(cat.x, cat.z);
        for (let dj = -5; dj <= 5; dj++) for (let di = -5; di <= 5; di++) {
          const a = i + di, b = j + dj, k = b * GW + a;
          if (a < 0 || b < 0 || a >= GW || b >= GH || blocked[k] || Math.hypot(di, dj) * RES > 0.45) continue;
          blocked[k] = 1; catCells.push(k);
        }
      }
      {                                                       // 처음 자리: 고양이 상자로 막혔던 칸을 풀고, 자는 자리만 다시 막음
        const [i, j] = cellOf(cat.x, cat.z);
        for (let dj = -8; dj <= 8; dj++) for (let di = -8; di <= 8; di++) {
          const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= GW || b >= GH) continue;
          const px = ccx(a), pz = ccz(b);
          blocked[b * GW + a] = walls.some((w) => distSeg(px, pz, w) < INFL) || objects.some((o) => o !== cat && !o.walkable && px > o.box.min.x - 0.28 && px < o.box.max.x + 0.28 && pz > o.box.min.z - 0.28 && pz < o.box.max.z + 0.28) ? 1 : 0;
        }
        catBlock(true);
      }
      let catTracking = false, trackFrom = null, catLost = 0; const lastSeen = [0, 0, 0];
      function catRelocated(from, pre) {
        const nb = objects.filter(p => p !== cat && !p.walkable && p.room === cat.room && p.cls !== "rug").map(p => [Math.hypot(p.x - cat.x, p.z - cat.z), p]).sort((a, b) => a[0] - b[0]);
        const a = nb[0], b = nb.find(q => q[1].cls !== (a && a[1].cls) && q[0] < 2.2);
        const where = !a ? "" : b && a[0] < 2 ? `between the ${a[1].cls} and the ${b[1].cls} ` : a[0] < 1.2 ? `next to the ${a[1].cls} ` : "";
        cat.caption = `Nobel, the POSTECH campus cat, ${pre || "now napping "}${where}in ${ROOMS[cat.room].name}`;
        cat.words = new Set((cat.caption + " " + cat.cls).toLowerCase().split(/[^a-z0-9가-힣]+/).filter(Boolean));
        relinkCat();
        addLog(from === cat.room ? `Nobel moved within ${ROOMS[from].name}` : `Nobel moved: ${ROOMS[from].name} → ${ROOMS[cat.room].name}`, "obj", { x: cat.ex, z: cat.ez }, cat.sig);
        memDirty = true;
      }
      if (/[?&]debug/.test(location.search)) window.__openNobel = openNobel;
      if (/[?&]debug/.test(location.search)) window.__dbg = { cat, state, follow, get track() { return catTrack; }, get lost() { return catTrackLost; }, get hunt() { return hunt; }, go: (x, z) => setPath(plan([state.x, state.z], [x, z]), null), get cg() { return catGoal; }, get cp() { return catPath.length; }, walk: () => { catNext = 0; },
        shot(az, el, d = 0.95) {                              // 테스트용: 노벨이를 원하는 방향에서 찍음
          const R = this._r ||= new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.setSize(520, 520); R.toneMapping = renderer.toneMapping; R.shadowMap.enabled = true;
          const c = new THREE.PerspectiveCamera(35, 1, 0.05, 20), h = -cat.g.rotation.y + az;
          c.position.set(cat.x + Math.cos(h) * Math.cos(el) * d, 0.16 + Math.sin(el) * d, cat.z + Math.sin(h) * Math.cos(el) * d);
          c.lookAt(cat.x, 0.16, cat.z); for (const m of cat.meshes) m.material.color.copy(m.userData.real); R.render(scene, c); return R.domElement.toDataURL("image/png");
        } };
      // "노벨이 어디 있어?": 기억한 자리로 가서 눈으로 확인. 없으면 둘러보고 다른 방을 차례로 찾음.
      // 걷는 중이면 멈출 때까지 따라가고, 멈추면 다가가서 보여 줌. 벽 너머는 본 것으로 치지 않음
      const hunt = { on: false, phase: "", spots: [], ax: 0, az: 0, msg: "" };
      const SPOTS = [[-4.0, -1.25], [0.0, -1.25], [4.0, -1.25], [-3.0, 2.75], [3.0, 2.75]];
      const huntSay = (html, line) => { if (hunt.msg !== html) { hunt.msg = html; askAns.innerHTML = html; if (line) say(line); } };
      function huntGo(x, z, phase) {
        const [i, j] = nearestFree(...cellOf(x, z)); hunt.phase = phase;
        state.focus = 0; state.face = null; state.wait = 0; state.spin = 0;
        setPath(plan([state.x, state.z], [ccx(i), ccz(j)]), "hunt");
      }
      function startHunt() {
        hunt.on = true; hunt.msg = ""; askFocus = cat; state.focus = 0;
        hunt.spots = SPOTS.slice().sort((a, b) => Math.hypot(a[0] - state.x, a[1] - state.z) - Math.hypot(b[0] - state.x, b[1] - state.z));
        if (visible(cat)) { huntTick(); if (hunt.phase) return; }
        if (cat.seen) {
          huntSay(`I last saw <b>Nobel</b> in ${roomName(roomAt(cat.ex, cat.ez))} (${ago(cat.lastObs)}). Going to check…`, "Going to where I last saw Nobel.");
          const dx = state.x - cat.ex, dz = state.z - cat.ez, L = Math.hypot(dx, dz) || 1;
          huntGo(cat.ex + dx / L * 1.1, cat.ez + dz / L * 1.1, "goto");
        } else { huntSay(`I haven't seen <b>Nobel</b> yet. Let me look around…`, "Looking for Nobel…"); huntNext(); }
      }
      function huntNext() {                                   // 아직 안 본 곳 중 가장 가까운 곳으로
        const sp = hunt.spots.shift();
        if (!sp) { hunt.on = false; askFocus = null; huntSay(`I looked everywhere but couldn't find <b>Nobel</b> right now. Cats…`, "Couldn't find Nobel."); return; }
        huntGo(sp[0], sp[1], "search");
      }
      function huntArrive() {
        if (!hunt.on) return;
        if (visible(cat)) { huntTick(); if (hunt.phase === "approach") huntFound(); return; }
        if (hunt.phase === "approach") { hunt.phase = ""; huntTick(); return; }   // 다가가는 사이 시야에서 사라짐
        if (hunt.phase === "goto") huntSay(`<b>Nobel</b> isn't where I last saw it. Looking around…`, "Nobel isn't here anymore.");
        hunt.spots = hunt.spots.filter(([x, z]) => Math.hypot(x - state.x, z - state.z) > 1.5);
        hunt.phase = "scan"; state.focus = 0; state.spin = state.spinAll = Math.PI * 2;
      }
      function huntScanDone() { if (!visible(cat)) huntNext(); }
      function huntFound() {
        hunt.on = false; hunt.phase = "";
        const nb = objects.filter(p => p !== cat && !p.walkable && p.room === cat.room && p.cls !== "rug").sort((a, b) => Math.hypot(a.x - cat.x, a.z - cat.z) - Math.hypot(b.x - cat.x, b.z - cat.z))[0];
        const by = nb && Math.hypot(nb.x - cat.x, nb.z - cat.z) < 1.4 ? ` by the ${nb.cls}` : "";
        hunt.msg = ""; askAns.innerHTML = `Here it is: <b>Nobel, the POSTECH campus cat</b>, ${cat.g.userData.cat.walk.visible ? "standing" : "napping"}${by} in ${roomName(cat.room)}.`;
        say("Found Nobel.");
      }
      function huntTick() {
        if (!hunt.on || !perceiving) return;
        const see = visible(cat), walking = catPath.length > 0 && catWake >= 1;
        if (see && walking) {                                   // 걸어가는 중: 길을 버리고 일정 거리 두고 따라감
          if (hunt.phase !== "follow") {
            hunt.phase = "follow"; state.path = []; state.target = null; state.face = null; state.wait = 0; state.spin = 0; state.focus = 0; pathLine.visible = false;
            huntSay(`There's <b>Nobel</b>, walking in ${roomName(cat.room)}. Following it…`, "Nobel is on the move. Following…");
          }
          return;
        }
        if (see) {                                              // 멈춰 있는 노벨이를 봄: 앞으로 다가가서 보여 줌
          if (hunt.phase === "approach" && Math.hypot(hunt.ax - cat.x, hunt.az - cat.z) < 0.4) return;
          hunt.phase = "approach"; hunt.ax = cat.x; hunt.az = cat.z;
          huntSay(`I see <b>Nobel</b> in ${roomName(cat.room)}. Going closer…`, "I see Nobel.");
          const { gx, gz, face } = standFor(cat), d = Math.hypot(cat.x - state.x, cat.z - state.z);
          if (d < 1.7) { state.path = []; state.target = "obj:cat"; state.face = Math.atan2(cat.z - state.z, cat.x - state.x); state.wait = 0; state.spin = 0; }
          else { setPath(plan([state.x, state.z], [gx, gz]), "obj:cat"); state.face = face; }
          return;
        }
        if (hunt.phase === "follow" && !catTrack) {             // 따라가다 놓침: 마지막으로 본 자리로 가서 다시 찾음
          huntSay(`Lost sight of <b>Nobel</b>. Checking where it went…`, "Lost Nobel. Checking…");
          huntGo(cat.ex, cat.ez, "goto");
        }
      }
      function catTick(dt) {
        if (!introDone || reduce) return;
        if (!catPath.length && time > catNext) {             // 다른 방의 자리로 산책 시작
          // 정해진 자리 없이 집 안 아무 빈 곳으로. 가까운 곳을 어슬렁거리기도 하고 다른 방으로 가기도 함
          const here = cat.room; let tx = cat.x, tz = cat.z;
          const restLeg = Math.random() < 0.4;                // 이번에 도착하면 누울지(40%), 잠깐 멈췄다 또 걸을지
          for (let k = 0; k < 60; k++) {
            const far = Math.random() < 0.55;
            const x = far ? -5.6 + Math.random() * 11.2 : cat.x + (Math.random() - 0.5) * 3;
            const z = far ? -3.6 + Math.random() * 7.2 : cat.z + (Math.random() - 0.5) * 3;
            if (x < -5.7 || x > 5.7 || z < -3.7 || z > 3.7 || !catFree(x, z) || Math.hypot(x - cat.x, z - cat.z) < 1.2) continue;
            if (restLeg && (!offRoute(x, z) || !catFits(x, z))) continue;
            tx = x; tz = z; break;
          }
          catLeg = restLeg; catGoal = [tx, tz];
          catBlock(false);                                    // 일어나면 자던 자리는 다시 지나갈 수 있게
          // 고양이 몸 크기만큼 가구에서 더 떨어진 고양이 전용 지도로 길을 찾음. 길이 없으면 이번엔 안 움직임
          catPath = (search([cat.x, cat.z], [tx, tz], catGrid, catLos) || [[cat.x, cat.z]]).slice(1);
          const standing = cat.g.userData.cat.walk.visible;
          if (!catPath.length) { catNext = time + 2; if (!standing) catBlock(true); return; }
          catFrom = here; catNext = Infinity; catWait = 0; if (!standing) { catWake = 0; catH = -cat.g.rotation.y; }
        }
        const cu = cat.g.userData.cat;
        catMoving = catPath.length > 0 || (catRest < 1 && catWake >= 1);
        if (catPath.length) {
          if (catWake < 1) {                                  // 일어나서 기지개 켜듯 잠깐 멈췄다가 출발
            catWake += dt / 0.8; setCatPose(true);
            cu.walk.position.y = -0.08 * (1 - Math.min(1, catWake));
          } else {
            const [tx, tz] = catPath[0], dx = tx - cat.x, dz = tz - cat.z, d = Math.hypot(dx, dz);
            const want = Math.atan2(dz, dx), turn = wrap(want - catH);
            catH = wrap(catH + turn * Math.min(1, dt * 3.2));               // 몸 방향은 천천히 틂
            catV += ((Math.abs(turn) > 0.6 ? 0.08 : 0.3) - catV) * Math.min(1, dt * 1.8);   // 부드럽게 가속, 모퉁이에선 느리게
            const mv = Math.abs(turn) > 0.9 ? 0 : Math.min(d, catV * dt);   // 많이 꺾어야 하면 제자리에서 먼저 돎
            if (d > 1e-4) moveCatTo(cat.x + dx / d * mv, cat.z + dz / d * mv);   // 위치는 경로 위로만 움직임
            cat.g.rotation.y = -catH;
            catWalkT += dt * catV * 24;
            // 고양이 걸음: 뒷발이 같은 쪽 앞발을 1/4박자 뒤에 따라감 (좌뒤→좌앞→우뒤→우앞)
            const PH = [0, Math.PI, Math.PI * 1.5, Math.PI * 0.5];        // 앞왼, 앞오, 뒤왼, 뒤오
            cu.legs.forEach((h, i) => {
              const ph = catWalkT + PH[i], sw = Math.sin(ph);
              h.rotation.z = sw * 0.38;
              h.position.y = 0.2 + Math.max(0, Math.cos(ph)) * 0.012;      // 앞으로 내딛을 때 살짝 들어 올림
            });
            cu.walk.position.y = Math.abs(Math.sin(catWalkT)) * 0.006;      // 걸음마다 몸이 살짝 오르내림
            cu.walk.rotation.x = Math.sin(catWalkT) * 0.025;                // 어깨가 좌우로 살짝 흔들림
            cu.tail.rotation.x = Math.sin(catWalkT * 0.5) * 0.06; cu.tail.rotation.z = Math.sin(catWalkT * 0.25) * 0.05;
            cu.head.position.y = 0.31;                                      // 머리는 흔들리지 않고 앞을 봄
            cu.head.rotation.y = Math.max(-0.4, Math.min(0.4, turn * 0.6)); // 도는 방향을 먼저 봄
            if (d < (catPath.length > 1 ? 0.12 : 0.08)) { catPath.shift(); if (!catPath.length) {
              if (catLeg) { catNext = time + 6 + Math.random() * 12; catRest = 0; }                  // 자리를 잡고 누움
              else { catNext = time + 1 + Math.random() * 2.5; catV = 0; cu.legs.forEach((h) => { h.rotation.z = 0; h.position.y = 0.2; }); cu.walk.rotation.x = 0; }   // 잠깐 서서 둘러보고 또 걸음
            } }
          }
        } else if (catRest < 1 && catWake >= 1) {             // 도착하면 천천히 웅크리고 잠
          catRest += dt / 1.2;
          cu.walk.position.y = -0.1 * Math.min(1, catRest);
          if (catRest >= 1) { setCatPose(false); catWake = 0; catV = 0; catBlock(true); }
        }
        if (!cat.seen || !perceiving) { catTrack = null; return; }
        const see = visible(cat), walking = catPath.length > 0 && catWake >= 1;
        if (see && walking) catLost = 0; else catLost += dt;
        // 로봇이 걸어가는 노벨이를 몸을 돌려 따라감. 화면 끝으로 빠져나가도 1.5초 동안은 그쪽으로 계속 돌아서 다시 잡음
        // 놓치면 진짜 위치가 아니라 마지막으로 본 자리(그쪽으로 가던 방향)를 따라감 → 노벨이처럼 모퉁이를 돌아가서 다시 찾음
        if (see && walking) { lastSeen[0] = cat.x; lastSeen[1] = cat.z; lastSeen[2] = -cat.g.rotation.y; }
        catTrackLost = !(see && walking);
        catTrack = walking && (see || (catTracking && catLost < 6)) ? (see ? [cat.x, cat.z] : lastSeen) : null;
        if (see && walking) {                                // 보이는 동안 움직임을 계속 추적해서 기억 위치를 갱신
          if (!catTracking) { catTracking = true; trackFrom = roomAt(cat.ex, cat.ez); }
          const r0 = roomAt(cat.ex, cat.ez);
          cat.ex = cat.x; cat.ez = cat.z; cat.sig = 0.1; cat.lastObs = time;
          nodes.cat.pos.set(cat.ex, objY(cat), cat.ez);
          if (roomAt(cat.ex, cat.ez) !== r0) relinkCat();
          setStale(false); catGone = false; memDirty = true;
          return;
        }
        if (catTracking && (!walking || catLost >= 6)) {             // 멈추거나 시야에서 벗어나면 추적 기록을 한 줄로 남김
          catTracking = false; catRelocated(trackFrom, see ? "" : "last seen ");
          return;
        }
        const off = Math.hypot(cat.ex - cat.x, cat.ez - cat.z);
        if (see && off > 0.8) {                              // 안 보는 사이 옮긴 걸 새 자리에서 다시 봄 → 기억을 새 위치로
          const from = roomAt(cat.ex, cat.ez), m = measure(cat);
          cat.ex = m.x; cat.ez = m.z; cat.sig = m.s; cat.n = 1;
          nodes.cat.pos.set(cat.ex, objY(cat), cat.ez);
          relinkCat(); setStale(false); catGone = false;
          catRelocated(from, "");
        } else if (!catGone && off > 0.8 && !visible(cat) && inView(cat.ex, cat.ez) && Math.hypot(cat.ex - state.x, cat.ez - state.z) < 4) {
          catGone = true; setStale(true);                    // 기억한 자리를 봤는데 없음
          addLog("Nobel: not here anymore", "obj", { x: cat.ex, z: cat.ez }, 0);
        }
      }

      /* =========================================================
         16. 기억 되감기: 지금까지 쌓은 기억을 몇 초짜리 타임랩스로 다시 보여 줌
         ========================================================= */
      const replay = { on: false, t0: 0, end: 0, D: 6 };
      const replayBtn = document.createElement("button"); replayBtn.className = "reset"; replayBtn.type = "button"; replayBtn.textContent = "▶ Replay";
      document.getElementById("reset").before(replayBtn);
      let rPath = null;
      replayBtn.addEventListener("click", () => {
        if (replay.on || !G || trail.length < 2) return;
        replay.on = true; replay.t0 = performance.now(); replay.end = time;
        replay.D = Math.min(8, Math.max(4, time / 12));
        rPath = mk("polyline", { class: "rpath" }, G.uL);
        replayBtn.disabled = true;
      });
      function replayTick() {
        const p = Math.min(1, (performance.now() - replay.t0) / 1000 / replay.D), rT = replay.end * p;
        const { X, Y } = G;
        let k = 0; while (k < trailT.length - 1 && trailT[k + 1] <= rT) k++;
        const pts = trail.slice(0, k + 1).map(([x, z]) => `${X(x).toFixed(1)},${Y(z).toFixed(1)}`).join(" ");
        rPath.setAttribute("points", pts);
        const [x, z] = trail[k], q = trail[Math.max(0, k - 1)];
        const deg = Math.atan2(z - q[1], x - q[0]) * 180 / Math.PI;
        G.rob.setAttribute("transform", `translate(${X(x).toFixed(1)} ${Y(z).toFixed(1)}) rotate(${deg.toFixed(1)})`);
        G.fov.style.opacity = 0;
        const shown = (id) => nodes[id] && nodes[id].born <= rT;
        for (const id in items) { const it = items[id], v = shown(id) ? "" : "0"; for (const e of [it.shape, it.unc, it.text]) if (e) e.style.opacity = v; }
        for (const e of gEdges) e.el.style.opacity = shown(e.a) && shown(e.b) ? "" : "0";
        gstat.textContent = `replay ${Math.floor(rT / 60)}:${String(Math.floor(rT % 60)).padStart(2, "0")} / ${Math.floor(replay.end / 60)}:${String(Math.floor(replay.end % 60)).padStart(2, "0")}`;
        if (p < 1) return;
        replay.on = false; replayBtn.disabled = false; rPath.remove(); G.fov.style.opacity = "";
        for (const id in items) for (const e of [items[id].shape, items[id].unc, items[id].text]) if (e) e.style.opacity = "";
        for (const e of gEdges) e.el.style.opacity = "";
      }

      rebuildGraph();
      setupGraph();

      let onScreen = true;
      new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; if (onScreen) kick(); }).observe(viewEl);
      let running = false;
      let gpuReady = false;
      function kick() { if (!gpuReady) return; if (!running) { if (meter.first) mlog("resumed"); running = true; last = performance.now(); requestAnimationFrame(frame); } }

      const pace = { prev: 0, ema: 0, tick: 99 }; const perf = { t0: 0, n: 0 };
      // ?debug: 카드 위에 측정값 표시(그래픽카드 이름, 현재 단계, 실제 초당 장수, 첫 장면까지 걸린 시간, 한 장면 그리는 데 걸린 시간)
      const meter = { on: /[?&]debug/.test(location.search), el: null, n: 0, t: 0, first: 0, draw: 0, lines: [], logEl: null };
      const since = () => ((performance.timeOrigin + performance.now() - (HOST.pageOrigin || performance.timeOrigin)) / 1000).toFixed(1).padStart(6) + "s";
      const mlog = (txt) => { if (!meter.on) return; const l = `${since()}  [3D] ${txt}`; meter.lines.push(l); if (meter.logEl) meter.logEl.appendChild(document.createTextNode(l + "\n")); };
      if (meter.on) {
        meter.el = document.createElement("div"); meter.el.className = "dbg-meter"; cardEl.appendChild(meter.el);
        meter.logEl = document.createElement("div"); meter.logEl.className = "dbg-log"; meter.logEl.hidden = true; cardEl.appendChild(meter.logEl);   // 쌓인 기록(페이지의 복사 버튼이 읽음)
        meter.lines.forEach((l) => meter.logEl.appendChild(document.createTextNode(l + "\n")));
        for (const r of performance.getEntriesByType("resource")) if (/three|world/.test(r.name)) mlog(`download ${r.name.split("/").pop()} · ${Math.round(r.duration)} ms · ${Math.round((r.transferSize || r.encodedBodySize || 0) / 1024)} KB`);
        window.__mlog = mlog;
        mlog(`start · ${HOST.worker ? "worker" : "page"} · GPU ${gpuName} · step ${qi} (${QUAL[qi][0]}x, ${QUAL[qi][1]}fps)`);
        meter.el.style.cssText = "position:absolute;left:6px;bottom:6px;z-index:9;font:11px/1.35 monospace;background:rgba(0,0,0,.72);color:#fff;padding:4px 6px;border-radius:4px;max-width:70%;pointer-events:none;white-space:pre-wrap";
        setInterval(() => {
          const now = performance.now(), fps = meter.t ? meter.n * 1000 / (now - meter.t) : 0; meter.n = 0; meter.t = now;
          earlyLog.splice(0).forEach(mlog);
          if (meter.t0) mlog(`fps ${fps.toFixed(1).padStart(4)} · draw ${meter.draw.toFixed(1).padStart(5)} ms · step ${qi} · screen ${pace.ema ? Math.round(1000 / pace.ema) : "?"}Hz · "${statusEl.textContent}"`);
          meter.t0 = 1;
          meter.el.textContent = `GPU: ${gpuName}\n${HOST.worker ? "worker" : "page"} · step ${qi} (${QUAL[qi][0]}x, ${QUAL[qi][1]}fps max)\nfps ${fps.toFixed(1)} · draw ${meter.draw.toFixed(1)} ms · first frame ${meter.first ? (meter.first / 1000).toFixed(1) + " s" : "…"}`;
        }, 1000);
      }
      function frame(now) {
        if (!onScreen || document.hidden) { running = false; mlog(`paused: ${document.hidden ? "tab hidden" : "3D scrolled out of view"}`); meter.gap = 0; return; }
        if (meter.on) { if (meter.gap && now - meter.gap > 400) mlog(`STALL: no frame for ${Math.round(now - meter.gap)} ms`); meter.gap = now; const np = renderer.info.programs.length; if (np !== meter.np) { if (meter.np) mlog(`new shader programs: ${meter.np} → ${np}`); meter.np = np; } }
        // 화면 주사율(60·120·144Hz…)의 정확히 몇 번째 장마다 그림 → 간격이 고르게(떨림 없이). 초당 FPS장 안팎
        if (pace.prev && pace.skip) { const g = now - pace.prev; if (g > 2 && g < 50) pace.ema = pace.ema ? pace.ema * 0.95 + g * 0.05 : g; }   // 그리지 않은 장 사이 간격 = 화면 주사율
        pace.prev = now; pace.skip = true;
        const every = Math.max(1, Math.round(1000 / FPS / (pace.ema || 16.7)));
        if (++pace.tick < every) { requestAnimationFrame(frame); return; }
        pace.tick = 0; pace.skip = false;
        // 2초마다 실제로 그린 장수를 세서, 목표의 70%도 못 그리면 한 단계 가볍게
        if (!perf.t0 || now - perf.t0 > 2600) { perf.t0 = now; perf.n = 0; }
        else if (++perf.n && now - perf.t0 > 2000) {
          if (time > 4 && perf.n < (now - perf.t0) / 1000 * FPS * 0.7 && qi < QUAL.length - 1) {
            qi++; FPS = QUAL[qi][1]; mlog(`slow (${perf.n} frames in ${((now - perf.t0) / 1000).toFixed(1)} s) → step ${qi}: ${QUAL[qi][0]}x, ${FPS}fps`); renderer.setPixelRatio(Math.min(devicePixelRatio, QUAL[qi][0])); layout();
          }
          perf.t0 = now; perf.n = 0;
        }
        const dt = document.documentElement.classList.contains("fx-open") ? 0 : Math.min((now - last) / 1000, 0.2); last = now; time += dt;   // 오프닝 동안 로봇은 기다림
        for (let left = dt; left > 1e-6; left -= 0.05) { const h = Math.min(0.05, left); step(h); catTick(h); }   // 장수가 적어도 움직임 속도는 같게
        huntTick();

        if (!frame.n) { frame.n = 1; if (/[?&]debug/.test(location.search)) console.log("3D first frame"); }
        idPass(false);
        for (const o of objects) {
          const v = visible(o);
          if (perceiving && !o.seen && v) observe(o, time);
          else if (perceiving && o.seen && v && time - o.lastObs > 0.4 && o.n < 60) { o.lastObs = time; refine(o); }
          o.det.visible = (perceiving && v && !o.walkable && !closeUp(o)) || o === hoverO;   // 마우스를 올린 물체도 박스로 표시
        }
        if (graphDirty) syncGraph(true);
        moveGraph(Math.min(1, dt * 3));
        if (time - labelsAt > 0.8) { relayoutLabels(); labelsAt = time; }
        if (time - edgesAt > 0.1) { rebuildGraph(); edgesAt = time; }
        if (replay.on) replayTick(); else syncRobot();
        syncTrail();

        for (const o of objects) {
          if (o.seen && o.t < 1) {
            o.t = Math.min(1, o.t + dt * (reduce ? 100 : 1.6));
            for (const m of o.meshes) m.material.color.copy(UNSEEN).lerp(m.userData.real, o.t);
          }
        }
        for (const id in nodes) {
          const n = nodes[id], age = time - n.born;
          const s = reduce ? 1 : Math.min(1, age / 0.35);
          n.mesh.scale.setScalar(0.001 + s * (1 + 0.5 * Math.sin(Math.min(1, age / 0.35) * Math.PI)));
          n.mesh.position.lerp(n.pos, Math.min(1, dt * 3));
          n.mesh.material.color.copy(SIG).lerp(INK, Math.min(1, Math.max(0, (age - 0.4) / 1.2)));
        }

        robot.position.set(state.x, 0, state.z);
        robot.rotation.y = -state.h;
        fanPos.set([state.x, 0.015, state.z], 0);
        for (let k = 0; k <= FAN; k++) {
          const a = state.h - FOV_H / 2 + FOV_H * k / FAN, dx = Math.cos(a), dz = Math.sin(a);
          const t = Math.min(wallHit(dx, dz), RANGE);
          fanPos.set([state.x + dx * t, 0.015, state.z + dz * t], (k + 1) * 3);
        }
        fanGeo.attributes.position.needsUpdate = true;
        fanGeo.computeBoundingSphere();
        updateEye();
        headLight.position.copy(eye.position);
        headLight.target.position.set(state.x + Math.cos(state.h) * 3, 0.25, state.z + Math.sin(state.h) * 3);

        for (const r in roomNodeEls) {
          const n = nodes["room:" + r]; if (!n) continue;
          proj.copy(n.pos).project(camera);
          const el = roomNodeEls[r];
          el.style.transform = `translate(${((proj.x + 1) / 2 * W - el.offsetWidth / 2).toFixed(1)}px, ${((1 - proj.y) / 2 * Hh - el.offsetHeight - 10).toFixed(1)}px)`;
        }

        renderer.setScissorTest(false);
        renderer.setViewport(0, 0, W, Hh);
        renderer.setClearColor(BG);
        const tDraw = performance.now();
        if (shadowDirty || now - shadowAt > 150) { renderer.shadowMap.needsUpdate = true; shadowAt = now; shadowDirty = false; }   // 그림자: 초당 7번쯤만
        renderOverview();
        if (camRect.w > 0) {
          const y = Hh - (camRect.y + camRect.h);
          renderer.setScissorTest(true);
          renderer.setViewport(camRect.x, y, camRect.w, camRect.h);
          renderer.setScissor(camRect.x, y, camRect.w, camRect.h);
          renderer.setClearColor("#F4F0E8");
          if (orbiting()) { placeOrbit(); renderer.render(scene, orbitCam); bbs.forEach((el) => el.style.display = "none"); }
          else { renderer.render(scene, eye); drawBoxes(); }
          camTag.style.opacity = orbiting() && time < ORBIT - FLY * 0.5 ? 1 : 0;
        }

        if (meter.on) { meter.n++; meter.draw = meter.draw * 0.9 + (performance.now() - tDraw) * 0.1; if (!meter.first) mlog("first frame drawn"); if (!meter.first) meter.first = performance.timeOrigin + performance.now() - (HOST.pageOrigin || performance.timeOrigin); }   // 페이지 열린 때부터
        if (memDirty && now - saveAt > 1500) { save(); saveAt = now; memDirty = false; }
        requestAnimationFrame(frame);
      }
      document.addEventListener("visibilitychange", () => { if (!document.hidden) kick(); });
      // 셰이더 준비를 물체 단위로 잘게 나눠 함: 사이사이 브라우저가 클릭·스크롤을 처리할 수 있음
      {
        const items = []; scene.traverse((o) => { if (o.isMesh || o.isLine || o.isPoints || o.isSprite) items.push(o); });
        let k = 0; const par = renderer.extensions.has("KHR_parallel_shader_compile");
        const start = () => { if (!gpuReady) { gpuReady = true; kick(); } };
        const slice = () => {
          const t = performance.now();
          try {
            while (k < items.length && performance.now() - t < 8) {
              const it = items[k++]; renderer.compile(it, camera, scene);
              if (!par) for (const m of [].concat(it.material || [])) { const pr = renderer.properties.get(m).currentProgram; if (pr) pr.getUniforms(); }   // 여기서 바로 완성시켜 한 번에 몰리지 않게
            }
          } catch (e) { k = items.length; }
          if (k < items.length) { setTimeout(slice, 0); return; }
          // 브라우저가 백그라운드 컴파일을 지원하면 끝날 때까지 잠깐 기다림(최대 2초), 아니면 바로 시작
          if (par && renderer.compileAsync) { renderer.compileAsync(scene, camera).then(start, start); setTimeout(start, 10000); } else start();   // 뒤에서 준비가 끝나면 그리기 시작(그동안 왼쪽은 자유롭게)
        };
        if (HOST.worker) {                                // 일꾼: 모든 물체(안 보이는 것 포함)의 셰이더를 미리 한꺼번에 준비 → 나중에 새 물체가 보일 때 멈추지 않게
          const hid = []; scene.traverse((o) => { if (!o.visible) { hid.push(o); o.visible = true; } });
          const t0 = performance.now(), done = () => { hid.forEach((o) => (o.visible = false)); mlog(`shaders ready in ${Math.round(performance.now() - t0)} ms (${renderer.info.programs.length} programs)`); start(); };
          try { Promise.all([renderer.compileAsync(scene, eye), renderer.compileAsync(idScene, eye)]).then(done, done); } catch (e) { done(); }   // 로봇 눈(물체 색 구분) 화면도 같이
        }                         // 일꾼에선 멈춰도 페이지와 상관없으니 바로 그리며 준비(제일 빠름)
        else setTimeout(slice, 0);
      }
    }
}
