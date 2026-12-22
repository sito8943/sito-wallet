import { useCallback, useRef } from "react";
import { useTranslation } from "react-i18next";

// icons
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFolderTree } from "@fortawesome/free-solid-svg-icons";

// @sito/dashboard-app
import { useAuth, useNotification, usePostDialog } from "@sito/dashboard-app";

// providers
import { useManager } from "providers";

// hooks
import {
  TransactionCategoriesQueryKeys,
  useTransactionCategoriesCommon,
} from "hooks";

// lib
import type { TransactionCategoryDto } from "lib";

// types
import type {
  MoveToGroupFormType,
  MoveToGroupPayload,
  MoveToGroupResult,
  UseMoveToGroupDialogOptions,
  UseMoveToGroupDialogType,
} from "../types";
import { TransactionCategoriesActions } from "../types";

// utils
import {
  NEW_GROUP_OPTION,
  NothingToMoveError,
  buildNewGroupDto,
  insertedId,
  planMove,
} from "../utils/moveToGroup";

const emptyForm: MoveToGroupFormType = {
  categories: [],
  groupId: "",
  newGroupName: "",
};

export function useMoveToGroupDialog(
  options: UseMoveToGroupDialogOptions = {},
): UseMoveToGroupDialogType {
  const { onMoved } = options;
  const { t } = useTranslation();
  const manager = useManager();
  const { account } = useAuth();
  const { showErrorNotification, showSuccessNotification } = useNotification();
  const categories = useTransactionCategoriesCommon();

  // A group created before a failed batch is reused on retry, so the retry
  // does not hit "name in use" on the group it just made.
  const createdGroupRef = useRef<{ name: string; id: number } | null>(null);

  const dialog = usePostDialog<
    MoveToGroupPayload,
    MoveToGroupResult,
    MoveToGroupFormType
  >({
    defaultValues: emptyForm,
    formToDto: (form) => {
      const isNew = form.groupId === NEW_GROUP_OPTION;
      return {
        categories: form.categories,
        groupId: isNew || !form.groupId ? null : Number(form.groupId),
        newGroupName: isNew ? form.newGroupName.trim() : null,
      };
    },
    mutationFn: async ({ categories: selected, groupId, newGroupName }) => {
      const all = categories.data ?? [];
      const first = selected[0];
      const plan = planMove(selected, all, groupId);
      const skipped = selected.length - plan.movable.length;
      if (!plan.movable.length || !first) throw new NothingToMoveError();

      let targetId = groupId;
      let groupName = all.find((group) => group.id === groupId)?.name ?? "";

      if (newGroupName !== null) {
        const reusable = createdGroupRef.current;
        if (reusable?.name === newGroupName) {
          targetId = reusable.id;
        } else {
          const createdId = insertedId(
            await manager.TransactionCategories.insert(
              buildNewGroupDto(newGroupName, first.type, account?.id ?? 0),
            ),
          );
          createdGroupRef.current = { name: newGroupName, id: createdId };
          targetId = createdId;
        }
        groupName = newGroupName;
      }

      if (targetId === null) throw new NothingToMoveError();

      const count = await manager.TransactionCategories.move({
        ids: plan.movable.map((category) => category.id),
        parentId: targetId,
      });
      createdGroupRef.current = null;
      return { count, skipped, groupName };
    },
    onSuccess: ({ count, skipped, groupName }) => {
      const message = t("_pages:transactionCategories.move.successMessage", {
        count,
        group: groupName,
      });
      showSuccessNotification({
        message: skipped
          ? `${message} ${t("_pages:transactionCategories.move.skipped", { count: skipped })}`
          : message,
      });
      onMoved?.();
    },
    title: t("_pages:transactionCategories.move.title"),
    onError: (error) => {
      if (error instanceof NothingToMoveError) {
        showErrorNotification({
          message: t("_pages:transactionCategories.move.nothingToMove"),
        });
        return;
      }
      showErrorNotification({
        message: t("_pages:transactionCategories.move.failed"),
      });
    },
    ...TransactionCategoriesQueryKeys.all(),
  });

  const { openDialog, reset, isLoading } = dialog;

  const handleOpenDialog = useCallback(
    (selected: TransactionCategoryDto[]) => {
      createdGroupRef.current = null;
      reset?.({ ...emptyForm, categories: selected });
      openDialog();
    },
    [openDialog, reset],
  );

  const action = useCallback(
    (record: TransactionCategoryDto) => ({
      id: TransactionCategoriesActions.MoveToGroup,
      tooltip: t("_pages:transactionCategories.move.text"),
      icon: <FontAwesomeIcon icon={faFolderTree} />,
      onClick: () => handleOpenDialog([record]),
      multiple: true,
      onMultipleClick: handleOpenDialog,
      disabled: isLoading || !!record.deletedAt,
      hidden: !!record.deletedAt,
    }),
    [handleOpenDialog, isLoading, t],
  );

  /** Page toolbar button; the page decides what it starts (pick mode). */
  const toolbarAction = useCallback(
    (onClick: () => void) => ({
      id: TransactionCategoriesActions.MoveToGroup,
      tooltip: t("_pages:transactionCategories.move.text"),
      icon: <FontAwesomeIcon icon={faFolderTree} />,
      onClick,
      disabled: isLoading,
    }),
    [isLoading, t],
  );

  return { action, toolbarAction, openWith: handleOpenDialog, ...dialog };
}
