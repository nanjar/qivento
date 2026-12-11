"use client";

import { useMemo, useState } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight, Check, Menu, Search, Sparkles, Ticket, X } from "lucide-react";
import { EventCard, type EventItem } from "./EventCard";
import { Logo } from "./Logo";
import { DemoBooking } from "./DemoBooking";

const events: EventItem[] = [
  { id: 1, title: "NEON NIGHTS: The Experience", category: "Music", date: "18 JAN 2027", location: "Jakarta International Stadium", price: "Rp450K", tag: "TRENDING", image: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=1200&q=85" },
  { id: 2, title: "Beyond The Horizon", category: "Festival", date: "24 JAN 2027", location: "JIExpo Kemayoran, Jakarta", price: "Rp325K", tag: "SELLING FAST", image: "https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&w=1200&q=85" },
  { id: 3, title: "Future Forward Summit", category: "Conference", date: "02 FEB 2027", location: "The Ritz-Carlton, Jakarta", price: "Rp850K", image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=85" },
  { id: 4, title: "Afterglow: Open Air", category: "Music", date: "14 FEB 2027", location: "GWK Cultural Park, Bali", price: "Rp275K", image: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1200&q=85" },
  { id: 5, title: "The Creative Assembly", category: "Exhibition", date: "21 FEB 2027", location: "Pos Bloc, Jakarta", price: "Rp150K", image: "https://images.unsplash.com/photo-1531058020387-3be344556be6?auto=format&fit=crop&w=1200&q=85" },
  { id: 6, title: "Velocity: Race Weekend", category: "Sports", date: "07 MAR 2027", location: "Mandalika, Lombok", price: "Rp550K", image: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=85" },
];
const categories = ["All events", "Music", "Festival", "Conference", "Exhibition", "Sports"];

function ArenaVisual() {
  return (
    <div className="arena-visual" aria-label="Abstract immersive arena illustration">
      <div className="arena-grid" />
      <div className="arena-orbit orbit-a" />
      <div className="arena-orbit orbit-b" />
      <div className="arena">
        <div className="arena-ring ring-a" /><div className="arena-ring ring-b" /><div className="arena-ring ring-c" />
        <div className="arena-core">Q</div>
        {Array.from({ length: 28 }, (_, i) => <i key={i} className="seat-dot" style={{ "--i": i } as React.CSSProperties} />)}
      </div>
      <div className="arena-label label-a"><span className="pulse" /> IMMERSIVE VENUE <b>01 / 06</b></div>
      <div className="arena-label label-b">JAKARTA, ID <ArrowUpRight size={13} /></div>
      <div className="float-card"><Ticket size={17} /><span><b>2,480+</b><small>Tickets booked</small></span></div>
    </div>
  );
}

export default function HomePage() {
  const [active, setActive] = useState("All events");
  const [query, setQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const filtered = useMemo(
    () => events.filter((event) =>
      (active === "All events" || event.category === active) &&
      `${event.title} ${event.location} ${event.category}`.toLowerCase().includes(query.toLowerCase())
    ),
    [active, query]
  );

  function subscribe(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (email.includes("@")) setSubscribed(true);
  }

  return (
    <main id="home">
      <div className="announcement"><Sparkles size={13} /> YOUR NEXT UNFORGETTABLE MOMENT STARTS HERE <a href="#events">Explore what&apos;s on <ArrowUpRight size={12} /></a></div>
      <header className="site-header">
        <div className="header-inner">
          <Logo />
          <nav className={mobileOpen ? "nav nav-open" : "nav"}>
            <a href="#events" onClick={() => setMobileOpen(false)}>Discover</a>
            <a href="#live-demo" onClick={() => setMobileOpen(false)}>Live demo</a>
            <a href="#experience" onClick={() => setMobileOpen(false)}>The experience</a>
            <a href="#organizers" onClick={() => setMobileOpen(false)}>For organizers</a>
            <a href="#about" onClick={() => setMobileOpen(false)}>About</a>
          </nav>
          <div className="header-actions"><a href="#events">Log in</a><a className="button button-small" href="#live-demo">Try live demo <ArrowUpRight size={15} /></a></div>
          <button className="mobile-menu" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle navigation">{mobileOpen ? <X /> : <Menu />}</button>
        </div>
      </header>

      <section className="hero section-wrap">
        <div className="hero-copy">
          <div className="eyebrow"><span /> THE WORLD IS YOUR PLAYGROUND</div>
          <h1>Make room<br />for <span className="gradient-text">wonder.</span></h1>
          <p className="hero-description">Find your people. Feel the energy. Be part of something unforgettable. Your next live experience is closer than you think.</p>
          <div className="hero-actions"><a className="button" href="#events">Explore events <ArrowUpRight size={17} /></a><a className="quiet-link" href="#experience">Discover Qivento <ArrowDown size={14} /></a></div>
          <div className="hero-proof"><span className="proof-icon">✳</span><div><b>Moments worth sharing</b><small>Join a community that shows up.</small></div><span className="proof-stat">01° <small>New perspective</small></span></div>
        </div>
        <div className="hero-art"><ArenaVisual /></div>
      </section>

      <div className="ticker"><div>LIVE MUSIC <i>✳</i> CULTURE <i>✳</i> BIG IDEAS <i>✳</i> NEW CONNECTIONS <i>✳</i> SPORTS <i>✳</i> ART & DESIGN</div></div>

      <DemoBooking />

      <section className="events-section section-wrap" id="events">
        <div className="section-heading"><div><div className="eyebrow"><span /> CURATED FOR YOUR CURIOSITY</div><h2>Find your <span className="gradient-text">next thing.</span></h2><p>Big nights, bright ideas, and everything in between.</p></div><a className="button button-outline" href="#events">View all events <ArrowUpRight size={16} /></a></div>
        <div className="event-tools">
          <div className="category-list">{categories.map((category) => <button key={category} className={active === category ? "category active" : "category"} onClick={() => setActive(category)}>{category}</button>)}</div>
          <label className="search-box"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search events or places..." /></label>
        </div>
        <div className="event-grid">{filtered.map((event) => <EventCard key={event.id} event={event} />)}</div>
        <div className="events-bottom"><span>Showing <b>{filtered.length}</b> curated experiences</span><a href="#events">Explore all events <ArrowRight size={15} /></a></div>
      </section>

      <section className="experience-section" id="experience">
        <div className="experience-inner section-wrap">
          <div className="experience-art"><div className="cube-orbit" /><div className="cube"><span>Q</span></div><small>SPACE / EXPERIENCE / CONNECTION</small></div>
          <div className="experience-copy"><div className="eyebrow"><span /> MORE THAN A TICKET</div><h2>See the venue.<br /><span className="gradient-text">Feel the moment.</span></h2><p>Explore the atmosphere before you arrive. Qivento brings event discovery and immersive venue experiences together.</p><ul><li><Check size={15} /> Discover events that move you</li><li><Check size={15} /> Explore venue concepts in 3D-inspired views</li><li><Check size={15} /> Keep your experiences in one place</li></ul><small className="prototype-note">The arena preview is an interactive concept model. Live venue geometry, seat inventory and checkout will connect to organizer data in a later release.</small></div>
        </div>
      </section>

      <section className="organizer-section section-wrap" id="organizers">
        <div className="organizer-card"><div><div className="eyebrow"><span /> BUILT FOR EVENT CREATORS</div><h2>Your event.<br /><span className="gradient-text">Your universe.</span></h2><p>Tools to publish experiences, manage ticket sales, and bring your audience together — all from one place.</p><a className="button" href="mailto:partners@qivento.com">Become a partner <ArrowUpRight size={16} /></a></div><div className="dashboard-preview"><div className="dash-top"><span><i /> QIVENTO ORGANIZER</span><span>OVERVIEW / 2027</span></div><h3>Event performance</h3><div className="dash-stats"><div><small>TICKETS SOLD</small><b>2,480</b><em>Demo preview</em></div><div><small>GROSS SALES</small><b>Rp840M</b><em>Illustrative data</em></div></div><div className="chart-bars">{[30,48,39,67,55,82,72,94,63,78,100,86].map((height, i) => <i key={i} style={{ height: height + "%" }} />)}</div></div></div>
      </section>

      <section className="newsletter-section section-wrap" id="about">
        <div className="eyebrow"><span /> STAY IN THE LOOP</div><h2>Good things <span className="gradient-text">are coming.</span></h2><p>Get the latest experiences and Qivento updates.</p>
        <form className="newsletter-form" onSubmit={subscribe}><input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Your email address" aria-label="Your email address" /><button className="button" type="submit">{subscribed ? "You're on the list" : "Notify me"} {subscribed ? <Check size={15} /> : <ArrowUpRight size={15} />}</button></form>
        <small>{subscribed ? "Demo only — no email was sent or stored." : "No spam. Just good events. (Prototype form — no data is transmitted.)"}</small>
      </section>

      <footer className="site-footer"><div className="footer-inner"><div><Logo /><p>Your World. Your Event. Your Experience.</p></div><div className="footer-links"><a href="#events">Discover</a><a href="#organizers">Organizers</a><a href="#about">About</a><a href="mailto:hello@qivento.com">Contact</a></div><small>© 2026 Qivento. All rights reserved.</small></div></footer>
    </main>
  );
}