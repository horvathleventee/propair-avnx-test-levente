import {
  registerInstrument,
  unregisterInstrument
} from "./interactionEvents";

export class BaseInstrument extends HTMLElement {
  private initialized = false;
  private animationFrameId: number | null = null;

  connectedCallback(): void {
    registerInstrument(this);
    this.classList.add("screen");

    if (!this.initialized) {
      this.init();
      this.initialized = true;
    }

    this.animationFrameId = window.requestAnimationFrame((time) =>
      this.updateLoop(time)
    );
  }

  disconnectedCallback(): void {
    unregisterInstrument(this);

    if (this.animationFrameId !== null) {
      window.cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }

  init(): void {}

  update(): void {}

  onInteractionEvent(_eventName: string): void {}

  private updateLoop(_time: number): void {
    this.update();
    this.animationFrameId = window.requestAnimationFrame((nextTime) =>
      this.updateLoop(nextTime)
    );
  }
}
