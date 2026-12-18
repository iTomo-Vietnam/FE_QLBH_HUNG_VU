import { useEffect } from "react";
import { Drawer } from "antd";
import { useGlobalData } from "@/shared/hooks/useGlobalData";

interface CustomizeColumnDisplayProps {
  tableKey: string;
  content: React.ReactNode;
}

export const CustomizeColumnDisplay: React.FC<CustomizeColumnDisplayProps> = ({
  tableKey,
  content,
}) => {
  const { drawerOpenKey, handleClearDrawerOpenKey } = useGlobalData();

  useEffect(() => () => {
    handleClearDrawerOpenKey(tableKey);
  }, [handleClearDrawerOpenKey, tableKey]);

  return (
    <Drawer
      title="Tùy chỉnh cột hiển thị"
      placement="right"
      onClose={() => handleClearDrawerOpenKey(tableKey)}
      open={drawerOpenKey === tableKey}
      width="min(440px, 100vw)"
    >
      {content}
    </Drawer>
  );
};
