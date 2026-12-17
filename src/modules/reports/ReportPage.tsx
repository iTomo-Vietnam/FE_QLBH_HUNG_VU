import { Navigate, useParams } from "react-router-dom";
import { Result } from "antd";
import { FundBalanceReportPage } from "@/modules/fundBalanceReport";
import { InventoryPage } from "@/modules/inventory";
import { PartnerDebtReportPage } from "@/modules/partnerDebtReport";
import { DebtSide } from "@/shared/constants/enum";
import { publicRoutesName, reportMenu } from "@/shared/constants/routerName";
import { useGlobalData } from "@/shared/hooks/useGlobalData";
import { checkPermission } from "@/shared/utils/permission.util";
import { DashboardReportPage } from "./DashboardReportPage";

export function ReportPage() {
  const { section } = useParams();
  const { permissions } = useGlobalData();
  const report = reportMenu.find((entry) => entry.key === section);

  if (!report) return <Navigate to={publicRoutesName.error404} replace />;
  if (!checkPermission(permissions, report.module, "read")) {
    return <Result status="403" title="Bạn chưa có quyền xem báo cáo này" />;
  }

  switch (report.key) {
    case "fund":
      return <FundBalanceReportPage />;
    case "inventory":
      return <InventoryPage />;
    case "receivable":
      return <PartnerDebtReportPage key={report.key} fixedSide={DebtSide.RECEIVABLE} />;
    case "payable":
      return <PartnerDebtReportPage key={report.key} fixedSide={DebtSide.PAYABLE} />;
    default:
      return <DashboardReportPage key={report.key} section={report.key} />;
  }
}
