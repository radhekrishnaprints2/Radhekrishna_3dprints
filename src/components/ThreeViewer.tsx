import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js';

interface ModelMetrics {
  width: number;
  height: number;
  depth: number;
  volume: number; // in cm3
}

interface ThreeViewerProps {
  file: File | null;
  onModelLoaded: (metrics: ModelMetrics) => void;
}

export const ThreeViewer: React.FC<ThreeViewerProps> = ({ file, onModelLoaded }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!canvasRef.current || !containerRef.current) return;

    // 1. Scene setup
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0a14); // Deep space background matching card bg

    // Add technical grid helper to show print bed limits
    const gridHelper = new THREE.GridHelper(160, 32, 0x00f0ff, 0x1f1f3a);
    gridHelper.position.y = -40;
    scene.add(gridHelper);

    // 2. Camera setup
    const rect = containerRef.current.getBoundingClientRect();
    const camera = new THREE.PerspectiveCamera(45, rect.width / rect.height, 0.1, 1000);
    camera.position.set(100, 80, 100);

    // 3. Renderer setup
    const renderer = new THREE.WebGLRenderer({
      canvas: canvasRef.current,
      antialias: true,
      alpha: false
    });
    renderer.setSize(rect.width, rect.height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // 4. Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.45);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0x00f0ff, 0.85); // Cyan key light
    dirLight1.position.set(100, 100, 50);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0x8b5cf6, 0.65); // Purple fill light
    dirLight2.position.set(-100, 50, -50);
    scene.add(dirLight2);

    const pointLight = new THREE.PointLight(0xffffff, 0.5, 300);
    pointLight.position.set(0, 80, 0);
    scene.add(pointLight);

    // 5. Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.maxPolarAngle = Math.PI / 2 + 0.1; // Don't orbit below grid bed too much
    controls.minDistance = 20;
    controls.maxDistance = 300;

    let isDragging = false;
    controls.addEventListener('start', () => { isDragging = true; });
    controls.addEventListener('end', () => { isDragging = false; });

    let currentMesh: THREE.Mesh | null = null;
    let currentWireframe: THREE.LineSegments | null = null;

    // Load file if present
    if (file) {
      setLoading(true);
      setError(null);

      const reader = new FileReader();

      reader.onload = (e) => {
        try {
          const contents = e.target?.result as ArrayBuffer;
          const loader = new STLLoader();
          const geometry = loader.parse(contents);

          // Center geometry
          geometry.center();

          // Calculate bounding box metrics
          geometry.computeBoundingBox();
          const bbox = geometry.boundingBox;
          
          if (bbox) {
            const size = new THREE.Vector3();
            bbox.getSize(size);

            // Compute volume (in cubic centimeters).
            // STL file coordinates are typically in mm.
            // 1 cm3 = 1000 mm3.
            // We approximate volume via bounding box and triangle meshes if possible.
            // A precise volume calculation on bufferGeometry:
            let vol = 0;
            const pos = geometry.attributes.position;
            if (pos) {
              const faces = pos.count / 3;
              for (let i = 0; i < faces; i++) {
                const x1 = pos.getX(i * 3);
                const y1 = pos.getY(i * 3);
                const z1 = pos.getZ(i * 3);
                const x2 = pos.getX(i * 3 + 1);
                const y2 = pos.getY(i * 3 + 1);
                const z2 = pos.getZ(i * 3 + 1);
                const x3 = pos.getX(i * 3 + 2);
                const y3 = pos.getY(i * 3 + 2);
                const z3 = pos.getZ(i * 3 + 2);

                // Signed volume of tetrahedron
                vol += (-x3 * y2 * z1 + x2 * y3 * z1 + x3 * y1 * z2 - x1 * y3 * z2 - x2 * y1 * z3 + x1 * y2 * z3) / 6.0;
              }
            }

            const parsedVolume = Math.abs(vol) / 1000.0; // convert mm3 to cm3

            // Pass metrics to parent
            onModelLoaded({
              width: parseFloat(size.x.toFixed(2)),
              height: parseFloat(size.y.toFixed(2)),
              depth: parseFloat(size.z.toFixed(2)),
              volume: parseFloat((parsedVolume || (size.x * size.y * size.z * 0.45) / 1000).toFixed(2)) // fallback to bounding box fill ratio if geometry volume is 0
            });

            // Material: Holographic transparent cyan
            const material = new THREE.MeshPhongMaterial({
              color: 0x00f0ff,
              specular: 0x111111,
              shininess: 100,
              transparent: true,
              opacity: 0.65,
              side: THREE.DoubleSide
            });

            const mesh = new THREE.Mesh(geometry, material);
            mesh.position.set(0, size.y / 2 - 40, 0); // rest on grid helper
            scene.add(mesh);
            currentMesh = mesh;

            // Add wireframe outline overlay to feel futuristic
            const wireframeGeom = new THREE.WireframeGeometry(geometry);
            const wireframeMat = new THREE.LineBasicMaterial({ color: 0x8b5cf6, linewidth: 1, transparent: true, opacity: 0.25 });
            const wireframe = new THREE.LineSegments(wireframeGeom, wireframeMat);
            wireframe.position.copy(mesh.position);
            scene.add(wireframe);
            currentWireframe = wireframe;

            // Adjust camera to fit geometry size
            const maxDim = Math.max(size.x, size.y, size.z);
            const fov = camera.fov * (Math.PI / 180);
            let cameraZ = Math.abs(maxDim / 2 * Math.tan(fov * 2));
            cameraZ *= 2.2; // Zoom out slightly
            camera.position.set(cameraZ * 0.8, cameraZ * 0.7, cameraZ * 0.8);
            camera.lookAt(new THREE.Vector3(0, 0, 0));
            controls.target.set(0, 0, 0);
          }

          setLoading(false);
        } catch (err) {
          console.error(err);
          setError("Failed to parse STL file. Please check if the file format is standard ASCII/Binary STL.");
          setLoading(false);
        }
      };

      reader.onerror = () => {
        setError("Error reading file.");
        setLoading(false);
      };

      reader.readAsArrayBuffer(file);
    } else {
      // If no file, render a revolving placeholder torus knot
      const geometry = new THREE.TorusKnotGeometry(22, 7, 100, 16);
      const material = new THREE.MeshPhongMaterial({
        color: 0x00f0ff,
        emissive: 0x002244,
        specular: 0xffffff,
        shininess: 80,
        transparent: true,
        opacity: 0.5,
        wireframe: true
      });
      const torusKnot = new THREE.Mesh(geometry, material);
      torusKnot.position.set(0, 0, 0);
      scene.add(torusKnot);
      currentMesh = torusKnot;
    }

    // 6. Animation loop
    let reqId: number;
    const animate = () => {
      reqId = requestAnimationFrame(animate);

      // Slow rotation if no user drag
      if (currentMesh && !isDragging) {
        currentMesh.rotation.y += 0.006;
        if (currentWireframe) {
          currentWireframe.rotation.y += 0.006;
        }
      }

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    // 7. Handle resize
    const handleResize = () => {
      if (!containerRef.current || !canvasRef.current) return;
      const r = containerRef.current.getBoundingClientRect();
      camera.aspect = r.width / r.height;
      camera.updateProjectionMatrix();
      renderer.setSize(r.width, r.height);
    };
    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(reqId);
      renderer.dispose();
      geometryDispose(currentMesh);
      geometryDispose(currentWireframe);
    };
  }, [file]);

  const geometryDispose = (obj: any) => {
    if (!obj) return;
    if (obj.geometry) obj.geometry.dispose();
    if (obj.material) {
      if (Array.isArray(obj.material)) {
        obj.material.forEach((m: any) => m.dispose());
      } else {
        obj.material.dispose();
      }
    }
  };

  return (
    <div 
      ref={containerRef} 
      style={{ 
        width: '100%', 
        height: '100%', 
        position: 'relative',
        borderRadius: '16px',
        overflow: 'hidden',
        border: '1px solid var(--border-light)'
      }}
    >
      <canvas ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block' }} />

      {/* Loading overlay */}
      {loading && (
        <div 
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            backgroundColor: 'rgba(10, 10, 20, 0.85)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 10,
            gap: '1rem'
          }}
        >
          <div className="spinner" />
          <span style={{ fontSize: '0.9rem', color: 'var(--accent-cyan)', fontWeight: 500 }}>Parsing STL Geometry...</span>
        </div>
      )}

      {/* Error overlay */}
      {error && (
        <div 
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            backgroundColor: 'rgba(10, 10, 20, 0.9)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 10,
            padding: '2rem',
            textAlign: 'center',
            gap: '1rem',
            color: '#ef4444'
          }}
        >
          <p style={{ fontWeight: 600 }}>Error Loading 3D Model</p>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{error}</p>
          <button 
            onClick={() => setError(null)} 
            className="btn-glow-outline"
            style={{ fontSize: '0.8rem', padding: '0.4rem 1rem' }}
          >
            Clear Error
          </button>
        </div>
      )}

      {/* Interactive Controls Guide Label */}
      <div 
        style={{
          position: 'absolute',
          bottom: '0.75rem',
          left: '0.75rem',
          fontSize: '0.75rem',
          color: 'rgba(255,255,255,0.4)',
          backgroundColor: 'rgba(0,0,0,0.4)',
          padding: '0.25rem 0.5rem',
          borderRadius: '4px',
          pointerEvents: 'none',
          backdropFilter: 'blur(4px)',
          fontFamily: 'var(--font-headings)'
        }}
      >
        Left Click + Drag: Rotate | Right Click + Drag: Pan | Scroll: Zoom
      </div>

      <style>{`
        .spinner {
          width: 32px;
          height: 32px;
          border: 3px solid rgba(0, 240, 255, 0.15);
          border-radius: 50%;
          border-top-color: var(--accent-cyan);
          animation: spin 1s linear infinite;
          box-shadow: 0 0 10px rgba(0, 240, 255, 0.2);
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};
