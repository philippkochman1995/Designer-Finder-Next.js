import { useState } from "react";
import { BrowserRouter } from "react-router-dom";

import { AppProviders } from "@/app/AppProviders";
import { AppRoutes } from "@/app/AppRoutes";
import { createAppQueryClient } from "@/app/queryClient";

export default function App() {
  const [queryClient] = useState(() => createAppQueryClient());

  return (
    <BrowserRouter>
      <AppProviders queryClient={queryClient}>
        <AppRoutes />
      </AppProviders>
    </BrowserRouter>
  );
}
