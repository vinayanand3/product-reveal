export const FILM = {
  fig: "Fig 1",
  title: "Espresso machine",
  radius: 380,
  label:
    "A stainless dual-boiler espresso machine with a built-in grinder, turning, seen close on the bean hopper, the pressure gauge and the steam knob, the portafilter unlocking from the group head, then taken apart into its shell, boilers, pump and grinder and put back together.",
  bounds: [
    [-216, 192],
    [-240, 290],
    [0, 486],
  ],
};

export const FIGURE = {
  title: "Espresso machine · anatomy",
  click: { match: "button.", travel: 2.5, axis: [0, -1, 0] },
  start: { yaw: -32, pitch: 14 },
  label:
    "A dual-boiler espresso machine with a built-in conical burr grinder, built from {parts} solid parts: a brushed steel shell of base, back, side panels, cheeks and top, a control head with a pressure gauge, two knurled knobs, five buttons and a side steam knob, a group head and a portafilter that unlocks and drops, a drip tray with its grille, a steam wand and a latte glass. Inside sit a coffee boiler and a steam boiler, a vibration pump, the grinder motor and a control board. Apart, it opens into {assemblies} assemblies.",
  keys: [
    { mark: "raised", label: "Shell: base, back, sides, cheeks, top, control head" },
    { mark: "lit", label: "Brew path: tank, pump, coffee boiler, group head, portafilter" },
    { mark: "edge", label: "Grinder: hopper, burr carrier, grind collar, motor" },
  ],
  caption:
    "{parts} convex parts, re-projected and re-shaded every frame and painted in an order solved from separating planes. The shell is a hollow box, so it comes apart in layers: the hopper and the tools lift off the top, the control head slides forward with its knobs and gauge, the side panels and the back open, and the boilers, the pump and the grinder motor rise out of the chassis.",
};

// The parts list: callouts while the film holds the object apart (motion/bom.js), and on the page the
// leader labels, highlight chips, component panel and parts table (object/page.js).
// match: part-name prefixes. qty: the real number of that item, only where you are sure of it.
// film: false keeps an item on the page only; six to eight items read best in the film.
export const BOM = [
  { key: "A", label: "Bean hopper", qty: 1, match: ["hopper."], material: "Smoked plastic, steel collar", purpose: "Holds whole beans above the burrs; the collar sets the grind." },
  { key: "B", label: "Control head", qty: 1, match: ["head", "gauge.", "knob.grind", "knob.beverage", "button.", "badge"], material: "Brushed steel, chrome controls", purpose: "Carries the pressure gauge, dials and buttons." },
  { key: "C", label: "Shell panels", match: ["shell.", "cheek.", "foot."], material: "Brushed stainless steel", purpose: "Encloses and stiffens the machine." },
  { key: "D", label: "Boilers", qty: 2, match: ["boiler."], material: "Copper or stainless steel", purpose: "One heats brew water, one makes steam." },
  { key: "E", label: "Drip tray and grille", match: ["tray", "grille"], material: "Stainless steel", purpose: "Catches drips and supports the cup." },
  { key: "F", label: "Grinder motor", qty: 1, match: ["grinder."], material: "Steel motor and burr chamber", purpose: "Drives the burrs." },
  { key: "G", label: "Water tank", qty: 1, match: ["tank"], material: "Clear plastic", purpose: "Feeds water to the pump." },
  { key: "H", label: "Portafilter", qty: 1, match: ["pf."], material: "Chromed brass, rubber grip", purpose: "Holds the ground coffee; twists into the group head." },
  { key: "J", label: "Pump and valve", match: ["pump.", "valve."], material: "Steel, brass, copper coil", purpose: "Raises water to brew pressure and switches its path.", film: false },
  { key: "K", label: "Group head and steam", match: ["group.", "wand.", "knob.steam"], material: "Chrome", purpose: "Delivers brew water and steam.", film: false },
  { key: "L", label: "Control board", qty: 1, match: ["board."], material: "Printed circuit board", purpose: "Runs temperature, pump and buttons.", film: false },
  { key: "M", label: "Cup and tools", match: ["cup.", "tool."], material: "Glass, steel", purpose: "Accessories shown with the machine.", film: false },
];

export const FEATURE_DEFAULTS = { pressure: 0, portafilter: 0, steam: 0, grind: 0 };

export const FEATURE_KEYS = [
  { key: "p", channel: "pressure", button: "Build pressure", name: "pressure", unit: "°", values: [0, 160], ease: 0.35, verb: "builds brew pressure" },
  { key: "f", channel: "portafilter", button: "Unlock portafilter", name: "portafilter", unit: "", values: [0, 1], ease: 0.3, verb: "unlocks the portafilter" },
  { key: "s", channel: "steam", button: "Turn steam knob", name: "steam", unit: "°", step: 90, ease: 0.18, verb: "turns the steam knob" },
  { key: "g", channel: "grind", button: "Turn grind dial", name: "grind", unit: "°", step: 30, ease: 0.18, verb: "turns the grind knob" },
];

const clamp01 = (x) => Math.max(0, Math.min(1, x));

export function featureValues(s, values) {
  return {
    ...values,
    needle: s.pressure,
    "pf.lock": -30 * clamp01(s.portafilter * 2),
    "pf.drop": 38 * clamp01(s.portafilter * 2 - 1),
    "knob.steam": s.steam,
    "knob.grind": s.grind,
  };
}

export function featureTravel(a, b) {
  return Math.max(
    (Math.abs(b.pressure - a.pressure) * Math.PI * 20) / 180,
    Math.abs(b.portafilter - a.portafilter) * 90,
    (Math.abs(b.steam - a.steam) * Math.PI * 24) / 180,
    (Math.abs(b.grind - a.grind) * Math.PI * 13) / 180,
  );
}
