import React, {
  useEffect,
  useState,
} from "react";
import { RouterProvider } from "react-router";
import { Provider } from "react-redux";
import { store } from "./app.store";
import { router } from "./app.routes";
import "./App.css";

const App = () => {
  const [theme, setTheme] = useState(() => {
    return (
      localStorage.getItem(
        "nova-theme",
      ) || "dark"
    );
  });

  useEffect(() => {
    document.documentElement.dataset.theme =
      theme;

    localStorage.setItem(
      "nova-theme",
      theme,
    );
  }, [theme]);

  return (
    <Provider store={store}>
      <div
        className={
          theme === "dark"
            ? "nova-dark"
            : "nova-light"
        }
      >
        <RouterProvider
          router={router}
        />
      </div>
    </Provider>
  );
};

export default App;