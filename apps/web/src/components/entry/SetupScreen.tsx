import { useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { Form } from "@base-ui/react/form";
import { Check, X } from "lucide-react";

import { api } from "../../lib/api";
import { sessionQuery, solvedacLinkQuery, type Session } from "../../lib/session";
import { Button } from "../ui/Button/Button";
import { TextField } from "../ui/TextField/TextField";
import styles from "./EntryForm.module.css";
import { EntryLayout, FormAlert, HiddenUsername } from "./EntryLayout";

const MIN_PASSWORD_LENGTH = 8;

export function SetupScreen() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [alert, setAlert] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const confirmRef = useRef<HTMLInputElement>(null);
  const matches = password === confirm;

  async function submit() {
    if (!matches) {
      confirmRef.current?.focus();
      return;
    }
    setPending(true);
    setAlert(null);
    try {
      const res = await api.api.setup.$post({ json: { password } });
      if (res.status === 201) {
        const { user } = await res.json();
        const session: Session = { status: "authenticated", user };
        queryClient.setQueryData(sessionQuery.queryKey, session);
        queryClient.setQueryData(solvedacLinkQuery.queryKey, null);
        await navigate({ to: "/onboarding" });
        return;
      }
      if (res.status === 409) {
        queryClient.removeQueries({ queryKey: sessionQuery.queryKey });
        await navigate({ to: "/login" });
        return;
      }
      const { error } = await res.json();
      if (error === "weak_password") {
        setErrors({ password: `${MIN_PASSWORD_LENGTH}자 이상이어야 합니다` });
      } else {
        setAlert("입력값을 확인하세요");
      }
    } catch {
      setAlert("서버에 연결할 수 없습니다");
    } finally {
      setPending(false);
    }
  }

  return (
    <EntryLayout title="비밀번호 설정" onboardingStep={1}>
      <Form className={styles.form} errors={errors} onFormSubmit={submit}>
        <HiddenUsername />
        <TextField
          name="password"
          label="비밀번호"
          type="password"
          autoComplete="new-password"
          autoFocus
          required
          minLength={MIN_PASSWORD_LENGTH}
          maxLength={1024}
          revealable
          onValueChange={setPassword}
          description={`${MIN_PASSWORD_LENGTH}자 이상. 잊으면 복구할 수 없습니다.`}
          messages={{
            valueMissing: "비밀번호를 입력하세요",
            tooShort: `${MIN_PASSWORD_LENGTH}자 이상이어야 합니다`,
          }}
        />
        <TextField
          name="confirm"
          label="비밀번호 확인"
          type="password"
          autoComplete="new-password"
          required
          ref={confirmRef}
          onValueChange={setConfirm}
          messages={{ valueMissing: "비밀번호를 한 번 더 입력하세요" }}
          description={confirm && <MatchStatus matches={matches} />}
        />
        <Button type="submit" variant="primary" disabled={pending} className={styles.submit}>
          다음
        </Button>
        <FormAlert>{alert}</FormAlert>
      </Form>
    </EntryLayout>
  );
}

function MatchStatus({ matches }: { matches: boolean }) {
  return (
    <span className={styles.match} data-matches={matches}>
      {matches ? <Check aria-hidden /> : <X aria-hidden />}
      {matches ? "비밀번호가 일치합니다" : "비밀번호가 일치하지 않습니다"}
    </span>
  );
}
