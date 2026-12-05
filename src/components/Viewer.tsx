import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { createCg6300Model } from '../model/createCg6300';

type ViewerProps = {
  selectedId: string;
  onSelect: (id: string) => void;
  isAnimating: boolean;
  cadMode: boolean;
};

export function Viewer({ selectedId, onSelect, isAnimating, cadMode }: ViewerProps) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x07111f);
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    camera.position.set(12, 8, 12);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.target.set(0, 1.8, 0);
    controls.minDistance = 7;
    controls.maxDistance = 28;

    scene.add(new THREE.HemisphereLight(0xcfe5ff, 0x1a2532, 2.3));
    const key = new THREE.DirectionalLight(0xffffff, 3.2);
    key.position.set(7, 12, 6);
    key.castShadow = true;
    scene.add(key);

    const { root, wafer } = createCg6300Model();
    scene.add(root);

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const handlePointer = (event: PointerEvent) => {
      const bounds = renderer.domElement.getBoundingClientRect();
      pointer.x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
      pointer.y = -((event.clientY - bounds.top) / bounds.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.intersectObject(root, true)[0];
      if (!hit) return;
      let object: THREE.Object3D | null = hit.object;
      while (object && !object.userData.assemblyId) object = object.parent;
      if (object?.userData.assemblyId) onSelect(object.userData.assemblyId as string);
    };
    renderer.domElement.addEventListener('pointerdown', handlePointer);

    const resize = () => {
      const width = host.clientWidth;
      const height = host.clientHeight;
      renderer.setSize(width, height, false);
      camera.aspect = width / Math.max(height, 1);
      if (width < 720) camera.position.set(16, 10, 16);
      else camera.position.set(12, 8, 12);
      camera.updateProjectionMatrix();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    resize();

    let frame = 0;
    const animationStartedAt = performance.now();
    const animate = () => {
      frame = requestAnimationFrame(animate);
      const elapsed = (performance.now() - animationStartedAt) / 1000;
      if (isAnimating) {
        const phase = (elapsed % 6) / 6;
        wafer.position.x = -2.45 + phase * 4.25;
        wafer.material.opacity = 1;
      }
      root.traverse((object) => {
        const material = (object as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
        if (!material) return;
        const id = object.userData.assemblyId as string | undefined;
        material.wireframe = cadMode;
        material.emissive.setHex(id === selectedId ? 0x174f94 : 0x000000);
        material.emissiveIntensity = id === selectedId ? 0.75 : 0;
      });
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      renderer.domElement.removeEventListener('pointerdown', handlePointer);
      controls.dispose();
      root.traverse((object) => {
        const mesh = object as THREE.Mesh;
        mesh.geometry?.dispose();
        if (Array.isArray(mesh.material)) mesh.material.forEach((item) => item.dispose());
        else mesh.material?.dispose();
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [cadMode, isAnimating, onSelect, selectedId]);

  return <div className="viewer" ref={hostRef} aria-label="CG6300 3D 뷰포트" />;
}
