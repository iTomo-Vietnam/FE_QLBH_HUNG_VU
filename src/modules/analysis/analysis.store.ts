import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getData } from "@/shared/api/apiClient";
import { apiEndpoint } from "@/shared/constants/apiEndpoint";
import { ApiResponse } from "@/shared/interfaces/api";
import {
  AnalysisQuery,
  AnalysisRange,
  AnalysisPageData,
  AnalysisTopRow,
  AnalysisBranchRow,
  ProductReportMetric,
  InventoryReportMetric,
  CustomerOverviewMetric,
  CustomerOverviewByTime,
  AnalysisTopData,
  GenericAnalysisData,
  SaleBusinessIndicatorData,
  SaleOverviewMetricsData,
  SaleProfitCostStructureData,
  SaleProfitEffectivenessData,
  SaleProfitMetricsData,
} from "./analysis.model";

const unwrap = <T,>(response: ApiResponse<T>): T => response.data as T;

const useAnalysisRequestStore = <T>(key: string, endpoint: string, query: AnalysisQuery) => {
  const request = useQuery<T>({
    queryKey: ["analysis", key, query],
    queryFn: () => getData<T>(endpoint, query).then(unwrap),
    placeholderData: keepPreviousData,
    enabled: Boolean(query.period),
  });

  return {
    ...request,
    data: request.data,
    loading: request.isLoading || request.isFetching,
    fetching: request.isFetching,
  };
};

export const useAnalysisSaleOverviewMetricsStore = (query: AnalysisQuery) =>
  useAnalysisRequestStore<SaleOverviewMetricsData>("sale-overview-metrics", apiEndpoint.analysis.sale.overview.metrics, query);

export const useAnalysisSaleBusinessIndicatorStore = (query: AnalysisQuery) =>
  useAnalysisRequestStore<SaleBusinessIndicatorData>("sale-business-indicator", apiEndpoint.analysis.sale.overview.businessIndicator, query);

export const useAnalysisSaleTopStoresStore = (query: AnalysisQuery) =>
  useAnalysisRequestStore<AnalysisPageData<AnalysisBranchRow>>("sale-top-stores", apiEndpoint.analysis.sale.overview.topStores, query);

export const useAnalysisSaleTopProductGroupsStore = (query: AnalysisQuery) =>
  useAnalysisRequestStore<AnalysisTopData>("sale-top-product-groups", apiEndpoint.analysis.sale.overview.topProductGroups, query);

export const useAnalysisSaleTopProductsStore = (query: AnalysisQuery) =>
  useAnalysisRequestStore<AnalysisTopData>("sale-top-products", apiEndpoint.analysis.sale.overview.topProducts, query);

export const useAnalysisSaleTopCustomerGroupsStore = (query: AnalysisQuery) =>
  useAnalysisRequestStore<AnalysisTopData>("sale-top-customer-groups", apiEndpoint.analysis.sale.overview.topCustomerGroups, query);

export const useAnalysisSaleProfitMetricsStore = (query: AnalysisQuery) =>
  useAnalysisRequestStore<SaleProfitMetricsData>("sale-profit-metrics", apiEndpoint.analysis.sale.profit.metrics, query);

export const useAnalysisSaleProfitCostStructureStore = (query: AnalysisQuery) =>
  useAnalysisRequestStore<SaleProfitCostStructureData>("sale-profit-cost-structure", apiEndpoint.analysis.sale.profit.costStructure, query);

export const useAnalysisSaleProfitEffectivenessStore = (query: AnalysisQuery) =>
  useAnalysisRequestStore<SaleProfitEffectivenessData>("sale-profit-effectiveness", apiEndpoint.analysis.sale.profit.effectiveness, query);

export const useAnalysisProductOverviewStore = (query: AnalysisQuery) =>
  useAnalysisRequestStore<GenericAnalysisData>("product-overview", apiEndpoint.analysis.productOverview, query);

export const useAnalysisProductInventoryStore = (query: AnalysisQuery) =>
  useAnalysisRequestStore<GenericAnalysisData>("product-inventory", apiEndpoint.analysis.productInventory, query);

export const useAnalysisProductClassificationStore = (query: AnalysisQuery) =>
  useAnalysisRequestStore<GenericAnalysisData>("product-classification", apiEndpoint.analysis.productClassification, query);

export const useAnalysisCustomerOverviewStore = (query: AnalysisQuery) =>
  useAnalysisRequestStore<GenericAnalysisData>("customer-overview", apiEndpoint.analysis.customerOverview, query);

export const useAnalysisCustomerClassificationStore = (query: AnalysisQuery) =>
  useAnalysisRequestStore<GenericAnalysisData>("customer-classification", apiEndpoint.analysis.customerClassification, query);

export const useAnalysisReceivableStore = (query: AnalysisQuery) =>
  useAnalysisRequestStore<GenericAnalysisData>("receivable", apiEndpoint.analysis.receivable, query);

export const useAnalysisProductOverviewMetricsStore = (query: AnalysisQuery) =>
  useAnalysisRequestStore<{ range: AnalysisRange; metrics: ProductReportMetric }>("product-overview-metrics", apiEndpoint.analysis.product.overview.metrics, query);

export const useAnalysisProductOverviewTopProductsStore = (query: AnalysisQuery) =>
  useAnalysisRequestStore<AnalysisPageData<AnalysisTopRow>>("product-overview-top-products", apiEndpoint.analysis.product.overview.topProducts, query);

export const useAnalysisProductOverviewTopGroupsStore = (query: AnalysisQuery) =>
  useAnalysisRequestStore<AnalysisPageData<AnalysisTopRow>>("product-overview-top-groups", apiEndpoint.analysis.product.overview.topGroup, query);

export const useAnalysisProductInventoryMetricsStore = (query: AnalysisQuery) =>
  useAnalysisRequestStore<{ metrics: InventoryReportMetric }>("product-inventory-metrics", apiEndpoint.analysis.product.inventory.metrics, query);

export const useAnalysisProductInventoryTopProductsStore = (query: AnalysisQuery) =>
  useAnalysisRequestStore<AnalysisPageData<Record<string, unknown>>>("product-inventory-top-products", apiEndpoint.analysis.product.inventory.topProducts, query);

export const useAnalysisProductInventoryTopGroupsStore = (query: AnalysisQuery) =>
  useAnalysisRequestStore<AnalysisPageData<Record<string, unknown>>>("product-inventory-top-groups", apiEndpoint.analysis.product.inventory.topGroup, query);

export const useAnalysisCustomerOverviewMetricsStore = (query: AnalysisQuery) =>
  useAnalysisRequestStore<{ metrics: CustomerOverviewMetric }>("customer-overview-metrics", apiEndpoint.analysis.customer.overview.metrics, query);

export const useAnalysisCustomerOverviewFlowStore = (query: AnalysisQuery) =>
  useAnalysisRequestStore<{ rows: CustomerOverviewByTime[] }>("customer-overview-flow", apiEndpoint.analysis.customer.overview.flow, query);

export const useAnalysisCustomerOverviewRevenueStore = (query: AnalysisQuery) =>
  useAnalysisRequestStore<{ rows: CustomerOverviewByTime[] }>("customer-overview-revenue", apiEndpoint.analysis.customer.overview.revenue, query);

export const useAnalysisCustomerDebtMetricsStore = (query: AnalysisQuery) =>
  useAnalysisRequestStore<GenericAnalysisData>("customer-debt-metrics", apiEndpoint.analysis.customer.debt.metrics, query);

export const useAnalysisCustomerDebtFluctuationStore = (query: AnalysisQuery) =>
  useAnalysisRequestStore<GenericAnalysisData>("customer-debt-fluctuation", apiEndpoint.analysis.customer.debt.fluctuation, query);

export const useAnalysisCustomerDebtStatisticsByDaysStore = (query: AnalysisQuery) =>
  useAnalysisRequestStore<GenericAnalysisData>("customer-debt-statistics-by-days", apiEndpoint.analysis.customer.debt.statisticsByDays, query);

export const useAnalysisCustomerDebtTopCustomersStore = (query: AnalysisQuery) =>
  useAnalysisRequestStore<AnalysisPageData<Record<string, unknown>>>("customer-debt-top-customers", apiEndpoint.analysis.customer.debt.topCustomers, query);
