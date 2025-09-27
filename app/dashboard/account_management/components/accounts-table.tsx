"use client";

import { useState, useMemo, useCallback } from "react";
import {
  Table,
  TableHeader,
  TableColumn,
  TableBody,
  TableRow,
  TableCell,
  Input,
  Button,
  Chip,
  User,
  Pagination,
  Selection,
  SortDescriptor,
  Popover,
  PopoverTrigger,
  PopoverContent,
  RadioGroup,
  Radio,
  Tooltip,
  Spinner,
} from "@heroui/react";
import { SearchIcon } from "@heroui/shared-icons";
import { Icon } from "@iconify/react";

import { AdminAccount, AccountFilters } from "../types";
import { toggleAccountStatus } from "../actions";

import EditAccountModal from "./edit-account-modal";
import DeleteAccountModal from "./delete-account-modal";
import ResetPasswordModal from "./reset-password-modal";

interface AccountsTableProps {
  accounts: AdminAccount[];
  loading: boolean;
  filters: AccountFilters;
  onFiltersChange: (filters: AccountFilters) => void;
  onAccountUpdated: () => void;
  onAccountDeleted: () => void;
}

const roleColors: Record<
  string,
  "default" | "primary" | "secondary" | "success" | "warning" | "danger"
> = {
  super_admin: "danger",
  admin: "warning",
  manager: "primary",
  coach: "secondary",
  editor: "success",
  viewer: "default",
};

const columns = [
  { uid: "user", name: "User", sortable: true },
  { uid: "username", name: "Username", sortable: true },
  { uid: "role", name: "Role", sortable: true },
  { uid: "department", name: "Department", sortable: true },
  { uid: "status", name: "Status", sortable: false },
  { uid: "last_login", name: "Last Login", sortable: true },
  { uid: "created_at", name: "Created", sortable: true },
  { uid: "actions", name: "Actions", sortable: false },
];

export default function AccountsTable({
  accounts,
  loading,
  filters,
  onFiltersChange,
  onAccountUpdated,
  onAccountDeleted,
}: AccountsTableProps) {
  const [selectedKeys, setSelectedKeys] = useState<Selection>(new Set([]));
  const [sortDescriptor, setSortDescriptor] = useState<SortDescriptor>({
    column: "created_at",
    direction: "descending",
  });
  const [page, setPage] = useState(1);
  const [rowsPerPage] = useState(10);

  const [editAccount, setEditAccount] = useState<AdminAccount | null>(null);
  const [deleteAccount, setDeleteAccount] = useState<AdminAccount | null>(null);
  const [resetPasswordAccount, setResetPasswordAccount] =
    useState<AdminAccount | null>(null);

  const [filterValue, setFilterValue] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const handleToggleStatus = async (account: AdminAccount) => {
    const result = await toggleAccountStatus(account.id);

    if (result.success) {
      onAccountUpdated();
    }
  };

  const filteredItems = useMemo(() => {
    let filtered = [...accounts];

    if (filterValue) {
      filtered = filtered.filter(
        (account) =>
          account.full_name.toLowerCase().includes(filterValue.toLowerCase()) ||
          account.email.toLowerCase().includes(filterValue.toLowerCase()) ||
          account.username.toLowerCase().includes(filterValue.toLowerCase()),
      );
    }

    if (roleFilter !== "all") {
      filtered = filtered.filter((account) => account.role === roleFilter);
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter((account) =>
        statusFilter === "active" ? account.is_active : !account.is_active,
      );
    }

    return filtered;
  }, [accounts, filterValue, roleFilter, statusFilter]);

  const pages = Math.ceil(filteredItems.length / rowsPerPage) || 1;

  const items = useMemo(() => {
    const start = (page - 1) * rowsPerPage;
    const end = start + rowsPerPage;

    return filteredItems.slice(start, end);
  }, [page, filteredItems, rowsPerPage]);

  const sortedItems = useMemo(() => {
    return [...items].sort((a: AdminAccount, b: AdminAccount) => {
      const first = a[sortDescriptor.column as keyof AdminAccount];
      const second = b[sortDescriptor.column as keyof AdminAccount];
      const cmp = first < second ? -1 : first > second ? 1 : 0;

      return sortDescriptor.direction === "descending" ? -cmp : cmp;
    });
  }, [sortDescriptor, items]);

  const onSearchChange = useCallback((value?: string) => {
    if (value) {
      setFilterValue(value);
      setPage(1);
    } else {
      setFilterValue("");
    }
  }, []);

  const onFilterChange = useCallback(() => {
    onFiltersChange({
      search: filterValue || undefined,
      role: roleFilter !== "all" ? (roleFilter as any) : undefined,
      status: statusFilter !== "all" ? (statusFilter as any) : undefined,
    });
  }, [filterValue, roleFilter, statusFilter, onFiltersChange]);

  const renderCell = useCallback(
    (account: AdminAccount, columnKey: React.Key) => {
      switch (columnKey) {
        case "user":
          return (
            <User
              avatarProps={{
                radius: "lg",
                src: undefined,
                name: account.full_name[0],
              }}
              description={account.email}
              name={account.full_name}
            />
          );
        case "username":
          return <span className="text-small">{account.username}</span>;
        case "role":
          return (
            <Chip
              className="capitalize"
              color={roleColors[account.role]}
              size="sm"
              variant="flat"
            >
              {account.role.replace("_", " ")}
            </Chip>
          );
        case "department":
          return (
            <span className="text-small">{account.department || "-"}</span>
          );
        case "status":
          return (
            <Chip
              className="capitalize"
              color={account.is_active ? "success" : "danger"}
              size="sm"
              variant="dot"
            >
              {account.is_active ? "Active" : "Inactive"}
            </Chip>
          );
        case "last_login":
          return (
            <span className="text-small">
              {account.last_login
                ? new Date(account.last_login).toLocaleDateString()
                : "Never"}
            </span>
          );
        case "created_at":
          return (
            <span className="text-small">
              {new Date(account.created_at).toLocaleDateString()}
            </span>
          );
        case "actions":
          return (
            <div className="relative flex items-center justify-end gap-2">
              <Tooltip content="Edit">
                <Button
                  isIconOnly
                  size="sm"
                  variant="light"
                  onPress={() => setEditAccount(account)}
                >
                  <Icon icon="solar:pen-bold" width={18} />
                </Button>
              </Tooltip>
              <Tooltip content="Reset Password">
                <Button
                  isIconOnly
                  size="sm"
                  variant="light"
                  onPress={() => setResetPasswordAccount(account)}
                >
                  <Icon icon="solar:lock-password-bold" width={18} />
                </Button>
              </Tooltip>
              <Tooltip content={account.is_active ? "Deactivate" : "Activate"}>
                <Button
                  isIconOnly
                  size="sm"
                  variant="light"
                  onPress={() => handleToggleStatus(account)}
                >
                  <Icon
                    icon={
                      account.is_active
                        ? "solar:shield-cross-bold"
                        : "solar:shield-check-bold"
                    }
                    width={18}
                  />
                </Button>
              </Tooltip>
              <Tooltip content="Delete">
                <Button
                  isIconOnly
                  color="danger"
                  size="sm"
                  variant="light"
                  onPress={() => setDeleteAccount(account)}
                >
                  <Icon icon="solar:trash-bin-trash-bold" width={18} />
                </Button>
              </Tooltip>
            </div>
          );
        default:
          return null;
      }
    },
    [],
  );

  const topContent = useMemo(() => {
    return (
      <div className="flex items-center gap-4 overflow-auto px-[6px] py-[4px]">
        <div className="flex items-center gap-3">
          <Input
            className="min-w-[200px]"
            endContent={<SearchIcon className="text-default-400" width={16} />}
            placeholder="Search accounts..."
            size="sm"
            value={filterValue}
            onValueChange={onSearchChange}
          />
          <Popover placement="bottom">
            <PopoverTrigger>
              <Button
                className="bg-default-100 text-default-800"
                size="sm"
                startContent={
                  <Icon
                    className="text-default-400"
                    icon="solar:tuning-2-linear"
                    width={16}
                  />
                }
              >
                Filter
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80">
              <div className="flex w-full flex-col gap-6 px-2 py-4">
                <RadioGroup
                  label="Role"
                  value={roleFilter}
                  onValueChange={setRoleFilter}
                >
                  <Radio value="all">All</Radio>
                  <Radio value="super_admin">Super Admin</Radio>
                  <Radio value="admin">Admin</Radio>
                  <Radio value="manager">Manager</Radio>
                  <Radio value="coach">Coach</Radio>
                  <Radio value="editor">Editor</Radio>
                  <Radio value="viewer">Viewer</Radio>
                </RadioGroup>

                <RadioGroup
                  label="Status"
                  value={statusFilter}
                  onValueChange={setStatusFilter}
                >
                  <Radio value="all">All</Radio>
                  <Radio value="active">Active</Radio>
                  <Radio value="inactive">Inactive</Radio>
                </RadioGroup>
              </div>
            </PopoverContent>
          </Popover>
          <Button size="sm" variant="flat" onPress={onFilterChange}>
            Apply Filters
          </Button>
        </div>
      </div>
    );
  }, [filterValue, roleFilter, statusFilter, onSearchChange, onFilterChange]);

  const bottomContent = useMemo(() => {
    return (
      <div className="flex items-center justify-between px-2 py-2">
        <Pagination
          isCompact
          showControls
          showShadow
          color="primary"
          page={page}
          total={pages}
          onChange={setPage}
        />
        <span className="text-small text-default-400">
          {`${filteredItems.length} accounts`}
        </span>
      </div>
    );
  }, [page, pages, filteredItems.length]);

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <>
      <Table
        isHeaderSticky
        aria-label="Accounts table"
        bottomContent={bottomContent}
        bottomContentPlacement="outside"
        selectedKeys={selectedKeys}
        selectionMode="multiple"
        sortDescriptor={sortDescriptor}
        topContent={topContent}
        topContentPlacement="outside"
        onSelectionChange={setSelectedKeys}
        onSortChange={setSortDescriptor}
      >
        <TableHeader columns={columns}>
          {(column) => (
            <TableColumn
              key={column.uid}
              align={column.uid === "actions" ? "end" : "start"}
              allowsSorting={column.sortable}
            >
              {column.name}
            </TableColumn>
          )}
        </TableHeader>
        <TableBody emptyContent="No accounts found" items={sortedItems}>
          {(item) => (
            <TableRow key={item.id}>
              {(columnKey) => (
                <TableCell>{renderCell(item, columnKey)}</TableCell>
              )}
            </TableRow>
          )}
        </TableBody>
      </Table>

      {editAccount && (
        <EditAccountModal
          account={editAccount}
          isOpen={!!editAccount}
          onClose={() => setEditAccount(null)}
          onSuccess={onAccountUpdated}
        />
      )}

      {deleteAccount && (
        <DeleteAccountModal
          account={deleteAccount}
          isOpen={!!deleteAccount}
          onClose={() => setDeleteAccount(null)}
          onSuccess={onAccountDeleted}
        />
      )}

      {resetPasswordAccount && (
        <ResetPasswordModal
          account={resetPasswordAccount}
          isOpen={!!resetPasswordAccount}
          onClose={() => setResetPasswordAccount(null)}
          onSuccess={onAccountUpdated}
        />
      )}
    </>
  );
}
