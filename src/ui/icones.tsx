// Icônes SVG en trait (24 × 24), sans dépendance.
import type { ComponentChildren } from 'preact';

function Svg({ children }: { children: ComponentChildren }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

export const IcoAujourdhui = () => (
  <Svg>
    <circle cx="12" cy="12" r="8" />
    <circle cx="12" cy="12" r="2.5" fill="currentColor" />
  </Svg>
);
export const IcoOutils = () => (
  <Svg>
    <rect x="3.5" y="3.5" width="7" height="7" rx="2" />
    <rect x="13.5" y="3.5" width="7" height="7" rx="2" />
    <rect x="3.5" y="13.5" width="7" height="7" rx="2" />
    <rect x="13.5" y="13.5" width="7" height="7" rx="2" />
  </Svg>
);
export const IcoCoffre = () => (
  <Svg>
    <rect x="3" y="5" width="18" height="15" rx="3" />
    <circle cx="12" cy="12.5" r="3" />
    <path d="M12 9.5v-1M7 20v1.5M17 20v1.5" />
  </Svg>
);
export const IcoParcours = () => (
  <Svg>
    <path d="M4 19c4 0 4-6 8-6s4-6 8-6" />
    <circle cx="4" cy="19" r="1.6" fill="currentColor" />
    <circle cx="20" cy="7" r="1.6" fill="currentColor" />
  </Svg>
);
export const IcoLancement = () => (
  <Svg>
    <path d="M4 18h16M7 14a5 5 0 0 1 10 0M12 4v3M5 8l1.5 1.5M19 8l-1.5 1.5" />
  </Svg>
);
export const IcoBouger = () => (
  <Svg>
    <path d="M13 3 5 13h6l-1 8 8-10h-6z" />
  </Svg>
);
export const IcoCreer = () => (
  <Svg>
    <path d="M4 20l4-1 11-11a2.1 2.1 0 0 0-3-3L5 16z" />
    <path d="M14 7l3 3" />
  </Svg>
);
export const IcoPropre = () => (
  <Svg>
    <path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z" />
  </Svg>
);
export const IcoClean = () => (
  <Svg>
    <path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z" />
    <path d="M9 12l2 2 4-4" />
  </Svg>
);
export const IcoCoche = () => (
  <Svg>
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </Svg>
);
export const IcoEtoile = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path fill="currentColor" d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8z" />
  </svg>
);
export const IcoInfo = () => (
  <Svg>
    <path d="M9 6l6 6-6 6" />
  </Svg>
);
export const IcoRetour = () => (
  <Svg>
    <path d="M15 5l-7 7 7 7" />
  </Svg>
);
export const IcoDemarrer = () => (
  <Svg>
    <path d="M7 4l12 8-12 8z" />
  </Svg>
);
export const IcoMinuteur = () => (
  <Svg>
    <circle cx="12" cy="13" r="8" />
    <path d="M12 9v4l2.5 2.5M9 2h6" />
  </Svg>
);
export const IcoVague = () => (
  <Svg>
    <path d="M2 15c2.5 0 2.5-3 5-3s2.5 3 5 3 2.5-3 5-3 2.5 3 5 3" />
    <path d="M2 20c2.5 0 2.5-3 5-3s2.5 3 5 3 2.5-3 5-3 2.5 3 5 3" />
    <path d="M7 8c0-2.5 2-4 4.5-4" />
  </Svg>
);
export const IcoParking = () => (
  <Svg>
    <rect x="4" y="3" width="16" height="18" rx="3" />
    <path d="M9.5 17V7h3.5a3 3 0 0 1 0 6H9.5" />
  </Svg>
);
export const IcoRespirer = () => (
  <Svg>
    <path d="M3 8h11a3 3 0 1 0-3-3M3 12h16a3 3 0 1 1-3 3M3 16h7" />
  </Svg>
);
export const IcoPanier = () => (
  <Svg>
    <path d="M5 8h14l-1.5 11h-11z" />
    <path d="M9 8V6a3 3 0 0 1 6 0v2" />
  </Svg>
);
export const IcoSos = () => (
  <Svg>
    <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />
  </Svg>
);
export const IcoPromesse = () => (
  <Svg>
    <path d="M4 5h16v11H8l-4 4z" />
    <path d="M8.5 10.5l2 2 4.5-4.5" />
  </Svg>
);
export const IcoSiAlors = () => (
  <Svg>
    <path d="M5 6h6M5 12h10M5 18h14" />
    <path d="M17 4l3 2-3 2" />
  </Svg>
);
export const IcoPlus = () => (
  <Svg>
    <path d="M12 5v14M5 12h14" />
  </Svg>
);
