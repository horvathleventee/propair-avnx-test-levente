export type SimVarKey =
  | "A:GENERAL ENG N1:1"
  | "A:GENERAL ENG N1:2"
  | "A:FUEL TANK LEFT MAIN QUANTITY"
  | "A:FUEL TANK RIGHT MAIN QUANTITY"
  | "A:FUELSYSTEM TANK QUANTITY:1"
  | "A:FUELSYSTEM TANK QUANTITY:2"
  | "A:FLAPS HANDLE INDEX"
  | "A:FLAPS ANGLE"
  | "A:ENG ON FIRE:1"
  | "A:EXTERNAL POWER ON";

export type InteractionEventKey = `H:${string}`;

export type SimVarValueMap = {
  "A:GENERAL ENG N1:1": number;
  "A:GENERAL ENG N1:2": number;

  "A:FUEL TANK LEFT MAIN QUANTITY": number;
  "A:FUEL TANK RIGHT MAIN QUANTITY": number;

  "A:FUELSYSTEM TANK QUANTITY:1": number;
  "A:FUELSYSTEM TANK QUANTITY:2": number;

  "A:FLAPS HANDLE INDEX": 0 | 1 | 2 | 3;
  "A:FLAPS ANGLE": number;

  "A:ENG ON FIRE:1": 0 | 1;

  "A:EXTERNAL POWER ON": boolean;
};

export type SimVarSnapshot = {
  [K in SimVarKey]: SimVarValueMap[K];
};
