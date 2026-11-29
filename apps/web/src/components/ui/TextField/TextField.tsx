import { useState, type ComponentProps, type ReactNode } from "react";
import { Field } from "@base-ui/react/field";
import { Eye, EyeOff } from "lucide-react";

import styles from "./TextField.module.css";

type ValidityKey = "valueMissing" | "tooShort" | "tooLong" | "typeMismatch" | "patternMismatch";

interface TextFieldProps extends Omit<ComponentProps<typeof Field.Control>, "className" | "name"> {
  name: string;
  label: string;
  description?: ReactNode;
  messages?: Partial<Record<ValidityKey, string>>;
  validate?: ComponentProps<typeof Field.Root>["validate"];
  revealable?: boolean;
}

export function TextField({
  name,
  label,
  description,
  messages = {},
  validate,
  revealable = false,
  type = "text",
  ...controlProps
}: TextFieldProps) {
  const [revealed, setRevealed] = useState(false);
  const effectiveType = revealable && revealed ? "text" : type;

  return (
    <Field.Root name={name} validate={validate} className={styles.field}>
      <Field.Label className={styles.label}>{label}</Field.Label>
      <div className={styles.controlRow}>
        <Field.Control {...controlProps} type={effectiveType} className={styles.control} />
        {revealable && (
          <button
            type="button"
            className={styles.reveal}
            aria-label={revealed ? "비밀번호 숨기기" : "비밀번호 표시"}
            aria-pressed={revealed}
            onClick={() => setRevealed((r) => !r)}
          >
            {revealed ? <EyeOff /> : <Eye />}
          </button>
        )}
      </div>
      <div className={styles.message} aria-live="polite">
        {description && (
          <Field.Description className={styles.description}>{description}</Field.Description>
        )}
        <Field.Validity>
          {({ validity }) => {
            const broken =
              validity.valid === false
                ? (Object.keys(messages) as ValidityKey[]).find((key) => validity[key])
                : undefined;
            return broken ? (
              <Field.Error match className={styles.error}>
                {messages[broken]}
              </Field.Error>
            ) : (
              <Field.Error className={styles.error} />
            );
          }}
        </Field.Validity>
      </div>
    </Field.Root>
  );
}
