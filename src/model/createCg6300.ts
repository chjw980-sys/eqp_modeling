import * as THREE from 'three';

const COLORS = {
  confirmed: 0xd8e0e9,
  inferred: 0x73839a,
  accent: 0x2b86ff,
  dark: 0x182434,
};

function box(
  id: string,
  size: [number, number, number],
  position: [number, number, number],
  color: number,
) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(...size),
    new THREE.MeshStandardMaterial({ color, roughness: 0.72, metalness: 0.12 }),
  );
  mesh.name = id;
  mesh.userData.assemblyId = id;
  mesh.position.set(...position);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

export function createCg6300Model() {
  const root = new THREE.Group();
  root.name = 'cg6300';

  const enclosure = new THREE.Group();
  enclosure.name = 'enclosure';
  enclosure.userData.assemblyId = 'enclosure';
  enclosure.add(box('enclosure', [7.8, 4.1, 3.1], [0.55, 2.2, 0], COLORS.confirmed));
  enclosure.add(box('enclosure', [2.4, 3.2, 3.3], [-4.45, 1.75, 0], 0xbac6d3));
  enclosure.add(box('enclosure', [2.2, 1.1, 2.8], [4.2, 1.1, 0], COLORS.dark));
  root.add(enclosure);

  const foupBank = new THREE.Group();
  foupBank.name = 'foup-bank';
  foupBank.userData.assemblyId = 'foup-bank';
  for (let index = 0; index < 3; index += 1) {
    const x = -2.2 + index * 2.05;
    foupBank.add(box('foup-bank', [1.6, 1.1, 1.55], [x, 0.65, 1.58], 0xe9f0f6));
    foupBank.add(box('foup-bank', [1.28, 0.62, 0.08], [x, 0.72, 2.38], COLORS.accent));
  }
  root.add(foupBank);

  const measurement = new THREE.Group();
  measurement.name = 'measurement';
  measurement.userData.assemblyId = 'measurement';
  measurement.add(box('measurement', [2.65, 2.35, 2.35], [1.85, 2.0, 0], COLORS.inferred));
  const column = new THREE.Mesh(
    new THREE.CylinderGeometry(0.4, 0.62, 2.35, 32),
    new THREE.MeshStandardMaterial({ color: 0x35465b, metalness: 0.62, roughness: 0.3 }),
  );
  column.name = 'electron-column';
  column.userData.assemblyId = 'electron-column';
  column.position.set(1.85, 3.05, 0);
  measurement.add(column);
  root.add(measurement);

  const transfer = new THREE.Group();
  transfer.name = 'transfer';
  transfer.userData.assemblyId = 'transfer';
  transfer.add(box('transfer', [4.8, 0.22, 0.48], [-0.4, 1.3, 0], COLORS.accent));
  const wafer = new THREE.Mesh(
    new THREE.CylinderGeometry(0.58, 0.58, 0.06, 48),
    new THREE.MeshStandardMaterial({ color: 0x63d5ff, metalness: 0.65, roughness: 0.2 }),
  );
  wafer.name = 'wafer';
  wafer.userData.assemblyId = 'wafer';
  wafer.rotation.z = Math.PI / 2;
  wafer.position.set(-2.45, 1.55, 0);
  transfer.add(wafer);
  root.add(transfer);

  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(12, 0.12, 6.5),
    new THREE.MeshStandardMaterial({ color: 0x0b1624, roughness: 0.9 }),
  );
  floor.position.y = -0.07;
  floor.receiveShadow = true;
  root.add(floor);

  return { root, wafer };
}
