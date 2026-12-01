import type { Metadata } from "next";
import VetSearch from "./VetSearch";

export const metadata: Metadata = {
  title: "Find a vet | VetSense",
};

const HOTLINES = [
  {
    name: "ASPCA Animal Poison Control",
    phone: "(888) 426-4435",
    tel: "+18884264435",
  },
  {
    name: "Pet Poison Helpline",
    phone: "(855) 764-7661",
    tel: "+18557647661",
  },
];

export default function FindVetsPage() {
  return (
    <>
      <h1>Find a vet</h1>
      <p className="lead">
        Search for vets near you. If this is an emergency, call ahead so the
        clinic can get ready for you.
      </p>

      <VetSearch />

      <section className="card">
        <h2>Pet poison hotlines (US)</h2>
        <p>
          If your pet ate something that might be toxic, these lines are open
          24/7. A consultation fee may apply.
        </p>
        <ul className="hotlines">
          {HOTLINES.map((h) => (
            <li key={h.tel}>
              <span>{h.name}</span>
              <a href={`tel:${h.tel}`}>{h.phone}</a>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
