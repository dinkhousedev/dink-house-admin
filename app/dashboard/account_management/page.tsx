"use client";

import { useState, useEffect } from "react";
import { Button } from "@heroui/button";
import { Chip } from "@heroui/chip";
import { Icon } from "@iconify/react";

import AccountsTable from "./components/accounts-table";
import AddAccountModal from "./components/add-account-modal";
import { getAccounts } from "./actions";
import { AdminAccount, AccountFilters } from "./types";

export default function AccountManagementPage() {
  const [accounts, setAccounts] = useState<AdminAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<AccountFilters>({});
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [totalAccounts, setTotalAccounts] = useState(0);

  const loadAccounts = async () => {
    setLoading(true);
    const result = await getAccounts(filters);

    if (result.success) {
      setAccounts(result.data || []);
      setTotalAccounts(result.total || 0);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadAccounts();
  }, [filters]);

  const handleAccountAdded = () => {
    setIsAddModalOpen(false);
    loadAccounts();
  };

  const handleAccountUpdated = () => {
    loadAccounts();
  };

  const handleAccountDeleted = () => {
    loadAccounts();
  };

  return (
    <div className="h-full w-full p-6">
      <div className="mb-[18px] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold leading-[32px]">
            Account Management
          </h1>
          <Chip
            className="text-default-500 hidden items-center sm:flex"
            size="sm"
            variant="flat"
          >
            {totalAccounts}
          </Chip>
        </div>
        <Button
          color="primary"
          endContent={<Icon icon="solar:add-circle-bold" width={20} />}
          onPress={() => setIsAddModalOpen(true)}
        >
          Add Account
        </Button>
      </div>

      <AccountsTable
        accounts={accounts}
        filters={filters}
        loading={loading}
        onAccountDeleted={handleAccountDeleted}
        onAccountUpdated={handleAccountUpdated}
        onFiltersChange={setFilters}
      />

      <AddAccountModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSuccess={handleAccountAdded}
      />
    </div>
  );
}
