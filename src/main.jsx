import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

// Redux setup for global state handling
import { Provider } from "react-redux";
import { store } from "./store/store.js";

// We inject the store into axios so we can handle 401s and loading 
// states globally without being inside a React component.
import { injectStore } from "./components/utils/axiosInstance.js";

// Legacy context or simple state that doesn't need Redux
import { AuthProvider } from "./context/AuthContext.jsx";
import { ThemeProvider } from "./context/ThemeContext.jsx";

import App from "./App.jsx";
import { AppToaster } from "./components/common/AppToaster.jsx";
import { warmBackend } from "./utils/warmBackend.js";

import "./index.css";

injectStore(store);

// The API sleeps when idle. Wake it while the page paints, so the first real
// request does not wait for a cold start.
warmBackend();
createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <Provider store={store}>
      <AuthProvider>
        <ThemeProvider>
          <App />
          <AppToaster />
        </ThemeProvider>
      </AuthProvider>
    </Provider>
  </BrowserRouter>,
);

