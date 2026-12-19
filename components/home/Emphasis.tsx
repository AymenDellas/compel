export function Emphasis({ text }: { text: string }) {
  return <>{text.split('**').map((part, index) => index % 2 ? <strong key={index}>{part}</strong> : part)}</>;
}
