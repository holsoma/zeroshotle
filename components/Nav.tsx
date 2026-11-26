"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signIn, signOut } from "next-auth/react";
import { useState } from "react";
import { Icon } from "./Icon";
import { usePlayer } from "./Player";

export function Nav() {
  const path = usePathname(),
    { configured, user } = usePlayer(),
    [opened, setOpened] = useState(false);
  return (
    <header className="header">
      <div className="shell navrow">
        <Link className="brand" href="/" aria-label="zeroshotle home">
          <Icon name="glass" size={33} />
          zeroshotle
        </Link>
        <nav aria-label="Main navigation">
          {[
            ["/", "Play"],
            ["/stats", "Bar tab"],
            ["/about", "About"],
          ].map(([href, label]) => (
            <Link
              key={href}
              href={href}
              aria-current={href === path ? "page" : undefined}
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="account">
          <button
            className="accountButton"
            onClick={() =>
              configured && !user ? void signIn("github") : setOpened(!opened)
            }
            aria-expanded={configured && !user ? undefined : opened}
          >
            <Icon name={configured ? "github" : "person"} size={16} />
            <span>
              {user?.name || (configured ? "GitHub sign-in" : "Guest mode")}
            </span>
          </button>
          {opened && (
            <div className="accountNote">
              {user ? (
                <button onClick={() => void signOut()}>
                  Sign out of GitHub
                </button>
              ) : (
                <>
                  Guest play is active. GitHub sync is unavailable on this
                  installation.
                </>
              )}
              <button
                aria-label="Close account details"
                onClick={() => setOpened(false)}
              >
                Close
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
