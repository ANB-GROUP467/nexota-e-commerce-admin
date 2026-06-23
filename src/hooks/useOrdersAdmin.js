import { useCallback } from "react";
import api from "../services/api";

export default function useOrdersAdmin({ refresh }) {
  const updateOrder = useCallback(
    async (orderId, payload) => {
      const { data } = await api.patch(`/orders/${orderId}`, payload);

      await refresh?.();

      return data;
    },
    [refresh],
  );

  const updateOrderStatus = useCallback(
    async (orderId, status) => {
      const { data } = await api.patch(`/orders/${orderId}/status`, {
        orderStatus: status,
        status,
      });

      await refresh?.();

      return data;
    },
    [refresh],
  );

  const cancelOrder = useCallback(
    async (orderId) => {
      const { data } = await api.patch(`/orders/${orderId}/cancel`);

      await refresh?.();

      return data;
    },
    [refresh],
  );

  const deleteOrder = useCallback(
    async (orderId) => {
      const { data } = await api.delete(`/orders/${orderId}`);

      await refresh?.();

      return data;
    },
    [refresh],
  );

  return {
    updateOrder,
    updateOrderStatus,
    cancelOrder,
    deleteOrder,
  };
}
