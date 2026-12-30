// Hero tunnel walls. Each wall spans one tile length; scroll travel stays well
// inside that length so the corridor keeps framing the copy. Words are drawn
// from Vignesh's role and stack in src/data.
export const TUNNEL_ROWS = {
  left: [
    ["REACT", "NODE.JS", "POSTGRESQL"],
    ["ASP.NET CORE", "JAVA", "DSA"],
    ["TYPESCRIPT", "EXPRESS", "PRISMA"],
    ["FULL-STACK", "DEVELOPER", "SQL"],
  ],
  right: [
    ["POSTGRESQL", "REACT", "NODE.JS"],
    ["DSA", "ASP.NET CORE", "JAVA"],
    ["PRISMA", "TYPESCRIPT", "EXPRESS"],
    ["NEXT.JS", "MONGODB", "TAILWIND CSS"],
  ],
  top: [
    ["REACT", "NODE.JS"],
    ["ASP.NET CORE", "JAVA"],
    ["FULL-STACK", "DEVELOPER"],
    ["POSTGRESQL", "SQL"],
    ["TYPESCRIPT", "DSA"],
    ["EXPRESS", "PRISMA"],
    ["JAVASCRIPT", "REACT"],
  ],
  bottom: [
    ["FULL-STACK DEVELOPER"],
    ["REACT", "POSTGRESQL"],
    ["ASP.NET CORE", "NODE.JS"],
    ["JAVA", "DSA", "TYPESCRIPT"],
    ["EXPRESS", "PRISMA", "SQL"],
    ["MONGODB", "JAVASCRIPT"],
    ["TAILWIND CSS", "NEXT.JS"],
  ],
};

// Tones cycle through bright and dimmed solid fills. Dimmed words stay full
// glyphs at depth instead of switching to a hollow outline font.
const SIDE_TONES = ["yellow", "dim", "red", "dimYellow", "white", "dimRed"];
const CROSS_TONES = ["dim", "yellow", "dimRed", "dimYellow", "red", "dim"];

// Fill values match the tone rules in home.module.css. Canvas text keeps
// dimmed words at full glyph weight instead of switching to a hollow outline.
export const TONE_COLORS = {
  yellow: "#e3b505",
  red: "#e8402c",
  white: "rgba(237, 237, 237, 0.86)",
  dim: "rgba(237, 237, 237, 0.26)",
  dimYellow: "rgba(227, 181, 5, 0.44)",
  dimRed: "rgba(232, 64, 44, 0.48)",
};

export function tunnelTone(wall, rowIndex, wordIndex) {
  const side = wall === "left" || wall === "right";
  const tones = side ? SIDE_TONES : CROSS_TONES;
  const offset = wall === "left" ? 0 : wall === "right" ? 2 : wall === "top" ? 1 : 3;
  return tones[(rowIndex * 2 + wordIndex + offset) % tones.length];
}

// Forward travel through the single tunnel tile. Must stay shorter than
// --tunnel-len (166vmax in home.module.css) so the walls keep framing the view.
export function tunnelTravel() {
  return Math.max(window.innerWidth, window.innerHeight) * 0.72;
}
