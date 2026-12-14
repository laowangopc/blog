import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

interface Cyber3DCanvasProps {
  dark: boolean;
  quietMode?: boolean;
}

interface ShardSeed {
  radius: number;
  angle: number;
  height: number;
  speed: number;
  bobOffset: number;
  scaleX: number;
  scaleY: number;
  scaleZ: number;
}

export function Cyber3DCanvas({ dark, quietMode = false }: Cyber3DCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const darkRef = useRef(dark);
  const themeApplierRef = useRef<((isDark: boolean) => void) | null>(null);

  useEffect(() => {
    darkRef.current = dark;
    themeApplierRef.current?.(dark);
  }, [dark]);

  useEffect(() => {
    if (quietMode) return;
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      const probeCanvas = document.createElement('canvas');
      const probeGl =
        probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
      const debugInfo = probeGl?.getExtension('WEBGL_debug_renderer_info');
      const rendererStr = debugInfo
        ? String(probeGl?.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || '')
        : '';
      const isSoftwareGl =
        /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererStr);

      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(
        isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2),
      );
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.domElement.style.display = 'block';
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      container.innerHTML = '';
      container.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const fog = new THREE.FogExp2(0x05070d, 0.056);
      scene.fog = fog;

      const camera = new THREE.PerspectiveCamera(
        45,
        window.innerWidth / window.innerHeight,
        0.1,
        140,
      );
      camera.position.set(0, 1.5, 13.5);
      camera.lookAt(0, 0.1, -6);

      // Environment reflections for metallic surfaces on every GPU
      const pmremGenerator = new THREE.PMREMGenerator(renderer);
      const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
      scene.environment = envRT.texture;
      pmremGenerator.dispose();

      // Atmospheric lighting rig
      const ambientLight = new THREE.AmbientLight(0x7ab8e8, 0.45);
      scene.add(ambientLight);

      const cyanKeyLight = new THREE.DirectionalLight(0x00f0ff, 1.8);
      cyanKeyLight.position.set(8, 10, 6);
      scene.add(cyanKeyLight);

      const magentaRimLight = new THREE.PointLight(0xff2a85, 16, 36, 1.8);
      magentaRimLight.position.set(-9, 3, -2);
      scene.add(magentaRimLight);

      const yellowFillLight = new THREE.PointLight(0xfcee0a, 8, 28, 1.8);
      yellowFillLight.position.set(8, -3, -4);
      scene.add(yellowFillLight);

      // Deep-space Cyber Monolith anchored softly in the far right background
      const monolithGroup = new THREE.Group();
      monolithGroup.position.set(6.4, 0.6, -7.2);
      monolithGroup.scale.setScalar(0.82);
      scene.add(monolithGroup);

      const coreGeo = new THREE.OctahedronGeometry(1.15, 0);
      const coreMat = new THREE.MeshStandardMaterial({
        color: 0x091322,
        metalness: 0.88,
        roughness: 0.22,
        emissive: 0x00f0ff,
        emissiveIntensity: 0.28,
      });
      const coreMesh = new THREE.Mesh(coreGeo, coreMat);
      monolithGroup.add(coreMesh);

      const cageGeo = new THREE.IcosahedronGeometry(1.85, 1);
      const cageEdges = new THREE.EdgesGeometry(cageGeo);
      const cageMat = new THREE.LineBasicMaterial({
        color: 0x00f0ff,
        transparent: true,
        opacity: 0.26,
      });
      const cageLines = new THREE.LineSegments(cageEdges, cageMat);
      monolithGroup.add(cageLines);

      const ringGeo1 = new THREE.TorusGeometry(2.5, 0.022, 12, 72);
      const ringMat1 = new THREE.MeshStandardMaterial({
        color: 0x00f0ff,
        metalness: 0.9,
        roughness: 0.16,
        emissive: 0x00f0ff,
        emissiveIntensity: 0.55,
      });
      const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
      ring1.rotation.x = Math.PI * 0.38;
      monolithGroup.add(ring1);

      const ringGeo2 = new THREE.TorusGeometry(3.05, 0.016, 10, 72);
      const ringMat2 = new THREE.MeshStandardMaterial({
        color: 0xff2a85,
        metalness: 0.88,
        roughness: 0.22,
        emissive: 0xff2a85,
        emissiveIntensity: 0.45,
      });
      const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
      ring2.rotation.x = -Math.PI * 0.26;
      ring2.rotation.y = Math.PI * 0.22;
      monolithGroup.add(ring2);

      const pylonGeo = new THREE.BoxGeometry(0.1, 1.15, 0.1);
      const pylonMat = new THREE.MeshStandardMaterial({
        color: 0x16243d,
        metalness: 0.85,
        roughness: 0.25,
      });
      for (let i = 0; i < 4; i++) {
        const angle = (i * Math.PI) / 2 + Math.PI / 4;
        const pylon = new THREE.Mesh(pylonGeo, pylonMat);
        pylon.position.set(Math.cos(angle) * 2.15, 0, Math.sin(angle) * 2.15);
        pylon.rotation.z = Math.cos(angle) * 0.18;
        monolithGroup.add(pylon);
      }

      // Perspective synth-cyber horizon grid
      const floorGrid = new THREE.GridHelper(84, 42, 0x00f0ff, 0x10203a);
      floorGrid.position.set(0, -5.2, -16);
      const gridMats = Array.isArray(floorGrid.material)
        ? floorGrid.material
        : [floorGrid.material];
      gridMats.forEach((m) => {
        m.transparent = true;
        m.opacity = 0.28;
      });
      scene.add(floorGrid);

      // Refined distant holographic light-shards (1 draw call, frustumCulled = false)
      const shardCount = isSoftwareGl ? 36 : 64;
      const shardGeo = new THREE.BoxGeometry(0.055, 0.24, 0.035);
      const shardMat = new THREE.MeshStandardMaterial({
        color: 0x00f0ff,
        metalness: 0.8,
        roughness: 0.2,
        emissive: 0x00b4d8,
        emissiveIntensity: 0.4,
      });
      const shardInstanced = new THREE.InstancedMesh(
        shardGeo,
        shardMat,
        shardCount,
      );
      shardInstanced.frustumCulled = false;

      const seeds: ShardSeed[] = [];
      const dummy = new THREE.Object3D();
      const accentCyan = new THREE.Color(0x00f0ff);
      const accentMagenta = new THREE.Color(0xff2a85);
      const accentYellow = new THREE.Color(0xfcee0a);

      for (let i = 0; i < shardCount; i++) {
        const t = i / shardCount;
        seeds.push({
          radius: 8.5 + (i % 7) * 1.85,
          angle: t * Math.PI * 2 * 3,
          height: ((i * 23) % 100) / 10 - 4.4,
          speed: 0.04 + (i % 5) * 0.012,
          bobOffset: i * 0.72,
          scaleX: 0.7 + (i % 3) * 0.2,
          scaleY: 0.65 + (i % 4) * 0.35,
          scaleZ: 0.7,
        });
        const color =
          i % 13 === 0
            ? accentYellow
            : i % 5 === 0
              ? accentMagenta
              : accentCyan;
        shardInstanced.setColorAt(i, color);
      }
      if (shardInstanced.instanceColor) {
        shardInstanced.instanceColor.needsUpdate = true;
      }
      scene.add(shardInstanced);

      const applyTheme = (isDark: boolean) => {
        fog.color.setHex(isDark ? 0x05070d : 0xeef2f7);
        fog.density = isDark ? 0.056 : 0.072;
        ambientLight.intensity = isDark ? 0.45 : 0.85;
        cyanKeyLight.color.setHex(isDark ? 0x00f0ff : 0x007c91);
        cyanKeyLight.intensity = isDark ? 1.8 : 1.25;
        magentaRimLight.intensity = isDark ? 16 : 6;
        yellowFillLight.intensity = isDark ? 8 : 3;
        coreMat.color.setHex(isDark ? 0x091322 : 0xdbe7f3);
        coreMat.emissive.setHex(isDark ? 0x00f0ff : 0x007c91);
        coreMat.emissiveIntensity = isDark ? 0.28 : 0.14;
        cageMat.color.setHex(isDark ? 0x00f0ff : 0x007c91);
        cageMat.opacity = isDark ? 0.26 : 0.2;
        ringMat1.color.setHex(isDark ? 0x00f0ff : 0x007c91);
        ringMat1.emissiveIntensity = isDark ? 0.55 : 0.16;
        ringMat2.color.setHex(isDark ? 0xff2a85 : 0xc91865);
        ringMat2.emissiveIntensity = isDark ? 0.45 : 0.14;
        shardMat.emissiveIntensity = isDark ? 0.4 : 0.12;
        gridMats.forEach((m) => {
          m.opacity = isDark ? 0.28 : 0.14;
        });
      };

      themeApplierRef.current = applyTheme;
      applyTheme(darkRef.current);

      const pointer = { targetX: 0, targetY: 0, x: 0, y: 0 };
      const scrollState = { target: 0, current: 0 };
      const onPointerMove = (e: PointerEvent) => {
        pointer.targetX = (e.clientX / window.innerWidth - 0.5) * 2;
        pointer.targetY = (e.clientY / window.innerHeight - 0.5) * 2;
      };
      const onScroll = () => {
        const maxScroll = Math.max(
          1,
          document.documentElement.scrollHeight - window.innerHeight,
        );
        scrollState.target = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      };
      onScroll();
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      window.addEventListener('scroll', onScroll, { passive: true });

      const onResize = () => {
        if (!renderer) return;
        const w = window.innerWidth;
        const h = window.innerHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        if (w < 768) {
          monolithGroup.position.set(2.4, -1.8, -10.5);
          monolithGroup.scale.setScalar(0.58);
        } else {
          monolithGroup.position.set(6.4, 0.6, -7.2);
          monolithGroup.scale.setScalar(0.82);
        }
      };
      onResize();
      window.addEventListener('resize', onResize, { passive: true });

      let disposed = false;
      let rafId = 0;
      let timerId = 0;
      let elapsed = 0;
      let lastTime = performance.now();

      const updateScene = (dt: number) => {
        elapsed += dt;
        pointer.x += (pointer.targetX - pointer.x) * Math.min(1, dt * 2.5);
        pointer.y += (pointer.targetY - pointer.y) * Math.min(1, dt * 2.5);
        scrollState.current +=
          (scrollState.target - scrollState.current) * Math.min(1, dt * 3);

        camera.position.x = pointer.x * 0.7;
        camera.position.y = 1.5 - pointer.y * 0.35 - scrollState.current * 0.9;
        camera.position.z = 13.5 - scrollState.current * 1.4;
        camera.lookAt(0, 0.1 - scrollState.current * 0.45, -6);

        const baseY = window.innerWidth < 768 ? -1.8 : 0.6;
        monolithGroup.position.y =
          baseY + Math.sin(elapsed * 0.75) * 0.22 - scrollState.current * 0.65;
        coreMesh.rotation.y = elapsed * 0.28 + scrollState.current * 0.8;
        coreMesh.rotation.x = Math.sin(elapsed * 0.4) * 0.2;
        cageLines.rotation.y = -elapsed * 0.18;
        cageLines.rotation.z = elapsed * 0.1;
        ring1.rotation.z = elapsed * 0.34;
        ring2.rotation.z = -elapsed * 0.26;
        floorGrid.position.z = -16 + ((elapsed * 0.6) % 2);

        for (let i = 0; i < shardCount; i++) {
          const s = seeds[i];
          const a = s.angle + elapsed * s.speed;
          dummy.position.set(
            Math.cos(a) * s.radius,
            s.height + Math.sin(elapsed * 0.8 + s.bobOffset) * 0.3,
            Math.sin(a) * s.radius - 11.5,
          );
          dummy.rotation.set(
            elapsed * 0.2 + s.bobOffset,
            elapsed * 0.32 + s.angle,
            0,
          );
          dummy.scale.set(s.scaleX, s.scaleY, s.scaleZ);
          dummy.updateMatrix();
          shardInstanced.setMatrixAt(i, dummy.matrix);
        }
        shardInstanced.instanceMatrix.needsUpdate = true;
      };

      const afterDraw = (next: () => void) => {
        if (!isSoftwareGl || !renderer) {
          rafId = window.requestAnimationFrame(next);
          return;
        }
        const gl = renderer.getContext();
        const isGl2 =
          typeof WebGL2RenderingContext !== 'undefined' &&
          gl instanceof WebGL2RenderingContext;
        if (!isGl2) {
          timerId = window.setTimeout(next, 90);
          return;
        }
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        if (!sync) {
          timerId = window.setTimeout(next, 90);
          return;
        }
        gl.flush();
        const poll = () => {
          if (disposed) {
            gl.deleteSync(sync);
            return;
          }
          const status = gl.clientWaitSync(sync, 0, 0);
          if (status === gl.TIMEOUT_EXPIRED) {
            timerId = window.setTimeout(poll, 16);
          } else {
            gl.deleteSync(sync);
            timerId = window.setTimeout(next, 90);
          }
        };
        timerId = window.setTimeout(poll, 0);
      };

      const renderFrame = () => {
        if (disposed || !renderer) return;
        const now = performance.now();
        const dt = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;
        if (!document.hidden) {
          updateScene(dt);
          renderer.render(scene, camera);
        }
        if (!prefersReducedMotion) {
          afterDraw(renderFrame);
        }
      };

      updateScene(0.016);
      renderer.render(scene, camera);
      if (!prefersReducedMotion) {
        afterDraw(renderFrame);
      }

      return () => {
        disposed = true;
        themeApplierRef.current = null;
        window.cancelAnimationFrame(rafId);
        window.clearTimeout(timerId);
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', onResize);

        coreGeo.dispose();
        coreMat.dispose();
        cageGeo.dispose();
        cageEdges.dispose();
        cageMat.dispose();
        ringGeo1.dispose();
        ringMat1.dispose();
        ringGeo2.dispose();
        ringMat2.dispose();
        pylonGeo.dispose();
        pylonMat.dispose();
        shardGeo.dispose();
        shardMat.dispose();
        floorGrid.geometry.dispose();
        gridMats.forEach((m) => m.dispose());
        envRT.dispose();
        renderer?.dispose();
        if (renderer?.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      };
    } catch {
      return undefined;
    }
  }, [quietMode]);

  if (quietMode) return null;

  return (
    <div
      ref={mountRef}
      data-testid="cyber-3d-canvas"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 opacity-40 dark:opacity-50"
    />
  );
}
