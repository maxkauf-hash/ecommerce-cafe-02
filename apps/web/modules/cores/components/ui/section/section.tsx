import { cva, VariantProps } from 'class-variance-authority';
import styles from './section.module.css';
import { cn } from 'cn';

type SectionProps<T extends React.ElementType> = {
  as?: T;
  children: React.ReactNode;
} & VariantProps<typeof sectionVariants> &
  Omit<React.ComponentPropsWithoutRef<T>, 'children' | 'className'>;

const sectionVariants = cva('w-full', {
  variants: {
    variant: {
      page: 'bg-background',
      card: 'bg-foreground',
    },
  },
});

export function Section<T extends React.ElementType = 'div'>({
  as,
  variant,
  color,
  className,
  ...props
}: SectionProps<T>) {
  const Component = (as ?? 'div') as React.ElementType;
  return (
    <Component className={cn(sectionVariants({ variant }), className)} {...props}>
      <section className="max-w-360 mx-auto py-15 px-20">{props.children}</section>
    </Component>
  );
}
