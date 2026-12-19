import { SegmentedControl } from '@/components/shared/SegmentedControl';

type ExchangeFilterProps<T extends string> = {
  options: readonly { value: T; label: string }[];
  value: T;
  onValueChange: (value: T) => void;
  className?: string;
};

/** Exchange tabs above the stock list; segments sized to their labels. */
export function ExchangeFilter<T extends string>(props: ExchangeFilterProps<T>) {
  return (
    <div data-component="ExchangeFilter" className={props.className}>
      <SegmentedControl
        options={props.options}
        value={props.value}
        onValueChange={props.onValueChange}
        layout="fit"
        aria-label="Exchange"
      />
    </div>
  );
}
