import Link from "next/link";

export default function Home() {
  return (
    <>
      <section className="hero">
        <h1>Is it an emergency?</h1>
        <p className="lead">
          Describe what your cat or dog is doing, add any vitals you have, and
          VetSense tells you how urgently to get them seen.
        </p>
        <div className="actions">
          <Link href="/advice" className="button">
            Check symptoms
          </Link>
          <Link href="/find-vets" className="button button-secondary">
            Find a vet near me
          </Link>
        </div>
      </section>

      <section className="cards">
        <div className="card">
          <h2>Describe the symptoms</h2>
          <p>
            Tell us what you have seen, like vomiting, limping, or something
            they ate. Heart rate, temperature and breathing rate help if you
            have them.
          </p>
        </div>
        <div className="card">
          <h2>Get an urgency level</h2>
          <p>
            High, medium or low, with the red flags we spotted and what to do
            next.
          </p>
        </div>
        <div className="card">
          <h2>Find care fast</h2>
          <p>
            Search for emergency and regular vets near you, and keep the pet
            poison hotlines one tap away.
          </p>
        </div>
      </section>
    </>
  );
}
