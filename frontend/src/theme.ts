export const colors = {
  // Brand
  primary: "#6366f1",
  primaryDark: "#4f46e5",
  primarySoft: "#eef2ff",

  // Surfaces
  background: "#f6f7fb",
  surface: "#ffffff",
  surfaceMuted: "#f1f5f9",

  // Text
  text: "#0f172a",
  textMuted: "#64748b",
  textFaint: "#94a3b8",

  // Borders
  border: "#e2e8f0",
  borderStrong: "#cbd5e1",

  // Status
  success: "#10b981",
  successSoft: "#d1fae5",
  danger: "#ef4444",
  dangerSoft: "#fee2e2",
  warning: "#f59e0b",
  warningSoft: "#fef3c7",

  // Meter types
  electricity: "#f59e0b",
  electricitySoft: "#fef3c7",
  gas: "#ef4444",
  gasSoft: "#fee2e2",
  water: "#0ea5e9",
  waterSoft: "#e0f2fe",

  // Misc
  shadow: "rgba(15, 23, 42, 0.08)",
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 999,
};

export const typography = {
  h1: { fontSize: 32, fontWeight: "800" as const, letterSpacing: -0.5 },
  h2: { fontSize: 24, fontWeight: "800" as const, letterSpacing: -0.3 },
  h3: { fontSize: 18, fontWeight: "700" as const },
  body: { fontSize: 15, fontWeight: "400" as const },
  bodyStrong: { fontSize: 15, fontWeight: "600" as const },
  caption: { fontSize: 13, fontWeight: "400" as const },
  label: { fontSize: 13, fontWeight: "600" as const, letterSpacing: 0.2 },
};

export const shadow = {
  card: {
    shadowColor: "#0f172a",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 2,
  },
  button: {
    shadowColor: "#6366f1",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 4,
  },
};

export type MeterTypeStyle = {
  icon: string;
  label: string;
  color: string;
  bg: string;
};

export const meterTypeStyles: Record<"ELECTRICITY" | "GAS" | "WATER", MeterTypeStyle> = {
  ELECTRICITY: {
    icon: "⚡",
    label: "Электричество",
    color: colors.electricity,
    bg: colors.electricitySoft,
  },
  GAS: {
    icon: "🔥",
    label: "Газ",
    color: colors.gas,
    bg: colors.gasSoft,
  },
  WATER: {
    icon: "💧",
    label: "Вода",
    color: colors.water,
    bg: colors.waterSoft,
  },
};
