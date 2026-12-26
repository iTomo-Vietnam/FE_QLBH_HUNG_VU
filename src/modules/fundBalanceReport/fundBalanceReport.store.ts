import { apiEndpoint } from "@/shared/constants/apiEndpoint";
import { createBaseReportStore } from "@/shared/base/createBaseReportStore";
import { FundBalanceReport, FundBalanceReportQuery, FundMovement } from "./fundBalanceReport.model";

export const useFundBalanceReportStore = createBaseReportStore<FundBalanceReport, FundMovement, FundBalanceReportQuery>({
  key: "fundBalanceReport",
  apiUrl: apiEndpoint.fundBalanceReport.base,
  permissionModule: "fundReport",
});
