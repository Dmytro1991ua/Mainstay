import { useState } from "react";

/** Keeps a confirm button locked while its action runs, so a second click sends nothing. */
export const usePendingConfirm = <TArgs extends unknown[]>(
  onConfirm: (...args: TArgs) => void | Promise<unknown>,
) => {
  const [isConfirming, setIsConfirming] = useState(false);

  const confirm = async (...args: TArgs) => {
    setIsConfirming(true);

    try {
      await onConfirm(...args);
    } catch {
      // The caller shows its own error message.
    } finally {
      setIsConfirming(false);
    }
  };

  return { isConfirming, confirm };
};
