import { axiosInstance } from "@/shared/lib/api-client";
import type { components } from "@/shared/types/api-generated";

export type Supplier = components["schemas"]["Supplier"];

export type SupplierListParams = {
  page?: number;
  limit?: number;
  sortBy?: "name" | "createdAt";
  sortOrder?: "asc" | "desc";
  search?: string;
  isActive?: boolean;
};

export const fetchSuppliers = async (params: SupplierListParams) => {
  const res = await axiosInstance.get<components["schemas"]["SupplierListResponse"]>("/suppliers", {
    params,
  });

  return res.data;
};
