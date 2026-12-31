import type { Metadata } from "next";
import AdviceForm from "./AdviceForm";

export const metadata: Metadata = {
  title: "Check symptoms | VetSense",
};

export default function AdvicePage() {
  return (
    <>
      <h1>Check your pet&apos;s symptoms</h1>
      <p className="lead">
        The more detail you give, the better the guidance. Vitals are optional.
      </p>
      <AdviceForm />
    </>
  );
}
