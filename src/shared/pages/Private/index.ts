import { DashboardPage } from "@/modules/dashboard";
import { SalePage, SalePackingPage } from "@/modules/sale";
import { SaleReturnPage } from "@/modules/saleReturn";
import { FundAdjustmentPage } from "@/modules/fundAdjustment";
import { FundPage } from "@/modules/fund";
import { FundTransferPage } from "@/modules/fundTransfer";
import { IncomeExpensePage } from "@/modules/incomeExpense";
import { InventoryAdjustmentPage } from "@/modules/inventoryAdjustment";
import { InventoryPage } from "@/modules/inventory";
import { PurchaseReturnPage, PosPage } from "@/modules/order";
import { PurchasePage } from "@/modules/purchase";
import { CustomerPage, ShipperPage, SupplierPage } from "@/modules/partner";
import { ProductPage, ProductPriceHistoryPage } from "@/modules/product";
import { RolePage } from "@/modules/role";
import { StorePage } from "@/modules/store";
import { AttributePage } from "@/modules/attribute";
import { UserPage } from "@/modules/user";
import ComingSoonPage from "./ComingSoonPage";
import { StoreTransferPage } from "@/modules/storeTransfer";
import { InternalExportPage } from "@/modules/internalExport";
import { DebtAdjustmentPage } from "@/modules/debtAdjustment";
import { VatDebtAdjustmentPage } from "@/modules/vatDebtAdjustment";
import { OperationLogPage } from "@/modules/operationLog";
import { AnalysisPage } from "@/modules/analysis";
import { TransferNotePage } from "@/modules/transferNote";
import { DailyReportPage } from "@/modules/dailyReport";

export const desktopPage = {
  DashboardPage,
  PosPage,
  SalePage,
  SalePackingPage,
  SaleReturnPage,
  ProductPage,
  InventoryPage,
  InventoryAdjustmentPage,
  StoreTransferPage,
  InternalExportPage,
  SupplierPage,
  PurchasePage,
  PurchaseReturnPage,
  CustomerPage,
  IncomeExpensePage,
  FundPage,
  FundAdjustmentPage,
  FundTransferPage,
  ShipperPage,
  ProductPriceHistoryPage,
  StorePage,
  AttributePage,
  UserPage,
  RolePage,
  DebtAdjustmentPage,
  VatDebtAdjustmentPage,
  ComingSoonPage,
  OperationLogPage,
  AnalysisPage,
  TransferNotePage,
  DailyReportPage,
};
