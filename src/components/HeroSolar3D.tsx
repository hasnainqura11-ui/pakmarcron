import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp, Sun, Volume2, VolumeX } from 'lucide-react';
import { BRAND_ASSETS } from '../data/companyData';
import { soundEngine } from '../utils/soundEngine';

type SystemScale = 5 | 15 | 50;
type CameraPreset = 'overview' | 'array' | 'storage';

const CAMERA_TARGETS: Record<CameraPreset, { pos: [number, number, number]; target: [number, number, number] }> = {
  overview: { pos: [6.8, 4.1, 8.2], target: [0.3, 1.0, 0] },
  array: { pos: [2.6, 3.3, 4.6], target: [-0.3, 1.7, 0] },
  storage: { pos: [-4.2, 2.2, 4.1], target: [-2.7, 1.05, 0.2] },
};

// Module-level reusable math helpers (zero GC inside animation loop)
const _camGoal = new THREE.Vector3();
const _targetGoal = new THREE.Vector3();
const _sunColor = new THREE.Color();
const _skyColor = new THREE.Color();

function createSolarCellTexture(maxAniso: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Deep monocrystalline cobalt-silicon base
  const grad = ctx.createLinearGradient(0, 0, 1024, 512);
  grad.addColorStop(0, '#072248');
  grad.addColorStop(0.5, '#0B3770');
  grad.addColorStop(1, '#061D3D');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  // Anodized silver outer border
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, 1010, 498);

  // 12x6 half-cut monocrystalline cells with chamfered corners
  const cols = 12;
  const rows = 6;
  const pad = 22;
  const cellW = (1024 - pad * 2) / cols;
  const cellH = (512 - pad * 2) / rows;

  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      const x = pad + c * cellW + 2;
      const y = pad + r * cellH + 2;
      const w = cellW - 4;
      const h = cellH - 4;

      ctx.fillStyle = (c + r) % 2 === 0 ? '#0B3A75' : '#082E60';
      ctx.fillRect(x, y, w, h);

      // Fine silver busbars
      ctx.strokeStyle = 'rgba(203, 213, 225, 0.35)';
      ctx.lineWidth = 1;
      for (let b = 1; b <= 3; b++) {
        const bx = x + (w / 4) * b;
        ctx.beginPath();
        ctx.moveTo(bx, y);
        ctx.lineTo(bx, y + h);
        ctx.stroke();
      }
    }
  }

  // Center module divider line
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(pad, 253, 1024 - pad * 2, 6);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

function createInverterDisplayTexture(maxAniso: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 160;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#061830';
  ctx.fillRect(0, 0, 256, 160);

  ctx.strokeStyle = '#0057A8';
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, 240, 144);

  ctx.fillStyle = '#F0AC00';
  ctx.font = 'bold 20px monospace';
  ctx.fillText('PAK MACRON PRO', 24, 38);

  ctx.fillStyle = '#38BDF8';
  ctx.font = '15px monospace';
  ctx.fillText('PV: 584V  MPPT: OK', 24, 72);
  ctx.fillStyle = '#34D399';
  ctx.fillText('SOC: 98%  GRID: SYNC', 24, 102);
  ctx.fillStyle = '#E2E8F0';
  ctx.font = '13px monospace';
  ctx.fillText('SKARDU HIGH-ALT', 24, 132);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

export function HeroSolar3D() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [sunHour, setSunHour] = useState<number>(12.2); // 7.0 to 17.0
  const [scaleKw, setScaleKw] = useState<SystemScale>(15);
  const [preset, setPreset] = useState<CameraPreset>('overview');
  const [dockOpen, setDockOpen] = useState<boolean>(true);
  const [muted, setMuted] = useState<boolean>(() => soundEngine.isMuted());
  const [webglFailed, setWebglFailed] = useState<boolean>(false);

  // Refs synced to Three.js render loop without tearing down WebGL context
  const sunHourRef = useRef<number>(sunHour);
  const scaleKwRef = useRef<SystemScale>(scaleKw);
  const presetRef = useRef<CameraPreset>(preset);
  const cameraAnimatingRef = useRef<boolean>(false);

  useEffect(() => {
    sunHourRef.current = sunHour;
  }, [sunHour]);

  useEffect(() => {
    scaleKwRef.current = scaleKw;
  }, [scaleKw]);

  useEffect(() => {
    presetRef.current = preset;
    cameraAnimatingRef.current = true;
  }, [preset]);

  // Derived real-time telemetry for the bottom dock readout
  const normalizedDay = (sunHour - 7) / 10; // 0..1
  const solarEfficiency = Math.max(0.18, Math.sin(normalizedDay * Math.PI));
  const liveKw = (scaleKw * solarEfficiency * 0.94).toFixed(1);
  const formattedHour = (() => {
    const whole = Math.floor(sunHour);
    const mins = Math.round((sunHour - whole) * 60);
    const suffix = whole >= 12 ? 'PM' : 'AM';
    const hour12 = whole > 12 ? whole - 12 : whole === 0 ? 12 : whole;
    return `${hour12}:${mins.toString().padStart(2, '0')} ${suffix}`;
  })();

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 600;
    renderer.setSize(width, height);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
    };
    const onContextRestored = () => {
      // Scene re-renders on next tick
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#07172E');
    scene.fog = new THREE.FogExp2('#07172E', 0.022);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 140);
    camera.position.set(...CAMERA_TARGETS.overview.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = Math.PI / 2 - 0.05;
    controls.minPolarAngle = 0.25;
    controls.minDistance = 3.2;
    controls.maxDistance = 16;
    controls.enablePan = false;
    controls.target.set(...CAMERA_TARGETS.overview.target);
    controls.addEventListener('start', () => {
      cameraAnimatingRef.current = false;
    });

    // Lighting rig: warm directional Sun + cool sky/ground HemisphereLight + rim fill
    const hemiLight = new THREE.HemisphereLight('#8EC5FC', '#1E293B', 0.85);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight('#FFE4A0', 2.4);
    sunLight.position.set(8, 12, 6);
    sunLight.castShadow = !isSoftwareGl;
    sunLight.shadow.mapSize.set(1024, 1024);
    sunLight.shadow.camera.near = 1;
    sunLight.shadow.camera.far = 36;
    const d = 8;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d;
    sunLight.shadow.camera.bottom = -d;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.02;
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight('#38BDF8', 0.7);
    rimLight.position.set(-7, 5, -6);
    scene.add(rimLight);

    // Visible glowing sun disc in sky
    const sunOrbGeo = new THREE.SphereGeometry(0.65, 24, 24);
    const sunOrbMat = new THREE.MeshBasicMaterial({ color: '#F0AC00' });
    const sunOrb = new THREE.Mesh(sunOrbGeo, sunOrbMat);
    scene.add(sunOrb);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const cellTex = createSolarCellTexture(maxAniso);
    const lcdTex = createInverterDisplayTexture(maxAniso);

    // Terrain & Karakoram rocky ground
    const groundGeo = new THREE.CircleGeometry(45, 64);
    const groundMat = new THREE.MeshStandardMaterial({
      color: '#0E1F38',
      roughness: 0.92,
      metalness: 0.08,
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // Subtle engineering grid overlay offset by +0.02 to prevent Z-fighting
    const gridHelper = new THREE.GridHelper(24, 24, '#1E40AF', '#102A4C');
    gridHelper.position.y = 0.02;
    scene.add(gridHelper);

    // Karakoram mountain ring around horizon perimeter
    const mountainMat = new THREE.MeshStandardMaterial({
      color: '#172C4B',
      roughness: 0.88,
      metalness: 0.05,
      flatShading: true,
    });
    const snowMat = new THREE.MeshStandardMaterial({
      color: '#CBD5E1',
      roughness: 0.65,
      metalness: 0.05,
      flatShading: true,
    });
    const mountainGroup = new THREE.Group();
    const peakCount = 24;
    for (let i = 0; i < peakCount; i++) {
      const angle = (i / peakCount) * Math.PI * 2;
      const dist = 22 + (i % 3) * 4.5;
      const h = 4.5 + ((i * 7) % 5) * 1.4;
      const r = 3.2 + (i % 4) * 0.9;
      const coneGeo = new THREE.ConeGeometry(r, h, 6);
      const peak = new THREE.Mesh(coneGeo, mountainMat);
      peak.position.set(Math.cos(angle) * dist, h / 2 - 0.1, Math.sin(angle) * dist);
      peak.rotation.y = i * 0.6;
      mountainGroup.add(peak);

      const capGeo = new THREE.ConeGeometry(r * 0.36, h * 0.36, 6);
      const cap = new THREE.Mesh(capGeo, snowMat);
      cap.position.set(peak.position.x, h * 0.82 - 0.05, peak.position.z);
      cap.rotation.y = peak.rotation.y;
      mountainGroup.add(cap);
    }
    scene.add(mountainGroup);

    // Shared PBR materials for the composite solar engineering rig
    const concreteMat = new THREE.MeshStandardMaterial({
      color: '#334155',
      roughness: 0.88,
      metalness: 0.05,
    });
    const steelMat = new THREE.MeshPhysicalMaterial({
      color: '#94A3B8',
      roughness: 0.28,
      metalness: 0.88,
      clearcoat: 0.3,
    });
    const macronBlueMat = new THREE.MeshPhysicalMaterial({
      color: '#0057A8',
      roughness: 0.32,
      metalness: 0.65,
      clearcoat: 0.6,
    });
    const amberAccentMat = new THREE.MeshStandardMaterial({
      color: '#F0AC00',
      roughness: 0.35,
      metalness: 0.5,
      emissive: '#F0AC00',
      emissiveIntensity: 0.18,
    });
    const panelFaceMat = new THREE.MeshPhysicalMaterial({
      map: cellTex,
      roughness: 0.14,
      metalness: 0.25,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      reflectivity: 0.95,
    });

    // === Composite 1: Dual-Axis Tracking Solar Array Group (8+ distinct parts) ===
    const solarArrayGroup = new THREE.Group();
    solarArrayGroup.position.set(0.7, 0, 0);

    // Concrete foundation pad
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.22, 2.2), concreteMat);
    plinth.position.y = 0.11;
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    solarArrayGroup.add(plinth);

    // Anchor bolts (4 corner bolts)
    const boltGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.08, 8);
    [
      [-0.75, 0.24, -0.75],
      [0.75, 0.24, -0.75],
      [-0.75, 0.24, 0.75],
      [0.75, 0.24, 0.75],
    ].forEach(([bx, by, bz]) => {
      const bolt = new THREE.Mesh(boltGeo, steelMat);
      bolt.position.set(bx, by, bz);
      solarArrayGroup.add(bolt);
    });

    // Main steel pedestal column
    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.32, 1.55, 20), steelMat);
    pedestal.position.y = 0.98;
    pedestal.castShadow = true;
    solarArrayGroup.add(pedestal);

    // Cobalt actuator collar
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.24, 20), macronBlueMat);
    collar.position.y = 1.62;
    solarArrayGroup.add(collar);

    // Pivoting tracker yoke + panel head
    const trackerHead = new THREE.Group();
    trackerHead.position.y = 1.85;

    const torqueTube = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 4.4, 16), steelMat);
    torqueTube.rotation.z = Math.PI / 2;
    torqueTube.castShadow = true;
    trackerHead.add(torqueTube);

    // Cross purlins
    [-1.6, -0.55, 0.55, 1.6].forEach((px) => {
      const purlin = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 2.75), steelMat);
      purlin.position.set(px, 0.08, 0);
      trackerHead.add(purlin);
    });

    // Panel modules (6 panels in 3x2 grid; extra wing panels toggle with scaleKw)
    const panelGeo = new THREE.BoxGeometry(1.42, 0.055, 1.24);
    const frameBackMat = new THREE.MeshStandardMaterial({ color: '#E2E8F0', roughness: 0.4, metalness: 0.75 });
    const panelMaterials = [
      frameBackMat,
      frameBackMat,
      panelFaceMat, // top face
      frameBackMat,
      frameBackMat,
      frameBackMat,
    ];

    const wingPanels: THREE.Mesh[] = [];
    const colPositions = [-2.25, -0.75, 0.75, 2.25];
    const rowPositions = [-0.66, 0.66];

    colPositions.forEach((cx, ci) => {
      rowPositions.forEach((rz) => {
        const panel = new THREE.Mesh(panelGeo, panelMaterials);
        panel.position.set(cx, 0.14, rz);
        panel.castShadow = true;
        panel.receiveShadow = true;
        trackerHead.add(panel);
        if (ci === 0 || ci === 3) {
          wingPanels.push(panel);
        }
      });
    });

    // Gold brand trim bar along front edge of array
    const frontTrim = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.04, 0.05), amberAccentMat);
    frontTrim.position.set(0, 0.14, 1.32);
    trackerHead.add(frontTrim);

    solarArrayGroup.add(trackerHead);
    scene.add(solarArrayGroup);

    // === Composite 2: Inverter & LiFePO4 Battery Station (grounded on concrete pad) ===
    const storageGroup = new THREE.Group();
    storageGroup.position.set(-2.7, 0, 0.2);

    const stationBase = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.18, 1.15), concreteMat);
    stationBase.position.y = 0.09;
    stationBase.receiveShadow = true;
    stationBase.castShadow = true;
    storageGroup.add(stationBase);

    // Engineering backboard frame
    const rackPostL = new THREE.Mesh(new THREE.BoxGeometry(0.09, 2.1, 0.09), steelMat);
    rackPostL.position.set(-0.78, 1.14, -0.35);
    storageGroup.add(rackPostL);

    const rackPostR = new THREE.Mesh(new THREE.BoxGeometry(0.09, 2.1, 0.09), steelMat);
    rackPostR.position.set(0.78, 1.14, -0.35);
    storageGroup.add(rackPostR);

    const backboard = new THREE.Mesh(new THREE.BoxGeometry(1.65, 1.85, 0.06), concreteMat);
    backboard.position.set(0, 1.14, -0.35);
    storageGroup.add(backboard);

    // Hybrid Inverter Chassis
    const inverterBody = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.88, 0.24), macronBlueMat);
    inverterBody.position.set(-0.38, 1.48, -0.18);
    inverterBody.castShadow = true;
    storageGroup.add(inverterBody);

    const inverterScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.46, 0.28),
      new THREE.MeshBasicMaterial({ map: lcdTex })
    );
    inverterScreen.position.set(-0.38, 1.58, -0.055);
    storageGroup.add(inverterScreen);

    // Stacked Modular LiFePO4 Battery Cabinets (3 modules)
    const batteryMat = new THREE.MeshPhysicalMaterial({
      color: '#F1F5F9',
      roughness: 0.3,
      metalness: 0.15,
      clearcoat: 0.5,
    });
    const extraBatteryModules: THREE.Mesh[] = [];
    for (let b = 0; b < 3; b++) {
      const bat = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.36, 0.36), batteryMat);
      bat.position.set(0.38, 0.38 + b * 0.4, -0.14);
      bat.castShadow = true;
      storageGroup.add(bat);

      const ledBar = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.03, 0.02), amberAccentMat);
      ledBar.position.set(0.38, 0.43 + b * 0.4, 0.045);
      storageGroup.add(ledBar);

      if (b > 0) extraBatteryModules.push(bat, ledBar);
    }

    // DC Conduit pipe connecting solar pedestal to inverter station
    const conduitCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.7, 0.25, 0),
      new THREE.Vector3(-0.6, 0.16, 0.15),
      new THREE.Vector3(-1.8, 0.16, 0.12),
      new THREE.Vector3(-3.08, 0.65, 0.02),
      new THREE.Vector3(-3.08, 1.1, 0.02),
    ]);
    const conduitGeo = new THREE.TubeGeometry(conduitCurve, 28, 0.045, 10, false);
    const conduitMesh = new THREE.Mesh(conduitGeo, steelMat);
    conduitMesh.castShadow = true;
    scene.add(conduitMesh);

    // Flowing golden energy pulse beads along conduit
    const pulseBeads: THREE.Mesh[] = [];
    const beadGeo = new THREE.SphereGeometry(0.065, 12, 12);
    for (let p = 0; p < 5; p++) {
      const bead = new THREE.Mesh(beadGeo, amberAccentMat);
      scene.add(bead);
      pulseBeads.push(bead);
    }

    scene.add(storageGroup);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 600;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const _beadPos = new THREE.Vector3();

    function tick() {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      // Update Sun Position & Sky Color from sunHourRef
      const dayT = (sunHourRef.current - 7) / 10; // 0..1
      const sunAngle = (dayT - 0.5) * Math.PI * 0.82; // -74deg to +74deg
      const sunX = Math.sin(sunAngle) * 14;
      const sunY = Math.max(2.6, Math.cos(sunAngle) * 13);
      const sunZ = 7.5;

      sunLight.position.set(sunX, sunY, sunZ);
      sunOrb.position.set(sunX * 1.45, sunY * 1.35, -18);

      // Warm golden-hour color shift near morning/evening vs crisp noon
      const elevationFactor = Math.cos(sunAngle);
      _sunColor.set('#FFE9B0').lerp(new THREE.Color('#F59E0B'), Math.max(0, 1 - elevationFactor * 1.25));
      sunLight.color.copy(_sunColor);
      sunLight.intensity = 1.6 + elevationFactor * 1.1;

      _skyColor.set('#07172E').lerp(new THREE.Color('#0E294D'), elevationFactor * 0.6);
      scene.background = _skyColor;
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.copy(_skyColor);
      }

      // Smoothly damp solar tracker rotation to follow sun
      const targetTiltX = 0.34 + (1 - elevationFactor) * 0.25;
      const targetYawY = -sunAngle * 0.45;
      trackerHead.rotation.x = THREE.MathUtils.damp(trackerHead.rotation.x, targetTiltX, 5, delta);
      trackerHead.rotation.y = THREE.MathUtils.damp(trackerHead.rotation.y, targetYawY, 5, delta);

      // Show/hide wing panels & extra batteries based on system scale
      const showWings = scaleKwRef.current >= 15;
      wingPanels.forEach((wp) => {
        wp.visible = showWings;
      });
      const showExtraBat = scaleKwRef.current >= 15;
      extraBatteryModules.forEach((bm) => {
        bm.visible = showExtraBat;
      });
      // Scale whole rig subtly when 50 kW industrial is chosen
      const targetScale = scaleKwRef.current === 50 ? 1.12 : scaleKwRef.current === 15 ? 1.0 : 0.88;
      solarArrayGroup.scale.x = THREE.MathUtils.damp(solarArrayGroup.scale.x, targetScale, 6, delta);
      solarArrayGroup.scale.y = THREE.MathUtils.damp(solarArrayGroup.scale.y, targetScale, 6, delta);
      solarArrayGroup.scale.z = THREE.MathUtils.damp(solarArrayGroup.scale.z, targetScale, 6, delta);

      // Animate energy pulse beads along conduit
      const flowSpeed = 0.25 + elevationFactor * 0.35;
      pulseBeads.forEach((bead, idx) => {
        const u = (elapsed * flowSpeed + idx / pulseBeads.length) % 1;
        conduitCurve.getPointAt(u, _beadPos);
        bead.position.copy(_beadPos);
      });

      // Smooth camera preset transitions
      if (cameraAnimatingRef.current) {
        const cfg = CAMERA_TARGETS[presetRef.current];
        _camGoal.set(...cfg.pos);
        _targetGoal.set(...cfg.target);

        camera.position.x = THREE.MathUtils.damp(camera.position.x, _camGoal.x, 4.5, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _camGoal.y, 4.5, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _camGoal.z, 4.5, delta);

        controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetGoal.x, 4.5, delta);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetGoal.y, 4.5, delta);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetGoal.z, 4.5, delta);

        if (camera.position.distanceTo(_camGoal) < 0.05) {
          cameraAnimatingRef.current = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      controls.dispose();
      cellTex.dispose();
      lcdTex.dispose();
      envTex.dispose();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
      renderer.dispose();
    };
  }, []);

  const handleToggleSound = () => {
    const nowMuted = soundEngine.toggleMute();
    setMuted(nowMuted);
  };

  return (
    <div className="relative w-full h-full min-h-[540px] lg:min-h-[640px] bg-[#07172E] overflow-hidden select-none">
      {/* Isolated WebGL canvas mount */}
      {!webglFailed ? (
        <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
      ) : (
        <div className="w-full h-full relative">
          <img
            src={BRAND_ASSETS.images.skarduVilla}
            alt="Pak Macron Solar PV installation in Skardu"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#07172E] via-[#07172E]/40 to-transparent" />
        </div>
      )}

      {/* Subtle top-right live telemetry readout (unboxed, clean tabular numbers, no pulsing dots) */}
      <div className="pointer-events-none absolute top-4 right-4 z-10 flex items-center gap-4 bg-[#061830]/90 border border-white/15 rounded-lg px-3.5 py-2 text-xs text-slate-200">
        <div>
          <span className="text-slate-400 mr-1.5">Skardu Sun</span>
          <span className="font-mono tabular-nums font-semibold text-[#F0AC00]">{formattedHour}</span>
        </div>
        <span className="text-white/20" aria-hidden="true">|</span>
        <div>
          <span className="text-slate-400 mr-1.5">Live Yield</span>
          <span className="font-mono tabular-nums font-semibold text-white">{liveKw} kW</span>
        </div>
      </div>

      {/* Unified Collapsible Bottom Control Dock (solid dark surface, zero backdrop-blur over WebGL) */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 w-[94%] max-w-[720px] flex flex-col items-center">
        <button
          type="button"
          onClick={() => {
            soundEngine.playToggleClick(!dockOpen);
            setDockOpen((prev) => !prev);
          }}
          className="mb-1.5 inline-flex items-center gap-1.5 rounded-t-lg bg-[#061830]/95 border border-b-0 border-white/15 px-3 py-1 text-[11px] font-medium text-slate-200 hover:text-white transition-colors whitespace-nowrap"
        >
          {dockOpen ? <ChevronDown className="w-3.5 h-3.5 text-[#F0AC00]" /> : <ChevronUp className="w-3.5 h-3.5 text-[#F0AC00]" />}
          {dockOpen ? 'Hide 3D Controls' : 'Show 3D Controls'}
        </button>

        {dockOpen && (
          <div className="w-full rounded-xl bg-[#061830]/95 border border-white/15 px-4 py-3 shadow-2xl flex flex-wrap items-center justify-between gap-3">
            {/* Sun Elevation Slider */}
            <div className="flex items-center gap-2.5 min-w-[190px] flex-1">
              <Sun className="w-4 h-4 text-[#F0AC00] shrink-0" />
              <div className="flex-1">
                <div className="flex items-center justify-between text-[11px] text-slate-300 mb-1">
                  <span>Sun Angle</span>
                  <span className="font-mono tabular-nums text-[#F0AC00]">{formattedHour}</span>
                </div>
                <input
                  type="range"
                  min={7}
                  max={17}
                  step={0.2}
                  value={sunHour}
                  aria-label="Sun time of day"
                  onChange={(e) => {
                    soundEngine.playSliderTick();
                    setSunHour(parseFloat(e.target.value));
                  }}
                  className="w-full h-1.5 accent-[#F0AC00] cursor-pointer"
                />
              </div>
            </div>

            {/* System Scale Switcher */}
            <div className="flex items-center gap-1 bg-white/5 p-1 rounded-lg border border-white/10">
              {([5, 15, 50] as SystemScale[]).map((kw) => (
                <button
                  key={kw}
                  type="button"
                  onClick={() => {
                    soundEngine.playKeyClick(kw);
                    setScaleKw(kw);
                  }}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    scaleKw === kw
                      ? 'bg-[#F0AC00] text-[#061830] font-semibold'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {kw} kW
                </button>
              ))}
            </div>

            {/* Camera Angle Presets */}
            <div className="flex items-center gap-1 bg-white/5 p-1 rounded-lg border border-white/10">
              {(['overview', 'array', 'storage'] as CameraPreset[]).map((view, idx) => (
                <button
                  key={view}
                  type="button"
                  onClick={() => {
                    soundEngine.playKeyClick(idx + 3);
                    setPreset(view);
                  }}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md capitalize transition-colors whitespace-nowrap shrink-0 ${
                    preset === view
                      ? 'bg-[#0057A8] text-white'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {view}
                </button>
              ))}
            </div>

            {/* Audio Feedback Toggle */}
            <button
              type="button"
              onClick={handleToggleSound}
              aria-label={muted ? 'Unmute calculator and UI sound' : 'Mute calculator and UI sound'}
              className="p-2 rounded-lg bg-white/5 border border-white/10 text-slate-200 hover:text-[#F0AC00] transition-colors shrink-0"
              title={muted ? 'Unmute Audio Feedback' : 'Mute Audio Feedback'}
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-[#F0AC00]" />}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
