import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

interface RoseBouquet3DProps {
  modelPath?: string;
  className?: string;
}

const defaultPath = `${import.meta.env.BASE_URL.replace(/\/$/, '')}/models/bouquet-rose-red/source/rose-bouquet-red.glb`;

function disposeMaterialAndTextures(material: THREE.Material) {
  const matRecord = material as unknown as Record<string, unknown>;
  for (const value of Object.values(matRecord)) {
    if (value instanceof THREE.Texture) {
      value.dispose();
    }
  }
  material.dispose();
}

export const RoseBouquet3D: React.FC<RoseBouquet3DProps> = ({
  modelPath = defaultPath,
  className = 'w-full h-[340px] sm:h-[420px]',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let isDisposed = false;
    let isIntersecting = true;
    let isTabVisible = !document.hidden;
    let animFrameId: number | null = null;

    const scene = new THREE.Scene();

    const width = container.clientWidth || 320;
    const height = container.clientHeight || 340;
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 1.2, 4.1);

    const isMobile =
      window.matchMedia('(pointer: coarse)').matches || window.innerWidth <= 768;
    const maxPixelRatio = isMobile ? 1.5 : 2;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isMobile,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxPixelRatio));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enableZoom = true;
    controls.enablePan = false;
    controls.minDistance = 2.0;
    controls.maxDistance = 6.2;
    controls.maxPolarAngle = Math.PI / 2 + 0.3;
    controls.autoRotate = !prefersReducedMotion;
    controls.autoRotateSpeed = 1.6;

    // Bright daylight sky + warm soft studio bounce so red roses shine on sky-blue backdrop
    const ambientLight = new THREE.AmbientLight(0xf0f6ff, 2.2);
    scene.add(ambientLight);

    const sunKey = new THREE.DirectionalLight(0xfffdf8, 2.5);
    sunKey.position.set(4, 7, 5);
    scene.add(sunKey);

    const skyFill = new THREE.DirectionalLight(0xa6c8e2, 1.8);
    skyFill.position.set(-5, 4, -4);
    scene.add(skyFill);

    const blushRim = new THREE.PointLight(0xf4baa3, 1.5, 10);
    blushRim.position.set(0, 2.5, -2.5);
    scene.add(blushRim);

    const loader = new GLTFLoader();
    loader.load(
      modelPath,
      (gltf) => {
        if (isDisposed) {
          gltf.scene.traverse((obj) => {
            if ((obj as THREE.Mesh).isMesh) {
              const mesh = obj as THREE.Mesh;
              mesh.geometry?.dispose();
              if (Array.isArray(mesh.material)) {
                mesh.material.forEach(disposeMaterialAndTextures);
              } else if (mesh.material) {
                disposeMaterialAndTextures(mesh.material);
              }
            }
          });
          return;
        }

        const model = gltf.scene;
        const box = new THREE.Box3().setFromObject(model);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z) || 1;

        const targetSize = 2.4;
        const scale = targetSize / maxDim;
        model.scale.set(scale, scale, scale);
        model.position.x = -center.x * scale;
        model.position.y = -center.y * scale - 0.2;
        model.position.z = -center.z * scale;

        scene.add(model);
        setLoading(false);
        renderer.render(scene, camera);
      },
      undefined,
      () => {
        if (!isDisposed) {
          setLoadError(true);
          setLoading(false);
        }
      }
    );

    const startLoop = () => {
      if (isDisposed || animFrameId !== null) return;
      const tick = () => {
        if (isDisposed || !isIntersecting || !isTabVisible) {
          animFrameId = null;
          return;
        }
        controls.update();
        renderer.render(scene, camera);
        animFrameId = requestAnimationFrame(tick);
      };
      animFrameId = requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      if (animFrameId !== null) {
        cancelAnimationFrame(animFrameId);
        animFrameId = null;
      }
    };

    const syncLoopState = () => {
      if (isIntersecting && isTabVisible) {
        startLoop();
      } else {
        stopLoop();
      }
    };

    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        isIntersecting = entry.isIntersecting;
        syncLoopState();
      },
      { threshold: 0.05 }
    );
    intersectionObserver.observe(container);

    const handleVisibilityChange = () => {
      isTabVisible = !document.hidden;
      syncLoopState();
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    const handleResize = () => {
      if (!container || isDisposed) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w <= 0 || h <= 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.render(scene, camera);
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);
    window.addEventListener('resize', handleResize);

    syncLoopState();

    return () => {
      isDisposed = true;
      stopLoop();
      intersectionObserver.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('resize', handleResize);

      controls.dispose();

      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.geometry?.dispose();
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach(disposeMaterialAndTextures);
          } else if (mesh.material) {
            disposeMaterialAndTextures(mesh.material);
          }
        }
      });

      scene.clear();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [modelPath]);

  return (
    <div className={`relative ${className} flex items-center justify-center select-none`}>
      <div
        ref={containerRef}
        className="w-full h-full cursor-grab active:cursor-grabbing"
        style={{ touchAction: 'pan-y' }}
      />

      {loading && !loadError && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#FDFBF6]/75 px-4 text-center">
          <p className="font-display italic text-lg text-[#1B365D]">
            Menyiapkan buket mawar...
          </p>
        </div>
      )}

      {loadError && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-4 text-center">
          <p className="font-display italic text-lg text-[#1B365D]">
            Buket mawar merah
          </p>
          <p className="text-base text-[#436288]">
            Model 3D tidak dapat dimuat di perangkat ini.
          </p>
        </div>
      )}
    </div>
  );
};
