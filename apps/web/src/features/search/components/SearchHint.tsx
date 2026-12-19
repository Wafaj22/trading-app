type SearchHintProps = { text: string };

/** Shown before anything is typed (no list). */
export function SearchHint({ text }: SearchHintProps) {
  return <p className="pt-8 text-center text-body text-fg-secondary">{text}</p>;
}
