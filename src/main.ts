import "./style.css";
import { renderApp } from "./provided/app";

const app = document.querySelector<HTMLDivElement>("#app");

if (!app) {
  throw new Error("App root not found");
}

renderApp(app);
