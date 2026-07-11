import { BaseInstrument } from "./provided/BaseInstrument";
import { SimVar } from "./provided/simulator";

export const mfdInstrumentTagName = "mfd-instrument";

type Page = "PFD" | "CFG" | "ENG" | "CAS" | "OPT";

const weightUnits = ["LBS", "KG"];
const fuelUnits = ["US GAL", "LTR", "LBS"];
const airspeedUnits = ["KNOT", "KMH"];
const flapCommandedAngles = [0, 10, 20, 35];

export class MfdInstrument extends BaseInstrument {
  private activePage: Page = "PFD";
  private weightUnitIndex = 0;
  private fuelUnitIndex = 0;
  private airspeedUnitIndex = 0;
  private contentElement!: HTMLElement;
  private pageLabelsElement!: HTMLElement;

  connectedCallback(): void {
    super.connectedCallback();
    SimVar.SetSimVarValue("H:ADSAS");
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
  }

  init(): void {
    super.init();

    this.contentElement = document.createElement("div");
    this.contentElement.className = "mfd-page-content";

    this.pageLabelsElement = document.createElement("div");
    this.pageLabelsElement.className = "mfd-page-labels";

    this.append(this.contentElement, this.pageLabelsElement);
    this.render();
  }

  update(): void {
    super.update();

    if (
      this.activePage === "ENG" ||
      this.activePage === "CFG" ||
      this.activePage === "CAS"
    ) {
      this.render();
    }
  }

  onInteractionEvent(eventName: string): void {
    super.onInteractionEvent(eventName);

    if (eventName === "H:B1") {
      this.activePage = "PFD";
    }

    if (eventName === "H:B2") {
      this.activePage = "CFG";
    }

    if (eventName === "H:B3") {
      this.activePage = "ENG";
    }

    if (eventName === "H:B4") {
      this.activePage = "CAS";
    }

    if (eventName === "H:B5") {
      this.activePage = "OPT";
    }

    if (this.activePage === "OPT") {
      if (eventName === "H:L1") {
        this.weightUnitIndex = this.nextIndex(this.weightUnitIndex, weightUnits);
      }

      if (eventName === "H:L2") {
        this.fuelUnitIndex = this.nextIndex(this.fuelUnitIndex, fuelUnits);
      }

      if (eventName === "H:R1") {
        this.airspeedUnitIndex = this.nextIndex(
          this.airspeedUnitIndex,
          airspeedUnits
        );
      }
    }

    this.render();
  }

  private render(): void {
    this.contentElement.innerHTML = "";
    this.pageLabelsElement.innerHTML = "";

    if (this.activePage === "OPT") {
      this.renderOptPage();
    } else if (this.activePage === "ENG") {
      this.renderEngPage();
    } else if (this.activePage === "PFD") {
      this.contentElement.textContent = "";
    } else if (this.activePage === "CFG") {
      this.renderCfgPage();
    } else if (this.activePage === "CAS") {
      this.renderCasPage();
    } else {
      this.contentElement.textContent = this.activePage + " not working";
    }

    const pages: Page[] = ["PFD", "CFG", "ENG", "CAS", "OPT"];

    for (const page of pages) {
      const label = document.createElement("span");
      label.textContent = page;

      if (page === this.activePage) {
        label.className = "mfd-page-label-active";
      }

      this.pageLabelsElement.append(label);
    }
  }

  private nextIndex(currentIndex: number, options: string[]): number {
    return (currentIndex + 1) % options.length;
  }

  private renderOptPage(): void {
    const page = document.createElement("div");
    page.className = "opt-page";

    page.append(
      this.createUnitRow(
        "WEIGHT",
        weightUnits,
        this.weightUnitIndex,
        "opt-weight"
      ),
      this.createUnitRow("FUEL QTY", fuelUnits, this.fuelUnitIndex, "opt-fuel"),
      this.createUnitRow(
        "AIRSPEED",
        airspeedUnits,
        this.airspeedUnitIndex,
        "opt-airspeed"
      )
    );

    this.contentElement.append(page);
  }

  private renderEngPage(): void {
    const leftN1 = SimVar.GetSimVarValue("A:GENERAL ENG N1:1");
    const rightN1 = SimVar.GetSimVarValue("A:GENERAL ENG N1:2");
    const leftFuel = SimVar.GetSimVarValue("A:FUEL TANK LEFT MAIN QUANTITY");
    const rightFuel = SimVar.GetSimVarValue("A:FUEL TANK RIGHT MAIN QUANTITY");
    const fuelImbalance = Math.abs(leftFuel - rightFuel) > 500;

    const page = document.createElement("div");
    page.className = "eng-page";

    const gauges = document.createElement("div");
    gauges.className = "eng-gauges";
    gauges.append(
      this.createN1Gauge("LH", leftN1),
      this.createN1Gauge("RH", rightN1)
    );

    const fuelTitle = document.createElement("div");
    fuelTitle.className = "eng-fuel-title";
    fuelTitle.textContent = "FUEL QTY";

    const fuelRow = document.createElement("div");
    fuelRow.className = "eng-fuel-row";
    fuelRow.append(
      this.createFuelTank(leftFuel, fuelImbalance),
      this.createFuelTank(rightFuel, fuelImbalance)
    );

    page.append(gauges, fuelTitle, fuelRow);
    this.contentElement.append(page);
  }

  private renderCfgPage(): void {
    const flapHandleIndex = SimVar.GetSimVarValue("A:FLAPS HANDLE INDEX");
    const actualAngle = SimVar.GetSimVarValue("A:FLAPS ANGLE");
    const commandedAngle = flapCommandedAngles[flapHandleIndex];

    const page = document.createElement("div");
    page.className = "cfg-page";

    page.innerHTML = `
      <div>CFG</div>
      <div>HANDLE: ${flapHandleIndex}</div>
      <div>CMD: ${commandedAngle}°</div>
      <div>ACTUAL: ${Math.round(actualAngle)}°</div>
    `;

    this.contentElement.append(page);
  }

  private renderCasPage(): void {
    const engineFire = SimVar.GetSimVarValue("A:ENG ON FIRE:1");
    const externalPower = SimVar.GetSimVarValue("A:EXTERNAL POWER ON");
    const leftFuel = SimVar.GetSimVarValue("A:FUEL TANK LEFT MAIN QUANTITY");
    const rightFuel = SimVar.GetSimVarValue("A:FUEL TANK RIGHT MAIN QUANTITY");

    const messages = [];

    if (engineFire === 1) {
      messages.push({ severity: "warning", text: "L ENG FIRE" });
    }

    if (Math.abs(leftFuel - rightFuel) > 500) {
      messages.push({ severity: "caution", text: "FUEL IMBALANCE" });
    }

    if (externalPower === true) {
      messages.push({ severity: "advisory", text: "GPU CONNECTED" });
    }

    const page = document.createElement("div");
    page.className = "cas-page";

    for (const message of messages) {
      const row = document.createElement("div");
      row.className = `cas-message cas-${message.severity}`;
      row.textContent = message.text;
      page.append(row);
    }

    this.contentElement.append(page);
  }

  private createN1Gauge(label: string, value: number): HTMLElement {
    const gauge = document.createElement("div");
    gauge.className = "n1-gauge";

    const title = document.createElement("div");
    title.className = "n1-label";
    title.textContent = label;

    const percent = Math.min(Math.max(value, 0), 110);
    const centerX = 80;
    const centerY = 70;
    const pointerLength = 52;
    const startAngle = 145;
    const endAngle = 20;
    const angle = startAngle - (percent / 110) * (startAngle - endAngle);
    const angleRad = (angle * Math.PI) / 180;
    const pointerX = centerX + Math.cos(angleRad) * pointerLength;
    const pointerY = centerY - Math.sin(angleRad) * pointerLength;

    const valueClass = value > 100 ? "n1-value n1-red" : "n1-value";
    const pointerClass =
      value > 100 ? "n1-pointer n1-pointer-red" : "n1-pointer";

    gauge.innerHTML = `
      <svg class="n1-svg" viewBox="0 0 160 130">
        <path
          d="M 30 105 A 60 60 0 1 1 130 105"
          class="n1-arc"
        />
        <line
          x1="${centerX}"
          y1="${centerY}"
          x2="${pointerX}"
          y2="${pointerY}"
          class="${pointerClass}"
        />
        <line
          x1="126"
          y1="47"
          x2="137"
          y2="39"
          class="n1-red-mark"
        />
      </svg>
      <div class="${valueClass}">${Math.round(value)}%</div>
    `;

    gauge.prepend(title);

    return gauge;
  }

  private createFuelTank(quantity: number, isAmber: boolean): HTMLElement {
    const tank = document.createElement("div");
    tank.className = "fuel-tank-block";

    const fillPercent = Math.min(Math.max(quantity / 8000, 0), 1) * 100;
    const fillClass = isAmber ? "fuel-fill fuel-fill-amber" : "fuel-fill";
    const valueClass = isAmber ? "fuel-value fuel-value-amber" : "fuel-value";

    tank.innerHTML = `
      <div class="fuel-tank">
        <div class="${fillClass}" style="height: ${fillPercent}%"></div>
      </div>
      <div class="${valueClass}">${this.formatFuelQuantity(quantity)}</div>
    `;

    return tank;
  }

  private formatFuelQuantity(pounds: number): string {
    const unit = fuelUnits[this.fuelUnitIndex];

    if (unit === "LBS") {
      return `${Math.round(pounds)} LBS`;
    }

    if (unit === "LTR") {
      const liters = (pounds / 6.7) * 3.78541;
      return `${Math.round(liters)} LTR`;
    }

    if (unit === "US GAL") {
      const gallons = pounds / 6.7;
      return `${Math.round(gallons)} US GAL`;
    }

    return `${Math.round(pounds)} LBS`;
  }

  private createUnitRow(
    title: string,
    options: string[],
    activeIndex: number,
    className: string
  ): HTMLElement {
    const row = document.createElement("div");
    row.className = `unit-row ${className}`;

    const titleElement = document.createElement("span");
    titleElement.textContent = title;

    const optionsElement = document.createElement("div");
    optionsElement.className = "unit-options";

    for (let index = 0; index < options.length; index++) {
      const optionElement = document.createElement("span");
      optionElement.textContent = options[index];

      if (index === activeIndex) {
        optionElement.className = "unit-option-active";
      }

      optionsElement.append(optionElement);
    }

    row.append(titleElement, optionsElement);

    return row;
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
