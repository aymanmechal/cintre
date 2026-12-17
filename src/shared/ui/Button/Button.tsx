import type { ButtonHTMLAttributes } from 'react';
import { ButtonSize, ButtonVariant, buttonClassName } from './buttonStyle';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export function Button({
  variant = ButtonVariant.Soft,
  size = ButtonSize.Medium,
  type = 'button',
  className,
  ...props
}: ButtonProps) {
  return <button type={type} className={buttonClassName(variant, size, className)} {...props} />;
}
