import { useCallback } from "react";
import api from "../services/api";

export default function useReviewsAdmin({ refresh }) {
  const deleteReview = useCallback(
    async (reviewId) => {
      const { data } = await api.delete(`/reviews/${reviewId}`);

      await refresh?.();

      return data;
    },
    [refresh],
  );

  return {
    deleteReview,
  };
}
