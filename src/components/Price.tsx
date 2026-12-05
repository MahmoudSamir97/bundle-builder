import { money } from '../bundle';

interface Props { price: number; compareAt?: number; monthly?: boolean }
export function Price({ price, compareAt = price, monthly }: Props) {
  const suffix = monthly ? '/mo' : '';
  return (
    <span className="price">
      {compareAt > price && <del>{money(compareAt)}{suffix}</del>}
      <span>{price === 0 ? 'FREE' : money(price) + suffix}</span>
    </span>
  );
}
