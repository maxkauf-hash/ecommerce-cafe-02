import type { HTMLAttributes, ReactNode } from 'react';

const columnClasses = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 sm:grid-cols-2',
  3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
  4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
  5: 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5',
  6: 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-6',
} as const;

export type GridColumns = keyof typeof columnClasses;

export interface GridProps extends HTMLAttributes<HTMLDivElement> {
  columns?: GridColumns;
  children: ReactNode;
  scrollOnMobile?: boolean;
}

export function Grid({
  columns = 3,
  scrollOnMobile = false,
  className,
  children,
  style,
  ...props
}: GridProps) {
  const scrollClasses = scrollOnMobile
    ? 'flex overflow-x-auto snap-x snap-mandatory gap-4 pb-6 md:grid md:overflow-visible md:pb-0'
    : `grid gap-6 ${columnClasses[columns]}`;
  return (
    <div
      className={`${scrollClasses} ${columnClasses[columns]} ${className ?? ''} items-stretch w-full`}
      style={{ gridTemplateColumns: undefined, ...style }} // voir note ci-dessous
      {...props}
    >
      {children}
    </div>
  );
}
