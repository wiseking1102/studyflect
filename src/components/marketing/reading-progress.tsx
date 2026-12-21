export function ReadingProgress() {
  return (
    <div
      aria-hidden="true"
      className="progress-track sticky top-16 z-20 h-1 w-full"
    >
      <div className="progress-bar h-full w-full bg-primary" />
    </div>
  );
}
