"use client";

import { Canvas, ThreeEvent } from "@react-three/fiber";
import { Environment, OrbitControls } from "@react-three/drei";
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { ArrowRight, Check, Compass, RotateCcw, ZoomIn, ZoomOut } from "lucide-react";

type Section = { id: string; name: string; price: number; color: string; angle: number };
const sections: Section[] = [
  { id: "A", name: "WEST STAND", price: 450000, color: "#a78bfa", angle: Math.PI },
  { id: "B", name: "NORTH WEST", price: 350000, color: "#818cf8", angle: Math.PI * 1.25 },
  { id: "C", name: "NORTH STAND", price: 300000, color: "#67e8f9", angle: Math.PI * 1.5 },
  { id: "D", name: "NORTH EAST", price: 350000, color: "#5eead4", angle: Math.PI * 1.75 },
  { id: "E", name: "EAST STAND", price: 450000, color: "#a78bfa", angle: 0 },
  { id: "F", name: "SOUTH EAST", price: 350000, color: "#818cf8", angle: Math.PI * 0.25 },
  { id: "G", name: "SOUTH STAND", price: 300000, color: "#67e8f9", angle: Math.PI * 0.5 },
  { id: "H", name: "SOUTH WEST", price: 350000, color: "#5eead4", angle: Math.PI * 0.75 },
];
const money = (n: number) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n);

function createBowlGeometry(innerX: number, innerZ: number, outerX: number, outerZ: number, low: number, high: number) {
  const geometry = new THREE.BufferGeometry();
  const positions: number[] = [];
  const indices: number[] = [];
  const steps = 240;
  for (let row = 0; row <= 5; row++) {
    const t = row / 5;
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const x = innerX + (outerX - innerX) * t;
      const z = innerZ + (outerZ - innerZ) * t;
      positions.push(Math.cos(a) * x, low + (high - low) * t, Math.sin(a) * z);
    }
  }
  for (let row = 0; row < 5; row++) for (let i = 0; i < steps; i++) {
    const a = row * (steps + 1) + i, b = a + steps + 1;
    indices.push(a, b, a + 1, b, b + 1, a + 1);
  }
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function SectionArc({ section, active, onSelect }: { section: Section; active: boolean; onSelect: () => void }) {
  const geometry = useMemo(() => {
    const shape = new THREE.Shape();
    const start = section.angle - Math.PI / 8 + 0.012;
    const end = section.angle + Math.PI / 8 - 0.012;
    const outerX = 74, outerZ = 56, innerX = 48, innerZ = 35;
    for (let i = 0; i <= 32; i++) {
      const a = start + (end - start) * i / 32;
      const x = Math.cos(a) * outerX, z = Math.sin(a) * outerZ;
      if (i === 0) shape.moveTo(x, z); else shape.lineTo(x, z);
    }
    for (let i = 32; i >= 0; i--) {
      const a = start + (end - start) * i / 32;
      shape.lineTo(Math.cos(a) * innerX, Math.sin(a) * innerZ);
    }
    shape.closePath();
    return new THREE.ShapeGeometry(shape, 2);
  }, [section.angle]);
  return <mesh geometry={geometry} position={[0, 17.4, 0]} rotation={[-Math.PI / 2, 0, 0]} onClick={(e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); onSelect(); }}>
    <meshStandardMaterial color={section.color} emissive={section.color} emissiveIntensity={active ? 0.55 : 0.12} transparent opacity={active ? 0.72 : 0.18} side={THREE.DoubleSide} depthWrite={false} />
  </mesh>;
}

function Seating() {
  const ref = useRef<THREE.InstancedMesh>(null);
  const { matrices, colors } = useMemo(() => {
    const dummy = new THREE.Object3D();
    const matrix: THREE.Matrix4[] = [];
    const tint: THREE.Color[] = [];
    const countPerRow = 360;
    for (let tier = 0; tier < 3; tier++) {
      for (let row = 0; row < 13; row++) {
        for (let i = 0; i < countPerRow; i++) {
          const a = (i / countPerRow) * Math.PI * 2;
          const rx = 50 + tier * 8 + row * 0.72;
          const rz = 37 + tier * 6 + row * 0.52;
          dummy.position.set(Math.cos(a) * rx, 4 + tier * 5.3 + row * 0.52, Math.sin(a) * rz);
          dummy.rotation.set(0, -a + Math.PI / 2, 0);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          matrix.push(dummy.matrix.clone());
          const palette = tier === 0 ? ["#9b8acb", "#777caa", "#5b6e8c"] : tier === 1 ? ["#77718f", "#5e6685", "#4e607a"] : ["#5f5b7e", "#454f6e", "#394b65"];
          tint.push(new THREE.Color(palette[(i + row) % palette.length]));
        }
      }
    }
    return { matrices: matrix, colors: tint };
  }, []);
  useMemo(() => {
    if (!ref.current) return;
    matrices.forEach((matrix, i) => {
      ref.current!.setMatrixAt(i, matrix);
      ref.current!.setColorAt(i, colors[i]);
    });
  }, [matrices, colors]);
  return <instancedMesh ref={ref} args={[undefined, undefined, matrices.length]} castShadow>
    <boxGeometry args={[0.48, 0.42, 0.5]} />
    <meshStandardMaterial color="#ffffff" roughness={0.78} />
  </instancedMesh>;
}

function StadiumModel({ selected, onSelect }: { selected: string; onSelect: (id: string) => void }) {
  const bowlA = useMemo(() => createBowlGeometry(45, 33, 77, 59, 3, 23), []);
  const bowlB = useMemo(() => createBowlGeometry(48, 35, 81, 62, 20, 34), []);
  return <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.2, 0]} receiveShadow><planeGeometry args={[420, 420]} /><meshStandardMaterial color="#070a12" roughness={1} /></mesh>
    <mesh position={[0, 0, 0]}><cylinderGeometry args={[90, 95, 3, 160, 1, true]} /><meshStandardMaterial color="#20243a" metalness={0.35} roughness={0.65} side={THREE.DoubleSide} /></mesh>
    <mesh geometry={bowlA} castShadow receiveShadow><meshStandardMaterial color="#35334d" roughness={0.86} side={THREE.DoubleSide} /></mesh>
    <mesh geometry={bowlB} castShadow receiveShadow><meshStandardMaterial color="#252b43" roughness={0.82} side={THREE.DoubleSide} /></mesh>
    <Seating />
    <mesh position={[0, 1.5, 0]}><boxGeometry args={[108, 1.2, 74]} /><meshStandardMaterial color="#171d2a" /></mesh>
    <mesh position={[0, 2.15, 0]}><boxGeometry args={[105, 0.12, 68]} /><meshStandardMaterial color="#176b4b" roughness={0.96} /></mesh>
    {Array.from({ length: 10 }, (_, i) => <mesh key={i} position={[-47.25 + i * 10.5, 2.22, 0]}><boxGeometry args={[5.25, 0.012, 67.6]} /><meshBasicMaterial color={i % 2 ? "#21805a" : "#1b7652"} /></mesh>)}
    <group position={[0, 2.23, 0]}>
      <mesh><boxGeometry args={[104, 0.015, 0.16]} /><meshBasicMaterial color="#e7f4df" /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[9.05, 9.2, 96]} /><meshBasicMaterial color="#e7f4df" side={THREE.DoubleSide} /></mesh>
      <mesh position={[0, 0, 0]}><circleGeometry args={[0.22, 24]} /><meshBasicMaterial color="#e7f4df" /></mesh>
      {[-52, 52].map((x) => <group key={x} position={[x, 0, 0]}><mesh><boxGeometry args={[0.16, 0.015, 68]} /><meshBasicMaterial color="#e7f4df" /></mesh><mesh position={[-(x / 52) * 8, 0, 0]}><boxGeometry args={[16, 0.015, 0.16]} /><meshBasicMaterial color="#e7f4df" /></mesh><mesh position={[-(x / 52) * 42.5, 0, 0]}><boxGeometry args={[0.16, 0.015, 22]} /><meshBasicMaterial color="#e7f4df" /></mesh></group>)}
    </group>
    {[-1, 1].map((side) => <group key={side} position={[side * 54, 3.3, 0]}><mesh><boxGeometry args={[0.5, 2.2, 7.4]} /><meshStandardMaterial color="#f0eee4" /></mesh><mesh position={[0, 3.2, 0]}><boxGeometry args={[0.25, 0.25, 8.2]} /><meshStandardMaterial color="#f0eee4" /></mesh></group>)}
    {sections.map((s) => <SectionArc key={s.id} section={s} active={selected === s.id} onSelect={() => onSelect(s.id)} />)}
    {sections.map((s) => <group key={s.id + "-tag"} position={[Math.cos(s.angle) * 68, 24, Math.sin(s.angle) * 51]}><mesh><boxGeometry args={[5.4, 2.3, 0.5]} /><meshStandardMaterial color={s.color} emissive={s.color} emissiveIntensity={0.6} /></mesh></group>)}
    <mesh position={[0, 36, 0]}><torusGeometry args={[1, 0.25, 8, 64]} /><meshBasicMaterial color="#a4a4bd" /></mesh>
    <mesh position={[0, 41, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 1, 0.76]}><torusGeometry args={[79, 1.2, 8, 180]} /><meshStandardMaterial color="#a5a7bd" metalness={0.7} roughness={0.35} /></mesh>
    <mesh position={[0, 38, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 1, 0.78]}><torusGeometry args={[71, 0.45, 8, 180]} scale={[1, 1, 0.78]} /><meshStandardMaterial color="#69728e" metalness={0.65} /></mesh>
    {Array.from({ length: 32 }, (_, i) => {
      const a = i / 32 * Math.PI * 2;
      return <mesh key={i} position={[Math.cos(a) * 75, 38, Math.sin(a) * 57]} rotation={[0, -a, 0]}><boxGeometry args={[0.45, 9, 0.45]} /><meshStandardMaterial color="#7c829e" metalness={0.7} /></mesh>;
    })}
    {Array.from({ length: 4 }, (_, i) => {
      const a = i * Math.PI / 2 + Math.PI / 4;
      const x = Math.cos(a) * 91, z = Math.sin(a) * 70;
      return <group key={i} position={[x, 0, z]}><mesh position={[0, 23, 0]}><cylinderGeometry args={[0.55, 1, 46, 8]} /><meshStandardMaterial color="#424963" metalness={0.6} /></mesh><mesh position={[0, 47, 0]}><boxGeometry args={[13, 1, 4]} /><meshStandardMaterial color="#d8e8ff" emissive="#b8d9ff" emissiveIntensity={2.5} /></mesh><pointLight position={[0, 45, 0]} color="#d5e8ff" intensity={80} distance={80} /></group>;
    })}
    <mesh position={[0, 29, -60]}><boxGeometry args={[30, 5, 1]} /><meshStandardMaterial color="#11182a" emissive="#5c4ab4" emissiveIntensity={0.8} /></mesh>
  </group>;
}

type ViewPreset = "aerial" | "sideline" | "goal";
const presets: Record<ViewPreset, [number, number, number]> = {
  aerial: [125, 115, 145],
  sideline: [0, 48, 105],
  goal: [0, 22, 85],
};

export function DemoBooking() {
  const [section, setSection] = useState("A");
  const [seat, setSeat] = useState<number | null>(null);
  const [step, setStep] = useState<"explore" | "confirm">("explore");
  const [view, setView] = useState<ViewPreset>("aerial");
  const controls = useRef<OrbitControlsImpl>(null);
  const chosen = sections.find((item) => item.id === section)!;
  const total = chosen.price;
  const seats = useMemo(() => Array.from({ length: 12 }, (_, i) => i + 1), []);
  const changeView = useCallback((next: ViewPreset) => {
    setView(next);
    if (controls.current) {
      controls.current.object.position.set(...presets[next]);
      controls.current.target.set(0, 9, 0);
      controls.current.update();
    }
  }, []);
  const zoom = (factor: number) => {
    if (!controls.current) return;
    if (factor < 1) controls.current.dollyIn(1.2); else controls.current.dollyOut(1.2);
    controls.current.update();
  };
  return <section className="stadium-demo" id="live-demo">
    <div className="stadium-heading section-wrap"><div><div className="eyebrow"><span /> THE QIVENTO 3D EXPERIENCE</div><h2>Step inside.<br /><span className="gradient-text">Find your view.</span></h2><p>Explore the arena from above or move closer to the pitch. Select a stand, compare ticket categories and preview your seat.</p></div><div className="stadium-heading-note"><Compass size={17} /><span>DRAG TO ORBIT<br />SCROLL TO ZOOM</span></div></div>
    <div className="stadium-app">
      <div className="stadium-view">
        <div className="stadium-view-top"><span><i /> QIVENTO / 3D VENUE EXPLORER</span><span>CONCEPT ARENA · JAKARTA</span></div>
        <Canvas shadows dpr={[1, 1.5]} gl={{ antialias: true, alpha: false }} camera={{ position: presets.aerial, fov: 42, near: 0.1, far: 600 }}>
          <color attach="background" args={["#080b15"]} />
          <fog attach="fog" args={["#080b15", 170, 330]} />
          <ambientLight intensity={0.8} />
          <directionalLight position={[70, 110, 50]} intensity={2.2} castShadow shadow-mapSize={[2048, 2048]} />
          <pointLight position={[-85, 35, -55]} intensity={130} color="#8b78ff" distance={180} />
          <pointLight position={[85, 35, 55]} intensity={110} color="#55dce8" distance={180} />
          <Suspense fallback={null}><StadiumModel selected={section} onSelect={(id) => { setSection(id); setSeat(null); }} /><Environment preset="night" /></Suspense>
          <OrbitControls ref={controls} makeDefault target={[0, 9, 0]} enablePan={false} minDistance={48} maxDistance={260} minPolarAngle={0.12} maxPolarAngle={1.48} />
        </Canvas>
        <div className="stadium-view-controls"><button onClick={() => zoom(-1)} aria-label="Zoom in"><ZoomIn size={15} /></button><button onClick={() => zoom(1)} aria-label="Zoom out"><ZoomOut size={15} /></button><button onClick={() => changeView("aerial")} aria-label="Reset camera"><RotateCcw size={14} /></button></div>
        <div className="stadium-view-presets">{(["aerial", "sideline", "goal"] as ViewPreset[]).map((preset) => <button key={preset} onClick={() => changeView(preset)} className={view === preset ? "active" : ""}>{preset === "aerial" ? "Aerial" : preset === "sideline" ? "Sideline" : "Behind goal"}</button>)}</div>
        <div className="stadium-view-hint">CLICK A COLORED STAND TO SELECT YOUR SECTION</div>
      </div>
      <aside className="stadium-panel">
        <div className="stadium-panel-top"><div><small>01 / EXPLORE THE VENUE</small><h3>Choose your stand.</h3></div><span className="live-pill">3D PREVIEW</span></div>
        <div className="stadium-match"><div className="match-mark">Q</div><div><b>QIVENTO ARENA</b><small>Concept football venue · 25,000 capacity</small></div></div>
        <div className="stadium-sections">{sections.map((s) => <button key={s.id} onClick={() => { setSection(s.id); setSeat(null); }} className={section === s.id ? "active" : ""}><i style={{ background: s.color }} /><span>{s.id}<small>{s.name.replace(" STAND", "")}</small></span><b>{money(s.price)}</b></button>)}</div>
        <div className="section-selected"><span style={{ background: chosen.color }} /><div><small>SELECTED CATEGORY</small><b>{chosen.id} / {chosen.name}</b></div><strong>{money(chosen.price)}<small> / seat</small></strong></div>
        <div className="stadium-seats-title"><b>02 / SELECT A SEAT</b><small>ROW 08 · BLOCK {chosen.id}</small></div>
        <div className="seat-grid">{seats.map((n) => <button key={n} onClick={() => setSeat(n)} className={seat === n ? "seat selected" : n === 4 || n === 9 ? "seat occupied" : "seat"} disabled={n === 4 || n === 9}>{n.toString().padStart(2, "0")}</button>)}</div>
        <div className="seat-legend"><span><i className="available" /> Available</span><span><i className="picked" /> Selected</span><span><i className="sold" /> Unavailable</span></div>
        <div className="stadium-order"><div><small>YOUR SELECTION</small><b>{seat ? `Section ${section} · Seat ${seat.toString().padStart(2, "0")}` : "Choose a seat to continue"}</b></div><div className="order-price">{money(total)}</div></div>
        <button className="stadium-cta" disabled={!seat} onClick={() => setStep("confirm")}>Preview booking <ArrowRight size={16} /></button>
        <p className="stadium-footnote">Concept venue and sample seat inventory. No real ticket is reserved or sold.</p>
      </aside>
    </div>
    {step === "confirm" && <div className="stadium-modal-backdrop" role="presentation" onClick={() => setStep("explore")}><div className="stadium-modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}><button className="modal-close" onClick={() => setStep("explore")}>×</button><div className="eyebrow"><span /> BOOKING PREVIEW</div><h3>Your seat. Your moment.</h3><p>Qivento Arena · Section {section} · Row 08 · Seat {seat?.toString().padStart(2, "0")}</p><div className="modal-total"><span>Sample ticket price</span><b>{money(total)}</b></div><button className="stadium-cta" onClick={() => { setStep("explore"); setSeat(null); }}> <Check size={16} /> Done — back to arena</button><small>Demo only. No payment or reservation is created.</small></div></div>}
  </section>;
}
