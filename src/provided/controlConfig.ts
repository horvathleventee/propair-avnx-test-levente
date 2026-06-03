import type { SimVarKey, SimVarValueMap } from "./types";

type NumericSimVarKey = {
  [K in SimVarKey]: SimVarValueMap[K] extends number ? K : never;
}[SimVarKey];

type BooleanSimVarKey = {
  [K in SimVarKey]: SimVarValueMap[K] extends boolean ? K : never;
}[SimVarKey];

type SliderSimVarKey = NumericSimVarKey | BooleanSimVarKey;

type SliderDefault<K extends SliderSimVarKey> =
  SimVarValueMap[K] extends boolean ? 0 | 1 : SimVarValueMap[K];

export type SliderControlConfig<K extends SliderSimVarKey = SliderSimVarKey> = {
  kind: "slider";
  key: K;
  min: number;
  max: number;
  default: SliderDefault<K>;
  step: number;
};

export type ControlConfig = SliderControlConfig;

export const controls = [
  {
    kind: "slider",
    key: "A:GENERAL ENG N1:1",
    min: 0,
    max: 110,
    default: 72,
    step: 1
  },
  {
    kind: "slider",
    key: "A:GENERAL ENG N1:2",
    min: 0,
    max: 110,
    default: 74,
    step: 1
  },
  {
    kind: "slider",
    key: "A:FUEL TANK LEFT MAIN QUANTITY",
    min: 0,
    max: 8000,
    default: 6200,
    step: 50
  },
  {
    kind: "slider",
    key: "A:FUEL TANK RIGHT MAIN QUANTITY",
    min: 0,
    max: 8000,
    default: 6100,
    step: 50
  },
  {
    kind: "slider",
    key: "A:FLAPS HANDLE INDEX",
    min: 0,
    max: 3,
    default: 0,
    step: 1
  },
  {
    kind: "slider",
    key: "A:FLAPS ANGLE",
    min: 0,
    max: 35,
    default: 0,
    step: 1
  },
  {
    kind: "slider",
    key: "A:ENG ON FIRE:1",
    min: 0,
    max: 1,
    default: 0,
    step: 1
  },
  {
    kind: "slider",
    key: "A:EXTERNAL POWER ON",
    min: 0,
    max: 1,
    default: 1,
    step: 1
  }
] satisfies ControlConfig[];
