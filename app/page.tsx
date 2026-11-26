import { Game } from "@/components/Game";
export const metadata = {
  title: "zeroshotle | The daily paper puzzle",
  alternates: { canonical: "/" },
};
export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ round?: string | string[] }>;
}) {
  const { round } = await searchParams;
  return (
    <Game
      requested={
        round === undefined
          ? null
          : typeof round === "string" && /^[1-9]\d*$/.test(round)
            ? Number(round)
            : 0
      }
    />
  );
}
