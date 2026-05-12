import React, {
  useEffect,
  useState,
} from "react";

import {
  Navigate,
  Outlet,
} from "react-router";

import { useDispatch, useSelector } from "react-redux";

import {getMe} from "../services/auth.api";

import {
  setUser, 
  logoutUser
} from "../features/chats/state/auth.slice";

const ProtectedLayout = () => {
  const dispatch = useDispatch();

  const { user, loading } = useSelector(
    (state) => state.auth
  );

  const [checking, setChecking] =
    useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  async function checkAuth() {
    try {
      const data = await getMe();

      dispatch(setUser(data));
    } catch (error) {
      dispatch(logoutUser());
    } finally {
      setChecking(false);
    }
  }

  if (checking || loading) {
    return (
      <div className="h-screen flex items-center justify-center">
        Loading...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  return <Outlet />;
};

export default ProtectedLayout;