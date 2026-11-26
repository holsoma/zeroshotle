import Link from "next/link";
export const metadata = {
  title: "Page not found",
  description:
    "This page is missing. Return to the daily zeroshotle paper puzzle.",
};
export default function Missing() {
  return (
    <section className="shell subpage">
      <span className="roundChip">404</span>
      <h1>
        Wrong <em>bar.</em>
      </h1>
      <p>This page isn’t on the menu.</p>
      <Link className="primary" href="/">
        Play today’s paper
      </Link>
    </section>
  );
}
