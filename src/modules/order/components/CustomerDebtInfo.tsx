import { useQuery } from "@tanstack/react-query";
import React from "react";

import type { Partner } from "@/modules/partner/partner.model";
import { getData } from "@/shared/api/apiClient";
import { apiEndpoint } from "@/shared/constants/apiEndpoint";
import { ApiResponse } from "@/shared/interfaces/api";
import { formatMoney } from "@/shared/utils/number.util";

/** Công nợ của khách tại thời điểm lên đơn / thanh toán. */
export const CustomerDebtInfo: React.FC<{ partnerId?: string | null }> = ({ partnerId }) => {
  const { data, isLoading } = useQuery<ApiResponse<Partner>>({
    queryKey: ["customers", "debt", partnerId],
    queryFn: () => getData<Partner>(`${apiEndpoint.partner.customer}/${partnerId}`),
    enabled: Boolean(partnerId),
    refetchOnMount: "always",
    retry: false,
  });

  if (!partnerId) return null;
  const debt = data?.data ? Number(data.data.currentDebtAmount || 0) : undefined;

  return (
    <div className="mt-2 flex items-center justify-between text-sm">
      <span className="text-gray-500">
        {debt !== undefined && debt < 0 ? "Khách đang dư tiền" : "Nợ hiện tại của khách"}
      </span>
      <b className={debt ? (debt > 0 ? "text-red-600" : "text-green-700") : "text-gray-700"}>
        {isLoading ? "…" : debt === undefined ? "—" : formatMoney(Math.abs(debt)) || "0"}
      </b>
    </div>
  );
};
