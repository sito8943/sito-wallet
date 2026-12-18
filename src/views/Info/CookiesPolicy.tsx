import { useTranslation, Trans } from "react-i18next";

import {
  LegalPage,
  LegalSection,
  richTextComponents,
  type LegalContentSectionType,
} from "@sito/dashboard-app";
import { Button } from "@sito/dashboard";

// providers
import { useConsent } from "providers";

export const CookiesPolicy = () => {
  const { t } = useTranslation();
  const { openBanner } = useConsent();

  const sections = t("_pages:cookiesPolicy.sections", {
    returnObjects: true,
  }) as LegalContentSectionType[];

  return (
    <LegalPage
      title={t("_pages:cookiesPolicy.title")}
      intro={
        <Trans
          i18nKey="_pages:cookiesPolicy.body"
          components={richTextComponents}
        />
      }
    >
      <section className="mt-6 space-y-6">
        {sections.map((section, idx) => (
          <LegalSection key={idx} title={section.title}>
            <Trans
              i18nKey={`_pages:cookiesPolicy.sections.${idx}.body`}
              components={richTextComponents}
            />
          </LegalSection>
        ))}
      </section>
      <div className="mt-6">
        <Button
          type="button"
          variant="outlined"
          color="primary"
          onClick={openBanner}
        >
          {t("_pages:cookieBanner.change")}
        </Button>
      </div>
    </LegalPage>
  );
};
