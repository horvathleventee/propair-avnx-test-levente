type InteractionEventTarget = {
  onInteractionEvent: (eventName: string) => void;
};

const instruments = new Set<InteractionEventTarget>();

export function registerInstrument(instrument: InteractionEventTarget): void {
  instruments.add(instrument);
}

export function unregisterInstrument(instrument: InteractionEventTarget): void {
  instruments.delete(instrument);
}

export function dispatchInteractionEvent(eventName: string): void {
  instruments.forEach((instrument) => {
    instrument.onInteractionEvent(eventName);
  });
}
