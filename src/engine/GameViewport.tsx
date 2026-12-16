import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createProceduralTextures } from './textures';
import {
  AABBCollider,
  BuiltScene,
  InteractableTarget,
  buildSceneEnvironment,
} from './scenes';
import {
  GraphicsQuality,
  PlayerTransform,
  SceneId,
} from '../types/game';
import { AudioManager } from '../systems/AudioManager';

export interface VirtualInputState {
  moveX: number; // -1..1
  moveY: number; // -1..1 (forward positive)
  sprint: boolean;
}

interface GameViewportProps {
  mode: 'title' | 'playing';
  sceneId: SceneId;
  initialTransform: PlayerTransform;
  quality: GraphicsQuality;
  lookSensitivity: number;
  invertY: boolean;
  flashlightOn: boolean;
  solvedPuzzles: string[];
  modalOpen: boolean;
  virtualInputRef: React.MutableRefObject<VirtualInputState>;
  lookDeltaQueueRef: React.MutableRefObject<{ dx: number; dy: number }>;
  onTargetChange: (target: InteractableTarget | null) => void;
  onInteract: (target: InteractableTarget) => void;
  onTransformSample: (transform: PlayerTransform) => void;
  onToggleFlashlight: () => void;
  onToggleBoard: () => void;
  onToggleJournal: () => void;
  onTogglePause: () => void;
}

// Pre-allocated math helpers (zero GC inside animation loop)
const _raycaster = new THREE.Raycaster();
const _centerNDC = new THREE.Vector2(0, 0);
const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();
const _moveVec = new THREE.Vector3();

function circleIntersectsAABB(
  x: number,
  z: number,
  r: number,
  box: AABBCollider,
): boolean {
  const cx = Math.max(box.minX, Math.min(x, box.maxX));
  const cz = Math.max(box.minZ, Math.min(z, box.maxZ));
  const dx = x - cx;
  const dz = z - cz;
  return dx * dx + dz * dz < r * r;
}

export const GameViewport: React.FC<GameViewportProps> = ({
  mode,
  sceneId,
  initialTransform,
  quality,
  lookSensitivity,
  invertY,
  flashlightOn,
  solvedPuzzles,
  modalOpen,
  virtualInputRef,
  lookDeltaQueueRef,
  onTargetChange,
  onInteract,
  onTransformSample,
  onToggleFlashlight,
  onToggleBoard,
  onToggleJournal,
  onTogglePause,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState(false);

  // Refs synced to props without tearing down WebGL context
  const modeRef = useRef(mode);
  const qualityRef = useRef(quality);
  const sensitivityRef = useRef(lookSensitivity);
  const invertYRef = useRef(invertY);
  const flashlightRef = useRef(flashlightOn);
  const solvedRef = useRef(solvedPuzzles);
  const modalOpenRef = useRef(modalOpen);
  const sceneIdRef = useRef(sceneId);
  const initialTransformRef = useRef(initialTransform);

  const callbacksRef = useRef({
    onTargetChange,
    onInteract,
    onTransformSample,
    onToggleFlashlight,
    onToggleBoard,
    onToggleJournal,
    onTogglePause,
  });
  callbacksRef.current = {
    onTargetChange,
    onInteract,
    onTransformSample,
    onToggleFlashlight,
    onToggleBoard,
    onToggleJournal,
    onTogglePause,
  };

  modeRef.current = mode;
  qualityRef.current = quality;
  sensitivityRef.current = lookSensitivity;
  invertYRef.current = invertY;
  flashlightRef.current = flashlightOn;
  solvedRef.current = solvedPuzzles;
  modalOpenRef.current = modalOpen;

  // Player state ref
  const playerRef = useRef<PlayerTransform>({ ...initialTransform });
  const activeTargetRef = useRef<InteractableTarget | null>(null);
  const builtSceneRef = useRef<BuiltScene | null>(null);
  const rebuildSceneFnRef = useRef<((targetScene: SceneId) => void) | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);

  // Sync scene switches & transform teleports cleanly
  useEffect(() => {
    initialTransformRef.current = initialTransform;
    playerRef.current = { ...initialTransform };
    if (sceneIdRef.current !== sceneId) {
      sceneIdRef.current = sceneId;
      rebuildSceneFnRef.current?.(sceneId);
    }
  }, [sceneId, initialTransform]);

  // Adjust renderer pixelRatio / shadowMap dynamically when quality changes
  useEffect(() => {
    const renderer = rendererRef.current;
    if (!renderer) return;
    const isSw = Boolean((renderer as unknown as { __isSoftwareGl?: boolean }).__isSoftwareGl);
    if (isSw) {
      renderer.setPixelRatio(1);
      renderer.shadowMap.enabled = false;
      return;
    }
    const pr =
      quality === GraphicsQuality.LOW
        ? 0.85
        : quality === GraphicsQuality.MEDIUM
          ? Math.min(window.devicePixelRatio, 1.35)
          : Math.min(window.devicePixelRatio, 2.0);
    renderer.setPixelRatio(pr);
    renderer.shadowMap.enabled = quality !== GraphicsQuality.LOW;
  }, [quality]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Software WebGL detection from GPU renderer string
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
      setWebglError(true);
      return;
    }

    (renderer as unknown as { __isSoftwareGl?: boolean }).__isSoftwareGl = isSoftwareGl;
    rendererRef.current = renderer;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(
      isSoftwareGl
        ? 1
        : qualityRef.current === GraphicsQuality.LOW
          ? 0.85
          : Math.min(window.devicePixelRatio, 1.5),
    );
    renderer.shadowMap.enabled = !isSoftwareGl && qualityRef.current !== GraphicsQuality.LOW;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);

    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    container.appendChild(canvas);

    const onContextLost = (e: Event) => {
      e.preventDefault();
    };
    canvas.addEventListener('webglcontextlost', onContextLost);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      68,
      (container.clientWidth || window.innerWidth) / (container.clientHeight || window.innerHeight),
      0.1,
      90,
    );
    camera.rotation.order = 'YXZ';

    // Mandatory studio environment map for metallic PBR realism
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    // Camera-attached Detective Flashlight
    const flashlight = new THREE.SpotLight(0xffe6bd, 6.5, 24, Math.PI / 5.2, 0.55, 1.5);
    flashlight.position.set(0.14, -0.08, 0);
    flashlight.target.position.set(0, -0.1, -6);
    camera.add(flashlight);
    camera.add(flashlight.target);
    scene.add(camera);

    const textures = createProceduralTextures(renderer.capabilities.getMaxAnisotropy());

    const loadScene = (target: SceneId) => {
      if (builtSceneRef.current) {
        builtSceneRef.current.dispose();
        builtSceneRef.current = null;
      }
      const built = buildSceneEnvironment(
        target,
        scene,
        textures,
        qualityRef.current !== GraphicsQuality.LOW,
      );
      builtSceneRef.current = built;
      activeTargetRef.current = null;
      callbacksRef.current.onTargetChange(null);

      if (!isSoftwareGl) {
        renderer.compile(scene, camera);
      }
    };

    rebuildSceneFnRef.current = loadScene;
    loadScene(sceneIdRef.current);

    // Keyboard & PointerLock state
    const heldKeys: Record<string, boolean> = {};
    const onKeyDown = (e: KeyboardEvent) => {
      if (modeRef.current !== 'playing') return;
      if (e.code === 'Escape') {
        if (!modalOpenRef.current) callbacksRef.current.onTogglePause();
        return;
      }
      if (modalOpenRef.current) return;

      heldKeys[e.code] = true;
      if (e.code === 'KeyE') {
        if (activeTargetRef.current) {
          callbacksRef.current.onInteract(activeTargetRef.current);
        }
      } else if (e.code === 'KeyF') {
        callbacksRef.current.onToggleFlashlight();
      } else if (e.code === 'KeyB') {
        callbacksRef.current.onToggleBoard();
      } else if (e.code === 'KeyJ') {
        callbacksRef.current.onToggleJournal();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      heldKeys[e.code] = false;
    };
    const onBlur = () => {
      for (const k of Object.keys(heldKeys)) heldKeys[k] = false;
    };

    const onMouseMove = (e: MouseEvent) => {
      if (modeRef.current !== 'playing' || modalOpenRef.current) return;
      if (document.pointerLockElement === canvas) {
        lookDeltaQueueRef.current.dx += e.movementX;
        lookDeltaQueueRef.current.dy += e.movementY;
      }
    };

    const onCanvasClick = () => {
      if (modeRef.current !== 'playing' || modalOpenRef.current) return;
      AudioManager.initAmbience();
      if (document.pointerLockElement !== canvas && canvas.requestPointerLock) {
        try {
          canvas.requestPointerLock();
        } catch {
          // Pointer lock optional on mobile / restricted frames
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    document.addEventListener('mousemove', onMouseMove);
    canvas.addEventListener('click', onCanvasClick);

    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // Raycaster setup for Layer 1 interactables
    _raycaster.layers.set(1);
    _raycaster.far = 3.6;

    let frameId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let stepAccum = 0;
    let bobPhase = 0;
    let sampleAccum = 0;
    let raycastAccum = 0;
    let currentIndoors = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || !gl.fenceSync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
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

    function tick() {
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += dt;

      const built = builtSceneRef.current;

      if (modeRef.current === 'title') {
        // Atmospheric slow cinematic camera pan over Mirad Railway Station
        camera.position.set(
          -1.8 + Math.sin(elapsed * 0.14) * 1.4,
          2.25 + Math.cos(elapsed * 0.11) * 0.12,
          8.5 - Math.sin(elapsed * 0.08) * 3.0,
        );
        camera.rotation.set(-0.08, -0.35 + Math.sin(elapsed * 0.12) * 0.18, 0);
        flashlight.intensity = 0;
      } else {
        // Active first-person gameplay
        flashlight.intensity = flashlightRef.current ? 7.2 : 0;

        if (!modalOpenRef.current) {
          // 1. Apply queued look deltas
          const sens = 0.0024 * sensitivityRef.current;
          const ySign = invertYRef.current ? -1 : 1;
          if (lookDeltaQueueRef.current.dx !== 0 || lookDeltaQueueRef.current.dy !== 0) {
            playerRef.current.yaw -= lookDeltaQueueRef.current.dx * sens;
            playerRef.current.pitch = THREE.MathUtils.clamp(
              playerRef.current.pitch - lookDeltaQueueRef.current.dy * sens * ySign,
              -1.25,
              1.25,
            );
            lookDeltaQueueRef.current.dx = 0;
            lookDeltaQueueRef.current.dy = 0;
          }

          // 2. Movement vector (keyboard + mobile virtual joystick)
          let inputF =
            (heldKeys['KeyW'] || heldKeys['ArrowUp'] ? 1 : 0) -
            (heldKeys['KeyS'] || heldKeys['ArrowDown'] ? 1 : 0) +
            virtualInputRef.current.moveY;
          let inputS =
            (heldKeys['KeyD'] || heldKeys['ArrowRight'] ? 1 : 0) -
            (heldKeys['KeyA'] || heldKeys['ArrowLeft'] ? 1 : 0) +
            virtualInputRef.current.moveX;

          const mag = Math.hypot(inputF, inputS);
          if (mag > 1) {
            inputF /= mag;
            inputS /= mag;
          }

          const sprinting =
            Boolean(heldKeys['ShiftLeft'] || heldKeys['ShiftRight']) ||
            virtualInputRef.current.sprint;
          const speed = sprinting ? 4.35 : 2.75;

          if (mag > 0.04 && built) {
            _forward.set(-Math.sin(playerRef.current.yaw), 0, -Math.cos(playerRef.current.yaw));
            _right.set(Math.cos(playerRef.current.yaw), 0, -Math.sin(playerRef.current.yaw));
            _moveVec
              .set(0, 0, 0)
              .addScaledVector(_forward, inputF * speed * dt)
              .addScaledVector(_right, inputS * speed * dt);

            const radius = 0.36;
            const activeColliders = built.colliders.filter(
              (c) =>
                !(
                  built.vaultBarrierId &&
                  c.id === built.vaultBarrierId &&
                  solvedRef.current.includes('puz_basement_vault')
                ),
            );

            // Slide collision X
            const tryX = THREE.MathUtils.clamp(
              playerRef.current.x + _moveVec.x,
              built.bounds.minX,
              built.bounds.maxX,
            );
            let blockedX = false;
            for (const box of activeColliders) {
              if (circleIntersectsAABB(tryX, playerRef.current.z, radius, box)) {
                blockedX = true;
                break;
              }
            }
            if (!blockedX) playerRef.current.x = tryX;

            // Slide collision Z
            const tryZ = THREE.MathUtils.clamp(
              playerRef.current.z + _moveVec.z,
              built.bounds.minZ,
              built.bounds.maxZ,
            );
            let blockedZ = false;
            for (const box of activeColliders) {
              if (circleIntersectsAABB(playerRef.current.x, tryZ, radius, box)) {
                blockedZ = true;
                break;
              }
            }
            if (!blockedZ) playerRef.current.z = tryZ;

            // Head-bob & footsteps
            bobPhase += dt * (sprinting ? 11.5 : 7.8);
            stepAccum += dt * (sprinting ? 1.55 : 1.0);
            if (stepAccum >= 0.48) {
              stepAccum = 0;
              const surf = built.surfaceTypeAt(playerRef.current.x, playerRef.current.z);
              AudioManager.playFootstep(surf);
            }
          } else {
            bobPhase = THREE.MathUtils.damp(bobPhase, 0, 5, dt);
          }

          // Update indoor/outdoor rain attenuation
          if (built) {
            const inside = built.indoorZones.some(
              (z) =>
                playerRef.current.x >= z.minX &&
                playerRef.current.x <= z.maxX &&
                playerRef.current.z >= z.minZ &&
                playerRef.current.z <= z.maxZ,
            );
            if (inside !== currentIndoors) {
              currentIndoors = inside;
              AudioManager.setSceneAmbience(sceneIdRef.current, inside);
            }
          }
        }

        // Apply camera position + platform step elevation in Station
        let floorHeight = 0;
        if (sceneIdRef.current === SceneId.STATION) {
          floorHeight = playerRef.current.x > 1.5 ? 0.46 : 0.42;
        }
        const bobOffset = Math.sin(bobPhase) * 0.032;
        camera.position.set(
          playerRef.current.x,
          floorHeight + 1.66 + bobOffset,
          playerRef.current.z,
        );
        camera.rotation.set(playerRef.current.pitch, playerRef.current.yaw, 0);

        // Throttled raycast for crosshair target (~15Hz)
        raycastAccum += dt;
        if (built && raycastAccum >= 0.065) {
          raycastAccum = 0;
          _raycaster.setFromCamera(_centerNDC, camera);
          const meshes = built.interactables.map((i) => i.mesh);
          const hits = _raycaster.intersectObjects(meshes, false);
          let found: InteractableTarget | null = null;
          if (hits.length > 0) {
            const hitId = hits[0].object.userData.interactableId as string;
            found = built.interactables.find((i) => i.id === hitId) || null;
          }
          if (found?.id !== activeTargetRef.current?.id) {
            activeTargetRef.current = found;
            callbacksRef.current.onTargetChange(found);
          }
        }

        // Periodic transform sample for save state
        sampleAccum += dt;
        if (sampleAccum >= 0.5) {
          sampleAccum = 0;
          callbacksRef.current.onTransformSample({ ...playerRef.current });
        }
      }

      built?.update(dt, elapsed, solvedRef.current);
      renderer.render(scene, camera);

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    if (isSoftwareGl) {
      renderer.render(scene, camera);
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      document.removeEventListener('mousemove', onMouseMove);
      canvas.removeEventListener('click', onCanvasClick);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      window.removeEventListener('resize', onResize);
      if (document.pointerLockElement === canvas) {
        document.exitPointerLock?.();
      }
      builtSceneRef.current?.dispose();
      textures.dispose();
      envTex.dispose();
      renderer.dispose();
      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  if (webglError) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-[#0e1012] text-[#ede6d6] p-6 text-center">
        <div className="max-w-md space-y-3 border border-white/10 bg-[#171a1e] p-6 rounded-lg">
          <h2 className="text-xl font-semibold">3D WebGL Unavailable</h2>
          <p className="text-sm text-[#9e9788]">
            Hardware or software WebGL rendering could not be initialized on this device. Please enable WebGL in your browser settings.
          </p>
        </div>
      </div>
    );
  }

  return <div ref={mountRef} className="fixed inset-0 w-full h-full overflow-hidden bg-[#0b0f14]" />;
};
