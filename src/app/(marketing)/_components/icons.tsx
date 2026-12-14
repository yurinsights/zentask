export function Icon({
  name,
}: {
  name:
    | "github"
    | "up-right"
    | "down"
    | "up"
    | "menu"
    | "plus"
    | "ticket"
    | "grid"
    | "chart"
    | "building"
    | "monitor"
    | "tool"
    | "headset"
    | "right"
    | "lock"
    | "expand"
    | "clock"
    | "filter"
    | "download"
    | "shield"
    | "layers"
    | "mail"
    | "copy"
    | "check"
    | "terminal";
}) {
  return (
    <svg className="ico" aria-hidden="true">
      <use href={"#" + name} />
    </svg>
  );
}

export function Symbols() {
  return (
    <svg
      className="symbols"
      aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <symbol id="github" viewBox="0 0 24 24">
          <path
            fill="currentColor"
            stroke="none"
            d="M12 .75a11.5 11.5 0 0 0-3.64 22.41c.57.1.78-.25.78-.55v-2.14c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.72.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.7 1.25 3.36.95.1-.75.4-1.26.73-1.55-2.55-.29-5.23-1.28-5.23-5.69 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.05 0 0 .96-.31 3.16 1.17a10.94 10.94 0 0 1 5.75 0c2.2-1.48 3.16-1.17 3.16-1.17.62 1.59.23 2.76.11 3.05.73.8 1.18 1.83 1.18 3.08 0 4.42-2.69 5.39-5.25 5.68.42.36.78 1.05.78 2.13v3.17c0 .31.21.66.79.55A11.5 11.5 0 0 0 12 .75Z"
          />
        </symbol>
        <symbol id="up-right" viewBox="0 0 24 24">
          <path d="M5 19 19 5M6 5h13v13" />
        </symbol>
        <symbol id="down" viewBox="0 0 24 24">
          <path d="M12 4v16m-7-7 7 7 7-7" />
        </symbol>
        <symbol id="up" viewBox="0 0 24 24">
          <path d="M12 20V4m-7 7 7-7 7 7" />
        </symbol>
        <symbol id="menu" viewBox="0 0 24 24">
          <path d="M3 6h18M3 12h18M3 18h18" />
        </symbol>
        <symbol id="plus" viewBox="0 0 24 24">
          <path d="M12 5v14M5 12h14" />
        </symbol>
        <symbol id="ticket" viewBox="0 0 24 24">
          <path d="M2 9.25V6a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v3.25a2.75 2.75 0 0 0 0 5.5V18a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-3.25a2.75 2.75 0 0 0 0-5.5ZM15.5 4v2m0 5v2m0 5v2" />
        </symbol>
        <symbol id="grid" viewBox="0 0 24 24">
          <rect x="3" y="3" width="7" height="7" rx="1.2" />
          <rect x="14" y="3" width="7" height="7" rx="1.2" />
          <rect x="3" y="14" width="7" height="7" rx="1.2" />
          <rect x="14" y="14" width="7" height="7" rx="1.2" />
        </symbol>
        <symbol id="chart" viewBox="0 0 24 24">
          <path d="M4 3v17h17M9 15v-5m5 5V4m5 11V8" />
        </symbol>
        <symbol id="building" viewBox="0 0 24 24">
          <path d="M3 21h18M5 21V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17M17 9h3v12M9 7h.5m3 0h.5M9 11h.5m3 0h.5M10 21v-5h2v5" />
        </symbol>
        <symbol id="monitor" viewBox="0 0 24 24">
          <rect x="2" y="3" width="20" height="14" rx="2" />
          <path d="M12 17v4m-4 0h8" />
        </symbol>
        <symbol id="tool" viewBox="0 0 24 24">
          <path d="M21 6a6 6 0 0 1-7.8 7.7l-7.1 7.1a2.1 2.1 0 0 1-3-3l7.1-7.1A6 6 0 0 1 18 3l-4.2 4.2 3 3Z" />
        </symbol>
        <symbol id="headset" viewBox="0 0 24 24">
          <path d="M3 14v-2a9 9 0 0 1 18 0v5a4 4 0 0 1-4 4h-4" />
          <rect x="3" y="11" width="5" height="7" rx="2" />
          <rect x="16" y="11" width="5" height="7" rx="2" />
        </symbol>

        <symbol id="right" viewBox="0 0 24 24">
          <path d="M4 12h16m-7-7 7 7-7 7" />
        </symbol>
        <symbol id="lock" viewBox="0 0 24 24">
          <rect x="5" y="10" width="14" height="11" rx="3" />
          <path d="M8 10V7a4 4 0 0 1 8 0v3" />
        </symbol>
        <symbol id="expand" viewBox="0 0 24 24">
          <path d="M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5" />
        </symbol>
        <symbol id="clock" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3.2 2" />
        </symbol>
        <symbol id="filter" viewBox="0 0 24 24">
          <path d="M3 5h18l-7 8v6l-4-2v-4L3 5Z" />
        </symbol>
        <symbol id="download" viewBox="0 0 24 24">
          <path d="M12 4v11m-4-4 4 4 4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
        </symbol>
        <symbol id="shield" viewBox="0 0 24 24">
          <path d="M12 3 4.5 6v5.5c0 4.6 3.1 8.5 7.5 9.5 4.4-1 7.5-4.9 7.5-9.5V6L12 3Z" />
          <path d="m9 12 2 2 4-4" />
        </symbol>
        <symbol id="layers" viewBox="0 0 24 24">
          <path d="m12 3 9 4.5-9 4.5-9-4.5L12 3Z" />
          <path d="m3 12 9 4.5 9-4.5M3 16.5 12 21l9-4.5" />
        </symbol>
        <symbol id="mail" viewBox="0 0 24 24">
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="m4 7 8 6 8-6" />
        </symbol>
        <symbol id="copy" viewBox="0 0 24 24">
          <rect x="9" y="9" width="11" height="11" rx="2" />
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
        </symbol>
        <symbol id="check" viewBox="0 0 24 24">
          <path d="m5 12.5 4.5 4.5L19 7.5" />
        </symbol>
        <symbol id="terminal" viewBox="0 0 24 24">
          <rect x="3" y="4" width="18" height="16" rx="2.5" />
          <path d="m7.5 9.5 3 2.5-3 2.5M12.5 15h4" />
        </symbol>
        <linearGradient id="wing" x1=".2" x2=".75" y1=".2" y2=".9">
          <stop stopColor="#8fe6ff" />
          <stop offset=".42" stopColor="#29b9ff" />
          <stop offset="1" stopColor="#0071e7" />
        </linearGradient>
        <linearGradient id="shade" x1="0" x2="1" y1="1" y2="0">
          <stop stopColor="#004ab9" />
          <stop offset="1" stopColor="#039bff" />
        </linearGradient>
        <linearGradient id="fold" x1=".6" x2=".3" y1="0" y2="1">
          <stop stopColor="#26c8ff" />
          <stop offset=".73" stopColor="#008aff" />
          <stop offset="1" stopColor="#0765da" />
        </linearGradient>
        <g id="plane">
          <path fill="url(#shade)" d="M54 66 176 1 65 113Z" />
          <path fill="#004bb3" d="m65 113 17-36 32 11z" />
          <path fill="url(#wing)" d="M0 48 176 1 55 68Z" />
          <path fill="#9ee2ff" d="M65 113 76 77 176 1Z" />
          <path fill="url(#fold)" d="M76 77 176 1 130 105Z" />
          <path fill="#e9faff" d="m0 48 176-47-149 41zm76 29 100-76-99 77z" />
        </g>
      </defs>
    </svg>
  );
}
