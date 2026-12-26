import { Cog6ToothIcon } from "@heroicons/react/24/outline";
import { Button } from "antd";
import { useGlobalData } from "@/shared/hooks/useGlobalData";

interface Props {
  tableKey: string;
  title?: string;
}

export const CustomizeColumnButton: React.FC<Props> = ({
  tableKey,
  title = "Tùy chỉnh cột hiển thị",
}) => {
  const { handleSetDrawerOpenKey } = useGlobalData();

  return (
    <Button
      htmlType="button"
      className="shrink-0 px-2 text-secondary"
      title={title}
      aria-label={title}
      onClick={() => handleSetDrawerOpenKey(tableKey)}
    >
      <Cog6ToothIcon className="h-5 w-5" />
    </Button>
  );
};
