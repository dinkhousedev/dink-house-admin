"use client";

import { useState } from "react";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  Checkbox,
} from "@heroui/react";
import { Icon } from "@iconify/react";

import { deleteAccount } from "../actions";
import { AdminAccount } from "../types";

interface DeleteAccountModalProps {
  account: AdminAccount;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function DeleteAccountModal({
  account,
  isOpen,
  onClose,
  onSuccess,
}: DeleteAccountModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [hardDelete, setHardDelete] = useState(false);

  const handleDelete = async () => {
    setLoading(true);
    setError("");

    const result = await deleteAccount(account.id, hardDelete);

    if (result.success) {
      onSuccess();
      onClose();
    } else {
      setError(result.error || "Failed to delete account");
    }

    setLoading(false);
  };

  const handleClose = () => {
    setHardDelete(false);
    setError("");
    onClose();
  };

  return (
    <Modal isOpen={isOpen} size="lg" onClose={handleClose}>
      <ModalContent>
        {(onCloseModal) => (
          <>
            <ModalHeader className="flex flex-col gap-1">
              Delete Account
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
                <div className="rounded-lg bg-warning-50/10 border border-warning/20 p-4">
                  <div className="flex gap-3">
                    <Icon
                      className="text-warning flex-shrink-0 mt-0.5"
                      icon="solar:info-circle-bold"
                      width={20}
                    />
                    <div className="text-sm">
                      <p className="font-semibold text-warning">
                        Are you sure you want to delete this account?
                      </p>
                      <p className="mt-1 text-default-600">
                        <strong>User:</strong> {account.full_name}
                      </p>
                      <p className="text-default-600">
                        <strong>Email:</strong> {account.email}
                      </p>
                      <p className="text-default-600">
                        <strong>Username:</strong> {account.username}
                      </p>
                      <p className="text-default-600">
                        <strong>Role:</strong> {account.role.replace("_", " ")}
                      </p>
                    </div>
                  </div>
                </div>

                <Checkbox
                  color="danger"
                  isSelected={hardDelete}
                  onValueChange={setHardDelete}
                >
                  <div className="text-sm">
                    <p className="font-medium text-danger">
                      Permanently delete this account
                    </p>
                    <p className="text-tiny text-default-400">
                      This action cannot be undone. The account will be
                      permanently removed.
                    </p>
                  </div>
                </Checkbox>

                {!hardDelete && (
                  <div className="rounded-lg bg-default-100 p-3">
                    <p className="text-sm text-default-600">
                      The account will be deactivated and can be reactivated
                      later.
                    </p>
                  </div>
                )}
              </div>
            </ModalBody>
            <ModalFooter>
              <Button variant="light" onPress={handleClose}>
                Cancel
              </Button>
              <Button color="danger" isLoading={loading} onPress={handleDelete}>
                {hardDelete ? "Delete Permanently" : "Deactivate Account"}
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
}
