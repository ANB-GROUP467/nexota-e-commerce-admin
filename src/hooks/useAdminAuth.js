import { useCallback, useEffect, useMemo, useState } from "react";
import api, {
  clearAdminSession,
  getAdminToken,
  getAdminUser,
  setAdminSession,
} from "../services/api";

const DEMO_ADMIN = {
  name: "Nexota Admin",
  email: "admin@nexota.local",
  role: "admin",
};

export default function useAdminAuth({ allowDemo = true } = {}) {
  const [user, setUser] = useState(() => {
    return getAdminUser() || (allowDemo ? DEMO_ADMIN : null);
  });

  const [token, setToken] = useState(() => getAdminToken());
  const [loading, setLoading] = useState(false);

  const isAuthenticated = Boolean(token && user);
  const isDemo = !token && Boolean(user);

  const login = useCallback(async ({ email, password }) => {
    setLoading(true);

    try {
      const { data } = await api.post("/auth/login", {
        email,
        password,
      });

      const nextUser = data.user || null;
      const nextToken = data.token || "";

      setAdminSession({
        token: nextToken,
        user: nextUser,
      });

      setUser(nextUser);
      setToken(nextToken);

      return data;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    clearAdminSession();

    setToken("");
    setUser(allowDemo ? DEMO_ADMIN : null);
  }, [allowDemo]);

  useEffect(() => {
    const handleUnauthorized = () => {
      clearAdminSession();
      setToken("");
      setUser(allowDemo ? DEMO_ADMIN : null);
    };

    window.addEventListener("nexota-admin:unauthorized", handleUnauthorized);

    return () => {
      window.removeEventListener(
        "nexota-admin:unauthorized",
        handleUnauthorized,
      );
    };
  }, [allowDemo]);

  return useMemo(
    () => ({
      user,
      token,
      loading,
      isAuthenticated,
      isDemo,
      login,
      logout,
    }),
    [user, token, loading, isAuthenticated, isDemo, login, logout],
  );
}
