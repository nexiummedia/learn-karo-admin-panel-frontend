import React from "react";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hoverable?: boolean;
  padding?: "none" | "sm" | "md" | "lg";
  rounded?: "xl" | "2xl";
}

export const Card: React.FC<CardProps> = ({
  className = "",
  hoverable = false,
  padding = "md",
  rounded = "xl",
  children,
  ...props
}) => {
  const paddingStyles = {
    none: "p-0 overflow-hidden",
    sm: "p-4",
    md: "p-5",
    lg: "p-6 sm:p-8",
  };

  const roundedStyles = {
    xl: "rounded-xl",
    "2xl": "rounded-2xl",
  };

  return (
    <div
      className={`bg-white border border-slate-200/90 ${roundedStyles[rounded]} ${paddingStyles[padding]} shadow-2xs ${
        hoverable ? "transition-all duration-200 hover:border-slate-300/90 hover:shadow-md" : ""
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export const CardHeader: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className = "",
  children,
  ...props
}) => {
  return (
    <div className={`flex flex-col space-y-1.5 pb-4 ${className}`} {...props}>
      {children}
    </div>
  );
};

export const CardTitle: React.FC<React.HTMLAttributes<HTMLHeadingElement>> = ({
  className = "",
  children,
  ...props
}) => {
  return (
    <h3 className={`text-base font-semibold text-slate-900 tracking-tight ${className}`} {...props}>
      {children}
    </h3>
  );
};

export const CardDescription: React.FC<React.HTMLAttributes<HTMLParagraphElement>> = ({
  className = "",
  children,
  ...props
}) => {
  return (
    <p className={`text-xs text-slate-500 ${className}`} {...props}>
      {children}
    </p>
  );
};

export const CardContent: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className = "",
  children,
  ...props
}) => {
  return (
    <div className={`${className}`} {...props}>
      {children}
    </div>
  );
};

export const CardFooter: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className = "",
  children,
  ...props
}) => {
  return (
    <div className={`flex items-center pt-4 border-t border-slate-100 ${className}`} {...props}>
      {children}
    </div>
  );
};
