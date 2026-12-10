import { createRoot, hydrateRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.tsx";
import "./index.css";

const root = document.getElementById("root")!;
const app = <BrowserRouter><App /></BrowserRouter>;
if (import.meta.env.DEV) createRoot(root).render(app);
else hydrateRoot(root, app);
