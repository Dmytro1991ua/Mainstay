import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import { FormSheet, FormSheetFooter } from "./sheet";

it("saves once when the save button is clicked twice in a row", () => {
  const onSave = vi.fn(() => new Promise<void>(() => {}));
  render(
    <FormSheet
      open
      title="Raise reorder"
      onClose={vi.fn()}
      // The request has not reported itself as running yet when the second click lands.
      footer={<FormSheetFooter onSave={onSave} isSaving={false} saveLabel="Save" />}
    >
      content
    </FormSheet>,
  );
  const button = screen.getByRole("button", { name: "Save" });

  fireEvent.click(button);
  fireEvent.click(button);

  expect(onSave).toHaveBeenCalledOnce();
});
