import { createRoot, hydrateRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import { AppProviders } from "@/app/AppProviders";
import { AppRoutes } from "@/app/AppRoutes";
import { createAppQueryClient } from "@/app/queryClient";

import "./index.css";

const queryClient = createAppQueryClient();
const rootElement = document.getElementById("root")!;

const app = (
  <BrowserRouter>
    <AppProviders queryClient={queryClient} dehydratedState={window.__REACT_QUERY_STATE__}>
      <AppRoutes />
    </AppProviders>
  </BrowserRouter>
);

if (rootElement.firstElementChild) {
  hydrateRoot(rootElement, app);
} else {
  createRoot(rootElement).render(app);
}
