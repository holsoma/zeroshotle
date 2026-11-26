import type { Metadata } from "next";
import Link from "next/link";
import { auth, configured } from "@/auth";
import { site } from "@/lib/catalogue";
import { dayRound } from "@/lib/game";
import { Nav } from "@/components/Nav";
import { Player } from "@/components/Player";
import { Icon } from "@/components/Icon";
import "@fontsource-variable/fraunces/wght.css";
import "@fontsource-variable/fraunces/wght-italic.css";
import "@fontsource/jetbrains-mono/latin-400.css";
import "./globals.css";

export const dynamic = "force-dynamic";
const description =
  "Guess a landmark machine learning paper from its initials, field and central idea. Six tries, a student bartender and a new round each midnight GMT+8.";
export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "zeroshotle | The daily paper puzzle",
    template: "%s | zeroshotle",
  },
  description,
  openGraph: {
    type: "website",
    siteName: "zeroshotle",
    title: "zeroshotle",
    description,
    images: ["/og.png"],
  },
  twitter: { card: "summary_large_image", images: ["/og.png"] },
};
export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = configured ? await auth() : null;
  const user = session?.user?.id
    ? { id: session.user.id, name: session.user.name || "Account" }
    : null;
  return (
    <html lang="en-GB">
      <body>
        <a href="#main" className="skipLink">
          Skip to content
        </a>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "VideoGame",
              name: "zeroshotle",
              url: site.url,
              applicationCategory: "Game",
              gamePlatform: "Web browser",
              description,
            }),
          }}
        />
        <Player
          key={user?.id || "guest"}
          initialDay={dayRound()}
          configured={configured}
          user={user}
        >
          <Nav />
          <main id="main">{children}</main>
        </Player>
        <footer>
          <div className="shell">
            <span>
              <Icon name="glass" size={16} /> zeroshotle
            </span>
            <span>
              <Icon name="clock" size={14} /> New round at 00:00 GMT+8
            </span>
            <Link href="/about">House rules</Link>
          </div>
        </footer>
      </body>
    </html>
  );
}
