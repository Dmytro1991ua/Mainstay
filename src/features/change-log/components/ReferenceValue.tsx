import { Link } from "@tanstack/react-router";

import { UserReference } from "./UserReference";

import type { ReferenceKind } from "../types";

type ReferenceValueProps = { kind: ReferenceKind; id: string };

const LINK_CLASS = "text-accent hover:underline";

export const ReferenceValue = ({ kind, id }: ReferenceValueProps) => {
  switch (kind) {
    case "user":
      return <UserReference id={id} />;
    case "asset":
      return (
        <Link to="/assets/$assetId" params={{ assetId: id }} className={LINK_CLASS}>
          Open asset
        </Link>
      );
    case "task":
      return (
        <Link to="/tasks/$taskId" params={{ taskId: id }} className={LINK_CLASS}>
          Open task
        </Link>
      );
    // Meters have no page of their own; they live on the asset.
    case "meter":
      return (
        <span title={id} className="text-text-3">
          Meter
        </span>
      );
    case "supplier":
      return (
        <span title={id} className="text-text-3">
          Supplier
        </span>
      );
    default: {
      const unhandled: never = kind;
      return unhandled;
    }
  }
};
