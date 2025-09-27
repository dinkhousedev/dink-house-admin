"use client";

import { useState } from "react";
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
  Checkbox,
  Divider,
} from "@heroui/react";
import { Icon } from "@iconify/react";

import { createAccount, generatePassword } from "../actions";
import { AdminRole } from "../types";

import { ADMIN_ROLES } from "@/config/roles";

interface AddAccountModalProps {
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

export default function AddAccountModal({
  isOpen,
  onClose,
  onSuccess,
}: AddAccountModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    email: "",
    username: "",
    password: "",
    firstName: "",
    lastName: "",
    role: "viewer" as AdminRole,
    department: "",
    phone: "",
    sendEmail: false,
  });

  const handleGeneratePassword = async () => {
    const password = await generatePassword();

    setFormData({ ...formData, password });
    setShowPassword(true);
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError("");

    const result = await createAccount(formData);

    if (result.success) {
      onSuccess();
      handleClose();
    } else {
      setError(result.error || "Failed to create account");
    }

    setLoading(false);
  };

  const handleClose = () => {
    setFormData({
      email: "",
      username: "",
      password: "",
      firstName: "",
      lastName: "",
      role: "viewer",
      department: "",
      phone: "",
      sendEmail: false,
    });
    setError("");
    setShowPassword(false);
    onClose();
  };

  const isValid =
    formData.email &&
    formData.username &&
    formData.password &&
    formData.firstName &&
    formData.lastName;

  return (
    <Modal isOpen={isOpen} size="2xl" onClose={handleClose}>
      <ModalContent>
        {(onCloseModal) => (
          <>
            <ModalHeader className="flex flex-col gap-1">
              Create New Account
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
                <Input
                  isRequired
                  label="Email"
                  placeholder="john.doe@example.com"
                  type="email"
                  value={formData.email}
                  onValueChange={(value) =>
                    setFormData({ ...formData, email: value })
                  }
                />
                <Input
                  isRequired
                  label="Username"
                  placeholder="johndoe"
                  value={formData.username}
                  onValueChange={(value) =>
                    setFormData({ ...formData, username: value })
                  }
                />
              </div>

              <div className="flex gap-2">
                <Input
                  isRequired
                  endContent={
                    <button
                      className="focus:outline-none"
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      <Icon
                        className="text-default-400"
                        icon={
                          showPassword
                            ? "solar:eye-closed-linear"
                            : "solar:eye-linear"
                        }
                        width={20}
                      />
                    </button>
                  }
                  label="Password"
                  placeholder="Enter password"
                  type={showPassword ? "text" : "password"}
                  value={formData.password}
                  onValueChange={(value) =>
                    setFormData({ ...formData, password: value })
                  }
                />
                <Button
                  className="mt-6"
                  variant="flat"
                  onPress={handleGeneratePassword}
                >
                  Generate
                </Button>
              </div>

              <Divider />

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

              <Checkbox
                isSelected={formData.sendEmail}
                onValueChange={(value) =>
                  setFormData({ ...formData, sendEmail: value })
                }
              >
                Send welcome email with credentials
              </Checkbox>
            </ModalBody>
            <ModalFooter>
              <Button color="danger" variant="light" onPress={handleClose}>
                Cancel
              </Button>
              <Button
                color="primary"
                isDisabled={!isValid}
                isLoading={loading}
                onPress={handleSubmit}
              >
                Create Account
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
}
