import { Button, DatePicker, Drawer } from "antd";
import { ChevronRightIcon } from "@heroicons/react/24/outline";
import { useEffect, useRef, useState } from "react";
import isoWeek from "dayjs/plugin/isoWeek";
import dayjs from "dayjs";
dayjs.extend(isoWeek);

import { TouchToClose } from "@/shared/hooks/useTouchToClose";
import { CLASSNAME } from "@/shared/constants/ui";
import { PanelFilterFields, type PanelFilterProps } from "./PanelFilter";

type DatePreset = { label: string; start: ReturnType<typeof dayjs>; end: ReturnType<typeof dayjs> };

const getDatePresets = (): DatePreset[] => [
  { label: "Hôm nay", start: dayjs().startOf("day"), end: dayjs().endOf("day") },
  {
    label: "Hôm qua",
    start: dayjs().subtract(1, "day").startOf("day"),
    end: dayjs().subtract(1, "day").endOf("day"),
  },
  { label: "Tuần này", start: dayjs().startOf("isoWeek"), end: dayjs().endOf("isoWeek") },
  {
    label: "Tuần trước",
    start: dayjs().subtract(1, "week").startOf("isoWeek"),
    end: dayjs().subtract(1, "week").endOf("isoWeek"),
  },
  { label: "Tháng này", start: dayjs().startOf("month"), end: dayjs().endOf("month") },
  {
    label: "Tháng trước",
    start: dayjs().subtract(1, "month").startOf("month"),
    end: dayjs().subtract(1, "month").endOf("month"),
  },
];

const getActiveDatePresetLabel = (
  startAt?: string | null,
  endAt?: string | null,
): string | null => {
  if (!startAt || !endAt) return null;
  return (
    getDatePresets().find(
      (p) => dayjs(startAt).isSame(p.start, "day") && dayjs(endAt).isSame(p.end, "day"),
    )?.label ?? null
  );
};

const DRAWER_STYLES = {
  wrapper: { width: "min(442px, 100vw)" },
  body: {
    padding: 0,
    display: "flex" as const,
    flexDirection: "column" as const,
    height: "100%",
  },
};

export interface DrawerFilterProps extends Omit<PanelFilterProps, "className" | "style"> {
  open: boolean;
  onClose: () => void;
  startAt?: string;
  endAt?: string;
  onChangeStartAt?: (date: string) => void;
  onChangeEndAt?: (date: string) => void;
}

const DrawerFilter: React.FC<DrawerFilterProps> = ({
  open,
  onClose,
  startAt,
  endAt,
  onChangeStartAt,
  onChangeEndAt,
  onClearFilter,
  ...fields
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isAtBottom, setIsAtBottom] = useState(true);
  const [isAtTop, setIsAtTop] = useState(true);

  // Date preset state
  const activeDatePreset = getActiveDatePresetLabel(startAt, endAt);
  const [showCustomDates, setShowCustomDates] = useState(false);
  const displayCustomDates = showCustomDates || !activeDatePreset;

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const handleScroll = () => {
      const canScroll = el.scrollHeight > el.clientHeight;
      const reachedTop = canScroll ? el.scrollTop < 10 : true;
      const reachedBottom = canScroll
        ? el.scrollHeight - el.scrollTop <= el.clientHeight + 10
        : true;
      setIsAtTop(reachedTop);
      setIsAtBottom(reachedBottom);
    };

    el.addEventListener("scroll", handleScroll);
    handleScroll(); // sync lần đầu

    return () => el.removeEventListener("scroll", handleScroll);
  }, [open]);

  return (
    <Drawer
      open={open}
      placement="right"
      closable={false}
      onClose={onClose}
      className="drawer-menu w-full !xl:w-96"
      styles={DRAWER_STYLES}
    >
      <TouchToClose onSwipeClose={onClose} direction="right" />
      <div
        className={`flex h-12 items-center justify-between px-4 font-medium border-b bg-panel sticky top-0 z-10 transition-shadow ${
          isAtTop ? "" : "shadow-[0_4px_6px_-1px_rgba(0,0,0,0.1)]"
        }`}
      >
        <span>Lọc dữ liệu</span>
        <button type="button" aria-label="Đóng bộ lọc" onClick={onClose}>
          <ChevronRightIcon className="h-4" />
        </button>
      </div>
      <div
        ref={scrollRef}
        className="flex flex-col h-full overflow-x-hidden overflow-y-auto scrollbar-hide"
      >
        {onChangeStartAt && onChangeEndAt && (
          <div className="itomo-mobile-filter shadow-none flex flex-col w-full h-fit gap-4 p-4">
            <div className="card">
              <span className="title">Ngày thực hiện</span>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {getDatePresets().map((preset) => {
                  const isActive =
                    Boolean(startAt && endAt) && dayjs(startAt).isSame(preset.start, "day") &&
                    dayjs(endAt).isSame(preset.end, "day");
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => {
                        onChangeStartAt(preset.start.format("YYYY-MM-DD"));
                        onChangeEndAt(preset.end.format("YYYY-MM-DD"));
                        setShowCustomDates(false);
                      }}
                      className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                        isActive
                          ? "bg-blue-600 text-white border-blue-600"
                          : "text-gray-600 dark:text-gray-300 border-gray-300 dark:border-gray-600"
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => setShowCustomDates(true)}
                  className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                    displayCustomDates
                      ? "bg-blue-600 text-white border-blue-600"
                      : "text-gray-600 dark:text-gray-300 border-gray-300 dark:border-gray-600"
                  }`}
                >
                  Tùy chọn
                </button>
              </div>
              {displayCustomDates && (
                <div className="flex w-full gap-3 mt-3">
                  <DatePicker
                    placeholder="Từ ngày"
                    format={"DD/MM/YYYY"}
                    value={startAt ? dayjs(startAt) : null}
                    onChange={(date) => onChangeStartAt?.(date?.format("YYYY-MM-DD") || "")}
                  />
                  <DatePicker
                    placeholder="Đến ngày"
                    format={"DD/MM/YYYY"}
                    value={endAt ? dayjs(endAt) : null}
                    onChange={(date) => onChangeEndAt?.(date?.format("YYYY-MM-DD") || "")}
                  />
                </div>
              )}
            </div>
          </div>
        )}

        <PanelFilterFields {...fields} />

        <div
          className={`sticky flex gap-2 justify-end bottom-0 border-t p-2 pb-4 bg-panel transition-shadow mt-auto mb-0 z-50 ${
            isAtBottom ? "" : "shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)]"
          }`}
        >
          <Button
            htmlType="button"
            className={`${CLASSNAME.inputHeight} w-1/2`}
            onClick={() => {
              onClose();
            }}
          >
            Đóng
          </Button>
          <Button
            disabled={!onClearFilter}
            type="primary"
            htmlType="button"
            className={`${CLASSNAME.inputHeight} w-1/2`}
            onClick={() => {
              onClearFilter?.();
              onClose();
            }}
          >
            Xóa lọc
          </Button>
        </div>
      </div>
    </Drawer>
  );
};

export { DrawerFilter };
