import { useTranslation } from "react-i18next";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPlus, faTrash } from "@fortawesome/free-solid-svg-icons";

// @sito/dashboard-app
import { IconButton } from "@sito/dashboard-app";
// @sito/dashboard
import { Button, TextInput } from "@sito/dashboard";

// types
import type { InterestRateBandFormType } from "../../types";
import type { InterestRatePeriodPropsType } from "./types";

// constants
import { MAX_BANDS, MAX_RATE } from "./constants";

/** One start date with its bands. The last band is always "the rest". */
export function InterestRatePeriod(props: InterestRatePeriodPropsType) {
  const { index, period, onChange, onRemove, isLoading } = props;
  const { t } = useTranslation();
  const { bands } = period;
  const lastBand = bands.length - 1;
  const idOf = (field: string) => `interestRatePeriods-${index}-${field}`;

  const setBand = (
    bandIndex: number,
    patch: Partial<InterestRateBandFormType>,
  ) =>
    onChange({
      ...period,
      bands: bands.map((band, i) =>
        i === bandIndex ? { ...band, ...patch } : band,
      ),
    });

  const addBand = () =>
    onChange({
      ...period,
      bands: [
        ...bands.slice(0, lastBand),
        { upTo: "", rate: "", aer: "" },
        bands[lastBand],
      ],
    });

  return (
    <li className="interest-rate-period">
      <div className="interest-rate-period-header">
        <TextInput
          id={idOf("from")}
          type="date"
          value={period.from}
          disabled={isLoading}
          label={t("_entities:account.interest.periods.from")}
          onChange={(event) =>
            onChange({ ...period, from: event.currentTarget.value })
          }
        />
        <IconButton
          type="button"
          icon={faTrash}
          color="error"
          disabled={isLoading}
          onClick={onRemove}
          aria-label={t("_entities:account.interest.periods.remove")}
        />
      </div>
      {bands.map((band, bandIndex) => {
        const isLast = bandIndex === lastBand;
        return (
          <div key={bandIndex} className="interest-rate-band">
            {isLast ? (
              <span className="interest-rate-band-rest">
                {t(
                  lastBand === 0
                    ? "_entities:account.interest.periods.wholeBalance"
                    : "_entities:account.interest.periods.rest",
                )}
              </span>
            ) : (
              <TextInput
                id={idOf(`${bandIndex}-upTo`)}
                type="number"
                step="any"
                min={0}
                value={band.upTo ?? ""}
                disabled={isLoading}
                label={t("_entities:account.interest.periods.upTo")}
                onChange={(event) =>
                  setBand(bandIndex, { upTo: event.currentTarget.value })
                }
              />
            )}
            <TextInput
              id={idOf(`${bandIndex}-rate`)}
              type="number"
              step="any"
              min={0}
              max={MAX_RATE}
              value={band.rate ?? ""}
              disabled={isLoading}
              label={t("_entities:account.interest.periods.rate")}
              onChange={(event) =>
                setBand(bandIndex, { rate: event.currentTarget.value })
              }
            />
            <TextInput
              id={idOf(`${bandIndex}-aer`)}
              type="number"
              step="any"
              min={0}
              max={MAX_RATE}
              value={band.aer ?? ""}
              disabled={isLoading}
              label={t("_entities:account.interest.periods.aer")}
              onChange={(event) =>
                setBand(bandIndex, { aer: event.currentTarget.value })
              }
            />
            {!isLast && (
              <IconButton
                type="button"
                icon={faTrash}
                color="error"
                disabled={isLoading}
                onClick={() =>
                  onChange({
                    ...period,
                    bands: bands.filter((_, i) => i !== bandIndex),
                  })
                }
                aria-label={t("_entities:account.interest.periods.removeBand")}
              />
            )}
          </div>
        );
      })}
      {bands.length < MAX_BANDS && (
        <Button
          type="button"
          className="interest-rate-period-add-band"
          disabled={isLoading}
          onClick={addBand}
        >
          <FontAwesomeIcon icon={faPlus} />
          {t("_entities:account.interest.periods.addBand")}
        </Button>
      )}
    </li>
  );
}
