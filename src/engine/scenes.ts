import * as THREE from 'three';
import {
  buildArchiveSafe,
  buildCassetteRecorder,
  buildDesk,
  buildDocumentProp,
  buildFilingCabinet,
  buildHangingLamp,
  buildPineTree,
  buildStationClock,
  buildVaultDoor,
  buildWoodenBench,
} from './models';
import { TextureBundle } from './textures';
import { LocalizedText, SceneId } from '../types/game';

export interface AABBCollider {
  id?: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export type InteractableAction =
  | { type: 'evidence'; evidenceId: string }
  | { type: 'puzzle'; puzzleId: string }
  | { type: 'dialogue'; encounterId: string }
  | { type: 'transition'; targetScene: SceneId; requiredPuzzleId?: string }
  | { type: 'final_decision' };

export interface InteractableTarget {
  id: string;
  label: LocalizedText;
  mesh: THREE.Object3D;
  beacon?: THREE.Mesh;
  action: InteractableAction;
}

export interface BuiltScene {
  root: THREE.Group;
  colliders: AABBCollider[];
  interactables: InteractableTarget[];
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number };
  indoorZones: AABBCollider[];
  surfaceTypeAt: (x: number, z: number) => 'gravel' | 'wood' | 'concrete';
  rainPoints?: THREE.Points;
  vaultBarrierId?: string;
  vaultDoorGroup?: THREE.Group;
  update: (dt: number, elapsed: number, solvedPuzzles: string[]) => void;
  dispose: () => void;
}

function addWall(
  parent: THREE.Group,
  colliders: AABBCollider[],
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  mat: THREE.Material,
  id?: string,
): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  colliders.push({
    id,
    minX: x - w / 2,
    maxX: x + w / 2,
    minZ: z - d / 2,
    maxZ: z + d / 2,
  });
  return mesh;
}

function addHitbox(
  parent: THREE.Group,
  interactables: InteractableTarget[],
  id: string,
  label: LocalizedText,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  action: InteractableAction,
  withBeacon = true,
): void {
  const hitbox = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  hitbox.position.set(x, y, z);
  hitbox.layers.set(1);
  parent.add(hitbox);

  let beacon: THREE.Mesh | undefined;
  if (withBeacon) {
    beacon = new THREE.Mesh(
      new THREE.RingGeometry(0.11, 0.145, 20),
      new THREE.MeshBasicMaterial({
        color: 0xd4943a,
        transparent: true,
        opacity: 0.42,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    beacon.rotation.x = -Math.PI / 2;
    beacon.position.set(x, Math.max(0.03, y - h * 0.35), z);
    parent.add(beacon);
  }

  hitbox.userData.interactableId = id;
  interactables.push({ id, label, mesh: hitbox, beacon, action });
}

function addPracticalLamp(
  parent: THREE.Group,
  x: number,
  y: number,
  z: number,
  color: number,
  intensity: number,
  distance: number,
): THREE.PointLight {
  const lamp = buildHangingLamp();
  lamp.position.set(x, y, z);
  parent.add(lamp);

  const light = new THREE.PointLight(color, intensity, distance, 1.6);
  light.position.set(x, y - 1.05, z);
  parent.add(light);
  return light;
}

export function buildSceneEnvironment(
  sceneId: SceneId,
  threeScene: THREE.Scene,
  textures: TextureBundle,
  enableRain: boolean,
): BuiltScene {
  const root = new THREE.Group();
  const colliders: AABBCollider[] = [];
  const interactables: InteractableTarget[] = [];

  // Shared materials
  const brickMat = new THREE.MeshStandardMaterial({
    map: textures.brick,
    roughness: 0.88,
    metalness: 0.04,
  });
  const concreteMat = new THREE.MeshStandardMaterial({
    map: textures.concrete,
    roughness: 0.72,
    metalness: 0.08,
  });
  const plasterMat = new THREE.MeshStandardMaterial({
    map: textures.plaster,
    roughness: 0.85,
    metalness: 0.02,
  });
  const woodMat = new THREE.MeshStandardMaterial({
    map: textures.wood,
    roughness: 0.78,
    metalness: 0.04,
  });
  const steelMat = new THREE.MeshStandardMaterial({
    map: textures.steel,
    roughness: 0.42,
    metalness: 0.75,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x3b4f5c,
    roughness: 0.15,
    metalness: 0.1,
    transparent: true,
    opacity: 0.35,
  });

  if (sceneId === SceneId.STATION) {
    threeScene.background = new THREE.Color(0x0b0f14);
    threeScene.fog = new THREE.FogExp2(0x0b0f14, 0.032);

    const hemi = new THREE.HemisphereLight(0x526b88, 0x161412, 0.55);
    root.add(hemi);

    const moon = new THREE.DirectionalLight(0x88a8cc, 0.65);
    moon.position.set(-14, 18, 10);
    moon.castShadow = true;
    moon.shadow.mapSize.set(1024, 1024);
    moon.shadow.camera.left = -18;
    moon.shadow.camera.right = 18;
    moon.shadow.camera.top = 18;
    moon.shadow.camera.bottom = -18;
    moon.shadow.bias = -0.0005;
    moon.shadow.normalBias = 0.02;
    root.add(moon);

    // 1. Extended Night Ground & Gravel Track Bed (prevents floating box void)
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(90, 90),
      new THREE.MeshStandardMaterial({ map: textures.gravel, roughness: 0.95 }),
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    root.add(ground);

    // Twin Steel Railway Tracks at x = -5.5 and x = -7.1
    const railMat = new THREE.MeshStandardMaterial({ color: 0x5c636a, roughness: 0.35, metalness: 0.85 });
    for (const rx of [-5.5, -7.1]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.14, 70), railMat);
      rail.position.set(rx, 0.12, 0);
      root.add(rail);
    }
    const sleeperInst = new THREE.InstancedMesh(
      new THREE.BoxGeometry(2.3, 0.1, 0.24),
      woodMat,
      64,
    );
    const dummy = new THREE.Object3D();
    for (let i = 0; i < 64; i++) {
      dummy.position.set(-6.3, 0.05, -32 + i * 1.0);
      dummy.updateMatrix();
      sleeperInst.setMatrixAt(i, dummy.matrix);
    }
    sleeperInst.computeBoundingSphere();
    root.add(sleeperInst);

    // Surrounding Pine Forest Perimeter (natural horizon closure)
    const treeCoords: [number, number][] = [
      [-14, -22], [-17, -14], [-13, -4], [-16, 6], [-14, 15], [-18, 24],
      [-5, -24], [5, -23], [14, -18], [16, -8], [15, 4], [14, 15], [4, 22], [-6, 23],
    ];
    for (const [tx, tz] of treeCoords) {
      const pine = buildPineTree();
      pine.position.set(tx, 0, tz);
      const s = 0.85 + Math.abs(Math.sin(tx * 3.1 + tz)) * 0.45;
      pine.scale.set(s, s, s);
      root.add(pine);
    }

    // 2. Elevated Concrete Platform (x: -4.2 to +11.2, z: -13 to +13)
    const platform = new THREE.Mesh(new THREE.BoxGeometry(15.4, 0.42, 26), concreteMat);
    platform.position.set(3.5, 0.21, 0);
    platform.receiveShadow = true;
    root.add(platform);

    // Yellow safety line along platform edge (polygonOffset avoids z-fighting)
    const safetyLine = new THREE.Mesh(
      new THREE.PlaneGeometry(0.18, 25.6),
      new THREE.MeshStandardMaterial({
        color: 0xb58833,
        roughness: 0.7,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      }),
    );
    safetyLine.rotation.x = -Math.PI / 2;
    safetyLine.position.set(-3.9, 0.425, 0);
    root.add(safetyLine);

    // Canopy roof over outdoor platform
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.16, 22), woodMat);
    canopy.position.set(-1.3, 3.85, 0);
    canopy.castShadow = true;
    root.add(canopy);
    for (const pz of [-9, -3, 3, 9]) {
      addWall(root, colliders, -3.6, 1.92, pz, 0.2, 3.84, 0.2, steelMat);
    }

    // Outdoor Platform Lights & Sign
    addPracticalLamp(root, -1.6, 3.78, -6.5, 0xf2ae52, 4.5, 11);
    addPracticalLamp(root, -1.6, 3.78, 5.5, 0xf2ae52, 4.5, 11);

    const signBoard = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.85, 3.2),
      new THREE.MeshStandardMaterial({ map: textures.stationSign, roughness: 0.4 }),
    );
    signBoard.position.set(1.42, 3.05, 0);
    root.add(signBoard);

    // Platform wooden benches
    const benchOut1 = buildWoodenBench(textures);
    benchOut1.position.set(0.6, 0.42, -5.5);
    benchOut1.rotation.y = -Math.PI / 2;
    root.add(benchOut1);
    colliders.push({ minX: 0.2, maxX: 1.0, minZ: -6.6, maxZ: -4.4 });

    const benchOut2 = buildWoodenBench(textures);
    benchOut2.position.set(0.6, 0.42, 6.8);
    benchOut2.rotation.y = -Math.PI / 2;
    root.add(benchOut2);
    colliders.push({ minX: 0.2, maxX: 1.0, minZ: 5.7, maxZ: 7.9 });

    // 3. Station Interior Building (x: 1.5 to 10.5, z: -9.5 to +9.5)
    // Interior timber floor slightly above platform
    const interiorFloor = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.04, 19.0), woodMat);
    interiorFloor.position.set(6.0, 0.44, 0);
    interiorFloor.receiveShadow = true;
    root.add(interiorFloor);

    // Roof ceiling slab
    const roof = new THREE.Mesh(new THREE.BoxGeometry(9.4, 0.24, 19.4), brickMat);
    roof.position.set(6.0, 4.12, 0);
    root.add(roof);

    // Exterior & interior walls with doorways
    // West wall facing platform (x = 1.6) — open doorway at z: 2.0..4.4
    addWall(root, colliders, 1.6, 2.2, -5.2, 0.26, 3.6, 8.6, brickMat);
    addWall(root, colliders, 1.6, 2.2, 0.55, 0.26, 3.6, 2.9, brickMat);
    addWall(root, colliders, 1.6, 2.2, 6.95, 0.26, 3.6, 5.1, brickMat);
    // Door lintel above z: 2..4.4
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.1, 2.45), brickMat);
    lintel.position.set(1.6, 3.45, 3.2);
    root.add(lintel);

    // East back wall (x = 10.4)
    addWall(root, colliders, 10.4, 2.2, 0, 0.26, 3.6, 19.0, brickMat);
    // South wall (z = 9.4)
    addWall(root, colliders, 6.0, 2.2, 9.4, 9.0, 3.6, 0.26, brickMat);
    // North wall (z = -9.4)
    addWall(root, colliders, 6.0, 2.2, -9.4, 9.0, 3.6, 0.26, brickMat);

    // Partition wall between Waiting Room and Ticket Office at z = -1.2 (doorway x: 4.5..6.5)
    addWall(root, colliders, 3.0, 2.2, -1.2, 3.0, 3.6, 0.22, plasterMat);
    addWall(root, colliders, 8.4, 2.2, -1.2, 3.8, 3.6, 0.22, plasterMat);

    // Ticket window glass frame looking out to platform
    const winFrame = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.2, 1.8), glassMat);
    winFrame.position.set(1.6, 1.8, -5.2);
    root.add(winFrame);

    // Waiting Room practical lamp & frozen clock
    addPracticalLamp(root, 6.0, 4.0, 4.2, 0xebb060, 5.2, 12);
    addPracticalLamp(root, 6.0, 4.0, -5.2, 0xebb060, 5.5, 12);

    const clock = buildStationClock(textures);
    clock.position.set(6.0, 2.85, -1.02);
    root.add(clock);

    // Waiting room furniture & clues
    const waitBench = buildWoodenBench(textures);
    waitBench.position.set(8.8, 0.46, 5.6);
    waitBench.rotation.y = -Math.PI / 2;
    root.add(waitBench);
    colliders.push({ minX: 8.3, maxX: 9.3, minZ: 4.4, maxZ: 6.8 });

    // Clue 2: Torn Platform Photograph on Waiting Room Bench
    const photoProp = buildDocumentProp(textures, true);
    photoProp.position.set(8.7, 0.92, 5.3);
    photoProp.rotation.y = 0.35;
    root.add(photoProp);
    addHitbox(
      root,
      interactables,
      'hit_station_photo',
      { en: 'Torn Platform Photograph', ar: 'صورة الرصيف الممزقة' },
      8.7,
      1.0,
      5.3,
      0.55,
      0.45,
      0.55,
      { type: 'evidence', evidenceId: 'ev_station_photo' },
    );

    // Side table with Cassette #01
    const waitTable = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.72, 0.8), woodMat);
    waitTable.position.set(3.4, 0.82, 6.6);
    waitTable.castShadow = true;
    root.add(waitTable);
    colliders.push({ minX: 2.8, maxX: 4.0, minZ: 6.1, maxZ: 7.1 });

    const cassette1 = buildCassetteRecorder();
    cassette1.position.set(3.4, 1.18, 6.6);
    cassette1.rotation.y = 0.4;
    root.add(cassette1);
    addHitbox(
      root,
      interactables,
      'hit_cassette_01',
      { en: 'Cassette Recorder · Tape #01', ar: 'مسجل الكاسيت · شريط ٠١' },
      3.4,
      1.28,
      6.6,
      0.6,
      0.45,
      0.55,
      { type: 'evidence', evidenceId: 'ev_cassette_01' },
    );

    // Ticket Office Desk + Dispatch Log + Locked Drawer Puzzle
    const ticketDesk = buildDesk(textures, true);
    ticketDesk.position.set(6.4, 0.46, -5.8);
    root.add(ticketDesk);
    colliders.push({ minX: 5.4, maxX: 7.4, minZ: -6.4, maxZ: -5.2 });

    const ledgerProp = buildDocumentProp(textures, false);
    ledgerProp.position.set(6.2, 1.26, -5.75);
    ledgerProp.rotation.y = -0.15;
    root.add(ledgerProp);
    addHitbox(
      root,
      interactables,
      'hit_station_ledger',
      { en: 'Station Dispatch Ledger', ar: 'سجل حركة القطارات' },
      6.2,
      1.32,
      -5.75,
      0.55,
      0.38,
      0.55,
      { type: 'evidence', evidenceId: 'ev_station_ledger' },
    );

    addHitbox(
      root,
      interactables,
      'hit_station_drawer',
      { en: 'Locked Ticket Drawer (4-Digit)', ar: 'درج التذاكر المقفل (٤ أرقام)' },
      7.02,
      0.88,
      -5.3,
      0.65,
      0.55,
      0.45,
      { type: 'puzzle', puzzleId: 'puz_station_drawer' },
    );

    // North Gate Door to Municipal Archive
    const gateDoor = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.5, 0.16), woodMat);
    gateDoor.position.set(6.0, 1.7, -9.2);
    root.add(gateDoor);
    addHitbox(
      root,
      interactables,
      'hit_door_to_archive',
      { en: 'Municipal Archive Gate', ar: 'بوابة الأرشيف البلدي' },
      6.0,
      1.7,
      -9.0,
      1.5,
      2.4,
      0.6,
      { type: 'transition', targetScene: SceneId.ARCHIVE, requiredPuzzleId: 'puz_station_drawer' },
    );

    // Rain particle system
    let rainPoints: THREE.Points | undefined;
    if (enableRain) {
      const count = 900;
      const pos = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        pos[i * 3] = (Math.random() - 0.5) * 32;
        pos[i * 3 + 1] = Math.random() * 11;
        pos[i * 3 + 2] = (Math.random() - 0.5) * 32;
      }
      const rainGeo = new THREE.BufferGeometry();
      rainGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const rainMat = new THREE.PointsMaterial({
        color: 0x8ea6bd,
        size: 0.06,
        transparent: true,
        opacity: 0.45,
      });
      rainPoints = new THREE.Points(rainGeo, rainMat);
      root.add(rainPoints);
    }

    threeScene.add(root);

    return {
      root,
      colliders,
      interactables,
      bounds: { minX: -4.0, maxX: 9.8, minZ: -12.0, maxZ: 12.0 },
      indoorZones: [{ minX: 1.5, maxX: 10.5, minZ: -9.5, maxZ: 9.5 }],
      surfaceTypeAt: (x, z) => {
        if (x > 1.5 && x < 10.5 && z > -9.5 && z < 9.5) return 'wood';
        if (x > -4.2 && x <= 1.5 && z > -13 && z < 13) return 'concrete';
        return 'gravel';
      },
      rainPoints,
      update: (dt, elapsed) => {
        if (rainPoints) {
          const arr = rainPoints.geometry.attributes.position.array as Float32Array;
          for (let i = 0; i < arr.length; i += 3) {
            arr[i + 1] -= dt * 11.5;
            if (arr[i + 1] < 0) arr[i + 1] = 11;
          }
          rainPoints.geometry.attributes.position.needsUpdate = true;
        }
        interactables.forEach((it, idx) => {
          if (it.beacon) {
            (it.beacon.material as THREE.MeshBasicMaterial).opacity =
              0.25 + 0.18 * Math.sin(elapsed * 2.5 + idx);
          }
        });
      },
      dispose: () => {
        threeScene.remove(root);
        root.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh || (obj as THREE.Points).isPoints) {
            const m = obj as THREE.Mesh;
            m.geometry?.dispose();
            if (Array.isArray(m.material)) m.material.forEach((mat) => mat.dispose());
            else m.material?.dispose();
          }
        });
      },
    };
  }

  if (sceneId === SceneId.ARCHIVE) {
    threeScene.background = new THREE.Color(0x0d1013);
    threeScene.fog = new THREE.FogExp2(0x0d1013, 0.042);

    root.add(new THREE.HemisphereLight(0x506173, 0x1b1713, 0.65));

    // Floor & Ceiling
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(18, 20), woodMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    root.add(floor);

    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(18, 20), plasterMat);
    ceil.rotation.x = Math.PI / 2;
    ceil.position.y = 3.9;
    root.add(ceil);

    // Outer Walls
    addWall(root, colliders, -9, 1.95, 0, 0.3, 3.9, 20, brickMat);
    addWall(root, colliders, 9, 1.95, 0, 0.3, 3.9, 20, brickMat);
    addWall(root, colliders, 0, 1.95, 10, 18, 3.9, 0.3, brickMat);
    addWall(root, colliders, 0, 1.95, -10, 18, 3.9, 0.3, brickMat);

    // Adam's Office Partition (x: 1.5..9, z: -10..-2.2) with doorway at x: 1.5..3.5 on z = -2.2
    addWall(root, colliders, 6.2, 1.95, -2.2, 5.6, 3.9, 0.22, plasterMat);
    addWall(root, colliders, 1.5, 1.95, -6.1, 0.22, 3.9, 7.8, plasterMat);

    // Practical Lamps
    addPracticalLamp(root, -4.5, 3.85, 4.5, 0xebb162, 5.2, 12);
    addPracticalLamp(root, 4.5, 3.85, 4.5, 0xebb162, 4.8, 12);
    addPracticalLamp(root, 0, 3.85, -1.0, 0xe8ab5b, 4.5, 12);
    addPracticalLamp(root, 5.5, 3.85, -6.0, 0xe8ab5b, 5.2, 11);

    // 1. Layla Mansour's Desk (left front)
    const laylaDesk = buildDesk(textures, true);
    laylaDesk.position.set(-4.8, 0, 4.6);
    root.add(laylaDesk);
    colliders.push({ minX: -5.8, maxX: -3.8, minZ: 4.0, maxZ: 5.2 });

    const laylaDoc = buildDocumentProp(textures, false);
    laylaDoc.position.set(-4.6, 0.8, 4.6);
    root.add(laylaDoc);
    addHitbox(
      root,
      interactables,
      'hit_layla_ledger',
      { en: 'Archive Attendance & Hatch Log', ar: 'سجل الدوام وبوابة القبو' },
      -4.6,
      0.86,
      4.6,
      0.55,
      0.38,
      0.55,
      { type: 'evidence', evidenceId: 'ev_layla_ledger' },
    );

    // Intercom for Layla Mansour
    const intercomLayla = buildCassetteRecorder();
    intercomLayla.position.set(-5.4, 0.8, 4.7);
    root.add(intercomLayla);
    addHitbox(
      root,
      interactables,
      'hit_dlg_layla',
      { en: 'Intercom · Contact Layla Mansour', ar: 'الهاتف الداخلي · استجواب ليلى منصور' },
      -5.4,
      0.92,
      4.7,
      0.55,
      0.45,
      0.55,
      { type: 'dialogue', encounterId: 'dlg_layla' },
    );

    // 2. Guard Intercom (Youssef Haddad) on East Desk
    const guardDesk = buildDesk(textures, false);
    guardDesk.position.set(5.2, 0, 5.4);
    root.add(guardDesk);
    colliders.push({ minX: 4.2, maxX: 6.2, minZ: 4.8, maxZ: 6.0 });

    const intercomYoussef = buildCassetteRecorder();
    intercomYoussef.position.set(5.2, 0.8, 5.4);
    root.add(intercomYoussef);
    addHitbox(
      root,
      interactables,
      'hit_dlg_youssef',
      { en: 'Station Line · Question Youssef Haddad', ar: 'خط المحطة · استجواب يوسف حداد' },
      5.2,
      0.92,
      5.4,
      0.6,
      0.45,
      0.55,
      { type: 'dialogue', encounterId: 'dlg_youssef' },
    );

    // 3. Central Filing Cabinets + Wastebasket
    const cabPositions: [number, number][] = [
      [-2.5, -0.5], [-1.7, -0.5], [-0.9, -0.5],
      [-2.5, -3.5], [-1.7, -3.5], [-0.9, -3.5],
    ];
    for (const [cx, cz] of cabPositions) {
      const cab = buildFilingCabinet(textures);
      cab.position.set(cx, 0, cz);
      root.add(cab);
      colliders.push({ minX: cx - 0.35, maxX: cx + 0.35, minZ: cz - 0.38, maxZ: cz + 0.38 });
    }

    // Dr. Samer's Medical Transfer Order inside Filing Cabinet
    addHitbox(
      root,
      interactables,
      'hit_samer_receipt',
      { en: 'Cabinet B · Unfiled Medical Slip', ar: 'خزانة B · أمر نقل طبي' },
      -1.7,
      1.05,
      -0.05,
      0.65,
      0.7,
      0.45,
      { type: 'evidence', evidenceId: 'ev_samer_receipt' },
    );

    // Wastebasket with Misleading Train Stub #0015
    const bin = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.19, 0.44, 14), steelMat);
    bin.position.set(-3.4, 0.22, 3.8);
    root.add(bin);
    addHitbox(
      root,
      interactables,
      'hit_misleading_ticket',
      { en: 'Wastebasket · Torn Train Stub', ar: 'سلة المهملات · تذكرة قطار ممزقة' },
      -3.4,
      0.35,
      3.8,
      0.55,
      0.55,
      0.55,
      { type: 'evidence', evidenceId: 'ev_misleading_ticket' },
    );

    // 4. Adam Ryan's Office (back right)
    const adamDesk = buildDesk(textures, true);
    adamDesk.position.set(5.4, 0, -6.5);
    root.add(adamDesk);
    colliders.push({ minX: 4.4, maxX: 6.4, minZ: -7.1, maxZ: -5.9 });

    const adamNote = buildDocumentProp(textures, false);
    adamNote.position.set(5.6, 0.8, -6.45);
    root.add(adamNote);
    addHitbox(
      root,
      interactables,
      'hit_adam_notebook',
      { en: "Adam's Carbon-Paper Notebook", ar: 'دفتر آدم الكربوني' },
      5.6,
      0.86,
      -6.45,
      0.55,
      0.38,
      0.55,
      { type: 'evidence', evidenceId: 'ev_adam_notebook' },
    );

    // Adam's Reinforced Desk Safe
    const safe = buildArchiveSafe(textures);
    safe.position.set(7.4, 0, -7.8);
    safe.rotation.y = -0.3;
    root.add(safe);
    colliders.push({ minX: 6.95, maxX: 7.85, minZ: -8.2, maxZ: -7.4 });
    addHitbox(
      root,
      interactables,
      'hit_archive_safe',
      { en: "Adam's Desk Safe (4-Digit)", ar: 'خزنة مكتب آدم (٤ أرقام)' },
      7.4,
      0.55,
      -7.4,
      0.75,
      0.75,
      0.65,
      { type: 'puzzle', puzzleId: 'puz_archive_safe' },
    );

    // 5. Doors: South back to Station, North-West down to Basement
    const doorStation = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.5, 0.16), woodMat);
    doorStation.position.set(0, 1.25, 9.8);
    root.add(doorStation);
    addHitbox(
      root,
      interactables,
      'hit_back_to_station',
      { en: 'Exit to Railway Station', ar: 'العودة إلى محطة القطار' },
      0,
      1.3,
      9.6,
      1.5,
      2.3,
      0.6,
      { type: 'transition', targetScene: SceneId.STATION },
    );

    const doorBasement = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.5, 0.2), steelMat);
    doorBasement.position.set(-6.5, 1.25, -9.8);
    root.add(doorBasement);
    addHitbox(
      root,
      interactables,
      'hit_to_basement',
      { en: 'Restricted Basement Hatch', ar: 'بوابة القبو المحظور' },
      -6.5,
      1.3,
      -9.55,
      1.6,
      2.4,
      0.7,
      { type: 'transition', targetScene: SceneId.BASEMENT, requiredPuzzleId: 'puz_archive_safe' },
    );

    threeScene.add(root);

    return {
      root,
      colliders,
      interactables,
      bounds: { minX: -8.3, maxX: 8.3, minZ: -9.3, maxZ: 9.3 },
      indoorZones: [{ minX: -9, maxX: 9, minZ: -10, maxZ: 10 }],
      surfaceTypeAt: () => 'wood',
      update: (_dt, elapsed) => {
        interactables.forEach((it, idx) => {
          if (it.beacon) {
            (it.beacon.material as THREE.MeshBasicMaterial).opacity =
              0.25 + 0.18 * Math.sin(elapsed * 2.5 + idx);
          }
        });
      },
      dispose: () => {
        threeScene.remove(root);
        root.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) {
            const m = obj as THREE.Mesh;
            m.geometry?.dispose();
            if (Array.isArray(m.material)) m.material.forEach((mat) => mat.dispose());
            else m.material?.dispose();
          }
        });
      },
    };
  }

  // Scene 3: Restricted Archive Basement (File R-17)
  threeScene.background = new THREE.Color(0x090b0d);
  threeScene.fog = new THREE.FogExp2(0x090b0d, 0.055);
  root.add(new THREE.HemisphereLight(0x3a4a58, 0x141210, 0.45));

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(12, 20), concreteMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  root.add(floor);

  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(12, 20), concreteMat);
  ceil.rotation.x = Math.PI / 2;
  ceil.position.y = 3.5;
  root.add(ceil);

  // Outer Concrete Walls
  addWall(root, colliders, -6, 1.75, 0, 0.3, 3.5, 20, brickMat);
  addWall(root, colliders, 6, 1.75, 0, 0.3, 3.5, 20, brickMat);
  addWall(root, colliders, 0, 1.75, 10, 12, 3.5, 0.3, brickMat);
  addWall(root, colliders, 0, 1.75, -10, 12, 3.5, 0.3, brickMat);

  // Partition wall at z = 0 splitting outer vestibule (z>0) and inner Sub-Vault R-17 (z<0)
  addWall(root, colliders, -3.5, 1.75, 0, 5.0, 3.5, 0.3, brickMat);
  addWall(root, colliders, 3.5, 1.75, 0, 5.0, 3.5, 0.3, brickMat);

  // Vault Barrier Collider (removed when puz_basement_vault is solved)
  const vaultBarrierId = 'vault_barrier';
  colliders.push({ id: vaultBarrierId, minX: -1.1, maxX: 1.1, minZ: -0.25, maxZ: 0.25 });

  const vaultDoorGroup = buildVaultDoor(textures);
  vaultDoorGroup.position.set(0, 0, 0);
  root.add(vaultDoorGroup);

  addHitbox(
    root,
    interactables,
    'hit_vault_door',
    { en: 'Sub-Vault R-17 Steel Door', ar: 'الباب الفولاذي للقبو R-17' },
    0,
    1.25,
    0.35,
    1.6,
    2.2,
    0.6,
    { type: 'puzzle', puzzleId: 'puz_basement_vault' },
  );

  // Lights
  addPracticalLamp(root, 0, 3.45, 5.2, 0xd48e44, 4.5, 10);
  addPracticalLamp(root, 0, 3.45, -5.2, 0xe8a54f, 5.2, 11);

  // Inner R-17 Evidence Desk
  const r17Desk = buildDesk(textures, true);
  r17Desk.position.set(0, 0, -5.6);
  root.add(r17Desk);
  colliders.push({ minX: -1.0, maxX: 1.0, minZ: -6.2, maxZ: -5.0 });

  const fileProp = buildDocumentProp(textures, false);
  fileProp.position.set(-0.45, 0.8, -5.5);
  root.add(fileProp);
  addHitbox(
    root,
    interactables,
    'hit_file_r17',
    { en: 'Classified Dossier · File R-17', ar: 'الملف السري · R-17' },
    -0.45,
    0.86,
    -5.5,
    0.55,
    0.38,
    0.55,
    { type: 'evidence', evidenceId: 'ev_file_r17' },
  );

  const masterReel = buildCassetteRecorder();
  masterReel.position.set(0.45, 0.8, -5.55);
  root.add(masterReel);
  addHitbox(
    root,
    interactables,
    'hit_cassette_03',
    { en: 'The Last Recording · Master Reel', ar: 'آخر تسجيل · الشريط الأصلي' },
    0.45,
    0.92,
    -5.55,
    0.55,
    0.45,
    0.55,
    { type: 'evidence', evidenceId: 'ev_cassette_03' },
  );

  // Final Case Decision Pedestal
  const caseFolder = buildDocumentProp(textures, false);
  caseFolder.position.set(0, 0.8, -5.22);
  root.add(caseFolder);
  addHitbox(
    root,
    interactables,
    'hit_final_decision',
    { en: 'Submit Final Investigation Report', ar: 'تقديم التقرير النهائي للقضية' },
    0,
    0.92,
    -5.22,
    0.55,
    0.45,
    0.45,
    { type: 'final_decision' },
  );

  // Exit back up to Municipal Archive
  const exitDoor = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.4, 0.18), steelMat);
  exitDoor.position.set(0, 1.2, 9.8);
  root.add(exitDoor);
  addHitbox(
    root,
    interactables,
    'hit_back_to_archive',
    { en: 'Ascend to Municipal Archive', ar: 'الصعود إلى الأرشيف البلدي' },
    0,
    1.25,
    9.55,
    1.5,
    2.2,
    0.6,
    { type: 'transition', targetScene: SceneId.ARCHIVE },
  );

  threeScene.add(root);

  return {
    root,
    colliders,
    interactables,
    bounds: { minX: -5.3, maxX: 5.3, minZ: -9.2, maxZ: 9.2 },
    indoorZones: [{ minX: -6, maxX: 6, minZ: -10, maxZ: 10 }],
    surfaceTypeAt: () => 'concrete',
    vaultBarrierId,
    vaultDoorGroup,
    update: (_dt, elapsed, solvedPuzzles) => {
      const vaultOpen = solvedPuzzles.includes('puz_basement_vault');
      if (vaultOpen && vaultDoorGroup.position.x > -1.7) {
        vaultDoorGroup.position.x = Math.max(-1.75, vaultDoorGroup.position.x - 0.04);
      }
      interactables.forEach((it, idx) => {
        if (it.beacon) {
          (it.beacon.material as THREE.MeshBasicMaterial).opacity =
            0.25 + 0.18 * Math.sin(elapsed * 2.5 + idx);
        }
      });
    },
    dispose: () => {
      threeScene.remove(root);
      root.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry?.dispose();
          if (Array.isArray(m.material)) m.material.forEach((mat) => mat.dispose());
          else m.material?.dispose();
        }
      });
    },
  };
}
