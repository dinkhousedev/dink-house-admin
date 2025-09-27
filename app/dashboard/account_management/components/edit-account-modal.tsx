"use client";

import { useState, useEffect } from "react";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  Input,
  Select,
  SelectItem,
  Switch,
} from "@heroui/react";
import { Icon } from "@iconify/react";

import { updateAccount } from "../actions";
import { AdminAccount, AdminRole } from "../types";

import { ADMIN_ROLES } from "@/config/roles";

interface EditAccountModalProps {
  account: AdminAccount;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const formatRoleLabel = (role: AdminRole): string =>
  role
    .split("_")
    .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
    .join(" ");

const roles: { value: AdminRole; label: string }[] = [...ADMIN_ROLES]
  .reverse()
  .map((role) => ({
    value: role,
    label: formatRoleLabel(role),
  }));

export default function EditAccountModal({
  account,
  isOpen,
  onClose,
  onSuccess,
}: EditAccountModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    firstName: account.first_name,
    lastName: account.last_name,
    role: account.role,
    department: account.department || "",
    phone: account.phone || "",
    isActive: account.is_active,
  });

  useEffect(() => {
    setFormData({
      firstName: account.first_name,
      lastName: account.last_name,
      role: account.role,
      department: account.department || "",
      phone: account.phone || "",
      isActive: account.is_active,
    });
  }, [account]);

  const handleSubmit = async () => {
    setLoading(true);
    setError("");

    const result = await updateAccount(account.id, formData);

    if (result.success) {
      onSuccess();
      onClose();
    } else {
      setError(result.error || "Failed to update account");
    }

    setLoading(false);
  };

  const isValid = formData.firstName && formData.lastName;

  return (
    <Modal isOpen={isOpen} size="2xl" onClose={onClose}>
      <ModalContent>
        {(onCloseModal) => (
          <>
            <ModalHeader className="flex flex-col gap-1">
              Edit Account
            </ModalHeader>
            <ModalBody>
              {error && (
                <div className="mb-4 rounded-lg bg-danger-50/10 border border-danger/20 p-3">
                  <div className="flex gap-2">
                    <Icon
                      className="text-danger flex-shrink-0 mt-0.5"
                      icon="solar:danger-triangle-bold"
                      width={20}
                    />
                    <span className="text-sm text-danger">{error}</span>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <Input
                  isDisabled
                  isReadOnly
                  label="Email"
                  value={account.email}
                />
                <Input
                  isDisabled
                  isReadOnly
                  label="Username"
                  value={account.username}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Input
                  isRequired
                  label="First Name"
                  placeholder="John"
                  value={formData.firstName}
                  onValueChange={(value) =>
                    setFormData({ ...formData, firstName: value })
                  }
                />
                <Input
                  isRequired
                  label="Last Name"
                  placeholder="Doe"
                  value={formData.lastName}
                  onValueChange={(value) =>
                    setFormData({ ...formData, lastName: value })
                  }
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Select
                  label="Role"
                  placeholder="Select role"
                  selectedKeys={[formData.role]}
                  onSelectionChange={(keys) => {
                    const value = Array.from(keys)[0] as AdminRole;

                    setFormData({ ...formData, role: value });
                  }}
                >
                  {roles.map((role) => (
                    <SelectItem key={role.value} value={role.value}>
                      {role.label}
                    </SelectItem>
                  ))}
                </Select>
                <Input
                  label="Department"
                  placeholder="Engineering"
                  value={formData.department}
                  onValueChange={(value) =>
                    setFormData({ ...formData, department: value })
                  }
                />
              </div>

              <Input
                label="Phone"
                placeholder="+1 (555) 123-4567"
                value={formData.phone}
                onValueChange={(value) =>
                  setFormData({ ...formData, phone: value })
                }
              />

              <div className="flex items-center justify-between py-2">
                <div>
                  <p className="text-small font-medium">Account Status</p>
                  <p className="text-tiny text-default-400">
                    Deactivating will prevent login
                  </p>
                </div>
                <Switch
                  isSelected={formData.isActive}
                  onValueChange={(value) =>
                    setFormData({ ...formData, isActive: value })
                  }
                />
              </div>
            </ModalBody>
            <ModalFooter>
              <Button color="danger" variant="light" onPress={onClose}>
                Cancel
              </Button>
              <Button
                color="primary"
                isDisabled={!isValid}
                isLoading={loading}
                onPress={handleSubmit}
              >
                Update Account
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
}
