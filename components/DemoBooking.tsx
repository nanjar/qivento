"use client";

import { Canvas } from "@react-three/fiber";
import { OrbitControls, Environment, ContactShadows } from "@react-three/drei";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { ArrowLeft, ArrowRight, Check, Compass, RotateCcw, Ticket, ZoomIn, ZoomOut } from "lucide-react";

const sections = [
  { id: "A", name: "WEST STAND", price: 450000, color: "#9d80ff", angle: 0 },
  { id: "B", name: "NORTH WEST", price: 350000, color: "#6d8cff", angle: Math.PI / 4 },
  { id: "C", name: "NORTH STAND", price: 300000, color: "#5edbe4", angle: Math.PI / 2 },
  { id: "D", name: "NORTH EAST", price: 350000, color: "#67d6ba", angle: Math.PI * 3 / 4 },
  { id: "E", name: "EAST STAND", price: 450000, color: "#9d80ff", angle: Math.PI },
  { id: "F", name: "SOUTH EAST", price: 350000, color: "#6d8cff", angle: Math.PI * 5 / 4 },
  { id: "G", name: "SOUTH STAND", price: 300000, color: "#5edbe4", angle: Math.PI * 3 / 2 },
  { id: "H", name: "SOUTH WEST", price: 350000, color: "#67d6ba", angle: Math.PI * 7 / 4 },
];
const money = (n: number) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n);

function SectionWedge({ section, active, onSelect }: { section: typeof sections[number]; active: boolean; onSelect: () => void }) {
  const geometry = useMemo(() => {
    const shape = new THREE.Shape();
    const start = section.angle - Math.PI / 8 + 0.025;
    const end = section.angle + Math.PI / 8 - 0.025;
    const steps = 18;
    for (let i = 0; i <= steps; i++) {
      const a = start + (end - start) * i / steps;
      const x = Math.cos(a), z = Math.sin(a);
      if (i === 0) shape.moveTo(x * 4.35, z * 2.85);
      else shape.lineTo(x * 4.35, z * 2.85);
    }
    for (let i = steps; i >= 0; i--) {
      const a = start + (end - start) * i / steps;
      shape.lineTo(Math.cos(a) * 2.95, Math.sin(a) * 1.83);
    }
    shape.closePath();
    return new THREE.ShapeGeometry(shape, 2);
  }, [section.angle]);
  return <mesh geometry={geometry} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.13, 0]} onClick={(e) => { e.stopPropagation(); onSelect(); }}>
    <meshStandardMaterial color={section.color} emissive={section.color} emissiveIntensity={active ? 0.45 : 0.08} transparent opacity={active ? 0.9 : 0.42} side={THREE.DoubleSide} roughness={0.45} />
  </mesh>;
}


function InstancedSeats() {
  const ref = useRef<THREE.InstancedMesh>(null);
  useEffect(() => {
    if (!ref.current) return;
    const dummy = new THREE.Object3D();
    let index = 0;
    for (let row = 0; row < 8; row++) {
      for (let seat = 0; seat < 144; seat++) {
        const angle = (seat / 144) * Math.PI * 2;
        const radiusX = 3.35 + row * 0.19;
        const radiusZ = 2.05 + row * 0.12;
        dummy.position.set(Math.cos(angle) * radiusX, 0.27 + row * 0.12, Math.sin(angle) * radiusZ);
        dummy.rotation.set(0, -angle + Math.PI / 2, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        ref.current.setMatrixAt(index++, dummy.matrix);
      }
    }
    ref.current.instanceMatrix.needsUpdate = true;
  }, []);
  return <instancedMesh ref={ref} args={[undefined, undefined, 1152]} castShadow receiveShadow>
    <boxGeometry args={[0.085, 0.07, 0.09]} />
    <meshStandardMaterial color="#77718f" roughness={0.75} />
  </instancedMesh>;
}

function StadiumModel({ selected, onSelect }: { selected: string; onSelect: (id: string) => void }) {
  const seatRows = useMemo(() => Array.from({ length: 8 }, (_, row) => row), []);
  return <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.2, 0]} receiveShadow><planeGeometry args={[200, 200]} /><meshStandardMaterial color="#080b13" roughness={1} /></mesh>
    <mesh position={[0, 0, 0]}><boxGeometry args={[5.6, 0.16, 3.25]} /><meshStandardMaterial color="#1d7655" roughness={0.9} /></mesh>
    <mesh position={[0, 0.09, 0]}><boxGeometry args={[5.35, 0.015, 3.0]} /><meshStandardMaterial color="#27845c" /></mesh>
    {[-1.1, 1.1].map((z) => <mesh key={z} position={[0, 0.105, z]}><boxGeometry args={[5.25, 0.012, 0.012]} /><meshBasicMaterial color="#e7f4dc" /></mesh>)}
    {[-2.55, 2.55].map((x) => <mesh key={x} position={[x, 0.105, 0]}><boxGeometry args={[0.012, 0.012, 2.8]} /><meshBasicMaterial color="#e7f4dc" /></mesh>)}
    {[-2.7, 2.7].map((x) => <mesh key={x} position={[x, 0.2, 0]}><boxGeometry args={[0.12, 0.35, 0.9]} /><meshStandardMaterial color="#d9e5dc" /></mesh>)}
    <InstancedSeats />
    {seatRows.map((row) => <group key={row} position={[0, 0.16 + row * 0.12, 0]}><mesh scale={[1 + row * 0.12, 1, 1 + row * 0.09]}><torusGeometry args={[3.1 + row * 0.18, 0.085, 5, 100]} /><meshStandardMaterial color={row % 2 ? "#33334f" : "#444263"} roughness={0.8} /></mesh></group>)}
    {sections.map((section) => <SectionWedge key={section.id} section={section} active={selected === section.id} onSelect={() => onSelect(section.id)} />)}
    {sections.map((section) => <group key={section.id + "label"} position={[Math.cos(section.angle) * 3.7, 0.19, Math.sin(section.angle) * 2.35]}><mesh><boxGeometry args={[0.38, 0.08, 0.28]} /><meshStandardMaterial color={selected === section.id ? "#ffffff" : section.color} emissive={section.color} emissiveIntensity={0.3} /></mesh></group>)}
    <mesh position={[0, 1.2, -3.7]}><boxGeometry args={[1.8, 0.65, 0.08]} /><meshStandardMaterial color="#0d1220" emissive="#5d49b7" emissiveIntensity={0.35} /></mesh>
    <mesh position={[0, 1.2, -3.64]}><planeGeometry args={[1.5, 0.42]} /><meshBasicMaterial color="#8be7ed" /></mesh>
    <mesh position={[0, 0.35, 0]}><cylinderGeometry args={[0.035, 0.035, 0.5, 8]} /><meshStandardMaterial color="#f4f1e8" /></mesh>
  </group>;
}

export function DemoBooking() {
  const [section, setSection] = useState("A");
  const [seat, setSeat] = useState<number | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [step, setStep] = useState<"explore" | "confirm">("explore");
  const [zoom, setZoom] = useState(8.8);
  const chosen = sections.find((item) => item.id === section)!;
  const total = chosen.price * quantity;
  const seats = useMemo(() => Array.from({ length: 12 }, (_, i) => i + 1), []);
  return <section className="stadium-demo" id="live-demo">
    <div className="stadium-heading section-wrap"><div><div className="eyebrow"><span /> THE QIVENTO 3D EXPERIENCE</div><h2>Choose your view.<br /><span className="gradient-text">Own the moment.</span></h2><p>Step inside the arena. Explore the stands in 3D, pick your section and choose a seat before you book.</p></div><div className="stadium-heading-note"><Compass size={17} /><span>DRAG TO ROTATE<br />SCROLL TO ZOOM</span></div></div>
    <div className="stadium-app">
      <div className="stadium-view">
        <div className="stadium-view-top"><span><i /> QIVENTO / ARENA VIEWER</span><span>JAKARTA · CONCEPT VENUE</span></div>
        <Canvas camera={{ position: [7.8, 7.4, 8.8], fov: 38 }} dpr={[1, 1.5]} gl={{ antialias: true, alpha: false }}>
          <color attach="background" args={["#090b16"]} />
          <fog attach="fog" args={["#090b16", 15, 29]} />
          <ambientLight intensity={1.25} />
          <directionalLight position={[5, 9, 6]} intensity={2.3} castShadow shadow-mapSize={[1024, 1024]} />
          <pointLight position={[-6, 4, -4]} intensity={30} color="#7b68ff" />
          <pointLight position={[6, 3, 5]} intensity={20} color="#54dce7" />
          <Suspense fallback={null}><StadiumModel selected={section} onSelect={(id) => { setSection(id); setSeat(null); }} /><Environment preset="city" /><ContactShadows position={[0, -0.19, 0]} opacity={0.3} scale={18} blur={2.5} /></Suspense>
          <OrbitControls makeDefault enablePan={false} minDistance={5.5} maxDistance={14} minPolarAngle={0.45} maxPolarAngle={1.45} />
        </Canvas>
        <div className="stadium-view-controls"><button onClick={() => setZoom((v) => Math.max(5.5, v - 1))} aria-label="Zoom in"><ZoomIn size={15} /></button><button onClick={() => setZoom((v) => Math.min(14, v + 1))} aria-label="Zoom out"><ZoomOut size={15} /></button><button onClick={() => { setSection("A"); setSeat(null); }} aria-label="Reset view"><RotateCcw size={14} /></button></div>
        <div className="stadium-view-hint">SELECT A COLORED SECTION TO EXPLORE</div>
      </div>
      <aside className="stadium-panel">
        <div className="stadium-panel-top"><div><small>01 / SELECT YOUR SECTION</small><h3>Find your spot.</h3></div><span className="live-pill">DEMO MODE</span></div>
        <div className="stadium-match"><div className="match-mark">Q</div><div><b>QIVENTO ARENA</b><small>Multi-purpose stadium · 25,000 capacity</small></div></div>
        <div className="section-selected"><span style={{ background: chosen.color }} /> <div><small>SELECTED SECTION</small><b>{chosen.id} / {chosen.name}</b></div><strong>{money(chosen.price)}<small> / seat</small></strong></div>
        <div className="stadium-seats-title"><b>02 / CHOOSE YOUR SEAT</b><small>Row 08 · {chosen.id} block</small></div>
        <div className="seat-grid">{seats.map((n) => <button key={n} onClick={() => setSeat(n)} className={seat === n ? "seat selected" : n === 4 || n === 9 ? "seat occupied" : "seat"} disabled={n === 4 || n === 9}>{n.toString().padStart(2, "0")}</button>)}</div>
        <div className="seat-legend"><span><i className="available" /> Available</span><span><i className="picked" /> Selected</span><span><i className="sold" /> Unavailable</span></div>
        <div className="stadium-order"><div><small>YOUR SELECTION</small><b>{seat ? `Section ${section} · Seat ${seat.toString().padStart(2, "0")}` : "Choose a seat to continue"}</b></div><div className="order-price">{money(total)}</div></div>
        <button className="stadium-cta" disabled={!seat} onClick={() => setStep("confirm")}>Preview booking <ArrowRight size={16} /></button>
        <p className="stadium-footnote">Illustrative 3D venue and sample inventory. No real seat is reserved.</p>
      </aside>
    </div>
    {step === "confirm" && <div className="stadium-modal-backdrop" role="presentation" onClick={() => setStep("explore")}><div className="stadium-modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}><button className="modal-close" onClick={() => setStep("explore")}>×</button><div className="eyebrow"><span /> BOOKING PREVIEW</div><h3>Your seat. Your moment.</h3><p>Qivento Arena · Section {section} · Row 08 · Seat {seat?.toString().padStart(2, "0")}</p><div className="modal-total"><span>Sample ticket price</span><b>{money(total)}</b></div><button className="stadium-cta" onClick={() => { setStep("explore"); setSeat(null); }}> <Check size={16} /> Done — back to arena</button><small>Demo only. No payment or reservation is created.</small></div></div>}
  </section>;
}
