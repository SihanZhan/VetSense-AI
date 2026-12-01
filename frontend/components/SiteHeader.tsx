import Link from "next/link";

export default function SiteHeader() {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link href="/" className="brand">
          VetSense
        </Link>
        <nav aria-label="Main">
          <Link href="/advice">Check symptoms</Link>
          <Link href="/find-vets">Find a vet</Link>
        </nav>
      </div>
    </header>
  );
}
