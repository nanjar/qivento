import "./venue-builder.css";
import VenueBuilder from "@/components/VenueBuilder";

export const metadata = {
  title: "Venue Builder | Qivento Organizer Studio",
  description: "Design configurable event venues with Qivento's parametric 3D venue builder.",
};

export default function VenueBuilderPage() {
  return <VenueBuilder />;
}
