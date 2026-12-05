import { asset, MAX_QUANTITY } from '../bundle';

interface Props {
  name: string;
  count: number;
  limit?: number;
  locked?: boolean;
  surface?: 'card' | 'review';
  onChange: (delta: 1 | -1) => void;
}

export function Stepper({ name, count, limit = MAX_QUANTITY, locked = false, surface = 'card', onChange }: Props) {
  const minus = surface === 'review' ? 'minus' : count > 0 ? 'minus-active' : 'minus-muted';
  const plus = surface === 'review' ? 'plus' : count > 0 ? 'plus-active' : 'plus-muted';
  return (
    <div className="stepper" role="group" aria-label={`${name} quantity`}>
      <button type="button" aria-label={`Decrease ${name} quantity`} disabled={locked || count === 0}
        onClick={() => onChange(-1)}>
        <img src={asset('icons/' + minus + '.svg')} alt="" />
      </button>
      <output aria-label={`Quantity of ${name}`}>{count}</output>
      <button type="button" aria-label={`Increase ${name} quantity`} disabled={locked || count >= limit}
        onClick={() => onChange(1)}>
        <img src={asset('icons/' + plus + '.svg')} alt="" />
      </button>
    </div>
  );
}
