import React, { useLayoutEffect, useRef, useState } from "react";

const findScrollContainer = (element: HTMLElement | null) => {
  let current = element?.closest("table")?.parentElement || null;
  while (current && current !== document.body) {
    if (/(auto|scroll)/.test(getComputedStyle(current).overflowX)) return current;
    current = current.parentElement;
  }
  return null;
};

/**
 * Bọc nội dung trống của bảng: rộng đúng bằng phần bảng nhìn thấy và đứng yên khi
 * bảng cuộn ngang (giống antd). Đặt trong <td colSpan> không có padding ngang.
 */
export const StickyTableEmpty: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = "" }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState<number>();

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;

    let container: HTMLElement | null = null;
    const update = () => {
      // Trong modal, effect chạy trước khi nội dung được gắn vào trang nên lần đầu
      // có thể chưa tìm thấy vùng cuộn; observer gọi lại khi phần tử đã hiển thị.
      if (!container) {
        container = findScrollContainer(element);
        if (container) observer.observe(container);
      }
      if (container?.clientWidth) setWidth(container.clientWidth);
    };
    const observer = new ResizeObserver(update);
    observer.observe(element);
    update();
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`sticky left-0 right-0 box-border overflow-hidden ${className}`}
      style={{ width }}
    >
      {children}
    </div>
  );
};
