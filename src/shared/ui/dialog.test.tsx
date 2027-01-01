import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { ConfirmDialog } from "./dialog";

const createDeferred = () => {
  let resolve = () => {};
  let reject: (reason: Error) => void = () => {};
  const promise = new Promise<void>((onResolve, onReject) => {
    resolve = onResolve;
    reject = onReject;
  });

  return { promise, resolve: () => resolve(), reject: (reason: Error) => reject(reason) };
};

const renderDialog = () => {
  const { promise, resolve, reject } = createDeferred();
  const onConfirm = vi.fn(() => promise);
  render(<ConfirmDialog open title="Delete task?" onConfirm={onConfirm} onClose={vi.fn()} />);

  return { onConfirm, resolve, reject, button: screen.getByRole("button", { name: "Confirm" }) };
};

describe("ConfirmDialog", () => {
  it("sends the action once when the button is clicked twice", async () => {
    const { onConfirm, resolve, button } = renderDialog();

    fireEvent.click(button);
    fireEvent.click(button);
    expect(onConfirm).toHaveBeenCalledOnce();

    await act(async () => resolve());
    expect(button).toBeEnabled();
  });

  it("can be tried again after a failure", async () => {
    const { onConfirm, reject, button } = renderDialog();

    fireEvent.click(button);
    await act(async () => reject(new Error("refused")));
    fireEvent.click(button);

    expect(onConfirm).toHaveBeenCalledTimes(2);
  });
});
