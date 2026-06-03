import { BaseInstrument } from "./provided/BaseInstrument";
import { SimVar } from "./provided/simulator";

export const mfdInstrumentTagName = "mfd-instrument";

export class MfdInstrument extends BaseInstrument {
  connectedCallback(): void {
    super.connectedCallback();
    SimVar.SetSimVarValue("H:ADSAS");
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
  }

  init(): void {
    super.init();
  }

  update(): void {
    super.update();
  }

  onInteractionEvent(eventName: string): void {
    super.onInteractionEvent(eventName);
    console.log(eventName);
  }
}

export function registerMfdInstrument(): void {
  if (!customElements.get(mfdInstrumentTagName)) {
    customElements.define(mfdInstrumentTagName, MfdInstrument);
  }
}

export function createMfdInstrument(): MfdInstrument {
  registerMfdInstrument();

  return document.createElement(mfdInstrumentTagName) as MfdInstrument;
}

declare global {
  interface HTMLElementTagNameMap {
    [mfdInstrumentTagName]: MfdInstrument;
  }
}
