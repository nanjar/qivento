import { ArrowUpRight, MapPin } from "lucide-react";

export type EventItem = {
  id: number;
  title: string;
  category: string;
  date: string;
  location: string;
  price: string;
  image: string;
  tag?: string;
};

export function EventCard({ event }: { event: EventItem }) {
  return (
    <article className="event-card">
      <a className="event-image" href={`#event-${event.id}`} style={{ backgroundImage: `linear-gradient(180deg,transparent 42%,rgba(5,7,15,.88)),url("${event.image}")` }}>
        {event.tag && <span className="event-tag">{event.tag}</span>}
        <span className="event-category">{event.category}</span>
        <span className="event-arrow"><ArrowUpRight size={18} /></span>
      </a>
      <div className="event-info">
        <p className="event-date">{event.date}</p>
        <h3>{event.title}</h3>
        <p className="event-location"><MapPin size={14} /> {event.location}</p>
        <div className="event-bottom"><span>From <b>{event.price}</b></span><a href={`#event-${event.id}`}>Explore <ArrowUpRight size={14} /></a></div>
      </div>
    </article>
  );
}