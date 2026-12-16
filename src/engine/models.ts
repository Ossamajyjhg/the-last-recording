import * as THREE from 'three';
import { TextureBundle } from './textures';

/**
 * Composite 3-12 part procedural THREE.Group builders.
 * Every prop is bottom-center pivoted or cleanly grounded so nothing floats.
 */

export function buildStationClock(textures: TextureBundle): THREE.Group {
  const group = new THREE.Group();

  const housingMat = new THREE.MeshStandardMaterial({
    color: 0x1d2024,
    roughness: 0.45,
    metalness: 0.75,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xb68a44,
    roughness: 0.3,
    metalness: 0.85,
  });
  const faceMat = new THREE.MeshStandardMaterial({
    map: textures.clockFace,
    roughness: 0.65,
    metalness: 0.05,
    emissive: new THREE.Color(0x3a2c16),
    emissiveIntensity: 0.35,
  });

  // 1. Drum body
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.18, 24), housingMat);
  drum.rotation.x = Math.PI / 2;
  drum.castShadow = true;
  group.add(drum);

  // 2. Brass outer bezel ring
  const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.035, 10, 28), brassMat);
  bezel.position.z = 0.09;
  group.add(bezel);

  // 3. Dial face
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.5, 24), faceMat);
  face.position.z = 0.095;
  group.add(face);

  // 4. Hour hand pointing to ~2
  const hourPivot = new THREE.Group();
  hourPivot.position.z = 0.105;
  hourPivot.rotation.z = -((2.28 / 12) * Math.PI * 2);
  const hourHand = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.25, 0.015), housingMat);
  hourHand.position.y = 0.11;
  hourPivot.add(hourHand);
  group.add(hourPivot);

  // 5. Minute hand frozen at 17 minutes
  const minPivot = new THREE.Group();
  minPivot.position.z = 0.115;
  minPivot.rotation.z = -((17 / 60) * Math.PI * 2);
  const minHand = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.36, 0.015), housingMat);
  minHand.position.y = 0.16;
  minPivot.add(minHand);
  group.add(minPivot);

  // 6. Center cap
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.03, 12), brassMat);
  cap.rotation.x = Math.PI / 2;
  cap.position.z = 0.12;
  group.add(cap);

  // 7. Wall mount bracket
  const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, 0.16), housingMat);
  bracket.position.set(0, 0.56, -0.05);
  group.add(bracket);

  return group;
}

export function buildWoodenBench(textures: TextureBundle): THREE.Group {
  const group = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({
    map: textures.wood,
    roughness: 0.78,
    metalness: 0.05,
  });
  const ironMat = new THREE.MeshStandardMaterial({
    color: 0x1e2022,
    roughness: 0.5,
    metalness: 0.75,
  });

  // 3 seat planks
  for (let i = 0; i < 3; i++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.05, 0.16), woodMat);
    slat.position.set(0, 0.45, -0.18 + i * 0.18);
    slat.castShadow = true;
    slat.receiveShadow = true;
    group.add(slat);
  }
  // 2 backrest planks
  for (let i = 0; i < 2; i++) {
    const back = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.14, 0.045), woodMat);
    back.position.set(0, 0.72 + i * 0.18, -0.27);
    back.rotation.x = -0.12;
    back.castShadow = true;
    group.add(back);
  }
  // 2 cast-iron frame sides + armrests
  for (const x of [-0.9, 0.9]) {
    const legF = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.45, 0.06), ironMat);
    legF.position.set(x, 0.225, 0.2);
    legF.castShadow = true;
    group.add(legF);

    const legB = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.92, 0.06), ironMat);
    legB.position.set(x, 0.46, -0.26);
    legB.castShadow = true;
    group.add(legB);

    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.04, 0.48), ironMat);
    arm.position.set(x, 0.62, -0.02);
    group.add(arm);
  }

  return group;
}

export function buildDesk(textures: TextureBundle, withLamp = true): THREE.Group {
  const group = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({
    map: textures.wood,
    roughness: 0.72,
    metalness: 0.05,
  });
  const darkWoodMat = new THREE.MeshStandardMaterial({
    color: 0x2c2017,
    roughness: 0.65,
    metalness: 0.08,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xb98d42,
    roughness: 0.28,
    metalness: 0.88,
  });

  // 1. Desktop slab
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.07, 0.9), woodMat);
  top.position.set(0, 0.76, 0);
  top.castShadow = true;
  top.receiveShadow = true;
  group.add(top);

  // 2. Left & right pedestals
  const pedL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.72, 0.82), darkWoodMat);
  pedL.position.set(-0.62, 0.36, 0);
  pedL.castShadow = true;
  pedL.receiveShadow = true;
  group.add(pedL);

  const pedR = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.72, 0.82), darkWoodMat);
  pedR.position.set(0.62, 0.36, 0);
  pedR.castShadow = true;
  pedR.receiveShadow = true;
  group.add(pedR);

  // 3. Modesty panel
  const backPanel = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.62, 0.04), darkWoodMat);
  backPanel.position.set(0, 0.42, -0.35);
  group.add(backPanel);

  // 4. 3 drawer fronts + brass handles on right pedestal
  for (let i = 0; i < 3; i++) {
    const drawer = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.19, 0.03), woodMat);
    drawer.position.set(0.62, 0.18 + i * 0.22, 0.42);
    group.add(drawer);

    const pull = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.025, 0.03), brassMat);
    pull.position.set(0.62, 0.18 + i * 0.22, 0.445);
    group.add(pull);
  }

  // 5. Optional brass banker desk lamp
  if (withLamp) {
    const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.04, 16), brassMat);
    lampBase.position.set(-0.58, 0.815, -0.18);
    group.add(lampBase);

    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.28, 10), brassMat);
    stem.position.set(-0.58, 0.96, -0.18);
    group.add(stem);

    const shadeMat = new THREE.MeshStandardMaterial({
      color: 0x204a34,
      roughness: 0.25,
      metalness: 0.1,
      emissive: new THREE.Color(0xd4943a),
      emissiveIntensity: 0.45,
    });
    const shade = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 0.14), shadeMat);
    shade.position.set(-0.52, 1.1, -0.14);
    shade.rotation.z = -0.15;
    group.add(shade);
  }

  return group;
}

export function buildCassetteRecorder(): THREE.Group {
  const group = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0x1c1e22,
    roughness: 0.55,
    metalness: 0.25,
  });
  const silverMat = new THREE.MeshStandardMaterial({
    color: 0x8b9098,
    roughness: 0.3,
    metalness: 0.8,
  });
  const amberMat = new THREE.MeshStandardMaterial({
    color: 0xd4943a,
    emissive: new THREE.Color(0xd4943a),
    emissiveIntensity: 0.7,
    roughness: 0.3,
  });

  // 1. Main body
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.09, 0.22), bodyMat);
  body.position.y = 0.045;
  body.castShadow = true;
  group.add(body);

  // 2. Brushed metal faceplate
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.015, 0.18), silverMat);
  plate.position.set(0, 0.092, 0);
  group.add(plate);

  // 3. Cassette window + two reels
  const windowMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.018, 0.085),
    new THREE.MeshStandardMaterial({ color: 0x0d0e11, roughness: 0.2, metalness: 0.4 }),
  );
  windowMesh.position.set(-0.04, 0.098, -0.02);
  group.add(windowMesh);

  for (const rx of [-0.075, -0.005]) {
    const reel = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.022, 12), silverMat);
    reel.position.set(rx, 0.1, -0.02);
    group.add(reel);
  }

  // 4. Transport buttons
  for (let i = 0; i < 4; i++) {
    const btn = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.018, 0.035), silverMat);
    btn.position.set(-0.09 + i * 0.04, 0.098, 0.065);
    group.add(btn);
  }

  // 5. Speaker grill
  const speaker = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.015, 16), bodyMat);
  speaker.position.set(0.095, 0.096, -0.01);
  group.add(speaker);

  // 6. Power/tape indicator jewel
  const indicator = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.016, 0.014), amberMat);
  indicator.position.set(0.11, 0.1, 0.065);
  group.add(indicator);

  return group;
}

export function buildHangingLamp(): THREE.Group {
  const group = new THREE.Group();
  const metalMat = new THREE.MeshStandardMaterial({
    color: 0x202224,
    roughness: 0.4,
    metalness: 0.8,
  });
  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xffdca8,
    emissive: new THREE.Color(0xd4943a),
    emissiveIntensity: 1.8,
    roughness: 0.2,
  });

  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.9, 8), metalMat);
  cord.position.y = -0.45;
  group.add(cord);

  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.18, 16, 1, true), metalMat);
  shade.position.y = -0.92;
  group.add(shade);

  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 12), bulbMat);
  bulb.position.y = -0.98;
  group.add(bulb);

  return group;
}

export function buildFilingCabinet(textures: TextureBundle): THREE.Group {
  const group = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({
    map: textures.steel,
    color: 0x5c646c,
    roughness: 0.45,
    metalness: 0.65,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xb9914a,
    roughness: 0.3,
    metalness: 0.85,
  });

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.55, 0.68), steelMat);
  body.position.y = 0.775;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  for (let i = 0; i < 4; i++) {
    const drawer = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.32, 0.03), steelMat);
    drawer.position.set(0, 0.22 + i * 0.36, 0.345);
    group.add(drawer);

    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.03, 0.03), brassMat);
    handle.position.set(0, 0.22 + i * 0.36, 0.368);
    group.add(handle);
  }
  return group;
}

export function buildArchiveSafe(textures: TextureBundle): THREE.Group {
  const group = new THREE.Group();
  const ironMat = new THREE.MeshStandardMaterial({
    map: textures.steel,
    color: 0x262b30,
    roughness: 0.38,
    metalness: 0.82,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xc99640,
    roughness: 0.25,
    metalness: 0.9,
  });

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.85, 0.65), ironMat);
  body.position.y = 0.425;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  const door = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.76, 0.05), ironMat);
  door.position.set(0, 0.425, 0.33);
  group.add(door);

  const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.02, 10, 20), brassMat);
  wheel.position.set(-0.08, 0.425, 0.37);
  group.add(wheel);

  const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.04, 16), brassMat);
  dial.rotation.x = Math.PI / 2;
  dial.position.set(0.15, 0.52, 0.365);
  group.add(dial);

  return group;
}

export function buildVaultDoor(textures: TextureBundle): THREE.Group {
  const group = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({
    map: textures.steel,
    color: 0x2d3338,
    roughness: 0.42,
    metalness: 0.82,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xc6933d,
    roughness: 0.26,
    metalness: 0.9,
  });

  const frame = new THREE.Mesh(new THREE.BoxGeometry(1.9, 2.55, 0.26), steelMat);
  frame.position.y = 1.275;
  frame.castShadow = true;
  group.add(frame);

  const doorSlab = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.28, 0.14), steelMat);
  doorSlab.position.set(0, 1.18, 0.12);
  group.add(doorSlab);

  const wheelRing = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.028, 10, 24), brassMat);
  wheelRing.position.set(0, 1.22, 0.22);
  group.add(wheelRing);

  for (let i = 0; i < 4; i++) {
    const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.46, 8), brassMat);
    spoke.position.set(0, 1.22, 0.22);
    spoke.rotation.z = (i * Math.PI) / 4;
    group.add(spoke);
  }

  return group;
}

export function buildPineTree(): THREE.Group {
  const group = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x2a1e16, roughness: 0.9 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x16241d, roughness: 0.88 });

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 2.4, 8), trunkMat);
  trunk.position.y = 1.2;
  group.add(trunk);

  const c1 = new THREE.Mesh(new THREE.ConeGeometry(1.55, 2.8, 9), leafMat);
  c1.position.y = 3.0;
  group.add(c1);

  const c2 = new THREE.Mesh(new THREE.ConeGeometry(1.2, 2.4, 9), leafMat);
  c2.position.y = 4.3;
  group.add(c2);

  const c3 = new THREE.Mesh(new THREE.ConeGeometry(0.75, 1.9, 9), leafMat);
  c3.position.y = 5.5;
  group.add(c3);

  return group;
}

export function buildDocumentProp(textures: TextureBundle, isPhoto = false): THREE.Group {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    map: textures.paper,
    color: isPhoto ? 0xcac3b2 : 0xe9dfc5,
    roughness: 0.85,
    metalness: 0.02,
  });
  const sheet = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.012, 0.36), mat);
  sheet.position.y = 0.006;
  group.add(sheet);

  if (!isPhoto) {
    const folder = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.008, 0.39),
      new THREE.MeshStandardMaterial({ color: 0x705638, roughness: 0.9 }),
    );
    folder.position.set(0.01, 0.002, 0);
    folder.rotation.y = 0.08;
    group.add(folder);
  } else {
    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(0.26, 0.015, 0.2),
      new THREE.MeshStandardMaterial({ color: 0x22262b, roughness: 0.5 }),
    );
    frame.position.set(0, 0.01, 0);
    group.add(frame);
  }
  return group;
}
