import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { faCalculator, faFilter } from "@fortawesome/free-solid-svg-icons";

// @sito/dashboard-app
import {
  Dialog,
  IconButton,
  useMutationForm,
  useNotification,
} from "@sito/dashboard-app";

// hooks
import { ProfileQueryKeys, useAccountById, useMyProfile } from "hooks";

// providers
import { useManager } from "providers";

// components
import { ConfigFormDialog } from "../../components/Cards/TypeResume/ConfigFormDialog";
import { TypeResumePredictionContent } from "../../components/Cards/TypeResume/TypeResumePredictionContent";
import {
  TypeResumeCalculatorDialog,
  getCalculatorPrefill,
} from "../../components/Cards/TypeResume/Calculator";
import { useTypeResumeDialog } from "../../components/Cards/TypeResume/useTypeResumeDialog";

// utils
import {
  formToDto,
  getSelectedAccountIds,
} from "../../components/Cards/TypeResume/utils";

// constants
import { PREDICTION_QUICK_ACTION_ID } from "./constants";

// types
import type { UpdateProfileDto } from "lib";
import type { TypeResumeTypeFormType } from "../../components/Cards/TypeResume/types";
import type { HomePredictionDialogPropsType } from "./types";

/**
 * The type-resume prediction outside a card: same table and calculator, with
 * filters saved in the profile (defaults: expenses without allocations).
 */
export const HomePredictionDialog = (props: HomePredictionDialogPropsType) => {
  const { open, closeDialog, prediction } = props;
  const { config, primary, opposite } = prediction;
  const { t } = useTranslation();
  const manager = useManager();
  const { showErrorNotification } = useNotification();
  const profile = useMyProfile();
  const filtersDialog = useTypeResumeDialog();
  const calculatorDialog = useTypeResumeDialog();

  const account = config.account;
  const currencyName =
    primary?.account?.currency?.name ?? account?.currency?.name;
  const currencySymbol =
    primary?.account?.currency?.symbol ?? account?.currency?.symbol;

  // Start balance follows one account; with several selected it starts empty
  const selectedAccountIds = getSelectedAccountIds(config);
  const calculatorAccountId =
    selectedAccountIds.length === 1 ? selectedAccountIds[0] : undefined;
  // Only fetched while the calculator is open (start balance)
  const calculatorAccount = useAccountById({
    id: calculatorDialog.open ? calculatorAccountId : undefined,
  });
  const calculatorPrefill = useMemo(
    () =>
      getCalculatorPrefill({
        time: config.time,
        primaryType: config.type,
        primary,
        opposite: config.showOppositeType ? opposite : undefined,
        balance: calculatorAccount.data?.balance,
        incomeName: t(
          "_pages:home.dashboard.transactionTypeResume.calculator.prefill.income",
        ),
        expenseName: t(
          "_pages:home.dashboard.transactionTypeResume.calculator.prefill.expense",
        ),
      }),
    [calculatorAccount.data?.balance, config, opposite, primary, t],
  );

  const formProps = useMutationForm<
    UpdateProfileDto,
    UpdateProfileDto,
    number,
    TypeResumeTypeFormType
  >({
    defaultValues: config,
    ...ProfileQueryKeys.me(),
    formToDto: (data: TypeResumeTypeFormType) => ({
      id: profile.data?.id ?? 0,
      // The server requires the name on every profile update
      name: profile.data?.name,
      predictionConfig: formToDto({ ...data, userId: 0, id: 0 }).config ?? "",
    }),
    mutationFn: async (data: UpdateProfileDto) =>
      await manager.Profiles.update(data),
    onSuccess: () => filtersDialog.closeDialog(),
    onSuccessMessage: t("_accessibility:messages.saved"),
    onError: () =>
      showErrorNotification({ message: t("_accessibility:errors.500") }),
  });

  const title = t(
    "_pages:home.dashboard.transactionTypeResume.prediction.title",
  );

  return (
    <>
      <Dialog
        open={open}
        handleClose={closeDialog}
        title={title}
        className="type-resume-prediction-dialog"
        mobileFullScreen
      >
        {prediction.prediction ? (
          <TypeResumePredictionContent
            prediction={prediction.prediction}
            currencyName={currencyName}
            currencySymbol={currencySymbol}
          />
        ) : (
          <p className="home-prediction-empty">
            {t(
              prediction.isLoading
                ? "_pages:home.quickActions.prediction.loading"
                : "_pages:home.quickActions.prediction.empty",
            )}
          </p>
        )}
        <div className="home-prediction-actions">
          <IconButton
            onClick={filtersDialog.openDialog}
            icon={faFilter}
            aria-label={t("_pages:home.quickActions.prediction.filters")}
          />
          <IconButton
            disabled={prediction.isLoading}
            onClick={calculatorDialog.openDialog}
            icon={faCalculator}
            data-tooltip-id="tooltip"
            data-tooltip-content={t(
              "_pages:home.dashboard.transactionTypeResume.calculator.title",
            )}
            aria-label={t(
              "_pages:home.dashboard.transactionTypeResume.calculator.title",
            )}
          />
        </div>
      </Dialog>
      <ConfigFormDialog
        mobileFullScreen
        open={filtersDialog.open}
        handleClose={filtersDialog.closeDialog}
        {...formProps}
      />
      {calculatorDialog.open && (
        <TypeResumeCalculatorDialog
          {...calculatorDialog}
          cardId={PREDICTION_QUICK_ACTION_ID}
          prefill={calculatorPrefill}
          hasAccount={!!calculatorAccountId}
          currencyName={currencyName}
          currencySymbol={currencySymbol}
        />
      )}
    </>
  );
};
