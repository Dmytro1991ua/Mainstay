import { Pencil, Power, PowerOff, Trash2 } from "lucide-react";

import { cn } from "@/shared/lib/utils";
import { BASE_BTN } from "@/shared/ui/row-actions/config";

import type { Supplier } from "../api/suppliers.api";
import type { LucideIcon } from "lucide-react";

type ActionConfig = {
  title: string;
  icon: LucideIcon;
  onClick: () => void;
  hoverClass: string;
  isDisabled?: boolean;
};

type SupplierRowActionsProps = {
  supplier: Supplier;
  canDelete: boolean;
  onEdit: (supplier: Supplier) => void;
  onDelete: (supplier: Supplier) => void;
  onDeactivate: (supplier: Supplier) => void;
  onReactivate: (supplier: Supplier) => void;
  isUpdatingStatus: boolean;
};

export const SupplierRowActions = ({
  supplier,
  canDelete,
  onEdit,
  onDelete,
  onDeactivate,
  onReactivate,
  isUpdatingStatus,
}: SupplierRowActionsProps) => {
  const actions: ActionConfig[] = [
    supplier.isActive
      ? {
          title: `Deactivate ${supplier.name}`,
          icon: PowerOff,
          onClick: () => onDeactivate(supplier),
          hoverClass: "hover:bg-amber-soft hover:text-amber",
          isDisabled: isUpdatingStatus,
        }
      : {
          title: `Reactivate ${supplier.name}`,
          icon: Power,
          onClick: () => onReactivate(supplier),
          hoverClass: "hover:bg-green-soft hover:text-green",
          isDisabled: isUpdatingStatus,
        },
    {
      title: `Edit ${supplier.name}`,
      icon: Pencil,
      onClick: () => onEdit(supplier),
      hoverClass: "hover:bg-panel-2 hover:text-text",
    },
    ...(canDelete
      ? [
          {
            title: `Delete ${supplier.name}`,
            icon: Trash2,
            onClick: () => onDelete(supplier),
            hoverClass: "hover:bg-red-soft hover:text-red",
          } satisfies ActionConfig,
        ]
      : []),
  ];

  return (
    <div className="flex items-center justify-end gap-1">
      {actions.map(({ title, icon: Icon, onClick, hoverClass, isDisabled }) => (
        <button
          key={title}
          type="button"
          title={title}
          disabled={isDisabled}
          onClick={(e) => {
            e.stopPropagation();
            onClick();
          }}
          className={cn(BASE_BTN, hoverClass, "disabled:pointer-events-none disabled:opacity-50")}
        >
          <Icon className="size-3.5" />
          <span className="sr-only">{title}</span>
        </button>
      ))}
    </div>
  );
};
