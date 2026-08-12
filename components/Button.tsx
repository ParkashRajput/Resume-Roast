// components/Button.tsx
"use client";

import Link from "next/link";
import type { ButtonHTMLAttributes, AnchorHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost";

type CommonProps = {
  variant?: Variant;
  fullWidth?: boolean;
  children: ReactNode;
  className?: string;
};

type ButtonAsButton = CommonProps &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    href?: undefined;
  };

type ButtonAsLink = CommonProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "className"> & {
    href: string;
  };

type ButtonProps = ButtonAsButton | ButtonAsLink;

const VARIANT_CLASSES: Record<Variant, string> = {
  primary:
    "bg-redpen text-paper hover:bg-redpen/90 disabled:opacity-40 disabled:cursor-not-allowed",
  secondary:
    "border border-paper/20 text-paper bg-transparent hover:border-paper/40 disabled:opacity-40 disabled:cursor-not-allowed",
  ghost:
    "text-paper/60 bg-transparent hover:text-paper disabled:opacity-40 disabled:cursor-not-allowed",
};

const BASE_CLASSES =
  "inline-flex items-center justify-center rounded-full font-display font-medium text-base px-6 py-3 transition-colors active:scale-[0.97] duration-150";

export default function Button(props: ButtonProps) {
  const { variant = "primary", fullWidth, children, className = "" } = props;
  const classes = `${BASE_CLASSES} ${VARIANT_CLASSES[variant]} ${fullWidth ? "w-full" : ""} ${className}`;

  if ("href" in props && props.href !== undefined) {
    const { href, variant: _v, fullWidth: _fw, children: _c, className: _cn, ...anchorRest } =
      props as ButtonAsLink;
    return (
      <Link href={href} className={classes} {...anchorRest}>
        {children}
      </Link>
    );
  }

  const { variant: _v2, fullWidth: _fw2, children: _c2, className: _cn2, ...buttonRest } =
    props as ButtonAsButton;
  return (
    <button className={classes} {...buttonRest}>
      {children}
    </button>
  );
}