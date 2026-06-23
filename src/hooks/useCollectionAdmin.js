import { useCallback } from "react";
import api from "../services/api";

export default function useCollectionAdmin({ endpoint, refresh }) {
  const createItem = useCallback(
    async (payload) => {
      const { data } = await api.post(endpoint, payload);

      await refresh?.();

      return data;
    },
    [endpoint, refresh],
  );

  const updateItem = useCallback(
    async (itemId, payload) => {
      const { data } = await api.put(`${endpoint}/${itemId}`, payload);

      await refresh?.();

      return data;
    },
    [endpoint, refresh],
  );

  const deleteItem = useCallback(
    async (itemId) => {
      const { data } = await api.delete(`${endpoint}/${itemId}`);

      await refresh?.();

      return data;
    },
    [endpoint, refresh],
  );

  return {
    createItem,
    updateItem,
    deleteItem,
  };
}
