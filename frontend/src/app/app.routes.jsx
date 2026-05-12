import {
  createBrowserRouter,
} from "react-router-dom"

import Login from "../pages/Login";

import Chatpage from "../pages/Chatpage";

import ProtectedLayout from "../layout/ProtectedLayout";

export const router =
  createBrowserRouter([
    {
      path: "/login",

      element: <Login />,
    },

    {
      element: <ProtectedLayout />,

      children: [
        {
          path: "/",

          element: <Chatpage />,
        },
      ],
    },
  ]);