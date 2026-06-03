import {
  controls as controlConfigs,
  type SliderControlConfig
} from "./controlConfig";
import { createElement } from "./dom";
import { SimVar } from "./simulator";

const controlSyncIntervalMs = 100;

type ControlPanel = {
  element: HTMLElement;
  startSync: () => void;
};

type ControlView = {
  element: HTMLElement;
  sync: () => void;
};

function getControlValue(config: SliderControlConfig): number {
  const value = SimVar.GetSimVarValue(config.key);

  if (typeof value === "boolean") {
    return value ? 1 : 0;
  }

  return Number(value);
}

function setControlValue(config: SliderControlConfig, value: number): number {
  const currentValue = SimVar.GetSimVarValue(config.key);
  const nextValue = typeof currentValue === "boolean" ? value === 1 : value;

  SimVar.SetSimVarValue(config.key, nextValue);

  return getControlValue(config);
}

function createControlHeader(key: string, value: HTMLElement): HTMLLabelElement {
  const title = createElement("span", {
    className: "control-name",
    textContent: key
  });

  return createElement("label", {
    className: "control-header",
    children: [title, value]
  });
}

function createSliderControl(config: SliderControlConfig): ControlView {
  const value = createElement("output", {
    className: "control-value",
    textContent: String(config.default)
  });

  const input = createElement("input", { className: "control-slider" });
  input.type = "range";
  input.min = String(config.min);
  input.max = String(config.max);
  input.step = String(config.step);
  input.value = String(config.default);

  const syncInput = (nextValue: number): void => {
    const formattedValue = String(nextValue);

    if (input.value === formattedValue && value.textContent === formattedValue) {
      return;
    }

    input.value = formattedValue;
    value.value = formattedValue;
    value.textContent = formattedValue;
  };

  const syncFromSimVar = (): void => {
    syncInput(getControlValue(config));
  };

  input.addEventListener("input", () => {
    syncInput(setControlValue(config, Number(input.value)));
  });

  syncInput(setControlValue(config, Number(config.default)));

  const element = createElement("div", {
    className: "control",
    children: [createControlHeader(config.key, value), input]
  });

  return { element, sync: syncFromSimVar };
}

export function createControlPanel(): ControlPanel {
  const controls = controlConfigs.map((config) => createSliderControl(config));

  const element = createElement("aside", {
    className: "controls",
    children: [
      createElement("h2", {
        className: "controls-title",
        textContent: "Controls"
      }),
      ...controls.map((control) => control.element)
    ]
  });

  return {
    element,
    startSync: () => {
      window.setInterval(() => {
        controls.forEach((control) => control.sync());
      }, controlSyncIntervalMs);
    }
  };
}
