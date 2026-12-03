import { forwardRef } from 'react';
import { getAssetUrl } from '@/assets';
import { Button, Price, useToast } from '@/components/ui';
import { useConfigurator } from '@/features/configurator';
import { formatMoney } from '@/lib/money';
import { SummaryLineItem } from '../SummaryLineItem/SummaryLineItem';
import styles from './SystemSummary.module.css';

const PLAN_CATEGORY_ID = 'plan';

interface SystemSummaryProps {
  id?: string;
}

/** "Your security system" review panel. Purely derived from configurator state. */
export const SystemSummary = forwardRef<HTMLElement, SystemSummaryProps>(function SystemSummary(
  { id },
  ref,
) {
  const { index, summary, actions } = useConfigurator();
  const { notify } = useToast();
  const { locale, currency, shipping, guarantee } = index.catalog;
  const { groups, totals } = summary;
  const money = (amount: number, suffix?: string) => formatMoney(amount, { locale, currency, suffix });
  const isEmpty = totals.itemCount === 0;

  const handleSave = () => {
    const result = actions.saveForLater();
    if (result.ok) {
      notify('Your system has been saved. It will be here when you come back.');
    } else {
      notify("We couldn't save your system on this device. Please check your browser settings.", 'error');
    }
  };

  const handleCheckout = () => {
    notify(`Checkout isn't available in this prototype — your ${money(totals.total)} system is ready!`, 'info');
  };

  return (
    <aside id={id} ref={ref} tabIndex={-1} className={styles.summary} aria-labelledby="summary-title">
      <div className={styles.main}>
        <header className={styles.header}>
          <p className={styles.eyebrow}>Review</p>
          <h2 id="summary-title" className={styles.title}>
            Your security system
          </h2>
          <p className={styles.subtitle}>
            Review your personalized protection system designed to keep what matters most safe.
          </p>
        </header>

        {isEmpty ? (
          <p className={styles.empty}>Your system is empty. Add a camera to get started.</p>
        ) : (
          groups.map(({ category, lines }) => (
            <section key={category.id} className={styles.group} aria-label={category.label}>
              <h3 className={styles.groupLabel}>
                <span className={category.mobileLabel ? styles.desktopLabel : undefined}>
                  {category.label}
                </span>
                {category.mobileLabel && <span className={styles.mobileLabel}>{category.mobileLabel}</span>}
              </h3>
              <ul className={styles.lines}>
                {lines.map((line) => (
                  <SummaryLineItem
                    key={line.key}
                    line={line}
                    variant={category.id === PLAN_CATEGORY_ID ? 'plan' : 'product'}
                    locale={locale}
                    currency={currency}
                    onQuantityChange={actions.setQuantity}
                  />
                ))}
              </ul>
            </section>
          ))
        )}

        <div className={styles.shipping}>
          <span className={styles.shippingIcon}>
            <img src={getAssetUrl(shipping.icon)} alt="" aria-hidden="true" />
          </span>
          <span className={styles.shippingLabel}>{shipping.label}</span>
          <Price
            tone="summary"
            amount={totals.shippingCost}
            compareAtAmount={totals.shippingCompareAt}
            freeLabel="FREE"
            locale={locale}
            currency={currency}
          />
        </div>
      </div>

      <div className={styles.checkout}>
        <div className={styles.guarantee}>
          <img className={styles.seal} src={getAssetUrl(guarantee.image)} alt="100% Wyze satisfaction guarantee" />
          <div className={styles.guaranteeCopy}>
            <p className={styles.guaranteeTitle}>{guarantee.title}</p>
            <p className={styles.guaranteeBody}>{guarantee.body}</p>
          </div>
        </div>

        <div className={styles.totals}>
          {!isEmpty && (
            <p className={styles.financing}>as low as {money(totals.monthly, '/mo')}</p>
          )}
          <p className={styles.amounts} aria-live="polite">
            <span className="visually-hidden">Total: </span>
            {totals.compareAtSubtotal > totals.subtotal && (
              <s className={styles.compareTotal}>
                <span className="visually-hidden">was </span>
                {money(totals.compareAtSubtotal)}
              </s>
            )}
            <strong className={styles.total}>{money(totals.total)}</strong>
          </p>
        </div>

        {totals.savings > 0 && (
          <p className={styles.savings}>
            Congrats! You&apos;re saving {money(totals.savings)} on your security bundle!
          </p>
        )}

        <Button fullWidth className={styles.checkoutButton} onClick={handleCheckout} disabled={isEmpty}>
          Checkout
        </Button>
        <Button variant="link" className={styles.saveLink} onClick={handleSave}>
          Save my system for later
        </Button>
      </div>
    </aside>
  );
});
