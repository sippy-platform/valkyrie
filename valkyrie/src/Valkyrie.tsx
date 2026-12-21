import { type ComponentPropsWithoutRef, type CSSProperties, forwardRef, useEffect } from "react";

import { viCircleQuestion } from "./icons/circle-question.js";

import type { IValkyrieIcon } from "./types.js";

interface ValkyrieProps {
  icon?: IValkyrieIcon;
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
  // which would otherwise replace the icon or make React throw
  const {
    children: _children,
    dangerouslySetInnerHTML: _dangerouslySetInnerHTML,
    ...spanProps
  } = props as ComponentPropsWithoutRef<"span">;

  // Use fallback icon if icon is not provided or invalid
  const isFallback = !icon?.paths?.length;
  const resolvedIcon = isFallback ? viCircleQuestion : icon;

  // The pulsing fallback is easy to miss in a busy UI, so say what went wrong.
  // This runs in an effect to warn once per icon instead of on every render.
  useEffect(() => {
    if (!isFallback) {
      return;
    }

    if (icon === undefined || icon === null) {
      console.warn("Valkyrie: no `icon` was passed, so the fallback icon is shown instead.");
    } else {
      console.warn("Valkyrie: the `icon` passed is not a Valkyrie icon, so the fallback icon is shown instead.", icon);
    }
  }, [icon, isFallback]);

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
    <span {...a11yProps} {...spanProps} ref={ref} className={classes} style={{ ...rotateStyle, ...style }}>
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor">
        {resolvedIcon.paths.map(({ d, fillRule }, index) => (
          <path key={index} d={d} fillRule={fillRule} />
        ))}
      </svg>
    </span>
  );
});

export default Valkyrie;
