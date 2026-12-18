import { AnalysisFilterProps, AnalysisPanel, AnalysisViewHeader, MetricCard } from "../components";
import { AnalysisQuery, CustomerOverviewByTime, CustomerOverviewMetric } from "../analysis.model";
import { useAnalysisCustomerOverviewFlowStore, useAnalysisCustomerOverviewMetricsStore, useAnalysisCustomerOverviewRevenueStore } from "../analysis.store";
import { formatMoney, formatQuantity, formatShortMoney } from "@/shared/utils";
import { Empty } from "antd";
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const COLORS = ["#1677ff", "#2dc653", "#a3aab4"];
const Distribution: React.FC<{ title: string; total: number; unit: string; values: number[]; loading: boolean; money?: boolean }> = ({ title, total, unit, values, loading, money }) => {
  const labels = ["Khách cũ", "Khách mới", "Khách lẻ"];
  const data = values.map((value, index) => ({ name: labels[index], value }));
  return <AnalysisPanel title={title}>
    <div className="text-2xl font-bold">{money ? formatShortMoney(total) : formatQuantity(total)} <span className="text-sm font-normal">{unit}</span></div>
    {loading ? <div className="h-[230px]" /> : data.every((item) => item.value === 0) ? <Empty className="py-10" description="Chưa có dữ liệu" /> : <>
      <div className="h-[230px]"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={data} dataKey="value" nameKey="name" outerRadius={92} label={({ percent }) => `${((percent || 0) * 100).toFixed(1)}%`}>{data.map((_, index) => <Cell key={index} fill={COLORS[index]} />)}</Pie><Tooltip formatter={(value) => [money ? formatMoney(Number(value)) : formatQuantity(Number(value)), title]} /></PieChart></ResponsiveContainer></div>
      <div className="space-y-0">{data.map((item, index) => <div key={item.name} className="flex justify-between border-t py-3 text-sm"><span><i className="mr-2 inline-block h-3 w-3 rounded-sm" style={{ backgroundColor: COLORS[index] }} />{item.name}</span><b>{money ? formatMoney(item.value) : formatQuantity(item.value)}</b></div>)}</div>
    </>}
  </AnalysisPanel>;
};

const TimeChart: React.FC<{ title: string; rows: CustomerOverviewByTime[]; loading: boolean; money?: boolean }> = ({ title, rows, loading, money }) => {
  const data = rows.map(({ label, data: value }) => ({ label, old: value.old, new: value.new, other: value.other }));
  return <AnalysisPanel title={title}>{!data.length && !loading ? <Empty description="Chưa có dữ liệu" /> : <div className="h-[300px]"><ResponsiveContainer width="100%" height="100%"><BarChart data={data}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="label" /><YAxis tickFormatter={(value) => money ? formatShortMoney(Number(value)) : String(value)} /><Tooltip formatter={(value) => [money ? formatMoney(Number(value)) : formatQuantity(Number(value)), ""]} /><Bar dataKey="old" name="Khách cũ" stackId="a" fill={COLORS[0]} /><Bar dataKey="new" name="Khách mới" stackId="a" fill={COLORS[1]} /><Bar dataKey="other" name="Khách lẻ" stackId="a" fill={COLORS[2]} /></BarChart></ResponsiveContainer></div>}</AnalysisPanel>;
};

const CustomerOverviewView: React.FC<AnalysisFilterProps & { metrics?: CustomerOverviewMetric; flow: CustomerOverviewByTime[]; revenue: CustomerOverviewByTime[]; loading: boolean }> = ({ metrics, flow, revenue, loading, ...filters }) => {
  const m = metrics || { totalCustomers: 0, newCustomers: 0, oldCustomers: 0, retailCustomers: 0, totalRevenue: 0, newRevenue: 0, oldRevenue: 0, retailRevenue: 0 };
  return <div className="space-y-4"><AnalysisViewHeader title="Tổng quan khách hàng" {...filters} />
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
      <Distribution title="Tổng lượng khách" total={m.totalCustomers} unit="khách" values={[m.oldCustomers, m.newCustomers, m.retailCustomers]} loading={loading} />
      <Distribution title="Tổng doanh thu" total={m.totalRevenue} unit="" values={[m.oldRevenue, m.newRevenue, m.retailRevenue]} loading={loading} money />
      <TimeChart title="Lượng khách" rows={flow} loading={loading} />
      <TimeChart title="Doanh thu" rows={revenue} loading={loading} money />
    </div>
  </div>;
};

export const CustomerOverview: React.FC<AnalysisFilterProps & { query: AnalysisQuery }> = ({ query, ...filters }) => {
  const metrics = useAnalysisCustomerOverviewMetricsStore(query);
  const flow = useAnalysisCustomerOverviewFlowStore(query);
  const revenue = useAnalysisCustomerOverviewRevenueStore(query);
  return <CustomerOverviewView {...filters} metrics={metrics.data?.metrics} flow={flow.data?.rows || []} revenue={revenue.data?.rows || []} loading={metrics.loading || flow.loading || revenue.loading} />;
};
