export type IconName =
  | "glass"
  | "arrow"
  | "book"
  | "search"
  | "github"
  | "person"
  | "calendar"
  | "lock"
  | "check"
  | "bookmark"
  | "share"
  | "chart"
  | "chevron"
  | "clock";
const paths: Record<Exclude<IconName, "glass">, React.ReactNode> = {
  person: (
    <>
      <circle cx="12" cy="8" r="3.5" />
      <path d="M4.5 21v-2a7.5 7.5 0 0 1 15 0v2Z" />
    </>
  ),
  arrow: (
    <>
      <path d="M4 12h15m-6-6 6 6-6 6" />
    </>
  ),
  book: (
    <>
      <path d="M3 5q5-2 9 1 4-3 9-1v14q-5-2-9 1-4-3-9-1zM12 6v14" />
    </>
  ),
  search: (
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m16 16 5 5" />
    </>
  ),
  github: (
    <path
      fill="currentColor"
      stroke="none"
      d="M12 1.5a10.5 10.5 0 0 0-3.32 20.46c.52.1.72-.22.72-.5v-1.96c-2.94.64-3.56-1.26-3.56-1.26-.48-1.22-1.17-1.55-1.17-1.55-.95-.65.07-.64.07-.64 1.06.08 1.61 1.08 1.61 1.08.94 1.62 2.47 1.15 3.08.88.1-.69.37-1.15.67-1.42-2.34-.27-4.8-1.17-4.8-5.2 0-1.15.41-2.08 1.08-2.82-.11-.27-.47-1.34.1-2.8 0 0 .89-.29 2.89 1.08a10.1 10.1 0 0 1 5.26 0c2-1.37 2.88-1.08 2.88-1.08.58 1.46.22 2.53.11 2.8.67.74 1.08 1.67 1.08 2.82 0 4.04-2.47 4.93-4.82 5.19.38.32.72.97.72 1.96v2.92c0 .28.19.6.73.5A10.5 10.5 0 0 0 12 1.5Z"
    />
  ),
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M7 3v5m10-5v5M3 10h18" />
    </>
  ),
  lock: (
    <>
      <rect x="5" y="10" width="14" height="11" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
    </>
  ),
  check: <path d="m4 12 5 5L20 6" />,
  bookmark: <path d="M6 3h12v18l-6-4-6 4z" />,
  share: (
    <>
      <path d="M12 15V3m-5 5 5-5 5 5M5 13v7h14v-7" />
    </>
  ),
  chart: <path d="M3 20h18M6 17v-5m6 5V5m6 12V9" />,
  chevron: <path d="m8 5 7 7-7 7" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 6v6l4 2" />
    </>
  ),
};
export function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  if (name === "glass")
    return (
      <svg
        aria-hidden="true"
        width={size}
        height={size}
        viewBox="0 0 24 24"
        shapeRendering="crispEdges"
      >
        <path
          fill="#ffcf80"
          d="M2 3h20v3h-1v5h-1v5h-1v4h-1v2H6v-2H5v-4H4v-5H3V6H2z"
        />
        <path fill="#493626" d="M5 6h14v4h-1v5h-1v4H7v-4H6v-5H5z" />
        <path fill="#df923d" d="M6 11h12v4h-1v4H7v-4H6z" />
        <path fill="#ffe1a1" d="M6 10h12v2H6zm1 3h2v4H7z" />
      </svg>
    );
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  );
}
