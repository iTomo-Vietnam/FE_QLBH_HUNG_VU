import { Link, Navigate, useParams } from "react-router-dom";
import { Result } from "antd";
import { FundBalanceReportPage } from "@/modules/fundBalanceReport";
import { InventoryPage } from "@/modules/inventory";
import { PartnerDebtReportPage } from "@/modules/partnerDebtReport";
import { DebtSide } from "@/shared/constants/enum";
import { privateRoutesName, publicRoutesName, reportMenu } from "@/shared/constants/routerName";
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

  const content = (() => {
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
  })();

  const availableReports = reportMenu.filter((item) =>
    checkPermission(permissions, item.module, "read"),
  );

  return (
    <div className="flex min-h-full w-full items-start gap-4">
      <aside className="sticky top-0 h-fit min-h-[calc(100vh-80px)] w-60 shrink-0 overflow-hidden rounded-lg bg-white shadow-sm">
        <div className="flex h-14 items-center border-b border-slate-100 px-4 text-sm font-semibold text-slate-800">
          Báo cáo
        </div>
        <nav className="space-y-1 p-2">
          {availableReports.map((item) => (
            <Link
              key={item.key}
              to={`${privateRoutesName.report.base}/${item.key}`}
              className={`block rounded-md px-3 py-2 text-sm transition hover:text-primary ${
                report.key === item.key
                  ? "bg-primary/5 font-medium text-primary"
                  : "text-slate-700 hover:bg-slate-50"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </aside>
      <main className="min-w-0 flex-1">{content}</main>
    </div>
  );
}
