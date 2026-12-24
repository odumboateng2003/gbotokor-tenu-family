export default function Logo({ size = "h-12 w-12" }: { size?: string }) {
  return <img src="/brand/emblem.svg" alt="Gbotokor Tenu emblem" className={`${size} shrink-0`} />;
}