import { useCallback } from "react";
import api from "../services/api";

const isEmpty = (value) => {
  if (value === undefined || value === null) return true;
  if (typeof value === "string" && value.trim() === "") return true;
  if (Array.isArray(value) && value.length === 0) return true;
  return false;
};

const buildFormData = (payload = {}) => {
  const formData = new FormData();

  Object.entries(payload).forEach(([key, value]) => {
    if (isEmpty(value)) return;

    if (key === "imageFiles") {
      value.forEach((file) => {
        formData.append("images", file);
      });
      return;
    }

    if (Array.isArray(value) || typeof value === "object") {
      formData.append(key, JSON.stringify(value));
      return;
    }

    formData.append(key, String(value));
  });

  return formData;
};

const getApiErrorMessage = (error) =>
  error?.response?.data?.message ||
  error?.response?.data?.error ||
  error?.message ||
  "Product request failed";

export default function useProductsAdmin(options = {}) {
  const { refresh } = options;

  const createProduct = useCallback(
    async (payload) => {
      try {
        const body = buildFormData(payload);

        const { data } = await api.post("/products", body, {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        });

        await refresh?.();
        return data;
      } catch (error) {
        throw new Error(getApiErrorMessage(error));
      }
    },
    [refresh],
  );

  const updateProduct = useCallback(
    async (productId, payload) => {
      try {
        const body = buildFormData(payload);

        const { data } = await api.put(`/products/${productId}`, body, {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        });

        await refresh?.();
        return data;
      } catch (error) {
        throw new Error(getApiErrorMessage(error));
      }
    },
    [refresh],
  );

  const deleteProduct = useCallback(
    async (productId) => {
      const { data } = await api.delete(`/products/${productId}`);
      await refresh?.();
      return data;
    },
    [refresh],
  );

  const toggleProductFlag = useCallback(
    async (product, flag) => {
      const productId = product?._id || product?.id;

      if (!productId) {
        throw new Error("Product id missing");
      }

      return updateProduct(productId, {
        [flag]: !Boolean(product?.[flag]),
      });
    },
    [updateProduct],
  );

  return {
    createProduct,
    updateProduct,
    deleteProduct,
    toggleProductFlag,
  };
}
