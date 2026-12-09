import { useCallback, useEffect, useMemo, useRef } from "react";
import { useTranslation } from "react-i18next";

// @sito/dashboard-app
import {
  ConfirmationDialog,
  Empty,
  GlobalActions,
  Page,
  PrettyGrid,
  useDeleteDialog,
  useNotification,
  useRestoreDialog,
} from "@sito/dashboard-app";

import { faPlus, faUsers } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

// providers
import { useManager, useRegisterBottomNavAction } from "providers";

// lib
import type { UserDto } from "lib";
import { isFeatureDisabledBusinessError } from "lib";

// components
import { MobileSelectionBar, QueryError } from "components";
import {
  AddUserDialog,
  EditUserDialog,
  ResetUserDialog,
  UserCard,
} from "./components";

// hooks
import {
  UsersQueryKeys,
  useInfiniteUsersList,
  useMobileMultiSelection,
  useMobileNavbar,
} from "hooks";
import { useAddUser, useEditUser, useResetUser } from "./hooks";

// styles
import "./styles.css";

export function Users() {
  const { t } = useTranslation();
  const { showErrorNotification } = useNotification();

  const manager = useManager();
  const usersClient = "Users" in manager ? manager.Users : null;

  const {
    data,
    isLoading,
    error,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useInfiniteUsersList({});

  const items = useMemo(
    () => data?.pages?.flatMap((page) => page.items) ?? [],
    [data?.pages],
  );

  useEffect(() => {
    if (!isFeatureDisabledBusinessError(error)) return;

    showErrorNotification({
      message: t("_pages:featureFlags.moduleUnavailable"),
    });
  }, [error, showErrorNotification, t]);

  const deleteUser = useDeleteDialog({
    mutationFn: async (ids) => {
      if (!usersClient) throw new Error("users.featureDisabled");
      return await usersClient.softDelete(ids);
    },
    ...UsersQueryKeys.all(),
  });

  const restoreUser = useRestoreDialog({
    mutationFn: async (ids) => {
      if (!usersClient) throw new Error("users.featureDisabled");
      return await usersClient.restore(ids);
    },
    ...UsersQueryKeys.all(),
  });

  const addUser = useAddUser();
  const editUser = useEditUser();
  const resetUser = useResetUser();

  const getActions = useCallback(
    (record: UserDto) => [
      resetUser.action(record),
      deleteUser.action(record),
      // restore defaults to multiple:false in the lib; enable batch restore
      { ...restoreUser.action(record), multiple: true },
    ],
    [deleteUser, restoreUser, resetUser],
  );

  const mobileSelection = useMobileMultiSelection<UserDto>({
    items,
    getActions,
  });

  useMobileNavbar(t("_pages:users.title"), []);

  const openAddUserRef = useRef(addUser.openDialog);
  useEffect(() => {
    openAddUserRef.current = addUser.openDialog;
  }, [addUser.openDialog]);

  useRegisterBottomNavAction(
    useCallback(() => {
      if (!usersClient) return;
      openAddUserRef.current();
    }, [usersClient]),
  );

  return (
    <Page
      showBackButton
      title={t("_pages:users.title")}
      isLoading={isLoading}
      addOptions={{
        onClick: () => addUser.openDialog(),
        disabled: isLoading || !usersClient,
        tooltip: t("_pages:users.add"),
      }}
      queryKey={UsersQueryKeys.all().queryKey}
    >
      {!error ? (
        <>
          <MobileSelectionBar
            className="user-selection-bar"
            count={mobileSelection.selectedCount}
            multiActions={mobileSelection.multiActions}
            onActionClick={mobileSelection.onMultiActionClick}
            onCancel={mobileSelection.clearSelection}
          />
          <PrettyGrid
            data={items}
            className="users-grid"
            hasMore={!!hasNextPage}
            loadingMore={isFetchingNextPage}
            onLoadMore={() => {
              if (!hasNextPage || isFetchingNextPage) return;
              void fetchNextPage();
            }}
            emptyComponent={
              <Empty
                message={t("_pages:users.empty")}
                iconProps={{
                  icon: faUsers,
                  className: "users-empty-icon",
                }}
                action={{
                  icon: <FontAwesomeIcon icon={faPlus} />,
                  id: GlobalActions.Add,
                  disabled: isLoading || !usersClient,
                  onClick: () => addUser.openDialog(),
                  tooltip: t("_pages:users.add"),
                }}
              />
            }
            renderComponent={(user) => (
              <UserCard
                actions={getActions(user)}
                onClick={() =>
                  editUser.openDialog({ id: user.id, entity: user })
                }
                selectionMode={mobileSelection.selectionMode}
                selected={mobileSelection.isSelected(user.id)}
                onSelect={mobileSelection.onToggleRowSelection}
                onLongPress={mobileSelection.onLongPressRow}
                {...user}
              />
            )}
          />

          <AddUserDialog {...addUser} />
          <EditUserDialog {...editUser} />
          <ResetUserDialog {...resetUser} />
          <ConfirmationDialog {...deleteUser} />
          <ConfirmationDialog {...restoreUser} />
        </>
      ) : (
        <QueryError error={error} />
      )}
    </Page>
  );
}
