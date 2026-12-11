"use client";

import { Canvas } from "@react-three/fiber";
import { OrbitControls, PerspectiveCamera } from "@react-three/drei";
import { useMemo, useState } from "react";
import {
  ArrowLeft, ArrowRight, Box, Building2, Check, ChevronDown, CircleHelp,
  Copy, DoorOpen, Eye, Grid2X2, Layers3, Lightbulb, MapPin, Minus, Plus,
  Save, Settings2, Shapes, Sofa, Sparkles, Ticket, Trash2, Upload, Users,
} from "lucide-react";
import "./venue-builder.css";

type VenueKind = "stadium" | "concert" | "theater" | "ballroom" | "convention";
type Zone = { id: string; name: string; kind: "seated" | "standing" | "vip"; rows: number; seats: number; color: string };
type VenueConfig = { name: string; kind: VenueKind; width: number; depth: number; levels: number; roof: boolean; stage: boolean; zones: Zone[] };

const templates: { id: VenueKind; label: string; detail: string; icon: string }[] = [
  { id: "stadium", label: "Stadium", detail: "Arena & sports", icon: "◉" },
  { id: "concert", label: "Concert hall", detail: "Live music", icon: "♫" },
  { id: "theater", label: "Theater", detail: "Performing arts", icon: "▤" },
  { id: "ballroom", label: "Ballroom", detail: "Gala & private", icon: "✳" },
  { id: "convention", label: "Convention", detail: "Expo & conference", icon: "▦" },
];
const palette = ["#9b7bff", "#62e6ef", "#f6b85c", "#f17caa", "#75d6a2", "#8ca7ff"];
const initialZones: Zone[] = [
  { id: "z1", name: "Floor / General", kind: "standing", rows: 0, seats: 1800, color: "#62e6ef" },
  { id: "z2", name: "Tribune West", kind: "seated", rows: 24, seats: 32, color: "#9b7bff" },
  { id: "z3", name: "Tribune East", kind: "seated", rows: 24, seats: 32, color: "#8ca7ff" },
  { id: "z4", name: "VIP Lounge", kind: "vip", rows: 4, seats: 18, color: "#f6b85c" },
];
const format = (n: number) => new Intl.NumberFormat("id-ID").format(n);

function VenueScene({ config, activeZone, onZone }: { config: VenueConfig; activeZone: string; onZone: (id: string) => void }) {
  const zonePositions = useMemo(() => config.zones.map((zone, i) => {
    const angle = (i / Math.max(config.zones.length, 1)) * Math.PI * 2;
    return { zone, x: Math.cos(angle) * config.width * .34, z: Math.sin(angle) * config.depth * .34, angle };
  }), [config.zones, config.width, config.depth]);
  const isStadium = config.kind === "stadium";
  const isTheater = config.kind === "theater";
  const isBallroom = config.kind === "ballroom";
  const floorColor = isStadium ? "#1d7655" : isBallroom ? "#30294a" : "#22273b";
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.4, 0]} receiveShadow>
        <planeGeometry args={[500, 500]} /><meshStandardMaterial color="#080b15" />
      </mesh>
      <mesh position={[0, -0.15, 0]} receiveShadow>
        <boxGeometry args={[config.width, 0.7, config.depth]} /><meshStandardMaterial color="#20263a" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.25, 0]}>
        <boxGeometry args={[config.width * .78, 0.12, config.depth * .72]} />
        <meshStandardMaterial color={floorColor} roughness={0.88} />
      </mesh>
      {config.stage && <group position={[0, 0.8, -config.depth * .31]}>
        <mesh><boxGeometry args={[config.width * .34, 1.2, config.depth * .14]} /><meshStandardMaterial color="#34314f" metalness={0.35} /></mesh>
        <mesh position={[0, 1.1, -config.depth * .04]}><boxGeometry args={[config.width * .26, 1.2, 0.5]} /><meshStandardMaterial color="#9b7bff" emissive="#6e50d5" emissiveIntensity={1.4} /></mesh>
        {[-1, 1].map((s) => <mesh key={s} position={[s * config.width * .18, 3.3, -config.depth * .06]}><boxGeometry args={[0.4, 5, 0.4]} /><meshStandardMaterial color="#62e6ef" emissive="#62e6ef" emissiveIntensity={2} /></mesh>)}
      </group>}
      {isStadium && <>
        {[0, 1, 2].map((tier) => <mesh key={tier} position={[0, 2.3 + tier * 2.4, 0]}>
          <torusGeometry args={[config.width * (.35 + tier * .075), 1.1, 5, 96]} />
          <meshStandardMaterial color={tier === 0 ? "#34334e" : "#242a40"} roughness={0.85} />
        </mesh>)}
        {Array.from({ length: 42 }, (_, i) => {
          const a = i / 42 * Math.PI * 2;
          return <mesh key={i} position={[Math.cos(a) * config.width * .48, 8, Math.sin(a) * config.depth * .48]} rotation={[0, -a, 0]}>
            <boxGeometry args={[0.55, 8, 0.55]} /><meshStandardMaterial color="#535b78" metalness={0.4} />
          </mesh>;
        })}
      </>}
      {(isTheater || isBallroom || config.kind === "convention") && Array.from({ length: 5 }, (_, i) => (
        <mesh key={i} position={[0, 0.7 + i * 0.48, config.depth * (.18 + i * .075)]}>
          <boxGeometry args={[config.width * (.66 - i * .055), 0.28, 1.6]} />
          <meshStandardMaterial color={isTheater ? "#57405e" : "#343b56"} />
        </mesh>
      ))}
      {zonePositions.map(({ zone, x, z, angle }) => {
        const active = activeZone === zone.id;
        const width = isStadium ? config.width * .22 : config.width * .18;
        const depth = isStadium ? config.depth * .15 : config.depth * .12;
        return <group key={zone.id} position={[x, 1.4 + (zone.kind === "vip" ? 2 : 0), z]} rotation={[0, -angle, 0]} onClick={(e) => { e.stopPropagation(); onZone(zone.id); }}>
          <mesh>
            <boxGeometry args={[width, zone.kind === "standing" ? 1.1 : 2.2, depth]} />
            <meshStandardMaterial color={zone.color} emissive={zone.color} emissiveIntensity={active ? 0.75 : 0.18} transparent opacity={active ? 0.95 : 0.65} />
          </mesh>
          {zone.kind === "seated" && Array.from({ length: Math.min(zone.rows, 12) }, (_, row) => (
            <mesh key={row} position={[0, 1.25 + row * 0.08, -depth * .42 + row * .08]}>
              <boxGeometry args={[width * .9, .08, .08]} /><meshStandardMaterial color="#d6d8ed" />
            </mesh>
          ))}
        </group>;
      })}
      {config.roof && <mesh position={[0, 15 + config.levels * 2, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[config.width * .49, .65, 8, 120]} /><meshStandardMaterial color="#8990ad" metalness={0.7} roughness={0.28} />
      </mesh>}
      <ambientLight intensity={1.1} />
      <directionalLight position={[40, 70, 30]} intensity={2.1} castShadow />
      <pointLight position={[-35, 20, -35]} color="#9b7bff" intensity={75} distance={120} />
      <pointLight position={[35, 18, 30]} color="#62e6ef" intensity={55} distance={100} />
    </group>
  );
}

export default function VenueBuilder() {
  const [config, setConfig] = useState<VenueConfig>({ name: "Qivento Grand Arena", kind: "stadium", width: 120, depth: 86, levels: 3, roof: true, stage: false, zones: initialZones });
  const [activeZone, setActiveZone] = useState("z2");
  const [tab, setTab] = useState<"venue" | "zones" | "objects">("venue");
  const [saved, setSaved] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const capacity = config.zones.reduce((sum, z) => sum + z.rows * z.seats + (z.kind === "standing" ? z.seats : 0), 0);
  const selected = config.zones.find((z) => z.id === activeZone) ?? config.zones[0];
  const update = (patch: Partial<VenueConfig>) => { setConfig((prev) => ({ ...prev, ...patch })); setSaved(false); };
  const updateZone = (patch: Partial<Zone>) => { if (!selected) return; update({ zones: config.zones.map((z) => z.id === selected.id ? { ...z, ...patch } : z) }); };
  const addZone = () => {
    const id = `z${Date.now()}`;
    const zone = { id, name: `New zone ${config.zones.length + 1}`, kind: "seated" as const, rows: 10, seats: 20, color: palette[config.zones.length % palette.length] };
    update({ zones: [...config.zones, zone] }); setActiveZone(id); setTab("zones");
  };
  const changeTemplate = (kind: VenueKind) => {
    update({ kind, stage: kind !== "stadium", roof: kind !== "convention", name: kind === "stadium" ? "Qivento Grand Arena" : `Qivento ${templates.find(t => t.id === kind)?.label}` });
    setShowTemplates(false);
  };
  return <main className="vb-shell">
    <aside className="vb-sidebar">
      <a className="vb-brand" href="/"><span className="vb-mark">Q</span><span>QIVENTO<small>ORGANIZER STUDIO</small></span></a>
      <div className="vb-side-label">WORKSPACE</div>
      <a className="vb-side-link" href="/"><Grid2X2 size={16}/> Overview</a>
      <a className="vb-side-link"><Ticket size={16}/> Events</a>
      <a className="vb-side-link active"><Building2 size={16}/> Venues <span>01</span></a>
      <a className="vb-side-link"><Users size={16}/> Team</a>
      <div className="vb-side-label vb-side-bottom">MANAGE</div>
      <a className="vb-side-link"><Settings2 size={16}/> Settings</a>
      <div className="vb-profile"><div className="vb-avatar">NB</div><div><strong>Organizer Admin</strong><small>Workspace owner</small></div><ChevronDown size={14}/></div>
    </aside>
    <section className="vb-main">
      <header className="vb-topbar"><div className="vb-breadcrumb">Workspace <span>/</span> Venues <span>/</span> <b>Venue Builder</b></div><div className="vb-top-actions"><span className="vb-save-state"><i/> {saved ? "Saved locally" : "Unsaved changes"}</span><button className="vb-btn ghost" onClick={() => setSaved(false)}><Eye size={15}/> Preview</button><button className="vb-btn primary" onClick={() => setSaved(true)}><Save size={15}/> Save draft</button></div></header>
      <div className="vb-content">
        <div className="vb-heading"><div><div className="vb-kicker"><Sparkles size={13}/> VENUE STUDIO / BETA</div><h1>Build your <em>venue.</em></h1><p>Shape the space. Configure every zone. Let Qivento bring it to life in 3D.</p></div><button className="vb-btn ghost" onClick={() => setShowTemplates(!showTemplates)}><Shapes size={15}/> Change template <ChevronDown size={14}/></button></div>
        {showTemplates && <div className="vb-template-pop">{templates.map(t => <button key={t.id} onClick={() => changeTemplate(t.id)} className={config.kind === t.id ? "chosen" : ""}><span>{t.icon}</span><b>{t.label}</b><small>{t.detail}</small></button>)}</div>}
        <div className="vb-metrics"><div><span>VENUE CAPACITY</span><strong>{format(capacity)}</strong><small><Users size={12}/> Estimated attendees</small></div><div><span>LAYOUT ZONES</span><strong>{config.zones.length.toString().padStart(2,"0")}</strong><small><Layers3 size={12}/> Configurable areas</small></div><div><span>STRUCTURE LEVELS</span><strong>{config.levels.toString().padStart(2,"0")}</strong><small><Building2 size={12}/> {config.roof ? "Covered venue" : "Open-air venue"}</small></div><div><span>LAYOUT STATUS</span><strong className="vb-draft">DRAFT</strong><small><Sparkles size={12}/> Version 0.1</small></div></div>
        <div className="vb-workspace">
          <div className="vb-stage">
            <div className="vb-stage-head"><div><span className="vb-live-dot"/> LIVE 3D PREVIEW <small>• {templates.find(t => t.id === config.kind)?.label.toUpperCase()}</small></div><div className="vb-stage-tools"><button title="Reset view"><Copy size={14}/></button><button title="Help"><CircleHelp size={14}/></button></div></div>
            <div className="vb-canvas"><Canvas shadows dpr={[1,1.5]}><PerspectiveCamera makeDefault position={[config.width * .9, config.width * .8, config.depth * 1.25]} fov={38}/><VenueScene config={config} activeZone={activeZone} onZone={setActiveZone}/><OrbitControls makeDefault minDistance={35} maxDistance={280} maxPolarAngle={Math.PI / 2.05}/></Canvas><div className="vb-canvas-hint"><span>↗</span> DRAG TO ORBIT <i/> SCROLL TO ZOOM</div><div className="vb-canvas-coords">3D SPACE · {config.width} × {config.depth} M</div></div>
            <div className="vb-stage-foot"><span><i className="dot violet"/> Selected zone</span><span><i className="dot cyan"/> Configured zone</span><span><i className="dot grey"/> Venue structure</span><button onClick={() => update({ roof: !config.roof })}>{config.roof ? "Remove roof" : "Add roof"}</button></div>
          </div>
          <aside className="vb-inspector">
            <div className="vb-tabs"><button className={tab === "venue" ? "active" : ""} onClick={() => setTab("venue")}>Venue</button><button className={tab === "zones" ? "active" : ""} onClick={() => setTab("zones")}>Zones</button><button className={tab === "objects" ? "active" : ""} onClick={() => setTab("objects")}>Objects</button></div>
            {tab === "venue" && <div className="vb-panel">
              <div className="vb-panel-title"><Building2 size={16}/> Venue properties</div>
              <label className="vb-field">VENUE NAME<input value={config.name} onChange={e => update({ name: e.target.value })}/></label>
              <label className="vb-field">VENUE TYPE<button className="vb-select" onClick={() => setShowTemplates(!showTemplates)}>{templates.find(t => t.id === config.kind)?.label}<ChevronDown size={14}/></button></label>
              <div className="vb-panel-divider"/>
              <div className="vb-panel-title"><Box size={16}/> Dimensions <span className="vb-unit">METERS</span></div>
              <label className="vb-field">WIDTH <div className="vb-range"><input type="range" min="60" max="220" value={config.width} onChange={e => update({ width: Number(e.target.value) })}/><b>{config.width}m</b></div></label>
              <label className="vb-field">DEPTH <div className="vb-range"><input type="range" min="50" max="180" value={config.depth} onChange={e => update({ depth: Number(e.target.value) })}/><b>{config.depth}m</b></div></label>
              <label className="vb-field">STRUCTURE LEVELS <div className="vb-stepper"><button onClick={() => update({ levels: Math.max(1, config.levels - 1) })}><Minus size={13}/></button><b>{config.levels}</b><button onClick={() => update({ levels: Math.min(6, config.levels + 1) })}><Plus size={13}/></button></div></label>
              <div className="vb-toggle-row"><div><b>Roof structure</b><small>Enclose the venue with a roof ring</small></div><button className={config.roof ? "vb-toggle on" : "vb-toggle"} onClick={() => update({ roof: !config.roof })}/></div>
              <div className="vb-toggle-row"><div><b>Stage / focal point</b><small>Add a raised stage platform</small></div><button className={config.stage ? "vb-toggle on" : "vb-toggle"} onClick={() => update({ stage: !config.stage })}/></div>
            </div>}
            {tab === "zones" && <div className="vb-panel">
              <div className="vb-panel-title"><Layers3 size={16}/> Layout zones <button className="vb-add-mini" onClick={addZone}><Plus size={13}/> Add</button></div>
              <div className="vb-zone-list">{config.zones.map((zone) => <button key={zone.id} className={activeZone === zone.id ? "vb-zone active" : "vb-zone"} onClick={() => setActiveZone(zone.id)}><i style={{ background: zone.color }}/><span><b>{zone.name}</b><small>{zone.kind.toUpperCase()} · {zone.kind === "standing" ? format(zone.seats) : format(zone.rows * zone.seats)} capacity</small></span><ArrowRight size={14}/></button>)}</div>
              {selected && <><div className="vb-panel-divider"/><div className="vb-panel-title">Selected zone <button className="vb-delete" onClick={() => { if (config.zones.length > 1) { update({ zones: config.zones.filter(z => z.id !== selected.id) }); setActiveZone(config.zones.find(z => z.id !== selected.id)?.id ?? ""); } }}><Trash2 size={13}/></button></div>
                <label className="vb-field">ZONE NAME<input value={selected.name} onChange={e => updateZone({ name: e.target.value })}/></label>
                <label className="vb-field">ZONE TYPE<select value={selected.kind} onChange={e => updateZone({ kind: e.target.value as Zone["kind"] })}><option value="seated">Reserved seating</option><option value="standing">Standing / GA</option><option value="vip">VIP seating</option></select></label>
                {selected.kind !== "standing" && <label className="vb-field">ROWS <div className="vb-range"><input type="range" min="1" max="60" value={selected.rows} onChange={e => updateZone({ rows: Number(e.target.value) })}/><b>{selected.rows}</b></div></label>}
                <label className="vb-field">{selected.kind === "standing" ? "CAPACITY" : "SEATS PER ROW"}<div className="vb-range"><input type="range" min="10" max="2500" value={selected.seats} onChange={e => updateZone({ seats: Number(e.target.value) })}/><b>{format(selected.seats)}</b></div></label>
                <div className="vb-field">ZONE COLOR<div className="vb-colors">{palette.map(color => <button key={color} className={selected.color === color ? "selected" : ""} style={{ background: color }} onClick={() => updateZone({ color })}/>)}</div></div>
              </>}
            </div>}
            {tab === "objects" && <div className="vb-panel">
              <div className="vb-panel-title"><Shapes size={16}/> Add components</div><p className="vb-help">Place functional components into your venue layout. Geometry updates in the 3D preview.</p>
              {[{label:"Stage platform",icon:Sparkles,action:()=>update({stage:true})},{label:"Roof structure",icon:Building2,action:()=>update({roof:true})},{label:"Entrance gates",icon:DoorOpen,action:addZone},{label:"Seating section",icon:Sofa,action:addZone},{label:"Lighting rig",icon:Lightbulb,action:()=>update({levels:Math.min(6,config.levels+1)})},{label:"Standing floor",icon:Users,action:()=>{const id=`z${Date.now()}`;update({zones:[...config.zones,{id,name:"Standing floor",kind:"standing",rows:0,seats:1000,color:"#62e6ef"}]});setActiveZone(id);}}].map(item=><button className="vb-component" key={item.label} onClick={item.action}><item.icon size={17}/><span>{item.label}</span><Plus size={14}/></button>)}
              <div className="vb-upload"><Upload size={19}/><b>Import 3D asset</b><small>GLB / GLTF · Coming in a later release</small></div>
            </div>}
            <div className="vb-inspector-bottom"><div><MapPin size={14}/> Draft workspace</div><span>Autosave not connected</span></div>
          </aside>
        </div>
        <div className="vb-bottom-note"><Sparkles size={14}/> <span><b>Parametric builder</b> — your layout is generated from editable venue data. Commercial seat inventory will be linked after the API and database layer is implemented.</span><button onClick={() => setSaved(true)}>Save current draft <ArrowRight size={14}/></button></div>
      </div>
    </section>
  </main>;
}
