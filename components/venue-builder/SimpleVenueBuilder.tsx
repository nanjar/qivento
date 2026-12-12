"use client";

import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Check, ChevronDown, CircleHelp, Eye, Plus, Save, Sparkles, Ticket, Trash2 } from "lucide-react";

type VenueKind = "stadium" | "concert" | "theater" | "ballroom" | "convention";
type Zone = { id: string; name: string; color: string; capacity: number; ticketName: string; price: number; quota: number };

const templates: { id: VenueKind; name: string; detail: string; capacity: string; mark: string }[] = [
  { id: "stadium", name: "Stadium", detail: "Sports & large-scale events", capacity: "Up to 40,000", mark: "◉" },
  { id: "concert", name: "Concert", detail: "Live music & performances", capacity: "Up to 12,000", mark: "♫" },
  { id: "theater", name: "Theater", detail: "Shows & seated performances", capacity: "Up to 2,500", mark: "▤" },
  { id: "ballroom", name: "Ballroom", detail: "Gala, wedding & private events", capacity: "Up to 1,500", mark: "✧" },
  { id: "convention", name: "Convention", detail: "Expos, fairs & conferences", capacity: "Up to 8,000", mark: "▦" },
];

const initialZones: Record<VenueKind, Zone[]> = {
  stadium: [
    { id: "A", name: "VIP Stand", color: "#a78bfa", capacity: 1200, ticketName: "VIP", price: 750000, quota: 1200 },
    { id: "B", name: "Regular Stand", color: "#6e83ee", capacity: 8500, ticketName: "Regular", price: 250000, quota: 8500 },
    { id: "C", name: "General Admission", color: "#4dc9ce", capacity: 5000, ticketName: "General", price: 100000, quota: 5000 },
  ],
  concert: [
    { id: "A", name: "Front Stage", color: "#a78bfa", capacity: 800, ticketName: "Front Stage", price: 850000, quota: 800 },
    { id: "B", name: "Festival Area", color: "#6e83ee", capacity: 3500, ticketName: "Festival", price: 450000, quota: 3500 },
    { id: "C", name: "Tribune", color: "#4dc9ce", capacity: 1800, ticketName: "Tribune", price: 250000, quota: 1800 },
  ],
  theater: [
    { id: "A", name: "Premium Seat", color: "#a78bfa", capacity: 180, ticketName: "Premium", price: 400000, quota: 180 },
    { id: "B", name: "Regular Seat", color: "#6e83ee", capacity: 620, ticketName: "Regular", price: 250000, quota: 620 },
    { id: "C", name: "Balcony", color: "#4dc9ce", capacity: 240, ticketName: "Balcony", price: 150000, quota: 240 },
  ],
  ballroom: [
    { id: "A", name: "VIP Tables", color: "#a78bfa", capacity: 120, ticketName: "VIP Table", price: 1500000, quota: 120 },
    { id: "B", name: "Main Floor", color: "#6e83ee", capacity: 450, ticketName: "Regular", price: 500000, quota: 450 },
    { id: "C", name: "Standing Area", color: "#4dc9ce", capacity: 200, ticketName: "Standing", price: 250000, quota: 200 },
  ],
  convention: [
    { id: "A", name: "Business Lounge", color: "#a78bfa", capacity: 300, ticketName: "Business", price: 500000, quota: 300 },
    { id: "B", name: "Exhibition Hall", color: "#6e83ee", capacity: 2400, ticketName: "Visitor", price: 150000, quota: 2400 },
    { id: "C", name: "Community Area", color: "#4dc9ce", capacity: 900, ticketName: "Community", price: 50000, quota: 900 },
  ],
};

const formatMoney = (value: number) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(value);
const cloneZones = (kind: VenueKind) => initialZones[kind].map((zone) => ({ ...zone }));

export default function SimpleVenueBuilder() {
  const [kind, setKind] = useState<VenueKind>("stadium");
  const [venueName, setVenueName] = useState("Qivento Arena");
  const [zones, setZones] = useState<Zone[]>(() => cloneZones("stadium"));
  const [selected, setSelected] = useState("A");
  const [step, setStep] = useState(1);
  const [saved, setSaved] = useState(false);
  const [showJson, setShowJson] = useState(false);
  const activeZone = zones.find((zone) => zone.id === selected) ?? zones[0];
  const totalCapacity = useMemo(() => zones.reduce((sum, zone) => sum + zone.capacity, 0), [zones]);

  function chooseTemplate(next: VenueKind) {
    setKind(next);
    setZones(cloneZones(next));
    setSelected("A");
    setSaved(false);
  }

  function updateZone<K extends keyof Zone>(key: K, value: Zone[K]) {
    setZones((current) => current.map((zone) => zone.id === selected ? { ...zone, [key]: value } : zone));
    setSaved(false);
  }

  function addZone() {
    const id = String.fromCharCode(65 + zones.length);
    const next: Zone = { id, name: `New Zone ${zones.length + 1}`, color: "#e5a45e", capacity: 300, ticketName: `Ticket ${zones.length + 1}`, price: 100000, quota: 300 };
    setZones((current) => [...current, next]);
    setSelected(id);
    setSaved(false);
  }

  function removeZone() {
    if (zones.length <= 1) return;
    const next = zones.filter((zone) => zone.id !== selected);
    setZones(next);
    setSelected(next[0].id);
    setSaved(false);
  }

  const previewZones = zones.slice(0, 6);

  return (
    <main className="vb-shell">
      <header className="vb-topbar">
        <a className="vb-brand" href="/"><span className="vb-brand-mark">Q</span> QIVENTO <span className="vb-brand-muted">/ ORGANIZER</span></a>
        <div className="vb-top-actions"><span className="vb-draft"><i /> DRAFT VENUE</span><a href="/">Exit builder</a></div>
      </header>

      <div className="vb-main">
        <div className="vb-page-heading">
          <div><div className="vb-eyebrow"><Sparkles size={13} /> SIMPLE BY DEFAULT</div><h1>Create your venue<span>.</span></h1><p>Three simple steps. Your venue layout is generated automatically.</p></div>
          <button className="vb-help"><CircleHelp size={15} /> Need help?</button>
        </div>

        <nav className="vb-steps" aria-label="Venue setup steps">
          {[["01", "Choose template"], ["02", "Configure zones"], ["03", "Tickets & publish"]].map(([number, label], index) => (
            <button key={number} className={step === index + 1 ? "vb-step active" : step > index + 1 ? "vb-step complete" : "vb-step"} onClick={() => setStep(index + 1)}>
              <span className="vb-step-number">{step > index + 1 ? <Check size={14} /> : number}</span><span>{label}</span>
            </button>
          ))}
        </nav>

        {step === 1 && <section className="vb-content">
          <div className="vb-section-title"><div><span className="vb-kicker">STEP 01</span><h2>Start with a template</h2><p>Choose the venue that looks closest to your event. You can adjust its zones next.</p></div><span className="vb-count">5 TEMPLATES</span></div>
          <div className="vb-template-grid">
            {templates.map((template) => <button key={template.id} onClick={() => chooseTemplate(template.id)} className={kind === template.id ? "vb-template selected" : "vb-template"}>
              <div className={`vb-template-art vb-art-${template.id}`}><span>{template.mark}</span><i /><i /><i /></div>
              <div className="vb-template-copy"><div><b>{template.name}</b><small>{template.detail}</small></div><span className="vb-radio">{kind === template.id && <i />}</span></div>
              <div className="vb-template-capacity">{template.capacity}<span> <Check size={12} /> Ready to customize</span></div>
            </button>)}
          </div>
          <div className="vb-name-field"><label htmlFor="venue-name">VENUE NAME</label><input id="venue-name" value={venueName} onChange={(event) => setVenueName(event.target.value)} placeholder="e.g. Qivento Arena" /></div>
          <div className="vb-footer-actions"><span><Sparkles size={14} /> Layout, lighting and viewing angle are set up for you.</span><button className="vb-primary" onClick={() => setStep(2)}>Continue to zones <ArrowRight size={16} /></button></div>
        </section>}

        {step === 2 && <section className="vb-content">
          <div className="vb-section-title"><div><span className="vb-kicker">STEP 02</span><h2>Set up your zones</h2><p>Select a colored area in the preview, then edit its name and capacity.</p></div><span className="vb-count">{zones.length} ZONES</span></div>
          <div className="vb-editor">
            <div className="vb-preview-panel">
              <div className="vb-preview-head"><div><b>{venueName || "Your venue"}</b><small>{templates.find((item) => item.id === kind)?.name} · Automatic layout</small></div><span><Eye size={13} /> LIVE PREVIEW</span></div>
              <div className={`vb-stage vb-stage-${kind}`}>
                <div className="vb-stage-glow" />
                <div className="vb-stage-floor">
                  <div className="vb-stage-center"><span>{kind === "concert" ? "STAGE" : kind === "stadium" ? "FIELD" : kind === "theater" ? "STAGE" : kind === "ballroom" ? "EVENT FLOOR" : "EXPO HALL"}</span></div>
                  {previewZones.map((zone, index) => <button key={zone.id} onClick={() => setSelected(zone.id)} className={selected === zone.id ? `vb-zone vb-zone-${index} chosen` : `vb-zone vb-zone-${index}`} style={{ "--zone-color": zone.color } as React.CSSProperties}><b>{zone.name}</b><small>{zone.capacity.toLocaleString("id-ID")} capacity</small></button>)}
                </div>
                <div className="vb-stage-caption">ILLUSTRATIVE VENUE PREVIEW · SELECT A ZONE TO EDIT</div>
              </div>
              <div className="vb-preview-legend">{zones.map((zone) => <button key={zone.id} onClick={() => setSelected(zone.id)} className={selected === zone.id ? "active" : ""}><i style={{ background: zone.color }} />{zone.name}</button>)}</div>
            </div>
            <aside className="vb-inspector">
              <div className="vb-inspector-heading"><div><span className="vb-kicker">ZONE SETTINGS</span><h3>Edit selected zone</h3></div><span className="vb-zone-id">{activeZone?.id}</span></div>
              {activeZone && <>
                <label>ZONE NAME<input value={activeZone.name} onChange={(event) => updateZone("name", event.target.value)} /></label>
                <label>CAPACITY<input type="number" min={1} value={activeZone.capacity} onChange={(event) => updateZone("capacity", Math.max(1, Number(event.target.value)))} /></label>
                <label>ZONE COLOR<div className="vb-color-row">{["#a78bfa", "#6e83ee", "#4dc9ce", "#e5a45e", "#e879a8", "#7fc78b"].map((color) => <button key={color} aria-label={`Use ${color}`} onClick={() => updateZone("color", color)} className={activeZone.color === color ? "active" : ""} style={{ background: color }} />)}</div></label>
                <div className="vb-inspector-note"><Sparkles size={14} /> Venue geometry adjusts automatically. No 3D or technical settings needed.</div>
                <button className="vb-remove-zone" onClick={removeZone} disabled={zones.length <= 1}><Trash2 size={14} /> Remove zone</button>
              </>}
              <button className="vb-add-zone" onClick={addZone}><Plus size={15} /> Add another zone</button>
            </aside>
          </div>
          <div className="vb-footer-actions"><button className="vb-back" onClick={() => setStep(1)}><ArrowLeft size={15} /> Back</button><span className="vb-capacity-total">Total capacity <b>{totalCapacity.toLocaleString("id-ID")}</b></span><button className="vb-primary" onClick={() => setStep(3)}>Continue to tickets <ArrowRight size={16} /></button></div>
        </section>}

        {step === 3 && <section className="vb-content">
          <div className="vb-section-title"><div><span className="vb-kicker">STEP 03</span><h2>Configure your tickets</h2><p>Each zone starts with one ticket category. Set the price and how many are available.</p></div><span className="vb-count">{zones.length} CATEGORIES</span></div>
          <div className="vb-ticket-list">{zones.map((zone) => <article key={zone.id} className={selected === zone.id ? "vb-ticket-row active" : "vb-ticket-row"} onClick={() => setSelected(zone.id)}>
            <span className="vb-ticket-color" style={{ background: zone.color }} />
            <div className="vb-ticket-zone"><small>{zone.id} / ZONE</small><b>{zone.name}</b></div>
            <label onClick={(event) => event.stopPropagation()}>TICKET NAME<input value={zone.ticketName} onChange={(event) => { setSelected(zone.id); updateZone("ticketName", event.target.value); }} /></label>
            <label onClick={(event) => event.stopPropagation()}>PRICE (IDR)<input type="number" min={0} value={zone.price} onChange={(event) => { setSelected(zone.id); updateZone("price", Math.max(0, Number(event.target.value))); }} /></label>
            <label onClick={(event) => event.stopPropagation()}>QUOTA<input type="number" min={0} value={zone.quota} onChange={(event) => { setSelected(zone.id); updateZone("quota", Math.max(0, Number(event.target.value))); }} /></label>
            <span className="vb-ticket-icon"><Ticket size={17} /></span>
          </article>)}</div>
          <div className="vb-publish-summary"><div><span className="vb-kicker">VENUE SUMMARY</span><h3>{venueName || "Untitled venue"}</h3><p>{templates.find((item) => item.id === kind)?.name} · {zones.length} zones · {totalCapacity.toLocaleString("id-ID")} total capacity</p></div><div className="vb-summary-metric"><small>MAXIMUM TICKET VALUE</small><b>{formatMoney(zones.reduce((sum, zone) => sum + zone.price * zone.quota, 0))}</b><small>Based on configured quotas</small></div></div>
          {saved && <div className="vb-saved-message"><Check size={16} /> Draft saved in this preview. Connect the venue API to persist it permanently.</div>}
          <div className="vb-footer-actions"><button className="vb-back" onClick={() => setStep(2)}><ArrowLeft size={15} /> Back</button><button className="vb-preview-json" onClick={() => setShowJson(!showJson)}><ChevronDown size={14} /> {showJson ? "Hide" : "View"} configuration</button><button className="vb-primary" onClick={() => setSaved(true)}><Save size={15} /> Save venue draft</button></div>
          {showJson && <pre className="vb-json">{JSON.stringify({ name: venueName, template: kind, zones: zones.map(({ id, name, color, capacity, ticketName, price, quota }) => ({ id, name, color, capacity, ticket: { name: ticketName, price, quota } })) }, null, 2)}</pre>}
          <p className="vb-demo-disclaimer">Prototype only: this page keeps changes in browser state. Venue persistence, authentication and ticket inventory will be connected in a later backend milestone.</p>
        </section>}
      </div>
      <footer className="vb-bottom"><span>QIVENTO ORGANIZER TOOLS</span><span>MAKE ROOM FOR WONDER.</span></footer>
    </main>
  );
}
