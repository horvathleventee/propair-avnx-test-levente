import { createControlPanel } from "./controls";
import { createElement } from "./dom";
import { createMfd } from "./mfd";

export function renderApp(root: HTMLElement): void {
  const controlPanel = createControlPanel();
  const flightDeck = createElement("main", {
    className: "flight-deck",
    children: [createMfd(), controlPanel.element]
  });

  root.replaceChildren(flightDeck);
  controlPanel.startSync();
}
