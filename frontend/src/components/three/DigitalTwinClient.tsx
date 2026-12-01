'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useTelemetry } from '@/hooks/useTelemetry';
import { useVehicles } from '@/hooks/useVehicles';

// ─────────────────────────────────────────────────────────────
// Pure Three.js Digital Twin — no R3F dependency
// ─────────────────────────────────────────────────────────────

function useThreeScene(canvasRef: React.RefObject<HTMLCanvasElement>, telemetry: any) {
  const sceneRef    = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const glowRef     = useRef<THREE.PointLight | null>(null);
  const bodyRef     = useRef<THREE.Group | null>(null);
  const rafRef      = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(canvas.clientWidth, canvas.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type    = THREE.PCFSoftShadowMap;
    rendererRef.current        = renderer;

    // Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0e1a);
    scene.fog = new THREE.Fog(0x0a0e1a, 15, 30);
    sceneRef.current = scene;

    // Camera
    const camera = new THREE.PerspectiveCamera(45, canvas.clientWidth / canvas.clientHeight, 0.1, 100);
    camera.position.set(4, 2.5, 6);
    camera.lookAt(0, 0, 0);

    // Grid floor
    const gridHelper = new THREE.GridHelper(20, 20, 0x1e2d3d, 0x1e2d3d);
    gridHelper.position.y = -0.6;
    scene.add(gridHelper);

    // Lights
    const ambient = new THREE.AmbientLight(0xffffff, 0.3);
    scene.add(ambient);

    const sun = new THREE.DirectionalLight(0xffffff, 1.2);
    sun.position.set(5, 8, 5);
    sun.castShadow = true;
    scene.add(sun);

    const fillLight = new THREE.PointLight(0x00d4ff, 0.5, 20);
    fillLight.position.set(-5, 5, -5);
    scene.add(fillLight);

    // Engine glow light
    const glow = new THREE.PointLight(0x00d4ff, 1.0, 5);
    glow.position.set(0, 0.5, 1.8);
    scene.add(glow);
    glowRef.current = glow;

    // ── Vehicle body ──────────────────────────────────────────
    const vehicleGroup = new THREE.Group();
    scene.add(vehicleGroup);
    bodyRef.current = vehicleGroup;

    const bodyMat  = new THREE.MeshStandardMaterial({ color: 0x1a2235, metalness: 0.9, roughness: 0.2 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x00d4ff, transparent: true, opacity: 0.15, metalness: 1.0, roughness: 0.0 });
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x0d1117, metalness: 0.3, roughness: 0.9 });
    const lightMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 1.0 });
    const tailMat  = new THREE.MeshStandardMaterial({ color: 0xff3333, emissive: 0xff2222, emissiveIntensity: 0.8 });

    const addBox = (w: number, h: number, d: number, x: number, y: number, z: number, mat: THREE.Material, cast = true) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      m.castShadow = cast;
      m.receiveShadow = true;
      vehicleGroup.add(m);
      return m;
    };

    // Body panels
    addBox(2.1, 0.55, 4.6, 0, 0.3, 0, bodyMat);         // main body
    addBox(1.75, 0.65, 2.6, 0, 0.88, -0.1, bodyMat);    // cabin
    addBox(1.72, 0.52, 2.5, 0, 0.92, -0.1, glassMat);   // glass cabin

    // Hood / trunk slopes
    addBox(1.9, 0.18, 0.9, 0, 0.6, 1.6, bodyMat);       // hood slope
    addBox(1.9, 0.18, 0.9, 0, 0.6, -1.6, bodyMat);      // trunk slope

    // Front/rear bumpers
    addBox(2.0, 0.35, 0.18, 0, 0.1, 2.44, bodyMat);     // front bumper
    addBox(2.0, 0.35, 0.18, 0, 0.1, -2.44, bodyMat);    // rear bumper

    // Side skirts
    addBox(0.08, 0.2, 3.8, 1.09, -0.1, 0, bodyMat);
    addBox(0.08, 0.2, 3.8, -1.09, -0.1, 0, bodyMat);

    // Roof detail
    addBox(1.5, 0.06, 2.2, 0, 1.24, -0.1, bodyMat);

    // Wheels (cylinder)
    const wheelPositions: [number, number, number][] = [
      [-1.1, -0.15, 1.5], [1.1, -0.15, 1.5],
      [-1.1, -0.15, -1.5], [1.1, -0.15, -1.5]
    ];
    wheelPositions.forEach(([x, y, z]) => {
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.26, 32), wheelMat);
      tire.rotation.z = Math.PI / 2;
      tire.position.set(x, y, z);
      tire.castShadow = true;
      vehicleGroup.add(tire);
      // Rim
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.28, 16), new THREE.MeshStandardMaterial({ color: 0xaaaaaa, metalness: 0.95, roughness: 0.1 }));
      rim.rotation.z = Math.PI / 2;
      rim.position.set(x, y, z);
      vehicleGroup.add(rim);
    });

    // Headlights
    [[-0.65, 0.3, 2.37], [0.65, 0.3, 2.37]].forEach(([x, y, z]) => {
      addBox(0.32, 0.14, 0.05, x, y, z, lightMat);
    });

    // Tail lights
    [[-0.65, 0.3, -2.37], [0.65, 0.3, -2.37]].forEach(([x, y, z]) => {
      addBox(0.32, 0.14, 0.05, x, y, z, tailMat);
    });

    // Ground shadow plane
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(5, 10),
      new THREE.MeshStandardMaterial({ color: 0x060a14, transparent: true, opacity: 0.5 })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = -0.59;
    scene.add(shadow);

    // ── Orbit controls (manual) ───────────────────────────────
    let isDragging = false;
    let prevX = 0, prevY = 0;
    let azimuth = 0.5, elevation = 0.3;
    let targetAzimuth = 0.5, targetElev = 0.3;
    let radius = 8;

    const onMouseDown = (e: MouseEvent) => { isDragging = true; prevX = e.clientX; prevY = e.clientY; };
    const onMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      targetAzimuth += (e.clientX - prevX) * 0.008;
      targetElev    = Math.max(-0.3, Math.min(1.0, targetElev - (e.clientY - prevY) * 0.005));
      prevX = e.clientX; prevY = e.clientY;
    };
    const onMouseUp   = () => { isDragging = false; };
    const onWheel     = (e: WheelEvent) => { radius = Math.max(4, Math.min(16, radius + e.deltaY * 0.01)); };
    const onTouchStart = (e: TouchEvent) => { isDragging = true; prevX = e.touches[0].clientX; prevY = e.touches[0].clientY; };
    const onTouchMove  = (e: TouchEvent) => {
      if (!isDragging) return;
      targetAzimuth += (e.touches[0].clientX - prevX) * 0.008;
      targetElev    = Math.max(-0.3, Math.min(1.0, targetElev - (e.touches[0].clientY - prevY) * 0.005));
      prevX = e.touches[0].clientX; prevY = e.touches[0].clientY;
    };

    canvas.addEventListener('mousedown',  onMouseDown);
    canvas.addEventListener('mousemove',  onMouseMove);
    canvas.addEventListener('mouseup',    onMouseUp);
    canvas.addEventListener('wheel',      onWheel,      { passive: true });
    canvas.addEventListener('touchstart', onTouchStart, { passive: true });
    canvas.addEventListener('touchmove',  onTouchMove,  { passive: true });
    canvas.addEventListener('touchend',   onMouseUp);

    // ── Resize handler ────────────────────────────────────────
    const onResize = () => {
      if (!canvas) return;
      camera.aspect = canvas.clientWidth / canvas.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(canvas.clientWidth, canvas.clientHeight);
    };
    window.addEventListener('resize', onResize);

    // ── Animate ───────────────────────────────────────────────
    let t = 0;
    const animate = () => {
      rafRef.current = requestAnimationFrame(animate);
      t += 0.016;

      // Smooth camera orbit
      azimuth   += (targetAzimuth - azimuth) * 0.06;
      elevation += (targetElev    - elevation) * 0.06;

      camera.position.x = Math.sin(azimuth) * Math.cos(elevation) * radius;
      camera.position.y = Math.sin(elevation) * radius;
      camera.position.z = Math.cos(azimuth) * Math.cos(elevation) * radius;
      camera.lookAt(0, 0.3, 0);

      // Apply preset view if requested
      const preset = (window as any).__autodash_set_view__;
      if (preset) {
        targetAzimuth = preset.az;
        targetElev    = preset.el;
        (window as any).__autodash_set_view__ = null;
      }

      // Idle sway when not dragging
      if (!isDragging) targetAzimuth += 0.001;

      // Reactive glow
      if (glowRef.current) {
        const telem  = (window as any).__autodash_telemetry__;
        const rpm    = telem?.rpm    ?? 800;
        const temp   = telem?.engineTemp ?? 60;
        const chk    = telem?.checkEngine ?? false;

        const intensity  = 0.4 + (rpm / 7000) * 2.5 + Math.sin(t * 3) * 0.1;
        const colorHex   = chk ? 0xef4444 : temp > 105 ? 0xef4444 : rpm > 5500 ? 0xf97316 : temp > 90 ? 0xfbbf24 : 0x00d4ff;
        glowRef.current.intensity = intensity;
        glowRef.current.color.setHex(colorHex);

        // Pulse tail lights when check engine
        if (vehicleGroup) {
          vehicleGroup.children.forEach((child) => {
            const mat = (child as THREE.Mesh).material as THREE.MeshStandardMaterial;
            if (mat?.emissive?.getHex() === 0xff2222) {
              mat.emissiveIntensity = chk ? 0.5 + Math.sin(t * 8) * 0.5 : 0.8;
            }
          });
        }
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener('resize', onResize);
      canvas.removeEventListener('mousedown', onMouseDown);
      canvas.removeEventListener('mousemove', onMouseMove);
      canvas.removeEventListener('mouseup',   onMouseUp);
      canvas.removeEventListener('wheel',     onWheel);
      renderer.dispose();
    };
  }, [canvasRef]);

  // Update telemetry reference used in animation loop
  useEffect(() => {
    (window as any).__autodash_telemetry__ = telemetry;
  }, [telemetry]);
}

// ─────────────────────────────────────────────────────────────
// Camera preset buttons
// ─────────────────────────────────────────────────────────────
const VIEWS = [
  { label: 'Free',  az: null,         el: null },
  { label: 'Front', az: 0,            el: 0.15 },
  { label: 'Side',  az: Math.PI / 2,  el: 0.15 },
  { label: 'Rear',  az: Math.PI,      el: 0.15 },
  { label: 'Top',   az: 0.5,          el: 1.1  },
];

// ─────────────────────────────────────────────────────────────
// Main component
// ─────────────────────────────────────────────────────────────
export function DigitalTwinClient() {
  const canvasRef   = useRef<HTMLCanvasElement>(null);
  const { data: vehicles } = useVehicles();
  const [vehicleId, setVehicleId] = useState<string | null>(null);
  const [fullscreen, setFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (vehicles?.length && !vehicleId) setVehicleId(vehicles[0].id);
  }, [vehicles, vehicleId]);

  const { current: telemetry, connected } = useTelemetry(vehicleId);
  useThreeScene(canvasRef, telemetry);

  const vehicle = vehicles?.find(v => v.id === vehicleId);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen();
      setFullscreen(true);
    } else {
      document.exitFullscreen();
      setFullscreen(false);
    }
  };

  useEffect(() => {
    const handler = () => setFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', handler);
    return () => document.removeEventListener('fullscreenchange', handler);
  }, []);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: '#f9fafb' }}>Vehicle Digital Twin</h1>
          <p className="text-sm" style={{ color: '#6b7280' }}>
            {vehicle ? `${vehicle.make} ${vehicle.model} ${vehicle.year}` : 'No vehicle selected'} · Pure Three.js
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className={`w-2 h-2 rounded-full ${connected ? 'bg-green-400' : 'bg-yellow-400'}`}
                style={{ boxShadow: connected ? '0 0 8px #22c55e' : 'none' }} />
          <span className="text-xs" style={{ color: '#6b7280' }}>{connected ? 'Live' : 'Offline'}</span>
        </div>
      </div>

      {/* 3D Viewer */}
      <div ref={containerRef} className="relative rounded-xl overflow-hidden"
           style={{ height: fullscreen ? '100vh' : '62vh', backgroundColor: '#0a0e1a', border: '1px solid #1e2d3d' }}>
        <canvas ref={canvasRef} className="w-full h-full" style={{ cursor: 'grab' }} />

        {/* View controls overlay */}
        <div className="absolute top-3 left-3 flex gap-1.5">
          {VIEWS.map(v => (
            <button key={v.label}
              onClick={() => {
                if (v.az !== null) {
                  (window as any).__autodash_set_view__ = { az: v.az, el: v.el };
                }
              }}
              className="px-2.5 py-1 rounded-md text-xs font-medium transition-all"
              style={{ backgroundColor: 'rgba(26,34,53,0.85)', border: '1px solid #1e2d3d', color: '#9ca3af', backdropFilter: 'blur(8px)' }}
            >
              {v.label}
            </button>
          ))}
        </div>

        {/* Fullscreen button */}
        <button onClick={toggleFullscreen}
          className="absolute top-3 right-3 p-2 rounded-lg text-xs"
          style={{ backgroundColor: 'rgba(26,34,53,0.85)', border: '1px solid #1e2d3d', color: '#9ca3af', backdropFilter: 'blur(8px)' }}>
          {fullscreen ? '⊠' : '⛶'}
        </button>

        {/* Live data HUD */}
        {telemetry && (
          <div className="absolute bottom-3 right-3 rounded-xl p-3 text-xs font-mono space-y-1"
               style={{ backgroundColor: 'rgba(10,14,26,0.85)', border: '1px solid rgba(0,212,255,0.2)', backdropFilter: 'blur(12px)', minWidth: '130px' }}>
            <div className="text-xs font-bold mb-2 tracking-wider" style={{ color: '#00d4ff' }}>LIVE DATA</div>
            {[
              { l: 'RPM',   v: telemetry.rpm?.toFixed(0),         u: '' },
              { l: 'Speed', v: telemetry.speed?.toFixed(0),       u: 'km/h' },
              { l: 'Temp',  v: telemetry.engineTemp?.toFixed(1),  u: '°C',
                warn: (telemetry.engineTemp ?? 0) > 100 },
              { l: 'Load',  v: telemetry.engineLoad?.toFixed(0),  u: '%' },
              { l: 'Batt',  v: telemetry.batteryVoltage?.toFixed(1), u: 'V',
                warn: (telemetry.batteryVoltage ?? 15) < 12.0 },
            ].map(r => (
              <div key={r.l} className="flex justify-between gap-4">
                <span style={{ color: '#6b7280' }}>{r.l}</span>
                <span style={{ color: r.warn ? '#ef4444' : '#f9fafb' }}>{r.v ?? '—'}{r.v ? r.u : ''}</span>
              </div>
            ))}
            {telemetry.checkEngine && (
              <div className="mt-1.5 text-center font-bold animate-pulse" style={{ color: '#ef4444', fontSize: '10px' }}>
                ⚠ CHECK ENGINE
              </div>
            )}
          </div>
        )}

        {/* Drag hint */}
        <div className="absolute bottom-3 left-3 text-xs" style={{ color: 'rgba(107,114,128,0.6)' }}>
          Drag to rotate · Scroll to zoom
        </div>
      </div>

      {/* KPI bar */}
      <div className="grid grid-cols-5 gap-3">
        {[
          { label: 'Speed',    value: telemetry?.speed?.toFixed(0),          unit: 'km/h', color: '#00d4ff' },
          { label: 'RPM',      value: telemetry?.rpm?.toFixed(0),            unit: '',     color: '#22c55e' },
          { label: 'Eng Temp', value: telemetry?.engineTemp?.toFixed(1),     unit: '°C',
            color: (telemetry?.engineTemp ?? 0) > 100 ? '#ef4444' : '#00d4ff' },
          { label: 'Battery',  value: telemetry?.batteryVoltage?.toFixed(1), unit: 'V',   color: '#f59e0b' },
          { label: 'Load',     value: telemetry?.engineLoad?.toFixed(0),     unit: '%',   color: '#00d4ff' },
        ].map(item => (
          <div key={item.label} className="rounded-lg p-3 text-center"
               style={{ backgroundColor: '#1a2235', border: '1px solid #1e2d3d' }}>
            <p className="text-xs mb-1" style={{ color: '#6b7280' }}>{item.label}</p>
            <p className="font-mono font-bold text-lg" style={{ color: item.color }}>
              {item.value ?? '—'}
              <span className="text-xs font-normal ml-0.5" style={{ color: '#6b7280' }}>{item.unit}</span>
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
