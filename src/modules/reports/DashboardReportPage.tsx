import { useState } from "react";
import { Alert, Card, Empty, Segmented, Spin, Table } from "antd";
import { ResponsiveContainer, BarChart, Bar, CartesianGrid, Tooltip, XAxis, YAxis } from "recharts";
import { useQuery } from "@tanstack/react-query";
import { DateRangeFilter } from "@/shared/components";
import { StoreUncontrolledMultipleSelect } from "@/modules/store/components";
import { getData } from "@/shared/api/apiClient";
import { apiEndpoint } from "@/shared/constants/apiEndpoint";
import { useGlobalData, usePageState } from "@/shared/hooks";
import { formatMoney, formatQuantity } from "@/shared/utils/number.util";
import dayjs from "dayjs";

type Section = "sale" | "product" | "customer" | "supplier";
type Metric = "revenue" | "quantity";
interface Row {
  id?: string;
  name: string;
  revenue: number;
  quantity?: number;
  unit?: string;
}
const titles = {
  sale: "Doanh thu thuần theo ngày",
  product: "Top 10 sản phẩm theo doanh thu thuần",
  customer: "Top 10 khách hàng theo giá trị mua thuần",
  supplier: "Top 10 nhà cung cấp theo giá trị nhập thuần",
};

export function DashboardReportPage({ section }: { section: Section }) {
  const { getAvailableStores } = useGlobalData();
  const [storeIds, setStoreIds] = useState<string[]>([]);
  const [view, setView] = useState("Biểu đồ");
  const { startAt, endAt, pageAction } = usePageState();
  const query = useQuery({
    queryKey: ["dashboardReport", section, startAt, endAt, storeIds],
    queryFn: () =>
      getData<Partial<Record<Metric, Row[]>>>(apiEndpoint.reportDashboard + "/" + section, {
        startAt,
        endAt,
        storeIds: storeIds.length ? storeIds : undefined,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      }),
  });
  const horizontal = section !== "sale";
  function chart(metric: Metric, title: string) {
    const rows = (query.data?.data?.[metric] ?? []).map((row) => ({
      ...row,
      label: section === "sale" ? dayjs(row.name).format("DD/MM/YYYY") : row.name,
    }));
    const quantity = metric === "quantity";
    const format = quantity ? formatQuantity : formatMoney;
    const label = quantity ? "Số lượng quy đổi" : "Giá trị (đ)";
    return (
      <Card key={metric} title={title} size="small">
        {view === "Bảng số liệu" ? (
          <Table
            size="small"
            rowKey={(row) => row.id ?? row.name}
            dataSource={rows}
            pagination={false}
            columns={[
              { title: section === "sale" ? "Ngày" : "Tên", dataIndex: "label" },
              {
                title: label,
                dataIndex: metric,
                align: "right",
                render: (v: number, row: Row) =>
                  format(v) + (quantity && row.unit ? " " + row.unit : ""),
              },
            ]}
          />
        ) : !rows.length ? (
          <Empty description="Không có phát sinh trong kỳ" />
        ) : (
          <ResponsiveContainer
            width="100%"
            height={horizontal ? Math.max(160, rows.length * 36 + 45) : 320}
          >
            <BarChart
              data={rows}
              layout={horizontal ? "vertical" : "horizontal"}
              margin={{ top: 8, right: 18, bottom: 8, left: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                type={horizontal ? "number" : "category"}
                dataKey={horizontal ? undefined : "label"}
                tickFormatter={
                  horizontal
                    ? (v: number) => Intl.NumberFormat("vi", { notation: "compact" }).format(v)
                    : undefined
                }
              />
              <YAxis
                type={horizontal ? "category" : "number"}
                dataKey={horizontal ? "label" : undefined}
                width={horizontal ? 145 : 66}
                tick={{ fontSize: 11 }}
                tickFormatter={(v) =>
                  horizontal
                    ? String(v).length > 24
                      ? String(v).slice(0, 23) + "…"
                      : String(v)
                    : Intl.NumberFormat("vi", { notation: "compact" }).format(Number(v))
                }
              />
              <Tooltip
                formatter={(v, _name, item) => [
                  format(Number(v)) + (quantity ? " " + (item.payload?.unit ?? "") : " đ"),
                  label,
                ]}
              />
              <Bar name={label} dataKey={metric} fill="#1677ff" maxBarSize={32} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </Card>
    );
  }
  return (
    <div className="flex h-full min-w-0 flex-col gap-3 overflow-auto">
      <div className="flex justify-between items-start gap-3">
        <div className="flex items-center gap-2">
          <StoreUncontrolledMultipleSelect
            options={getAvailableStores("reports")}
            value={storeIds}
            onChange={setStoreIds}
            placeholder="Tất cả chi nhánh"
            className="!w-72"
            maxTagCount="responsive"
          />
          <Segmented value={view} options={["Biểu đồ", "Bảng số liệu"]} onChange={setView} />
        </div>
        <DateRangeFilter
          startDate={startAt}
          endDate={endAt}
          onRangeChange={pageAction.handleDateRangerChange}
        />
      </div>
      {query.isError ? (
        <Alert type="error" message="Không thể tải báo cáo" />
      ) : query.isLoading ? (
        <Spin />
      ) : (
        <>
          {chart("revenue", titles[section])}
          {section === "product" &&
            chart("quantity", "Top 10 sản phẩm theo số lượng bán sau trả hàng")}
        </>
      )}
    </div>
  );
}
