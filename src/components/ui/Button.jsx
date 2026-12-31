const variants = {
  primary: `
    bg-rose-600
    text-white
    hover:bg-rose-700
    shadow-sm
  `,

  secondary: `
    bg-white
    text-gray-700
    border
    border-gray-300
    hover:bg-gray-50
  `,

  success: `
    bg-green-700
    text-white
    hover:bg-green-800
  `,

  danger: `
    bg-white
    text-red-600
    border
    border-gray-300
    hover:bg-red-50
  `,

  ghost: `
    bg-transparent
    text-gray-700
    hover:bg-gray-100
  `,
};

const sizes = {
  sm: "h-8 px-3 text-xs sm:h-9 sm:px-4 sm:text-sm",
  md: "h-9 px-4 text-xs sm:h-11 sm:px-6 sm:text-sm",
  lg: "h-10 px-5 text-sm sm:h-12 sm:px-8 sm:text-base",
};

const Button = ({
  children,
  variant = "primary",
  size = "md",
  fullWidth = false,
  loading = false,
  disabled = false,
  leftIcon,
  rightIcon,
  className = "",
  type = "button",
  ...props
}) => {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`
        inline-flex
        min-w-0
        items-center
        justify-center
        gap-1.5
        sm:gap-2
        text-center
        font-medium
        transition-all
        duration-200
        cursor-pointer
        disabled:opacity-50
        disabled:cursor-not-allowed
        ${variants[variant]}
        ${sizes[size]}
        ${fullWidth ? "w-full" : ""}
        ${className.includes("rounded") ? "" : "rounded-md sm:rounded-lg"}
        ${className}
      `}
      {...props}
    >
      {leftIcon}

      {loading ? "Please wait..." : children}

      {rightIcon}
    </button>
  );
};

export default Button;