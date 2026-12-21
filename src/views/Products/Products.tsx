import { useCallback, useEffect, useMemo, useRef } from "react";
import { useTranslation } from "react-i18next";
import { faPlus, faCubes } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

// @sito/dashboard-app
import {
  ConfirmationDialog,
  Empty,
  GlobalActions,
  Page,
  PrettyGrid,
  useDeleteDialog,
  useRestoreDialog,
} from "@sito/dashboard-app";

// hooks
import {
  ProductsQueryKeys,
  useListSearch,
  RESTORE_NAME_IN_USE_KEY,
  useInfiniteProductsList,
  useMobileNavbar,
  useMutationErrorHandler,
  useSwipeDeleteState,
} from "hooks";

// views
import {
  PriceHistoryDialog,
  RecentTransactionsDialog,
  useCatalogTransactionsDialog,
  usePriceHistoryDialog,
} from "views/Transactions";

// lib
import { defaultProductsListFilters } from "lib";

// providers
import { useManager, useRegisterBottomNavAction } from "providers";

// components
import type { CatalogRowDto } from "components";
import {
  CatalogCard,
  LocalSearchInput,
  LocalSearchNoResults,
  QueryError,
} from "components";
import { getDeleteAction } from "../../components/Card/utils";
import { AddProductDialog, EditProductDialog } from "./components";

// hooks
import { useAddProductDialog, useEditProductDialog } from "./hooks";
import { productToCatalogRow } from "./utils";

export function Products() {
  const { t } = useTranslation();
  const manager = useManager();

  const handleMutationError = useMutationErrorHandler();

  const search = useListSearch();
  const filters = useMemo(
    () =>
      search.query
        ? { ...defaultProductsListFilters, name: search.query }
        : defaultProductsListFilters,
    [search.query],
  );

  const {
    data,
    isLoading,
    error,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useInfiniteProductsList({ filters });
  const items = useMemo(
    () =>
      data?.pages?.flatMap((page) => page.items.map(productToCatalogRow)) ?? [],
    [data?.pages],
  );

  const addProduct = useAddProductDialog();
  const editProduct = useEditProductDialog();
  const deleteProduct = useDeleteDialog({
    mutationFn: (ids) => manager.Products.softDelete(ids),
    ...ProductsQueryKeys.all(),
  });
  const swipeDelete = useSwipeDeleteState(deleteProduct.handleClose);
  const restoreProduct = useRestoreDialog({
    mutationFn: (ids) => manager.Products.restore(ids),
    onError: (restoreError) =>
      handleMutationError(restoreError, { uniqueKey: RESTORE_NAME_IN_USE_KEY }),
    ...ProductsQueryKeys.all(),
  });

  const productTransactions = useCatalogTransactionsDialog({
    filterKey: "productId",
    emptyMessage: t("_pages:products.transactionsEmpty"),
  });

  const productPrices = usePriceHistoryDialog("product");

  const getActions = useCallback(
    (record: CatalogRowDto) => [
      productPrices.action(record),
      productTransactions.action(record),
      deleteProduct.action(record),
      restoreProduct.action(record),
    ],
    [deleteProduct, restoreProduct, productTransactions, productPrices],
  );

  useMobileNavbar(t("_pages:products.title"));

  const openAddRef = useRef(addProduct.openDialog);
  useEffect(() => {
    openAddRef.current = addProduct.openDialog;
  }, [addProduct.openDialog]);

  useRegisterBottomNavAction(useCallback(() => openAddRef.current(), []));

  return (
    <Page
      showBackButton
      title={t("_pages:products.title")}
      isLoading={isLoading}
      addOptions={{
        onClick: () => addProduct.openDialog(),
        disabled: isLoading,
        tooltip: t("_pages:products.add"),
      }}
      queryKey={ProductsQueryKeys.all().queryKey}
    >
      {error ? (
        <QueryError error={error} />
      ) : (
        <>
          <LocalSearchInput
            value={search.value}
            onChange={search.setValue}
            placeholder={t("_pages:products.search")}
          />
          <PrettyGrid
            data={items}
            className="full-grid"
            hasMore={!!hasNextPage}
            loadingMore={isFetchingNextPage}
            onLoadMore={() => {
              if (!hasNextPage || isFetchingNextPage) return;
              void fetchNextPage();
            }}
            emptyComponent={
              search.query ? (
                <LocalSearchNoResults
                  query={search.query}
                  onClear={search.clear}
                  icon={faCubes}
                />
              ) : (
                <Empty
                  message={t("_pages:products.empty")}
                  iconProps={{ icon: faCubes }}
                  action={{
                    icon: <FontAwesomeIcon icon={faPlus} />,
                    id: GlobalActions.Add,
                    disabled: isLoading,
                    onClick: () => addProduct.openDialog(),
                    tooltip: t("_pages:products.add"),
                  }}
                />
              )
            }
            renderComponent={(item) => {
              const actions = getActions(item);
              const deleteAction = getDeleteAction(actions);

              return (
                <CatalogCard
                  {...item}
                  actions={actions}
                  showPhoto
                  onClick={() =>
                    editProduct.openDialog({ id: item.id, entity: item })
                  }
                  editLabel={t("_pages:products.forms.edit")}
                  editAriaLabel={t("_pages:products.forms.editAria")}
                  swipeDeleteOpen={swipeDelete.swipedId === item.id}
                  onSwipeDelete={
                    deleteAction
                      ? () => {
                          swipeDelete.openSwipe(item.id);
                          deleteAction.onClick(item);
                        }
                      : undefined
                  }
                />
              );
            }}
          />
          <AddProductDialog {...addProduct} />
          <EditProductDialog {...editProduct} />
          <RecentTransactionsDialog {...productTransactions.dialog} />
          <PriceHistoryDialog {...productPrices.dialog} />
          <ConfirmationDialog
            {...deleteProduct}
            handleClose={swipeDelete.handleDialogClose}
          />
          <ConfirmationDialog {...restoreProduct} />
        </>
      )}
    </Page>
  );
}
