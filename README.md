# Avionics Development Test

## Goal

Create a browser-based **Multi-Function Display (MFD)** for an aircraft.

Read the whole task before starting the implementation.

Think in systems and interacting components during your work.

The goal of this test is to evaluate how you structure interactive software, how you handle dynamic pages, and how clearly you organize simulator data, display state, derived indications, and user interaction.

---

## Setup

Use the provided project environment.

Run the project using the provided commands:

```bash
npm install
npm run dev
```

Do not replace the provided framework, build setup, or simulator interface unless explicitly necessary. If you make structural changes, document them.

---

## General Display Layout

The MFD should resemble the provided reference screens.

The display consists of:

- A black central screen area
- Grey bezel area around the screen
- Left-side bezel keys
- Right-side bezel keys
- Bottom-row bezel keys
- Page labels along the bottom of the screen

The bottom page labels should include:

```txt
PFD   CFG   ENG   CAS   OPT
```

The active page label should be shown in **cyan**.

Inactive page labels should be white.

### Reference Screens

Use these images as visual references for layout and behavior:

![CFG reference](docs/reference/CFG.png)

![ENG reference](docs/reference/ENG.png)

![CAS reference](docs/reference/CAS.png)

![OPT reference](docs/reference/OPT.png)

---

## Bezel Keys

Bezel keys are dynamic buttons. These buttons send interaction events.

Their labels and actions may change depending on the active page.

Requirements:

- Bottom bezel keys are used for page navigation.
- Side bezel keys may be used for page-specific actions.
- A bezel key may be visible but have no active function.
- A bezel key may have no label.
- Disabled or inactive keys must not perform an action.

---

## Pagination

Implement the following pages:

1. PFD (Empty)
2. CFG
3. ENG
4. CAS
5. OPT

Page navigation is done through the bottom bezel row.

The `PFD` page should be placeholder-level for now.

The required pages for this task are:

- CFG
- ENG
- CAS
- OPT

---

## Provided Simulator

A mocked simulator interface will be provided.

Use the provided simulator as the source of aircraft data.

Do not rewrite the simulator.

You may add an integration layer around it if needed, but the simulator should remain separate from display components.

### Available Interfaces

The simulator is exposed through `SimVar` from `src/provided/simulator.ts`.

Use the typed import when possible:

```ts
import { SimVar } from "./provided/simulator";
```

The same API is also available on `window` for debug purposes:

```ts
window.SimVar.GetSimVarValue(key);
```

#### Reading Simulator Values

Read simulator data with:

```ts
SimVar.GetSimVarValue(key)
```

Available simulator variables:

| Key | Type | Meaning |
|---|---|---|
| `A:GENERAL ENG N1:1` | `number` | Left engine N1 percent |
| `A:GENERAL ENG N1:2` | `number` | Right engine N1 percent |
| `A:FUEL TANK LEFT MAIN QUANTITY` | `number` | Left fuel tank quantity in pounds |
| `A:FUEL TANK RIGHT MAIN QUANTITY` | `number` | Right fuel tank quantity in pounds |
| `A:FUELSYSTEM TANK QUANTITY:1` | `number` | Left fuel tank quantity in pounds |
| `A:FUELSYSTEM TANK QUANTITY:2` | `number` | Right fuel tank quantity in pounds |
| `A:FLAPS HANDLE INDEX` | `0 \| 1 \| 2 \| 3` | Selected flap handle position |
| `A:FLAPS ANGLE` | `number` | Actual flap angle in degrees |
| `A:ENG ON FIRE:1` | `0 \| 1` | Left engine fire sensor state |
| `A:EXTERNAL POWER ON` | `boolean` | External power connection state |

#### Writing Simulator Values

Simulator variables can be changed for testing with:

```ts
SimVar.SetSimVarValue(key, value)
```

The value must match the type listed above. Unknown keys throw an error.

#### Interaction Events

Interaction events can be dispatched with an `H:` key:

```ts
SimVar.SetSimVarValue("H:EVENT_NAME")
```

These events are delivered to registered instruments through their
`onInteractionEvent(eventName)` handler.

---

## Required Pages

### 1. CFG Page

![CFG page reference](docs/reference/CFG.png)

The `CFG` page shows flap configuration.

The pilot monitors:

- Selected flap handle position
- Commanded flap angle
- Actual flap angle

The display should include:

- A flap scale
- A pointer indicating the **actual flap angle**
- A numeric actual flap angle display
- A triangle marker indicating the **selected commanded flap angle**

The selected flap handle position is discrete.

The flap handle positions and commanded flap angles are:

| Handle position | Commanded flap angle |
|---:|---:|
| `0` | `0°` |
| `1` | `10°` |
| `2` | `20°` |
| `3` | `35°` |

Expected behavior:

- When a new flap handle position is selected, the commanded flap angle changes.
- The triangle marker should move to the commanded angle.
- The actual flap pointer should rotate according to the actual flap angle from simulator data.
- The numeric flap display should show the actual flap angle.
- Normal flap indication should be green.
- If the commanded position was not reached within 10 seconds, the flap indication is displayed in amber.

---

### 2. ENG Page

![ENG page reference](docs/reference/ENG.png)

The `ENG` page shows left-hand and right-hand engine N1 and fuel quantity information.

#### Engine N1

Each engine N1 indicator should show N1 percent from:

```txt
0% to 110%
```

The N1 indicator should include:

- A visual pointer and arc
- Grey sweep area from 0% to pointer
- A numeric N1 value
- A red marking on the scale at `100%`

Expected behavior:

- Up to and including `100%`, N1 is displayed normally.
- Above `100%`, the N1 pointer and numeric value change to red.
- The display should clearly distinguish left-hand and right-hand engines.

#### Fuel Quantity

Fuel quantity should be shown separately for the left and right tanks.

Each fuel quantity indicator should include:

- A rectangular tank/fill indication
- A numeric value
- A unit label

Maximum fuel per tank:

```txt
8000 lbs
```

Expected behavior:

- A full tank corresponds to `8000 lbs`.
- The filling rectangle should visually represent the current quantity.
- If the difference between left and right fuel quantity is greater than `500 lbs`, the fuel numeric value, unit indication and filling rectangle change to amber.

---

### 3. CAS Page

![CAS page reference](docs/reference/CAS.png)

The `CAS` page shows Crew Alerting System messages.

Messages have three severities:

| Severity | Color |
|---|---|
| Warning | Red |
| Caution | Amber |
| Advisory | White |

Messages must be ordered by severity:

1. Warning
2. Caution
3. Advisory

Required CAS messages:

| Severity | Message | Trigger |
|---|---|---|
| Warning | `L ENG FIRE` | `A:ENG ON FIRE:1` is `1` |
| Caution | `FLAPS FAIL` | Commanded flap angle is not reached within 10 seconds |
| Caution | `FUEL IMBALANCE` | Left/right fuel quantity differs by more than `500 lbs` |
| Advisory | `GPU CONNECTED` | `A:EXTERNAL POWER ON` is `true` |

#### CAS Flashing

Unacknowledged messages must flash at **1 Hz**.

The flashing behavior should alternate between:

- Normal foreground/background colors
- Inverted foreground/background colors

Acknowledged messages should remain visible in normal style and should not flash.

#### CAS Acknowledgement

CAS messages are acknowledged using the **L1 bezel key** on the CAS page.

Expected behavior:

- The L1 bezel label should show `ACK` only when at least one active message is unacknowledged.
- If there are no unacknowledged active messages, the L1 key should be inoperative and the `ACK` label should not be shown.
- Pressing `ACK` should acknowledge currently active messages.
- Acknowledged messages should remain visible as long as they remain active.
- New or reactivated messages should require acknowledgement again.

---

### 4. OPT Page

![OPT page reference](docs/reference/OPT.png)

The `OPT` page allows the pilot to change display units.

The page should resemble the reference layout, with grouped unit rows.

Required unit options:

#### Weight unit

```txt
LBS / KG
```

#### Fuel quantity unit

```txt
US GAL / LTR / LBS
```

#### Airspeed unit

```txt
KNOT / KMH
```

Expected behavior:

- The currently selected unit should be highlighted in cyan.
- Non-selected units should be white.
- Pressing the corresponding bezel key should step the selected unit one option to the right.
- Unit selection should wrap around.

## Performance

The display should be implemented with reasonable attention to runtime performance.

The simulator values may update frequently, and the UI should remain responsive while values are changing.

Avoid unnecessary work during updates.

You do not need to over-optimize the solution, but obvious inefficient rendering patterns should be avoided.