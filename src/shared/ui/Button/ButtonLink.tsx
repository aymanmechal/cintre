import { Link, type LinkProps } from 'react-router';
import { ButtonSize, ButtonVariant, buttonClassName } from './buttonStyle';

interface ButtonLinkProps extends LinkProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export function ButtonLink({
  variant = ButtonVariant.Soft,
  size = ButtonSize.Medium,
  className,
  ...props
}: ButtonLinkProps) {
  return <Link className={buttonClassName(variant, size, className)} {...props} />;
}
