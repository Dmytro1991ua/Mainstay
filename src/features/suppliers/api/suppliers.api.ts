import { axiosInstance } from "@/shared/lib/api-client";
import type { components } from "@/shared/types/api-generated";

export type Supplier = components["schemas"]["Supplier"];
export type CreateSupplierInput = components["schemas"]["CreateSupplierInput"];
export type UpdateSupplierInput = components["schemas"]["UpdateSupplierInput"];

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

export const createSupplier = async (data: CreateSupplierInput) => {
  const res = await axiosInstance.post<components["schemas"]["SupplierResponse"]>(
    "/suppliers",
    data,
  );

  return res.data.data;
};

export const updateSupplier = async (id: string, data: UpdateSupplierInput) => {
  const res = await axiosInstance.patch<components["schemas"]["SupplierResponse"]>(
    `/suppliers/${id}`,
    data,
  );

  return res.data.data;
};

export const deleteSupplier = async (id: string) => {
  await axiosInstance.delete(`/suppliers/${id}`);
};
