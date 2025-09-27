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
  Checkbox,
} from "@heroui/react";
import { Icon } from "@iconify/react";

import { resetPassword, generatePassword } from "../actions";
import { AdminAccount } from "../types";

interface ResetPasswordModalProps {
  account: AdminAccount;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function ResetPasswordModal({
  account,
  isOpen,
  onClose,
  onSuccess,
}: ResetPasswordModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [sendEmail, setSendEmail] = useState(false);

  const handleGeneratePassword = async () => {
    const newPassword = await generatePassword();

    setPassword(newPassword);
    setConfirmPassword(newPassword);
    setShowPassword(true);
  };

  const handleSubmit = async () => {
    if (password !== confirmPassword) {
      setError("Passwords do not match");

      return;
    }

    setLoading(true);
    setError("");

    const result = await resetPassword(account.id, password);

    if (result.success) {
      onSuccess();
      handleClose();
    } else {
      setError(result.error || "Failed to reset password");
    }

    setLoading(false);
  };

  const handleClose = () => {
    setPassword("");
    setConfirmPassword("");
    setShowPassword(false);
    setSendEmail(false);
    setError("");
    onClose();
  };

  const isValid = password && confirmPassword && password === confirmPassword;

  return (
    <Modal isOpen={isOpen} size="lg" onClose={handleClose}>
      <ModalContent>
        {(onCloseModal) => (
          <>
            <ModalHeader className="flex flex-col gap-1">
              Reset Password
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

              <div className="space-y-4">
                <div className="rounded-lg bg-default-100 p-3">
                  <p className="text-sm font-medium">Resetting password for:</p>
                  <p className="text-sm text-default-600">
                    {account.full_name}
                  </p>
                  <p className="text-sm text-default-500">{account.email}</p>
                </div>

                <div className="space-y-3">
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
                      label="New Password"
                      placeholder="Enter new password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onValueChange={setPassword}
                    />
                    <Button
                      className="mt-6"
                      variant="flat"
                      onPress={handleGeneratePassword}
                    >
                      Generate
                    </Button>
                  </div>

                  <Input
                    isRequired
                    color={
                      confirmPassword && password !== confirmPassword
                        ? "danger"
                        : "default"
                    }
                    errorMessage={
                      confirmPassword && password !== confirmPassword
                        ? "Passwords do not match"
                        : ""
                    }
                    label="Confirm Password"
                    placeholder="Confirm new password"
                    type={showPassword ? "text" : "password"}
                    value={confirmPassword}
                    onValueChange={setConfirmPassword}
                  />
                </div>

                <Checkbox isSelected={sendEmail} onValueChange={setSendEmail}>
                  Send new password to user's email
                </Checkbox>

                <div className="rounded-lg bg-warning-50/10 border border-warning/20 p-3">
                  <div className="flex gap-2">
                    <Icon
                      className="text-warning flex-shrink-0 mt-0.5"
                      icon="solar:info-circle-bold"
                      width={20}
                    />
                    <p className="text-sm text-warning">
                      The user will need to use this new password on their next
                      login.
                    </p>
                  </div>
                </div>
              </div>
            </ModalBody>
            <ModalFooter>
              <Button variant="light" onPress={handleClose}>
                Cancel
              </Button>
              <Button
                color="primary"
                isDisabled={!isValid}
                isLoading={loading}
                onPress={handleSubmit}
              >
                Reset Password
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
}
