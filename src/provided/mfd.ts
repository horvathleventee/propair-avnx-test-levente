import { createMfdInstrument } from "../instrument";
import { createElement } from "./dom";
import { SimVar } from "./simulator";

type BezelKeyGroup = "left" | "right" | "bottom";

const bezelKeyNames = {
  left: ["L1", "L2", "L3", "L4", "L5"],
  right: ["R1", "R2", "R3", "R4", "R5"],
  bottom: ["B1", "B2", "B3", "B4", "B5"]
} satisfies Record<BezelKeyGroup, string[]>;

function createBezelKey(name: string): HTMLButtonElement {
  const key = createElement("button", { className: "bezel-key" });

  key.type = "button";
  key.setAttribute("aria-label", `Bezel key ${name}`);
  key.addEventListener("click", () => {
    SimVar.SetSimVarValue(`H:${name}`);
  });

  return key;
}

function createBezelKeyGroup(group: BezelKeyGroup): HTMLElement {
  return createElement("div", {
    className: `bezel-keys bezel-keys-${group}`,
    children: bezelKeyNames[group].map((name) => createBezelKey(name))
  });
}

export function createMfd(): HTMLElement {
  const screen = createMfdInstrument();

  return createElement("div", {
    className: "mfd",
    children: [
      createBezelKeyGroup("left"),
      screen,
      createBezelKeyGroup("right"),
      createBezelKeyGroup("bottom")
    ]
  });
}
