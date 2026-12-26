import { Button, Descriptions, Modal } from "antd";
import { checkCanPermission } from "@/shared/utils/permission.util";
import { CustomizeColumnButton } from "@/shared/components/table";
import { AddButton } from "@/shared/components";
import { ButtonFilter } from "@/shared/components/filters";
import { Panel } from "@/shared/components";
import { SearchInput } from "@/shared/components";
import { useUserStore } from "./user.store";
import { usePageState } from "@/shared/hooks/usePageState";
import { filterUses, sortItems } from "./user.model";
import { User } from "@/shared/base/entity";
import { AddUpdateModal, UserTable } from "./components";
import { useUserHandlers } from "./user.handlers";
import { SortOrder } from "@/shared/constants";

export const UserPage: React.FC = () => {
  const {
    isFilterActive,
    keyword,
    page,
    size,
    sortBy,
    sortOrder,
    filter,
    reload,
    status,
    setPage,
    setSize,

    open,
    openDetail,
    setOpenDetail,
    setOpen,
    rowData,
    setRowData,

    pageAction,
  } = usePageState<User>({
    filterUses,
    sortBy: "createdAt",
    sortOrder: SortOrder.DESC,
    status: "active",
  });

  const { data, errors, loading, creating, updating, pagination, create, update, remove, getById } =
    useUserStore(
      {
        keyword,
        page,
        size,
        reload,
        sortBy,
        sortOrder,
        isActive: status === "active" ? true : status === "inactive" ? false : undefined,
        ...filter,
      },
      () => {
        pageAction.handleClose();
      },
    );

  const { handleOpenAdd, handleOpenEdit, handleDelete } = useUserHandlers({
    create,
    update,
    remove,
    getById,
    setOpen,
    setRowData,
  });

  const handleOpenDetail = (record: User) => {
    getById?.(record.id, { onSuccess: (detail) => {
      if (!detail) return;
      setRowData(detail);
      setOpenDetail(true);
    } });
  };

  return (
    <div className="flex flex-col h-full w-full gap-3">
      <div className="flex items-center justify-between gap-3 flex-shrink-0">
        <SearchInput value={keyword} onSearch={pageAction.handleSearch} />
        <div className="flex items-center gap-3">
          <ButtonFilter
            filterActive={isFilterActive || status !== "all"}
            sortItems={sortItems}
            sortValue={{ sortBy, sortOrder }}
            onSortChange={pageAction.handleSortChange}
            filterUses={filterUses}
            onClearFilter={() => {
              pageAction.resetFilter();
              pageAction.handleStatusChange("all");
            }}
            enumFilters={[
              {
                label: "Trạng thái hoạt động",
                items: [
                  { label: "Đang hoạt động", key: "active" },
                  { label: "Ngừng hoạt động", key: "inactive" },
                ],
                value: status === "all" ? undefined : status,
                onChange: (value?: string) => pageAction.handleStatusChange(value || "all"),
              },
            ]}
          />
          <CustomizeColumnButton tableKey="user-table" />
          <AddButton onOpenAdd={handleOpenAdd} />
        </div>
      </div>
      <Panel>
        <UserTable
          dataSource={data}
          loading={loading}
          pagination={pagination}
          setPage={setPage}
          setSize={setSize}
          onViewDetail={handleOpenDetail}
        />
      </Panel>

      <Modal open={openDetail} title={rowData?.name} onCancel={() => pageAction.handleClose()}
        footer={rowData && <>
          {handleDelete && checkCanPermission(rowData, "delete") && (
            <Button danger onClick={() => handleDelete(rowData)}>Xóa</Button>
          )}
          {handleOpenEdit && checkCanPermission(rowData, "update") && (
            <Button type="primary" onClick={() => {
              setOpenDetail(false);
              handleOpenEdit(rowData);
            }}>Chỉnh sửa</Button>
          )}
        </>}>
        {rowData && (
          <Descriptions size="small" bordered column={1}>
            <Descriptions.Item label="Mã người dùng">{rowData.code}</Descriptions.Item>
            <Descriptions.Item label="Tên đăng nhập">{rowData.username}</Descriptions.Item>
            <Descriptions.Item label="Email">{rowData.email || "—"}</Descriptions.Item>
            <Descriptions.Item label="Số điện thoại">{rowData.phone || "—"}</Descriptions.Item>
            <Descriptions.Item label="Trạng thái">{rowData.isActive ? "Đang hoạt động" : "Ngừng hoạt động"}</Descriptions.Item>
            <Descriptions.Item label="Ghi chú">{rowData.note || "—"}</Descriptions.Item>
          </Descriptions>
        )}
      </Modal>
      <AddUpdateModal
        open={open}
        errors={errors}
        loading={creating || updating}
        editData={rowData}
        onAdd={create}
        onEdit={update}
        onClose={pageAction.handleClose}
      />
    </div>
  );
};
