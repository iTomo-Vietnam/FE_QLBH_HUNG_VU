import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useDispatch } from "react-redux";
import { getData, postData, postBlob } from "../../shared/api/apiClient";
import { apiEndpoint, HOST_URL } from "@/shared/constants/apiEndpoint";
import { useErrorState } from "@/shared/hooks/useErrorState";
import dayjs from "dayjs";
import type {
  ImportOptions,
  ImportJobResponse,
  ExportOptions,
  TemplateResult,
} from "./excel.model";
import type { ApiResponse, BaseFailurePayload } from "@/shared/interfaces/api";
import { importExcelJobStarted } from "@/shared/stores/excel.slice";
import { getExcelFileNamePrefix } from "./excel.util";

export const downloadFileWithFetch = async (url: string, filename: string) => {
  try {
    const deviceId = localStorage.getItem("deviceId") || "1";
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

    const fullUrl = url.startsWith("http")
      ? url
      : (HOST_URL + url).replace("//uploads", "/uploads");

    const response = await fetch(fullUrl, {
      credentials: "include",
      headers: { "x-device-id": deviceId, "x-timezone": timeZone },
    });

    if (!response.ok) throw new Error(`Download failed: ${response.statusText}`);

    const blob = await response.blob();
    const blobUrl = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = blobUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(blobUrl);
  } catch (error) {
    console.error("Error downloading file:", error);
    throw error;
  }
};

export const useExcelStore = () => {
  const dispatch = useDispatch();
  const [currentJobId, setCurrentJobId] = useState<string | null>(null);
  const [template, setTemplate] = useState<TemplateResult | null>(null);
  const [exporting, setExporting] = useState(false);

  const { notify, onError } = useErrorState();

  // ===== GET TEMPLATE =====
  const getTemplateMutation = useMutation<
    ApiResponse<TemplateResult>,
    BaseFailurePayload,
    { entityType: string; branchId?: string }
  >({
    mutationFn: async ({ entityType, branchId }) => {
      const url = apiEndpoint.excel.template.replace(":entityType", entityType);
      const params: Record<string, any> = {};
      if (branchId) params.branchId = branchId;
      return await getData<TemplateResult>(url, params);
    },
  });

  const getTemplate = (entityType: string, branchId?: string) => {
    getTemplateMutation.mutate(
      { entityType, branchId },
      {
        onSuccess: async (res) => {
          const data = res.data || null;
          setTemplate(data);
          if (data?.url) {
            try {
              await downloadFileWithFetch(
                data.url,
                data.filename || `${getExcelFileNamePrefix(entityType, "template")}.xlsx`,
              );
              notify("success", "Tải file mẫu thành công");
            } catch {
              notify("error", "Không thể tải file mẫu");
            }
          } else {
            notify("success", "Tải file mẫu thành công");
          }
        },
        onError,
      },
    );
  };

  // ===== IMPORT EXCEL =====
  const importExcelMutation = useMutation<
    ApiResponse<ImportJobResponse>,
    BaseFailurePayload,
    ImportOptions
  >({
    mutationFn: async (data: ImportOptions) => {
      return await postData<ImportJobResponse>(apiEndpoint.excel.import, {
        ...data,
        hostUrl: HOST_URL,
      });
    },
  });

  const importExcel = (data: ImportOptions, onSuccess?: () => void) => {
    importExcelMutation.mutate(data, {
      onSuccess: (res) => {
        const jobId = res.data?.jobId;
        if (!jobId) {
          notify("error", "Không nhận được Job ID từ server");
          return;
        }
        setCurrentJobId(jobId);

        // ExcelTaskPanel sẽ mở SSE và nhận toàn bộ tiến trình của job.
        dispatch(importExcelJobStarted({ response: res.data!, entityType: data.entityType }));

        onSuccess?.();
      },
      onError: (error) => {
        setCurrentJobId(null);
        onError(error);
      },
    });
  };

  // ===== EXPORT EXCEL =====
  const exportExcel = async (options: ExportOptions) => {
    setExporting(true);
    try {
      const filename =
        options.filename ||
        `${getExcelFileNamePrefix(options.entityType, "export")}_${dayjs().format(
          "YYYY-MM-DD_HH-mm",
        )}.xlsx`;

      const blob = await postBlob(apiEndpoint.excel.download, {
        ...options,
        // BE dùng để tạo link ảnh đầy đủ trong file.
        hostUrl: HOST_URL,
      });

      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);

      notify("success", "Xuất Excel thành công");
    } catch (error: any) {
      notify("error", error?.message || "Không thể xuất file Excel");
    } finally {
      setExporting(false);
    }
  };

  // ===== RESET =====
  const reset = () => {
    setCurrentJobId(null);
    setTemplate(null);
  };

  return {
    template,
    templateLoading: getTemplateMutation.isPending,
    exporting,
    importing: importExcelMutation.isPending,
    currentJobId,
    getTemplate,
    importExcel,
    exportExcel,
    reset,
  };
};
