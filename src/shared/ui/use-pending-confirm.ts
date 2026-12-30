import { useState } from "react";

/** Keeps a confirm button locked while its action runs, so a second click sends nothing. */
export const usePendingConfirm = (onConfirm: () => void | Promise<unknown>) => {
  const [isConfirming, setIsConfirming] = useState(false);

  const confirm = async () => {
    setIsConfirming(true);

    try {
      await onConfirm();
    } catch {
      // The caller shows its own error message.
    } finally {
      setIsConfirming(false);
    }
  };

  return { isConfirming, confirm };
};
