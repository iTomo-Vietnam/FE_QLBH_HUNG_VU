import React from "react";
import { Empty, Spin, Table } from "antd";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from "recharts";
import { formatMoney, formatQuantity, formatShortMoney } from "@/shared/utils/number.util";
import { AnalysisQuery, GenericAnalysisData } from "../analysis.model";
import {
  useAnalysisCustomerClassificationStore,
  useAnalysisCustomerOverviewStore,
  useAnalysisProductClassificationStore,
  useAnalysisProductInventoryStore,
  useAnalysisProductOverviewStore,
  useAnalysisReceivableStore,
  useAnalysisSaleTopProductGroupsStore,
} from "../analysis.store";
import { AnalysisFilterProps, AnalysisViewHeader } from "./AnalysisToolbar";

type Row = Record<string, any>;
const rowsOf = (data?: GenericAnalysisData) => (data?.rows || []) as Row[];
const sum = (rows: Row[], key: string) =>
  rows.reduce((total, row) => total + Number(row[key] || 0), 0);
const number = (value: unknown) => Number(value || 0);

const MetricCard: React.FC<{ label: string; value: string; hint?: string }> = ({
  label,
  value,
  hint,
}) => (
  <div className="rounded-xl bg-white p-4 shadow-sm">
    <div className="text-sm text-slate-600">{label}</div>
    <div className="mt-1 text-2xl font-bold text-slate-900">{value}</div>
    {hint && <div className="mt-1 text-xs text-slate-500">{hint}</div>}
  </div>
);

const Panel: React.FC<{ title: string; children: React.ReactNode; action?: React.ReactNode }> = ({
  title,
  children,
  action,
}) => (
  <section className="min-w-0 rounded-xl bg-white p-4 shadow-sm">
    <div className="mb-3 flex items-center justify-between gap-3">
      <h2 className="text-base font-semibold text-slate-900">{title}</h2>
      {action}
    </div>
    {children}
  </section>
);

const HorizontalChart: React.FC<{
  data: Row[];
  valueKey: string;
  valueLabel: string;
  valueFormat?: (value: number) => string;
  color?: string;
  height?: number;
}> = ({ data, valueKey, valueLabel, valueFormat = formatMoney, color = "#1677ff", height }) => {
  if (!data.length)
    return <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Chưa có dữ liệu" />;
  const chartData = data.map((row) => ({
    ...row,
    chartName: String(row.name || row.group || "Chưa phân loại"),
    chartValue: number(row[valueKey]),
  }));
  const chartHeight = height || Math.max(190, chartData.length * 36 + 40);

  return (
    <ResponsiveContainer width="100%" height={chartHeight}>
      <BarChart
        data={chartData}
        layout="vertical"
        margin={{ top: 4, right: 22, bottom: 4, left: 4 }}
      >
        <CartesianGrid strokeDasharray="3 3" horizontal={false} />
        <XAxis
          type="number"
          tick={{ fontSize: 11 }}
          tickFormatter={(value: number) => formatShortMoney(value)}
        />
        <YAxis
          type="category"
          dataKey="chartName"
          width={150}
          tick={{ fontSize: 11 }}
          tickFormatter={(value: string) => (value.length > 25 ? `${value.slice(0, 24)}…` : value)}
        />
        <Tooltip formatter={(value) => [valueFormat(number(value)), valueLabel]} />
        <Bar
          dataKey="chartValue"
          name={valueLabel}
          fill={color}
          maxBarSize={24}
          radius={[0, 4, 4, 0]}
        />
      </BarChart>
    </ResponsiveContainer>
  );
};

const DataTable: React.FC<{ data: Row[]; loading: boolean; limit?: number }> = ({
  data,
  loading,
  limit = 10,
}) => {
  const sample = data[0] || {};
  const keys = Object.keys(sample).filter((key) => key !== "id");
  const labelFor = (key: string) =>
    ({
      name: "Tên",
      group: "Nhóm",
      count: "Số lượng",
      quantity: "Số lượng",
      value: "Giá trị",
      revenue: "Doanh thu",
      netRevenue: "Doanh thu thuần",
      returns: "Trả hàng",
      grossProfit: "Lợi nhuận gộp",
      invoiceCount: "Số hóa đơn",
      amount: "Dư nợ",
      closingQuantity: "Tồn cuối kỳ",
      closingValue: "Giá trị cuối kỳ",
    })[key] || key.replace(/[A-Z]/g, (letter) => ` ${letter.toLowerCase()}`);
  const columns = keys.map((key) => ({
    title: labelFor(key),
    dataIndex: key,
    key,
    align: key === "name" || key === "group" ? ("left" as const) : ("right" as const),
    render: (value: unknown) => {
      if (typeof value !== "number") return String(value ?? "—");
      return /quantity|count|invoice/i.test(key)
        ? formatQuantity(value) || "0"
        : formatMoney(value) || "0";
    },
  }));

  return (
    <Table
      size="small"
      rowKey="__rowKey"
      loading={loading}
      dataSource={data.slice(0, limit).map((row, index) => ({
        ...row,
        __rowKey: row.id || row.name || row.group || row.code || index,
      }))}
      pagination={false}
      locale={{
        emptyText: <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Chưa có dữ liệu" />,
      }}
      columns={columns}
      scroll={{ x: "max-content" }}
    />
  );
};

const ProductOverview: React.FC<AnalysisFilterProps & { query: AnalysisQuery }> = ({
  query,
  ...filters
}) => {
  const revenue = useAnalysisProductOverviewStore({ ...query, sortBy: "netRevenue" });
  const quantity = useAnalysisProductOverviewStore({ ...query, sortBy: "quantity" });
  const profit = useAnalysisProductOverviewStore({ ...query, sortBy: "grossProfit" });
  const groups = useAnalysisProductClassificationStore(query);
  const inventory = useAnalysisProductInventoryStore(query);
  const revenueRows = rowsOf(revenue.data);
  const profitRows = rowsOf(profit.data);
  const groupRows = rowsOf(groups.data);

  return (
    <div className="space-y-4">
      <AnalysisViewHeader title="Tổng quan hàng hóa" {...filters} />
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Doanh thu thuần · Top 10"
          value={formatShortMoney(sum(revenueRows, "netRevenue"))}
        />
        <MetricCard
          label="Giá trị trả hàng · Top 10"
          value={formatShortMoney(sum(revenueRows, "returns"))}
        />
        <MetricCard
          label="Lợi nhuận gộp · Top 10"
          value={formatShortMoney(sum(profitRows, "grossProfit"))}
        />
        <MetricCard
          label="Giá trị tồn kho theo nhóm"
          value={formatShortMoney(sum(groupRows, "value"))}
          hint={`${formatQuantity(sum(groupRows, "count"))} mặt hàng`}
        />
      </div>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Panel title="Top 10 hàng hóa theo doanh thu thuần (đã trừ trả hàng)">
          {revenue.loading && !revenue.data ? (
            <Spin />
          ) : (
            <HorizontalChart
              data={revenueRows}
              valueKey="netRevenue"
              valueLabel="Doanh thu thuần"
            />
          )}
        </Panel>
        <Panel title="Top 10 hàng hóa theo lợi nhuận gộp">
          {profit.loading && !profit.data ? (
            <Spin />
          ) : (
            <HorizontalChart
              data={profitRows}
              valueKey="grossProfit"
              valueLabel="Lợi nhuận gộp"
              color="#22c55e"
            />
          )}
        </Panel>
        <Panel title="Top 10 hàng hóa theo số lượng bán (đã trừ trả hàng)">
          {quantity.loading && !quantity.data ? (
            <Spin />
          ) : (
            <HorizontalChart
              data={rowsOf(quantity.data)}
              valueKey="quantity"
              valueLabel="Số lượng bán"
              valueFormat={(value) => formatQuantity(value) || "0"}
              color="#8b5cf6"
            />
          )}
        </Panel>
        <Panel title="Giá trị tồn kho theo nhóm hàng">
          {groups.loading && !groups.data ? (
            <Spin />
          ) : (
            <HorizontalChart
              data={groupRows}
              valueKey="value"
              valueLabel="Giá trị tồn kho"
              color="#f59e0b"
            />
          )}
        </Panel>
        <Panel
          title="Biến động hàng hóa trong kỳ"
          action={<span className="text-xs text-slate-500">Theo giao dịch kho</span>}
        >
          <DataTable data={rowsOf(inventory.data)} loading={inventory.loading} />
        </Panel>
      </div>
    </div>
  );
};

const ProductInventory: React.FC<AnalysisFilterProps & { query: AnalysisQuery }> = ({
  query,
  ...filters
}) => {
  const inventory = useAnalysisProductInventoryStore(query);
  const groups = useAnalysisProductClassificationStore(query);
  const inventoryRows = rowsOf(inventory.data);
  const groupRows = rowsOf(groups.data);
  const noStock = inventoryRows.filter((row) => number(row.closingQuantity) <= 0);
  const lowStock = inventoryRows.filter(
    (row) => number(row.closingQuantity) > 0 && number(row.closingQuantity) <= 5,
  );

  return (
    <div className="space-y-4">
      <AnalysisViewHeader title="Tồn kho" {...filters} />
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <MetricCard
          label="Mặt hàng có phát sinh tồn kho"
          value={formatQuantity(inventoryRows.length) || "0"}
        />
        <MetricCard
          label="Số lượng biến động thuần"
          value={formatQuantity(sum(inventoryRows, "quantity")) || "0"}
        />
        <MetricCard
          label="Giá trị tồn cuối kỳ theo nhóm"
          value={formatShortMoney(sum(groupRows, "value"))}
        />
      </div>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <MetricCard
          label="Hết hàng trong nhóm có phát sinh"
          value={`${formatQuantity(noStock.length)} mặt hàng`}
          hint="Tồn cuối kỳ bằng hoặc thấp hơn 0"
        />
        <MetricCard
          label="Tồn kho thấp"
          value={`${formatQuantity(lowStock.length)} mặt hàng`}
          hint="Tồn cuối kỳ từ 1 đến 5"
        />
      </div>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Panel title="Giá trị tồn kho theo nhóm hàng">
          {groups.loading && !groups.data ? (
            <Spin />
          ) : (
            <HorizontalChart data={groupRows} valueKey="value" valueLabel="Giá trị tồn kho" />
          )}
        </Panel>
        <Panel title="Top mặt hàng theo giá trị biến động">
          {inventory.loading && !inventory.data ? (
            <Spin />
          ) : (
            <HorizontalChart
              data={inventoryRows
                .slice()
                .sort((a, b) => number(b.value) - number(a.value))
                .slice(0, 10)}
              valueKey="value"
              valueLabel="Giá trị biến động"
              color="#f59e0b"
            />
          )}
        </Panel>
      </div>
      <Panel title="Chi tiết biến động tồn kho">
        <DataTable data={inventoryRows} loading={inventory.loading} limit={20} />
      </Panel>
    </div>
  );
};

const ProductClassification: React.FC<AnalysisFilterProps & { query: AnalysisQuery }> = ({
  query,
  ...filters
}) => {
  const groups = useAnalysisProductClassificationStore(query);
  const revenue = useAnalysisSaleTopProductGroupsStore({ ...query, sortBy: "netRevenue" });
  const products = useAnalysisProductOverviewStore({ ...query, sortBy: "netRevenue" });
  const inventory = useAnalysisProductInventoryStore(query);
  const groupRows = rowsOf(groups.data);
  const productRows = (revenue.data?.rows || []) as Row[];
  const scatterRows = rowsOf(products.data).map((row) => ({
    ...row,
    x: number(row.netRevenue),
    y: number(row.grossProfit),
    z: Math.max(number(row.quantity), 1),
  }));

  return (
    <div className="space-y-4">
      <AnalysisViewHeader title="Phân loại hàng hóa" {...filters} />
      <Panel title="Phân bố nhóm hàng theo số lượng và giá trị tồn kho">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <HorizontalChart
            data={groupRows}
            valueKey="count"
            valueLabel="Mặt hàng"
            valueFormat={(value) => formatQuantity(value) || "0"}
            color="#22c55e"
          />
          <HorizontalChart
            data={groupRows}
            valueKey="value"
            valueLabel="Giá trị tồn kho"
            color="#1677ff"
          />
        </div>
      </Panel>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Panel title="Doanh thu thuần theo nhóm hàng">
          {revenue.loading && !revenue.data ? (
            <Spin />
          ) : (
            <HorizontalChart
              data={productRows}
              valueKey="netRevenue"
              valueLabel="Doanh thu thuần"
            />
          )}
        </Panel>
        <Panel title="Trả hàng theo nhóm hàng">
          {revenue.loading && !revenue.data ? (
            <Spin />
          ) : (
            <HorizontalChart
              data={productRows}
              valueKey="returns"
              valueLabel="Giá trị trả hàng"
              color="#ef4444"
            />
          )}
        </Panel>
      </div>
      <Panel title="Ma trận doanh thu và lợi nhuận của Top 10 hàng hóa">
        {products.loading && !products.data ? (
          <Spin />
        ) : !scatterRows.length ? (
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Chưa có dữ liệu" />
        ) : (
          <ResponsiveContainer width="100%" height={360}>
            <ScatterChart margin={{ top: 18, right: 24, bottom: 18, left: 12 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                type="number"
                dataKey="x"
                name="Doanh thu thuần"
                tickFormatter={(value) => formatShortMoney(Number(value))}
              />
              <YAxis
                type="number"
                dataKey="y"
                name="Lợi nhuận gộp"
                tickFormatter={(value) => formatShortMoney(Number(value))}
              />
              <ZAxis type="number" dataKey="z" range={[60, 400]} name="Số lượng bán" />
              <Tooltip
                cursor={{ strokeDasharray: "3 3" }}
                formatter={(value, name) => [
                  name === "Số lượng bán"
                    ? formatQuantity(Number(value))
                    : formatMoney(Number(value)),
                  name,
                ]}
                labelFormatter={(_, payload) => payload?.[0]?.payload?.name || "Hàng hóa"}
              />
              <Scatter data={scatterRows} fill="#1677ff" />
            </ScatterChart>
          </ResponsiveContainer>
        )}
      </Panel>
      <Panel title="Tồn kho theo nhóm hàng">
        <DataTable data={groupRows} loading={groups.loading || inventory.loading} />
      </Panel>
    </div>
  );
};

const CustomerOverview: React.FC<AnalysisFilterProps & { query: AnalysisQuery }> = ({
  query,
  ...filters
}) => {
  const customers = useAnalysisCustomerOverviewStore(query);
  const groups = useAnalysisCustomerClassificationStore(query);
  const customerRows = rowsOf(customers.data);
  const groupRows = rowsOf(groups.data);

  return (
    <div className="space-y-4">
      <AnalysisViewHeader title="Tổng quan khách hàng" {...filters} />
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <MetricCard
          label="Khách hàng trong nhóm phân loại"
          value={formatQuantity(sum(groupRows, "count")) || "0"}
        />
        <MetricCard
          label="Doanh thu thuần · Top 100 khách"
          value={formatShortMoney(sum(customerRows, "revenue"))}
        />
        <MetricCard
          label="Doanh thu bình quân · Top 100"
          value={formatShortMoney(
            customerRows.length ? sum(customerRows, "revenue") / customerRows.length : 0,
          )}
        />
      </div>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Panel title="Top khách hàng theo doanh thu thuần">
          {customers.loading && !customers.data ? (
            <Spin />
          ) : (
            <HorizontalChart
              data={customerRows.slice(0, 10)}
              valueKey="revenue"
              valueLabel="Doanh thu thuần"
            />
          )}
        </Panel>
        <Panel title="Số lượng khách hàng theo nhóm">
          {groups.loading && !groups.data ? (
            <Spin />
          ) : (
            <HorizontalChart
              data={groupRows}
              valueKey="count"
              valueLabel="Khách hàng"
              valueFormat={(value) => formatQuantity(value) || "0"}
              color="#22c55e"
            />
          )}
        </Panel>
      </div>
      <Panel title="Khách hàng có doanh thu cao">
        <DataTable data={customerRows} loading={customers.loading} />
      </Panel>
    </div>
  );
};

const CustomerClassification: React.FC<AnalysisFilterProps & { query: AnalysisQuery }> = ({
  query,
  ...filters
}) => {
  const groups = useAnalysisCustomerClassificationStore(query);
  const overview = useAnalysisCustomerOverviewStore(query);
  const groupRows = rowsOf(groups.data);
  const customerRows = rowsOf(overview.data);

  return (
    <div className="space-y-4">
      <AnalysisViewHeader title="Phân loại khách hàng" {...filters} />
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <MetricCard label="Số nhóm khách hàng" value={formatQuantity(groupRows.length) || "0"} />
        <MetricCard
          label="Khách hàng đã phân loại"
          value={formatQuantity(sum(groupRows, "count")) || "0"}
        />
      </div>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Panel title="Quy mô từng nhóm khách hàng">
          {groups.loading && !groups.data ? (
            <Spin />
          ) : (
            <HorizontalChart
              data={groupRows}
              valueKey="count"
              valueLabel="Khách hàng"
              valueFormat={(value) => formatQuantity(value) || "0"}
            />
          )}
        </Panel>
        <Panel title="Doanh thu thuần · Top khách hàng">
          {overview.loading && !overview.data ? (
            <Spin />
          ) : (
            <HorizontalChart
              data={customerRows.slice(0, 10)}
              valueKey="revenue"
              valueLabel="Doanh thu thuần"
              color="#22c55e"
            />
          )}
        </Panel>
      </div>
      <Panel title="Nhóm khách hàng">
        <DataTable data={groupRows} loading={groups.loading} />
      </Panel>
    </div>
  );
};

const ReceivableDashboard: React.FC<AnalysisFilterProps & { query: AnalysisQuery }> = ({
  query,
  ...filters
}) => {
  const receivable = useAnalysisReceivableStore(query);
  const customers = useAnalysisCustomerOverviewStore(query);
  const debtRows = rowsOf(receivable.data).filter((row) => number(row.amount) > 0);
  const customerRows = rowsOf(customers.data);
  const totalDebt = sum(debtRows, "amount");

  return (
    <div className="space-y-4">
      <AnalysisViewHeader title="Công nợ khách hàng" {...filters} />
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <MetricCard label="Khách hàng đang nợ" value={formatQuantity(debtRows.length) || "0"} />
        <MetricCard label="Tổng dư nợ phải thu" value={formatShortMoney(totalDebt)} />
        <MetricCard
          label="Nợ phải thu / doanh thu top 100"
          value={`${customerRows.length ? ((totalDebt / sum(customerRows, "revenue")) * 100).toFixed(2) : "0.00"}%`}
        />
      </div>
      <Panel title="Top khách hàng còn nợ">
        {receivable.loading && !receivable.data ? (
          <Spin />
        ) : (
          <HorizontalChart
            data={debtRows.slice(0, 20).sort((a, b) => number(b.amount) - number(a.amount))}
            valueKey="amount"
            valueLabel="Dư nợ"
            color="#ef4444"
          />
        )}
      </Panel>
      <Panel title="Chi tiết số dư phải thu">
        <DataTable data={debtRows} loading={receivable.loading} limit={20} />
      </Panel>
    </div>
  );
};

export const ProductOverviewAnalysis: React.FC<AnalysisFilterProps & { query: AnalysisQuery }> = (
  props,
) => <ProductOverview {...props} />;
export const ProductInventoryAnalysis: React.FC<AnalysisFilterProps & { query: AnalysisQuery }> = (
  props,
) => <ProductInventory {...props} />;
export const ProductClassificationAnalysis: React.FC<
  AnalysisFilterProps & { query: AnalysisQuery }
> = (props) => <ProductClassification {...props} />;
export const CustomerOverviewAnalysis: React.FC<AnalysisFilterProps & { query: AnalysisQuery }> = (
  props,
) => <CustomerOverview {...props} />;
export const CustomerClassificationAnalysis: React.FC<
  AnalysisFilterProps & { query: AnalysisQuery }
> = (props) => <CustomerClassification {...props} />;
export const ReceivableAnalysis: React.FC<AnalysisFilterProps & { query: AnalysisQuery }> = (
  props,
) => <ReceivableDashboard {...props} />;
