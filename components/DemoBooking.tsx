"use client";

import { useMemo, useState } from "react";
import { ArrowRight, Check, Minus, Plus, ShieldCheck, Ticket, X } from "lucide-react";

const demoEvents = [
  { id: "neon", name: "NEON NIGHTS", subtitle: "The Experience", date: "18 JAN 2027", venue: "Jakarta International Stadium", price: 450000, image: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=1000&q=85" },
  { id: "horizon", name: "BEYOND THE HORIZON", subtitle: "Open-air Festival", date: "24 JAN 2027", venue: "JIExpo Kemayoran, Jakarta", price: 325000, image: "https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&w=1000&q=85" },
  { id: "summit", name: "FUTURE FORWARD", subtitle: "Ideas that move us", date: "02 FEB 2027", venue: "The Ritz-Carlton, Jakarta", price: 850000, image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1000&q=85" },
];

const formatIDR = (value: number) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(value);

export function DemoBooking() {
  const [eventId, setEventId] = useState(demoEvents[0].id);
  const [tier, setTier] = useState("Regular");
  const [quantity, setQuantity] = useState(2);
  const [confirmed, setConfirmed] = useState(false);
  const event = demoEvents.find((item) => item.id === eventId) ?? demoEvents[0];
  const unitPrice = event.price + (tier === "VIP" ? 350000 : tier === "Premium" ? 150000 : 0);
  const subtotal = useMemo(() => unitPrice * quantity, [unitPrice, quantity]);
  const fee = Math.round(subtotal * 0.025);
  const total = subtotal + fee;

  function chooseEvent(id: string) {
    setEventId(id);
    setConfirmed(false);
  }

  return (
    <section className="demo-section section-wrap" id="live-demo">
      <div className="demo-intro">
        <div className="eyebrow"><span /> GET A FEEL FOR QIVENTO</div>
        <h2>From discovery<br />to <span className="gradient-text">your ticket.</span></h2>
        <p>Explore an event, choose your ticket, and preview a booking — right here, without leaving the page.</p>
        <div className="demo-assurance"><ShieldCheck size={16} /> Interactive product preview <span>•</span> No payment required</div>
      </div>
      <div className="demo-console">
        <div className="demo-console-head"><span><i /> LIVE PRODUCT DEMO</span><span>BOOKING FLOW / 01—04</span></div>
        {confirmed ? (
          <div className="demo-success">
            <div className="success-icon"><Check size={28} /></div>
            <div className="eyebrow"><span /> DEMO BOOKING COMPLETE</div>
            <h3>You’re on the list.</h3>
            <p>Your sample order for <b>{event.name}</b> is ready. This is a product simulation — no ticket was issued and no payment was made.</p>
            <div className="success-ticket"><div><small>QIVENTO / SAMPLE PASS</small><b>{event.name}</b><span>{event.date} · {tier} · {quantity} ticket(s)</span></div><Ticket size={30} /></div>
            <button className="demo-secondary" onClick={() => setConfirmed(false)}><ArrowRight size={15} /> Try another booking</button>
          </div>
        ) : (
          <>
            <div className="demo-step"><span>01</span><div><b>Choose your experience</b><small>Select an event to get started</small></div></div>
            <div className="demo-event-choices">
              {demoEvents.map((item) => (
                <button key={item.id} className={eventId === item.id ? "demo-event-choice selected" : "demo-event-choice"} onClick={() => chooseEvent(item.id)}>
                  <span className="demo-event-thumb" style={{ backgroundImage: `url("${item.image}")` }} />
                  <span className="demo-event-copy"><b>{item.name}</b><small>{item.date} · {item.venue}</small></span>
                  <span className="demo-radio">{eventId === item.id && <i />}</span>
                </button>
              ))}
            </div>
            <div className="demo-step demo-step-ticket"><span>02</span><div><b>Pick your ticket</b><small>Choose the experience that fits you</small></div></div>
            <div className="demo-ticket-options">
              {["Regular", "Premium", "VIP"].map((item) => {
                const price = event.price + (item === "VIP" ? 350000 : item === "Premium" ? 150000 : 0);
                return <button key={item} className={tier === item ? "demo-tier active" : "demo-tier"} onClick={() => setTier(item)}><span>{item}</span><b>{formatIDR(price)}</b><small>{item === "VIP" ? "Priority access" : item === "Premium" ? "Enhanced experience" : "General admission"}</small></button>;
              })}
            </div>
            <div className="demo-step demo-step-quantity"><span>03</span><div><b>How many tickets?</b><small>Up to 6 tickets per order</small></div><div className="quantity-control"><button aria-label="Remove one ticket" disabled={quantity <= 1} onClick={() => setQuantity((value) => Math.max(1, value - 1))}><Minus size={14} /></button><b>{quantity}</b><button aria-label="Add one ticket" disabled={quantity >= 6} onClick={() => setQuantity((value) => Math.min(6, value + 1))}><Plus size={14} /></button></div></div>
            <div className="demo-total"><div><small>ESTIMATED TOTAL <span>(incl. 2.5% service fee)</span></small><b>{formatIDR(total)}</b></div><button className="button" onClick={() => setConfirmed(true)}>Preview checkout <ArrowRight size={16} /></button></div>
            <p className="demo-disclaimer">04 / Checkout preview · Sample prices and availability for demonstration only.</p>
          </>
        )}
      </div>
    </section>
  );
}
