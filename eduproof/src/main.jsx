import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";

import { ViolationProvider } from "./context/ViolationContext";

ReactDOM.createRoot(document.getElementById("root")).render(
  
    <ViolationProvider>
      <App />
    </ViolationProvider>
  
);