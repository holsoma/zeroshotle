import { ViewTransition } from "react";

export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition name="counter-page" update="none">
      <div>{children}</div>
    </ViewTransition>
  );
}
