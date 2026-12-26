import { LogoMark } from "@/components/brand/logo";

export default function Loading() {
  return (
    <div role="status" className="flex min-h-[50dvh] flex-col items-center justify-center gap-4">
      <LogoMark className="h-14 w-auto animate-pulse" />
      <p className="text-sm text-ink-muted">Opening your books</p>
    </div>
  );
}
