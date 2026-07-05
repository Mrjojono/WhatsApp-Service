import { h as attr_class, aj as attr_style, ak as stringify } from "./index.js";
function Skeleton($$renderer, $$props) {
  let {
    class: className = "",
    width = "100%",
    height = "20px",
    rounded = "md"
  } = $$props;
  $$renderer.push(`<div${attr_class(`animate-pulse bg-warm-border/60 ${stringify(className)}`, void 0, {
    "rounded-sm": rounded === "sm",
    "rounded-md": rounded === "md",
    "rounded-lg": rounded === "lg",
    "rounded-xl": rounded === "xl",
    "rounded-full": rounded === "full"
  })}${attr_style(`width: ${stringify(width)}; height: ${stringify(height)}`)}></div>`);
}
export {
  Skeleton as S
};
