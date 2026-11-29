import { Button as BaseButton } from "@base-ui/react/button";
import styles from "./Button.module.css";

interface ButtonProps extends BaseButton.Props {
  variant?: "primary" | "secondary" | "ghost";
}

export function Button({
  variant = "secondary",
  className,
  ...props
}: ButtonProps) {
  return (
    <BaseButton
      {...props}
      data-variant={variant}
      className={(state) =>
        [
          styles.button,
          typeof className === "function"
            ? className(state)
            : className,
        ].filter(Boolean).join(" ")
      }
    />
  );
}
