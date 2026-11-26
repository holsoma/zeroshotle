import { Stats } from "@/components/Stats";
export const metadata = {
  title: "Your bar tab",
  description:
    "See your daily paper results, shot distribution, bookmarks and reading history.",
  alternates: { canonical: "/stats" },
};
export default function Page() {
  return <Stats />;
}
