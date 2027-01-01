import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { LECTURES_META } from '../data/questionBankData';
import { QualityMode, ThemeMode } from '../types';

interface ConstellationCanvasProps {
  quality: QualityMode;
  theme: ThemeMode;
  activeTab: 'doctor' | 'bank';
}

// Reusable module-level math helpers to avoid per-frame GC allocations.
const _dummy = new THREE.Object3D();
const _pointerNdc = new THREE.Vector2(99, 99);
const _tempColor = new THREE.Color();

function createSoftParticleTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.28, 'rgba(255,255,255,0.65)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function detectSoftwareGl(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function ConstellationCanvas({ quality, theme, activeTab }: ConstellationCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  const qualityRef = useRef<QualityMode>(quality);
  const themeRef = useRef<ThemeMode>(theme);
  const activeTabRef = useRef<'doctor' | 'bank'>(activeTab);

  useEffect(() => {
    qualityRef.current = quality;
  }, [quality]);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    activeTabRef.current = activeTab;
  }, [activeTab]);

  useEffect(() => {
    if (quality === 'off') return;
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, quality === 'lite' ? 1.25 : 2),
    );
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const darkBg = new THREE.Color(0x060913);
    const lightBg = new THREE.Color(0xf4f6fb);
    const initialBg = themeRef.current === 'dark' ? darkBg : lightBg;
    scene.fog = new THREE.FogExp2(initialBg.getHex(), 0.032);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(
      48,
      window.innerWidth / window.innerHeight,
      0.1,
      120,
    );
    camera.position.set(0, 1.4, 15.5);

    // Warm/cool studio lighting rig
    const hemi = new THREE.HemisphereLight(0x93c5fd, 0x1e1b4b, themeRef.current === 'dark' ? 0.95 : 1.3);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, 1.8);
    keyLight.position.set(9, 10, 12);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x22d3ee, 1.2);
    rimLight.position.set(-10, -4, -8);
    scene.add(rimLight);

    const coreLight = new THREE.PointLight(0x6366f1, 14, 24, 2);
    coreLight.position.set(0, 0, 0);
    scene.add(coreLight);

    // Constellation root group
    const rootGroup = new THREE.Group();
    rootGroup.position.set(3.2, 0.3, -2);
    scene.add(rootGroup);

    // ---------- 1. Central Processing / Data Hub (Composite 8-part model) ----------
    const hubGroup = new THREE.Group();
    rootGroup.add(hubGroup);

    const coreGeo = new THREE.OctahedronGeometry(1.05, 1);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x6366f1,
      emissive: 0x4338ca,
      emissiveIntensity: 0.75,
      metalness: 0.35,
      roughness: 0.25,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    hubGroup.add(coreMesh);

    const cageGeo = new THREE.IcosahedronGeometry(1.55, 1);
    const cageMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      wireframe: true,
      transparent: true,
      opacity: 0.32,
      metalness: 0.85,
      roughness: 0.22,
    });
    const cageMesh = new THREE.Mesh(cageGeo, cageMat);
    hubGroup.add(cageMesh);

    const innerRingGeo = new THREE.TorusGeometry(2.35, 0.045, 16, 96);
    const innerRingMat = new THREE.MeshStandardMaterial({
      color: 0x6366f1,
      metalness: 0.88,
      roughness: 0.2,
      emissive: 0x312e81,
      emissiveIntensity: 0.35,
    });
    const innerRing = new THREE.Mesh(innerRingGeo, innerRingMat);
    innerRing.rotation.x = Math.PI * 0.4;
    hubGroup.add(innerRing);

    const outerRingGeo = new THREE.TorusGeometry(3.4, 0.032, 16, 112);
    const outerRingMat = new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      metalness: 0.82,
      roughness: 0.28,
      emissive: 0x0e7490,
      emissiveIntensity: 0.35,
    });
    const outerRing = new THREE.Mesh(outerRingGeo, outerRingMat);
    outerRing.rotation.set(Math.PI * 0.24, Math.PI * 0.2, 0);
    hubGroup.add(outerRing);

    const polarRingGeo = new THREE.TorusGeometry(4.45, 0.018, 12, 120);
    const polarRingMat = new THREE.MeshStandardMaterial({
      color: 0x818cf8,
      metalness: 0.65,
      roughness: 0.45,
      transparent: true,
      opacity: 0.55,
    });
    const polarRing = new THREE.Mesh(polarRingGeo, polarRingMat);
    polarRing.rotation.set(-Math.PI * 0.34, Math.PI * 0.4, 0);
    hubGroup.add(polarRing);

    // Capacitor pylons around hub
    const pylonGeo = new THREE.CylinderGeometry(0.08, 0.14, 0.55, 8);
    const pylonMat = new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      metalness: 0.9,
      roughness: 0.18,
    });
    for (let i = 0; i < 4; i++) {
      const pylon = new THREE.Mesh(pylonGeo, pylonMat);
      const angle = (i * Math.PI) / 2;
      pylon.position.set(Math.cos(angle) * 1.9, Math.sin(angle) * 0.25, Math.sin(angle) * 1.9);
      pylon.lookAt(0, 0, 0);
      pylon.rotateX(Math.PI / 2);
      hubGroup.add(pylon);
    }

    // ---------- 2. Orbiting Data Packets (InstancedMesh) ----------
    const packetCount = 72;
    const packetGeo = new THREE.BoxGeometry(0.11, 0.07, 0.26);
    const packetMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 0.45,
      roughness: 0.22,
      emissive: 0x22d3ee,
      emissiveIntensity: 0.45,
    });
    const packetsMesh = new THREE.InstancedMesh(packetGeo, packetMat, packetCount);
    packetsMesh.frustumCulled = false;

    const packetMeta = Array.from({ length: packetCount }, (_, idx) => {
      const ring = idx % 3;
      const radius = ring === 0 ? 2.85 : ring === 1 ? 3.9 : 5.1;
      const baseAngle = (idx / packetCount) * Math.PI * 2 * (ring + 1);
      const speed = (ring === 0 ? 0.42 : ring === 1 ? -0.28 : 0.18) * (0.85 + Math.random() * 0.3);
      const tiltX = ring === 0 ? 0.5 : ring === 1 ? -0.45 : 0.85;
      const tiltZ = ring === 0 ? 0.2 : ring === 1 ? 0.65 : -0.35;
      const scale = 0.8 + Math.random() * 0.45;
      return { radius, angle: baseAngle, speed, tiltX, tiltZ, scale };
    });

    const packetColors = [0x6366f1, 0x22d3ee, 0x10b981, 0xf59e0b, 0xa5b4fc];
    for (let i = 0; i < packetCount; i++) {
      _tempColor.setHex(packetColors[i % packetColors.length]);
      packetsMesh.setColorAt(i, _tempColor);
    }
    if (packetsMesh.instanceColor) packetsMesh.instanceColor.needsUpdate = true;
    rootGroup.add(packetsMesh);

    // ---------- 3. Nine Lecture Satellite Nodes + Neural Connections ----------
    interface SatelliteNode {
      group: THREE.Group;
      core: THREE.Mesh;
      hitProxy: THREE.Mesh;
      basePos: THREE.Vector3;
      phase: number;
      baseEmissive: number;
      colorHex: string;
    }

    const satellites: SatelliteNode[] = [];
    const hitTargets: THREE.Object3D[] = [coreMesh];
    const linePositions: number[] = [];

    const satCoreGeo = new THREE.DodecahedronGeometry(0.32, 0);
    const satCollarGeo = new THREE.TorusGeometry(0.46, 0.03, 10, 24);
    const satCollarMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.9,
      roughness: 0.2,
    });
    const proxyGeo = new THREE.SphereGeometry(0.65, 8, 8);
    const proxyMat = new THREE.MeshBasicMaterial({ visible: false });

    LECTURES_META.forEach((meta, i) => {
      const group = new THREE.Group();
      const theta = (i / LECTURES_META.length) * Math.PI * 2 + 0.35;
      const radius = 5.4 + (i % 3) * 0.95;
      const y = ((i % 5) - 2) * 1.15;
      const basePos = new THREE.Vector3(Math.cos(theta) * radius, y, Math.sin(theta) * radius * 0.72);
      group.position.copy(basePos);

      const sMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(meta.accentColor),
        emissive: new THREE.Color(meta.accentColor),
        emissiveIntensity: 0.45,
        metalness: 0.35,
        roughness: 0.28,
      });
      const core = new THREE.Mesh(satCoreGeo, sMat);
      group.add(core);

      const collar = new THREE.Mesh(satCollarGeo, satCollarMat);
      collar.rotation.set(Math.PI * 0.35, i * 0.4, 0);
      group.add(collar);

      const hitProxy = new THREE.Mesh(proxyGeo, proxyMat);
      hitProxy.userData = { satelliteIndex: i };
      group.add(hitProxy);
      hitTargets.push(hitProxy);

      rootGroup.add(group);
      satellites.push({
        group,
        core,
        hitProxy,
        basePos,
        phase: i * 0.85,
        baseEmissive: 0.45,
        colorHex: meta.accentColor,
      });

      // Neural link line from hub to satellite
      linePositions.push(0, 0, 0, basePos.x, basePos.y, basePos.z);
    });

    const linkGeo = new THREE.BufferGeometry();
    linkGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
    const linkMat = new THREE.LineBasicMaterial({
      color: 0x6366f1,
      transparent: true,
      opacity: themeRef.current === 'dark' ? 0.22 : 0.28,
    });
    const linkLines = new THREE.LineSegments(linkGeo, linkMat);
    rootGroup.add(linkLines);

    // ---------- 4. Ambient Starfield / Data Dust ----------
    const starCount = 420;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPos[i * 3] = (Math.random() - 0.5) * 44;
      starPos[i * 3 + 1] = (Math.random() - 0.5) * 26;
      starPos[i * 3 + 2] = (Math.random() - 0.5) * 30 - 6;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const particleTex = createSoftParticleTexture();
    const starMat = new THREE.PointsMaterial({
      size: 0.14,
      map: particleTex,
      transparent: true,
      opacity: themeRef.current === 'dark' ? 0.55 : 0.35,
      color: themeRef.current === 'dark' ? 0xa5b4fc : 0x4f46e5,
      depthWrite: false,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // Pre-warm shaders on hardware GPU
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // ---------- Interaction & State ----------
    const raycaster = new THREE.Raycaster();
    let pointerX = 0;
    let pointerY = 0;
    let scrollNorm = 0;
    let hoveredIndex = -1;
    let hubHovered = false;
    let lastRaycast = 0;

    const onPointerMove = (e: PointerEvent) => {
      pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      pointerY = -(e.clientY / window.innerHeight) * 2 + 1;
      _pointerNdc.set(pointerX, pointerY);

      const now = performance.now();
      if (now - lastRaycast > 60 && qualityRef.current === 'ultra') {
        lastRaycast = now;
        raycaster.setFromCamera(_pointerNdc, camera);
        const hits = raycaster.intersectObjects(hitTargets, false);
        if (hits.length > 0) {
          const hitObj = hits[0].object;
          if (hitObj === coreMesh) {
            hubHovered = true;
            hoveredIndex = -1;
          } else {
            hubHovered = false;
            hoveredIndex = typeof hitObj.userData.satelliteIndex === 'number'
              ? hitObj.userData.satelliteIndex
              : -1;
          }
        } else {
          hubHovered = false;
          hoveredIndex = -1;
        }
      }
    };

    const onScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollNorm = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    };

    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    let isPaused = document.hidden;
    const onVisibility = () => {
      isPaused = document.hidden;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);

    // ---------- Animation Loop ----------
    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();
    let elapsed = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 100);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 6);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 85);
        }
      };
      frameId = window.setTimeout(poll, 6);
    }

    const updateThemeColors = () => {
      const dark = themeRef.current === 'dark';
      const targetBg = dark ? darkBg : lightBg;
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.copy(targetBg);
      }
      hemi.intensity = dark ? 0.95 : 1.45;
      linkMat.opacity = dark ? 0.22 : 0.25;
      linkMat.color.setHex(dark ? 0x6366f1 : 0x4f46e5);
      starMat.opacity = dark ? 0.52 : 0.32;
      starMat.color.setHex(dark ? 0xa5b4fc : 0x4338ca);
      cageMat.opacity = dark ? 0.32 : 0.4;
      cageMat.color.setHex(dark ? 0x94a3b8 : 0x475569);
    };

    const tick = () => {
      if (disposed) return;

      const now = performance.now();
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (!isPaused) {
        updateThemeColors();
        const speedFactor = prefersReduced ? 0.12 : qualityRef.current === 'lite' ? 0.55 : 1.0;
        elapsed += dt * speedFactor;

        // Subtle shift depending on active interface
        const targetRootX = activeTabRef.current === 'doctor' ? 3.4 : -2.6;
        const targetRootY = 0.25 - scrollNorm * 1.4;
        rootGroup.position.x = THREE.MathUtils.damp(rootGroup.position.x, targetRootX, 2.2, dt);
        rootGroup.position.y = THREE.MathUtils.damp(rootGroup.position.y, targetRootY, 2.4, dt);

        // Rotate central hub
        const hubBoost = hubHovered ? 2.4 : 1.0;
        coreMesh.rotation.y += dt * 0.45 * speedFactor * hubBoost;
        coreMesh.rotation.x += dt * 0.25 * speedFactor * hubBoost;
        coreMat.emissiveIntensity = THREE.MathUtils.damp(
          coreMat.emissiveIntensity,
          hubHovered ? 1.4 : 0.72 + Math.sin(elapsed * 1.6) * 0.12,
          5,
          dt,
        );

        cageMesh.rotation.y -= dt * 0.22 * speedFactor;
        cageMesh.rotation.z += dt * 0.12 * speedFactor;
        innerRing.rotation.z += dt * 0.38 * speedFactor;
        outerRing.rotation.y -= dt * 0.26 * speedFactor;
        polarRing.rotation.x += dt * 0.2 * speedFactor;

        // Update instanced orbiting data packets
        const visiblePackets = qualityRef.current === 'lite' ? 36 : packetCount;
        packetsMesh.count = visiblePackets;
        for (let i = 0; i < visiblePackets; i++) {
          const m = packetMeta[i];
          const a = m.angle + elapsed * m.speed;
          const x = Math.cos(a) * m.radius;
          const z = Math.sin(a) * m.radius;
          const y = Math.sin(a * 2 + m.tiltZ) * 0.55;

          _dummy.position.set(x, y, z);
          // Apply subtle orbital plane tilt
          const cosT = Math.cos(m.tiltX);
          const sinT = Math.sin(m.tiltX);
          const ty = _dummy.position.y * cosT - _dummy.position.z * sinT;
          const tz = _dummy.position.y * sinT + _dummy.position.z * cosT;
          _dummy.position.y = ty;
          _dummy.position.z = tz;
          _dummy.rotation.set(m.tiltX, -a, m.tiltZ);
          _dummy.scale.setScalar(m.scale);
          _dummy.updateMatrix();
          packetsMesh.setMatrixAt(i, _dummy.matrix);
        }
        packetsMesh.instanceMatrix.needsUpdate = true;

        // Update 9 lecture satellites and neural lines
        const posAttr = linkGeo.getAttribute('position') as THREE.BufferAttribute;
        for (let i = 0; i < satellites.length; i++) {
          const sat = satellites[i];
          const bobY = Math.sin(elapsed * 0.85 + sat.phase) * 0.28;
          const driftX = Math.cos(elapsed * 0.4 + sat.phase) * 0.16;
          sat.group.position.set(sat.basePos.x + driftX, sat.basePos.y + bobY, sat.basePos.z);

          const isHov = hoveredIndex === i;
          const targetScale = isHov ? 1.38 : 1.0;
          sat.group.scale.x = THREE.MathUtils.damp(sat.group.scale.x, targetScale, 8, dt);
          sat.group.scale.y = sat.group.scale.x;
          sat.group.scale.z = sat.group.scale.x;
          sat.core.rotation.y += dt * (isHov ? 2.2 : 0.6) * speedFactor;

          const sMat = sat.core.material as THREE.MeshStandardMaterial;
          sMat.emissiveIntensity = THREE.MathUtils.damp(
            sMat.emissiveIntensity,
            isHov ? 1.25 : sat.baseEmissive,
            6,
            dt,
          );

          posAttr.setXYZ(i * 2 + 1, sat.group.position.x, sat.group.position.y, sat.group.position.z);
        }
        posAttr.needsUpdate = true;

        stars.rotation.y = elapsed * 0.025;
        rootGroup.rotation.y = elapsed * 0.065;

        // Camera parallax tied to pointer + scroll
        const targetCamX = pointerX * 1.15;
        const targetCamY = 1.4 + pointerY * 0.7 - scrollNorm * 0.8;
        camera.position.x = THREE.MathUtils.damp(camera.position.x, targetCamX, 3.0, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, targetCamY, 3.0, dt);
        camera.lookAt(0, -scrollNorm * 0.6, -2);

        renderer.render(scene, camera);
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.LineSegments || obj instanceof THREE.Points) {
          obj.geometry?.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material?.dispose();
          }
        }
      });
      particleTex.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (container) container.innerHTML = '';
    };
  }, [quality]);

  const showFallback = quality === 'off' || webglFailed;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none overflow-hidden z-0"
    >
      {showFallback ? (
        <div
          className="absolute inset-0 transition-opacity duration-500"
          style={{
            background:
              theme === 'dark'
                ? 'radial-gradient(circle at 75% 22%, rgba(99, 102, 241, 0.16), transparent 46%), radial-gradient(circle at 18% 72%, rgba(34, 211, 238, 0.11), transparent 42%), #060913'
                : 'radial-gradient(circle at 75% 22%, rgba(79, 70, 229, 0.1), transparent 48%), radial-gradient(circle at 18% 72%, rgba(8, 145, 178, 0.08), transparent 44%), #f4f6fb',
          }}
        >
          <svg
            className="absolute inset-0 w-full h-full opacity-25 dark:opacity-20"
            viewBox="0 0 1200 800"
            preserveAspectRatio="xMidYMid slice"
          >
            <g stroke="currentColor" strokeWidth="0.6" className="text-indigo-500">
              <line x1="880" y1="260" x2="720" y2="140" />
              <line x1="880" y1="260" x2="1040" y2="190" />
              <line x1="880" y1="260" x2="1010" y2="410" />
              <line x1="880" y1="260" x2="740" y2="420" />
              <line x1="720" y1="140" x2="540" y2="210" />
            </g>
            <g fill="currentColor" className="text-cyan-500">
              <circle cx="880" cy="260" r="6" />
              <circle cx="720" cy="140" r="3.5" />
              <circle cx="1040" cy="190" r="3.5" />
              <circle cx="1010" cy="410" r="3.5" />
              <circle cx="740" cy="420" r="3.5" />
              <circle cx="540" cy="210" r="2.5" />
            </g>
          </svg>
        </div>
      ) : (
        <div ref={mountRef} className="w-full h-full opacity-85 dark:opacity-90" />
      )}
      {/* Measured scrim for crisp text legibility in both themes */}
      <div
        className="absolute inset-0"
        style={{
          background:
            theme === 'dark'
              ? 'linear-gradient(180deg, rgba(6,9,19,0.22) 0%, rgba(6,9,19,0.52) 60%, rgba(6,9,19,0.78) 100%)'
              : 'linear-gradient(180deg, rgba(244,246,251,0.32) 0%, rgba(244,246,251,0.6) 60%, rgba(244,246,251,0.82) 100%)',
        }}
      />
    </div>
  );
}
