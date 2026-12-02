import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from 'cn';
import styles from './typography.module.css';

type TypographyProps<T extends React.ElementType> = {
  as?: T;
  children: React.ReactNode;
  className?: string;
} & VariantProps<typeof typographyVariants> &
  Omit<React.ComponentPropsWithoutRef<T>, 'children' | 'className'>;

const typographyVariants = cva('', {
  variants: {
    variant: {
      h1: styles.h1,
      h2: styles.h2,
      h3: styles.h3,
      h4: styles.h4,
      bodyLarge: styles.bodyLarge,
      bodyBase: styles.bodyBase,
      bodySmall: styles.bodySmall,
      bodyBold: styles.bodyBold,
      bodyCaption: styles.bodyCaption,
      uiButton: styles.uiButton,
      uiPrice: styles.uiPrice,
      uiCaption: styles.uiCaption,
      uiBadge: styles.uiBadge,
    },
    color: {
      brandPrimary: 'text-primary',
      textPrimary: 'text-text-primary',
      muted: 'text-muted',
      accent: 'text-accent',
      success: 'text-success',
      danger: 'text-danger',
      white: 'text-white',
    },
  },
});

export function Typography<T extends React.ElementType = 'h1'>({
  as,
  variant,
  color,
  className,
  ...props
}: TypographyProps<T>) {
  const Component = (as ?? 'h1') as React.ElementType;
  return <Component className={cn(typographyVariants({ variant, color }), className)} {...props} />;
}
