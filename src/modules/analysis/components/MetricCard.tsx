export const MetricCard: React.FC<{
  label: string;
  value: string;
  hint?: string;
  chart?: React.ReactNode;
}> = ({ label, value, hint, chart }) => (
  <div className="rounded-xl bg-white p-4 shadow-sm">
    <div className="text-sm text-slate-600">{label}</div>
    <div className="mt-1 text-2xl font-bold text-slate-900">{value}</div>
    {hint && <div className="mt-1 text-xs text-slate-500">{hint}</div>}
    {chart && <div className="mt-2">{chart}</div>}
  </div>
);
