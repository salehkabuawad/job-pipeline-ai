export function TextPreview({
  title,
  content,
  emptyLabel
}: {
  title: string;
  content: string;
  emptyLabel: string;
}) {
  return (
    <div className="flex min-h-[200px] flex-col rounded-lg border border-border/70 bg-card/50">
      <div className="border-b border-border/60 px-4 py-2">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          {title}
        </p>
      </div>
      <pre className="flex-1 overflow-auto whitespace-pre-wrap break-words p-4 text-sm leading-relaxed text-foreground/90">
        {content || emptyLabel}
      </pre>
    </div>
  );
}
