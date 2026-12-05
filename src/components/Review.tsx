import { asset, money, productImage, shipping, totals, type ReviewLine } from '../bundle';
import { Price } from './Price';
import { Stepper } from './Stepper';
import type { ChangeCount } from './ProductCard';

const groups = [
  ['cameras', 'Cameras'], ['sensors', 'Sensors'], ['accessories', 'Accessories'], ['plan', 'Plan'],
] as const;

interface Props {
  lines: ReviewLine[];
  onChange: ChangeCount;
  onCheckout: () => void;
  onSave: () => void;
  status: string;
}

export function Review({ lines, onChange, onCheckout, onSave, status }: Props) {
  const { price, compareAt, savings, financing } = totals(lines);
  return (
    <aside className="review" aria-labelledby="review-heading">
      <p className="eyebrow">Review</p>
      <div className="review-body">
        <h2 id="review-heading" tabIndex={-1}>Your security system</h2>
        <p className="review-intro">Review your personalized protection system designed to keep what matters most safe.</p>
        {!lines.length && <p className="empty">Your system is empty. Choose a product to get started.</p>}
        {groups.map(([id, title]) => {
          const items = lines.filter(line => line.product.category === id);
          if (!items.length) return null;
          return (
            <section className="review-group" key={id} aria-label={title}>
              <h3>{title}</h3>
              {items.map(({ key, product, variant, count, price: lineTotal, compareAt: original }) => {
                const name = variant ? `${product.name} ${variant.label}` : product.name;
                const showColor = variant && (variant.id !== product.variants?.[0].id || items.some(i => i.product.id === product.id && i.key !== key));
                return (
                  <div key={key} className={`review-line${product.monthly ? ' plan-line' : ''}`}>
                    <div className="line-label">
                      <img className="line-image" src={asset(productImage(product, variant))} alt="" />
                      {product.monthly ? <strong>{product.name.split(' ')[0]} <span>{product.name.split(' ').slice(1).join(' ')}</span></strong> :
                        <span>{product.name}{showColor && <small>{variant.label}</small>}</span>}
                    </div>
                    <Stepper surface="review" name={name} count={count} limit={product.limit} locked={product.included}
                      onChange={delta => onChange(product, variant?.id, delta)} />
                    <Price price={lineTotal} compareAt={original} monthly={product.monthly} />
                  </div>
                );
              })}
            </section>
          );
        })}
        {lines.some(line => !line.product.monthly) &&
          <div className="shipping">
            <span className="line-label"><span className="shipping-icon"><img src={asset('icons/shipping.svg')} alt="" /></span>Fast Shipping</span>
            <Price {...shipping} />
          </div>}
        <div className="total-row">
          <img className="guarantee" src={asset('icons/guarantee.png')} alt="100% Wyze satisfaction guarantee. 30-day returns." />
          <div className="total-details">
            {price > 0 && <span className="financing" title="Illustrative monthly estimate">as low as {money(financing)}/mo</span>}
            <div className="total" aria-live="polite" aria-atomic="true">
              <span className="sr-only">Total </span>
              {compareAt > price && <del>{money(compareAt)}</del>}
              <strong>{money(price)}</strong>
            </div>
          </div>
        </div>
        {savings > 0 && <p className="savings">Congrats! You’re saving {money(savings)} on your security bundle!</p>}
        <button type="button" className="checkout" disabled={!lines.length} onClick={onCheckout}>Checkout</button>
        <button type="button" className="save" onClick={onSave}>Save my system for later</button>
        <p role="status" className="save-status">{status}</p>
      </div>
    </aside>
  );
}
