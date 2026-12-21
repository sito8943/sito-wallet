import { useMemo } from "react";
import { Bar } from "react-chartjs-2";
import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Tooltip,
} from "chart.js";
import type { ChartData, ChartOptions, TooltipItem } from "chart.js";
import { useTranslation } from "react-i18next";

// @sito/dashboard-app
import { useTheme } from "@sito/dashboard-app";

// lib
import { formatAmount } from "lib";

// types
import type { MonthFlowChartPropsType } from "./types";

// utils
import { cssVar } from "../BalanceHistory/BalanceChart/utils";
import { formatMonthLabel } from "../SavingsProjection/utils";
import { getCategoryAmount, monthKeyOf } from "./utils";

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

const SECTIONS_KEY = "_pages:home.dashboard.monthSummary.sections";

/** Three bars per month: money in, allocations and expenses. */
export const MonthFlowChart = (props: MonthFlowChartPropsType) => {
  const { months, currency, columns } = props;
  const { t, i18n } = useTranslation();
  const locale = i18n.language;
  const symbol = currency?.symbol ?? "";

  // Subscribing re-renders on theme flips so the tokens below are re-read.
  useTheme();
  const incomeColor = cssVar("--color-bg-success", "#167a48");
  const allocationsColor = cssVar("--color-bg-info", "#0070ba");
  const expensesColor = cssVar("--color-bg-error", "#c04040");
  const textColor = cssVar("--color-text-muted", "#4d4d4d");
  const gridColor = cssVar("--color-border", "#cccccc");

  const data = useMemo<ChartData<"bar">>(() => {
    const bar = { borderRadius: 4, maxBarThickness: 18 };
    const labels = months.map((flow) =>
      formatMonthLabel(monthKeyOf(flow), locale),
    );
    // By-category: one bar per picked item, its own colour when it has one
    if (columns?.length) {
      const fallbackColors = [incomeColor, allocationsColor, expensesColor];
      return {
        labels,
        datasets: columns.map((column, index) => ({
          ...bar,
          label: column.label,
          data: months.map((flow) =>
            getCategoryAmount(flow, column.categoryId),
          ),
          backgroundColor:
            column.color ?? fallbackColors[index % fallbackColors.length],
        })),
      };
    }
    return {
      labels: months.map((flow) => formatMonthLabel(monthKeyOf(flow), locale)),
      datasets: [
        {
          ...bar,
          label: t(`${SECTIONS_KEY}.income`),
          data: months.map((flow) => flow.income),
          backgroundColor: incomeColor,
        },
        {
          ...bar,
          label: t(`${SECTIONS_KEY}.allocations`),
          data: months.map((flow) => flow.allocations),
          backgroundColor: allocationsColor,
        },
        {
          ...bar,
          label: t(`${SECTIONS_KEY}.expenses`),
          data: months.map((flow) => flow.expenses),
          backgroundColor: expensesColor,
        },
      ],
    };
  }, [
    months,
    columns,
    locale,
    t,
    incomeColor,
    allocationsColor,
    expensesColor,
  ]);

  const options = useMemo<ChartOptions<"bar">>(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: "index", intersect: false },
      plugins: {
        legend: {
          position: "bottom",
          labels: { color: textColor, boxWidth: 12, boxHeight: 12 },
        },
        tooltip: {
          callbacks: {
            title: (items: TooltipItem<"bar">[]) => {
              const flow = months[items[0].dataIndex];
              return flow
                ? formatMonthLabel(monthKeyOf(flow), locale, "long")
                : "";
            },
            label: (item: TooltipItem<"bar">) =>
              `${item.dataset.label}: ${formatAmount(Number(item.raw), locale)} ${symbol}`,
          },
        },
      },
      scales: {
        x: { ticks: { color: textColor }, grid: { display: false } },
        y: {
          beginAtZero: true,
          ticks: { color: textColor, maxTicksLimit: 5 },
          grid: { color: gridColor },
        },
      },
    }),
    [months, locale, symbol, textColor, gridColor],
  );

  return (
    <div className="month-flow-chart" aria-hidden="true">
      <Bar data={data} options={options} />
    </div>
  );
};
