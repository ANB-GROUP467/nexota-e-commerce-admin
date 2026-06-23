import { useCallback, useEffect, useMemo, useState } from "react";
import api from "../services/api";

const ENDPOINTS = {
  products: {
    url: "/products?limit=1000",
    keys: ["products", "data"],
  },
  orders: {
    url: "/orders",
    keys: ["orders", "data"],
  },
  categories: {
    url: "/categories",
    keys: ["categories", "data"],
  },
  brands: {
    url: "/brands",
    keys: ["brands", "data"],
  },
  reviews: {
    url: "/reviews",
    keys: ["reviews", "data"],
  },
  subCategories: {
    url: "/subcategories",
    keys: [
      "subCategories",
      "subcategories",
      "sub_categories",
      "subCategory",
      "data",
    ],
  },
};

const getListFromResponse = (response, keys = []) => {
  if (Array.isArray(response)) return response;

  for (const key of keys) {
    const value = response?.[key];

    if (Array.isArray(value)) return value;

    if (value && typeof value === "object") {
      if (Array.isArray(value.data)) return value.data;
      if (Array.isArray(value.docs)) return value.docs;
      if (Array.isArray(value.items)) return value.items;
      if (Array.isArray(value.results)) return value.results;
    }
  }

  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.docs)) return response.docs;
  if (Array.isArray(response?.items)) return response.items;
  if (Array.isArray(response?.results)) return response.results;

  return [];
};

export default function useAdminData({ enabled = true } = {}) {
  const [state, setState] = useState({
    loading: true,
    refreshing: false,
    products: [],
    orders: [],
    categories: [],
    subCategories: [],
    brands: [],
    reviews: [],
    errors: {},
  });

  const fetchResource = useCallback(async (key, config) => {
    try {
      const { data } = await api.get(config.url);
      const list = getListFromResponse(data, config.keys);

      if (key === "subCategories") {
        console.log("Admin SubCategories API:", data);
        console.log("Admin SubCategories Count:", list.length);
      }

      return {
        key,
        data: list,
        error: "",
      };
    } catch (err) {
      return {
        key,
        data: [],
        error:
          err?.response?.data?.message || err?.message || `${key} fetch failed`,
      };
    }
  }, []);

  const load = useCallback(
    async ({ silent = false } = {}) => {
      if (!enabled) return;

      setState((prev) => ({
        ...prev,
        loading: silent ? prev.loading : true,
        refreshing: silent,
      }));

      const results = await Promise.all(
        Object.entries(ENDPOINTS).map(([key, config]) =>
          fetchResource(key, config),
        ),
      );

      setState((prev) => {
        const next = {
          ...prev,
          loading: false,
          refreshing: false,
          errors: {},
        };

        results.forEach((result) => {
          next[result.key] = result.data;

          if (result.error) {
            next.errors[result.key] = result.error;
          }
        });

        return next;
      });
    },
    [enabled, fetchResource],
  );

  useEffect(() => {
    load();
  }, [load]);

  const refresh = useCallback(() => {
    return load({ silent: true });
  }, [load]);

  return useMemo(
    () => ({
      ...state,
      refresh,
    }),
    [state, refresh],
  );
}
