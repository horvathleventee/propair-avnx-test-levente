import { dispatchInteractionEvent } from "./interactionEvents";
import type {
  InteractionEventKey,
  SimVarKey,
  SimVarSnapshot,
  SimVarValueMap
} from "./types";

export type SimVarApi = {
  GetSimVarValue<K extends SimVarKey>(key: K): SimVarValueMap[K];
  SetSimVarValue(key: InteractionEventKey): void;
  SetSimVarValue<K extends SimVarKey>(
    key: K,
    value: SimVarValueMap[K]
  ): void;
  SetSimVarValue(key: SimVarKey, value: SimVarValueMap[SimVarKey]): void;
};

function isInteractionEventKey(key: string): key is InteractionEventKey {
  return key.startsWith("H:");
}

class MockSimVar implements SimVarApi {
  private values: SimVarSnapshot = {
    "A:GENERAL ENG N1:1": 72,
    "A:GENERAL ENG N1:2": 74,

    "A:FUEL TANK LEFT MAIN QUANTITY": 6200,
    "A:FUEL TANK RIGHT MAIN QUANTITY": 6100,

    "A:FUELSYSTEM TANK QUANTITY:1": 6200,
    "A:FUELSYSTEM TANK QUANTITY:2": 6100,

    "A:FLAPS HANDLE INDEX": 0,
    "A:FLAPS ANGLE": 0,

    "A:ENG ON FIRE:1": 0,

    "A:EXTERNAL POWER ON": true
  };

  GetSimVarValue<K extends SimVarKey>(key: K): SimVarValueMap[K] {
    return this.values[key];
  }

  SetSimVarValue(key: InteractionEventKey): void;
  SetSimVarValue<K extends SimVarKey>(key: K, value: SimVarValueMap[K]): void;
  SetSimVarValue(key: SimVarKey, value: SimVarValueMap[SimVarKey]): void;
  SetSimVarValue(
    key: SimVarKey | InteractionEventKey,
    value?: SimVarValueMap[SimVarKey]
  ): void {
    if (isInteractionEventKey(key)) {
      dispatchInteractionEvent(key);
      return;
    }

    if (!(key in this.values)) {
      throw new Error(`Unknown SimVar: ${key}`);
    }

    const values = this.values as Record<SimVarKey, SimVarValueMap[SimVarKey]>;

    values[key as SimVarKey] = value as SimVarValueMap[SimVarKey];
  }
}

export const SimVar: SimVarApi = new MockSimVar();

window.SimVar = SimVar;
declare global {
  interface Window {
    SimVar: SimVarApi;
  }
}
