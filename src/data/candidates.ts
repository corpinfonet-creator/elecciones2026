export const ELECTION_SLUG = "cenepa-municipal-2026";

export type Candidate = { id: string; name: string; party: string; logo: string };

export const candidates = [
  { id: "unidad-paz", name: "ANTONIO TSEGKUSH SHAJUP", party: "PARTIDO UNIDAD Y PAZ", logo: "/assets/logos/unidad-paz.jpg" },
  { id: "juntos-peru", name: "RAUL SEJEKAM KUKUSH", party: "JUNTOS POR EL PERÚ", logo: "/assets/logos/juntos-peru.svg" },
  { id: "venceremos", name: "BARTOLO KININ TINCHO", party: "ALIANZA ELECTORAL VENCEREMOS", logo: "/assets/logos/venceremos.png" },
  { id: "partido-morado", name: "MARIO MAYAN SEJEKAM", party: "PARTIDO MORADO", logo: "/assets/logos/partido-morado.svg" },
  { id: "batalla-peru", name: "CARLOS ALBERTO YANKIKAT", party: "BATALLA PERÚ", logo: "/assets/logos/batalla-peru.jpg" },
  { id: "somos-peru", name: "LILA TIMIAS ATUYAP", party: "PARTIDO DEMOCRÁTICO SOMOS PERÚ", logo: "/assets/logos/somos-peru.svg" },
  { id: "unidos-campo", name: "RUFINO BARDALES JUWAU", party: "MOVIMIENTO REGIONAL AMAZONENSE UNIDOS AL CAMPO", logo: "/assets/logos/unidos-campo.svg" },
  { id: "peru-primero", name: "HERNANDEZ MAYAN AGKUASH", party: "PARTIDO POLÍTICO PERÚ PRIMERO", logo: "/assets/logos/peru-primero.png" },
  { id: "fe-peru", name: "MARCELO AUTUKAI TSEJEM", party: "FE EN EL PERÚ", logo: "/assets/logos/fe-peru.svg" },
  { id: "victoria-amazonense", name: "ELAR ARROBO RAMIREZ", party: "MOVIMIENTO REGIONAL VICTORIA AMAZONENSE", logo: "/assets/logos/victoria-amazonense.png" },
] as const satisfies readonly Candidate[];

export const blankCandidate: Candidate = {
  id: "voto-en-blanco",
  name: "VOTO EN BLANCO",
  party: "VOTO EN BLANCO",
  logo: "/assets/logos/voto-en-blanco.svg",
};

export const votingOptions: readonly Candidate[] = [...candidates, blankCandidate];
