import { ReferenceValue } from "./ReferenceValue";

import type { ChangeValue } from "../types";

export const ChangeValueView = ({ value }: { value: ChangeValue }) =>
  value.type === "reference" ? (
    <ReferenceValue kind={value.kind} id={value.id} />
  ) : (
    <span>{value.text}</span>
  );
