import { createMfdInstrument } from "../instrument";
import { createElement } from "./dom";

export function createMfd(): HTMLElement {
  const screen = createMfdInstrument();

  return createElement("div", {
    className: "mfd",
    children: [screen]
  });
}
