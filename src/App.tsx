import { useEffect, useRef, useState } from 'react';
import { asset, changeQuantity, initialBundle, money, products, reviewLines, steps, totals } from './bundle';
import { ProductCard, type ChangeCount } from './components/ProductCard';
import { restoreBundle, storageKey } from './storage';
import { Review } from './components/Review';

function loadBundle() {
  try { return restoreBundle(localStorage.getItem(storageKey)); }
  catch { return initialBundle(); }
}

export default function App() {
  const [bundle, setBundle] = useState(loadBundle);
  const [status, setStatus] = useState('');
  const dialog = useRef<HTMLDialogElement>(null);
  const lines = reviewLines(bundle);
  const selected = new Set(lines.map(line => line.product.id));
  useEffect(() => { setStatus(''); }, [bundle]);

  const onChange: ChangeCount = (product, variant, delta) => {
    setBundle(previous => changeQuantity(previous, product, variant, delta));
  };

  function advance(index: number) {
    const next = steps[index + 1];
    if (next) {
      setBundle(previous => ({ ...previous, openStep: next.id }));
      requestAnimationFrame(() => document.getElementById('heading-' + next.id)?.focus());
    } else {
      document.getElementById('review-heading')?.focus();
    }
  }

  function save() {
    try {
      localStorage.setItem(storageKey, JSON.stringify({ ...bundle, version: 1 }));
      setStatus('System saved on this device.');
    } catch {
      setStatus('Your browser couldn’t save this system. Allow site storage and try again.');
    }
  }

  return (
    <main className="layout">
      <h1 className="page-title">Let’s get started!</h1>
      <div className="builder" aria-label="Build your security system">
        {steps.map((step, index) => {
          const expanded = bundle.openStep === step.id;
          const items = products.filter(product => product.category === step.id);
          const count = items.filter(product => selected.has(product.id)).length;
          return (
            <section className={`step${expanded ? ' expanded' : ''}`} key={step.id}>
              <p className="eyebrow">Step {index + 1} of {steps.length}</p>
              <h2>
                <button type="button" id={'heading-' + step.id} className="step-heading"
                  aria-expanded={expanded} aria-controls={'panel-' + step.id}
                  onClick={() => setBundle(previous => ({ ...previous, openStep: previous.openStep === step.id ? null : step.id }))}>
                  <span className="step-icon"><img src={asset('icons/' + step.icon + '.svg')} alt="" /></span>
                  <span>{step.title}</span>
                  <span className="indicator">
                    <span className={expanded ? '' : 'count-collapsed'}>{count} selected</span>
                    <img alt="" src={asset('icons/' + (expanded ? 'up' : 'down') + '.svg')} />
                  </span>
                </button>
              </h2>
              <div id={'panel-' + step.id} className="step-content" hidden={!expanded}>
                <div className="cards">
                  {items.map(product => <ProductCard key={product.id} product={product} bundle={bundle}
                    selected={selected.has(product.id)} onChange={onChange}
                    onVariant={id => setBundle(previous => ({ ...previous, active: { ...previous.active, [product.id]: id } }))} />)}
                </div>
                <button type="button" className="next" onClick={() => advance(index)}>
                  {steps[index + 1] ? 'Next: ' + steps[index + 1].title : 'Review your system'}
                </button>
              </div>
            </section>
          );
        })}
      </div>
      <Review lines={lines} onChange={onChange} onCheckout={() => dialog.current?.showModal()} onSave={save} status={status} />
      <dialog ref={dialog} aria-labelledby="checkout-title">
        <h2 id="checkout-title">Your system is ready</h2>
        <p>Bundle total <strong>{money(totals(lines).price)}</strong></p>
        <p>This is a checkout preview. No order has been placed.</p>
        <form method="dialog"><button className="checkout" autoFocus>Back to my system</button></form>
      </dialog>
    </main>
  );
}
