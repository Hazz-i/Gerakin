import type { HTMLAttributes } from 'react';

function joinClasses(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(' ');
}

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="card"
      className={joinClasses(
        'ui-card rounded-2xl border border-[var(--glass-border)] bg-[var(--glass-bg)] text-[var(--website-ink)] transition-colors duration-150',
        className,
      )}
      {...props}
    />
  );
}

export function CardHeader({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="card-header"
      className={joinClasses('flex flex-col gap-1 p-5 pb-3', className)}
      {...props}
    />
  );
}

export function CardTitle({ className, ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      data-slot="card-title"
      className={joinClasses('m-0 text-[15px] font-semibold leading-snug tracking-tight text-[var(--website-ink)]', className)}
      {...props}
    />
  );
}

export function CardDescription({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      data-slot="card-description"
      className={joinClasses('m-0 text-xs leading-relaxed text-[var(--website-muted)]', className)}
      {...props}
    />
  );
}

export function CardContent({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div data-slot="card-content" className={joinClasses('p-5 pt-0', className)} {...props} />;
}

export function CardFooter({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="card-footer"
      className={joinClasses('flex items-center justify-between gap-3 p-5 pt-0', className)}
      {...props}
    />
  );
}
