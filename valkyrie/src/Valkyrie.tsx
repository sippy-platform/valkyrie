import { type ComponentPropsWithoutRef, type CSSProperties, forwardRef } from "react";

import { type IValkyrie, viCircleQuestion } from "./ValkyrieIcons.js";

interface ValkyrieProps {
  icon?: IValkyrie;
  rotate?: number | false;
  flip?: true | "x" | "y" | false;
  spin?: boolean | "pulse";
  beat?: boolean;
  fade?: boolean;
  bounce?: boolean;
}

export type ValkyrieComponentProps = ValkyrieProps &
  Omit<ComponentPropsWithoutRef<"span">, "children" | "dangerouslySetInnerHTML">;

// forwardRef keeps refs working on every supported React version (>=16.14), including React 19
const Valkyrie = forwardRef<HTMLSpanElement, ValkyrieComponentProps>(function Valkyrie(
  {
    flip = undefined,
    icon,
    rotate = undefined,
    spin = undefined,
    beat = undefined,
    fade = undefined,
    bounce = undefined,
    className,
    style,
    ...props
  },
  ref,
) {
  // The icon is the span's only content: drop children / dangerouslySetInnerHTML from untyped (JS) callers,
  // which would otherwise make React throw
  const {
    children: _children,
    dangerouslySetInnerHTML: _dangerouslySetInnerHTML,
    ...spanProps
  } = props as ComponentPropsWithoutRef<"span">;

  // Use fallback icon if icon is not provided or invalid
  const resolvedIcon = icon && icon.data ? icon : viCircleQuestion;
  const isFallback = !icon || !icon.data;

  const isLabelled = !!(spanProps["aria-label"] || spanProps["aria-labelledby"] || spanProps.title);
  const a11yProps = isLabelled ? { role: "img" } : { "aria-hidden": true };

  const rotateStyle: CSSProperties =
    rotate !== undefined && rotate !== false ? ({ "--vi-rotate": `${rotate}deg` } as CSSProperties) : {};

  const classes = [
    className,
    "vi-icon",
    (!!rotate || rotate === 0) && "vi-rotate",
    flip === "x" && "vi-flip-x",
    flip === "y" && "vi-flip-y",
    flip === true && "vi-flip",
    spin === true && "vi-spin",
    spin === "pulse" && "vi-spin vi-spin-pulse",
    beat && "vi-beat",
    (isFallback || fade) && "vi-fade",
    bounce && "vi-bounce",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <span
      {...a11yProps}
      {...spanProps}
      ref={ref}
      className={classes}
      style={{ ...rotateStyle, ...style }}
      dangerouslySetInnerHTML={{ __html: resolvedIcon.data }}
    />
  );
});

export default Valkyrie;
