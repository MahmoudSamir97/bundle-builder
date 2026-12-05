import { asset, productImage, quantity, type Bundle, type Product } from '../bundle';
import { Price } from './Price';
import { Stepper } from './Stepper';

export type ChangeCount = (product: Product, variant: string | undefined, delta: 1 | -1) => void;

interface Props {
  product: Product;
  bundle: Bundle;
  selected: boolean;
  onVariant: (variant: string) => void;
  onChange: ChangeCount;
}

export function ProductCard({ product, bundle, selected, onVariant, onChange }: Props) {
  const variant = product.variants?.find(item => item.id === bundle.active[product.id]);
  const name = variant ? `${product.name} ${variant.label}` : product.name;
  return (
    <article className={`product-card${selected ? ' is-selected' : ''}`} aria-label={product.name}>
      <div className="product-media">
        <img className="product-photo" src={asset(productImage(product, variant))} alt={name} />
        {product.badge && <span className="discount">{product.badge}</span>}
      </div>
      <div className="product-body">
        <h3>{product.name}</h3>
        <p className="description">
          {product.description}{' '}
          {product.url && <a href={product.url} target="_blank" rel="noreferrer">Learn More<span className="sr-only"> about {product.name} (opens in a new tab)</span></a>}
        </p>
        {product.variants && (
          <div className="variants" role="group" aria-label={`${product.name} color`}>
            {product.variants.map(option => (
              <button type="button" key={option.id} aria-pressed={variant?.id === option.id} onClick={() => onVariant(option.id)}>
                <img alt="" src={asset(option.chip)} />{option.label}
              </button>
            ))}
          </div>
        )}
        <div className="product-controls">
          <Stepper name={name} count={quantity(bundle, product, variant?.id)} limit={product.limit}
            locked={product.included} onChange={delta => onChange(product, variant?.id, delta)} />
          <Price price={product.price} compareAt={product.compareAt} monthly={product.monthly} />
        </div>
      </div>
    </article>
  );
}
