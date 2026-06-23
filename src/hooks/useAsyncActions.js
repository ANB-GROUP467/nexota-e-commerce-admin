import { useCallback, useState } from "react";

export default function useAsyncAction() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const run = useCallback(async (callback, successMessage = "") => {
    setLoading(true);
    setError("");
    setMessage("");

    try {
      const result = await callback();

      if (successMessage) {
        setMessage(successMessage);
      }

      return result;
    } catch (err) {
      const nextError =
        err?.response?.data?.message || err?.message || "Something went wrong";

      setError(nextError);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const reset = useCallback(() => {
    setError("");
    setMessage("");
  }, []);

  return {
    loading,
    error,
    message,
    run,
    reset,
  };
}
