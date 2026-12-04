import { Button as BootstrapButton, Spinner } from 'react-bootstrap';

const VARIANTS = {
  primary: 'primary',
  amber: 'amber',
  secondary: 'outline-secondary',
  danger: 'danger',
  success: 'success',
  ghost: 'light'
};

const SIZES = {
  sm: 'sm',
  md: undefined,
  lg: 'lg'
};

const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  disabled = false,
  loading = false,
  className = '',
  ...rest
}) => (
  <BootstrapButton
    type={type}
    disabled={disabled || loading}
    variant={VARIANTS[variant] || VARIANTS.primary}
    size={SIZES[size]}
    className={className}
    {...rest}
  >
    {loading && <Spinner size="sm" animation="border" className="me-2" />}
    {children}
  </BootstrapButton>
);

export default Button;
