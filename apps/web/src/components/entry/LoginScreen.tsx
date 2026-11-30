import { useState } from "react";
import { getRouteApi, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { Form } from "@base-ui/react/form";

import { api } from "../../lib/api";
import { sessionQuery, solvedacLinkQuery, type Session } from "../../lib/session";
import { Button } from "../ui/Button/Button";
import { TextField } from "../ui/TextField/TextField";
import styles from "./EntryForm.module.css";
import { EntryLayout, FormAlert, HiddenUsername } from "./EntryLayout";

export function LoginScreen() {
  const navigate = useNavigate();
  const { next } = getRouteApi("/login").useSearch();
  const queryClient = useQueryClient();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [alert, setAlert] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function submit({ password }: { password: string }) {
    setPending(true);
    setAlert(null);
    try {
      const res = await api.api.session.$post({ json: { password } });
      if (res.status === 200) {
        const { user } = await res.json();
        const session: Session = { status: "authenticated", user };
        queryClient.setQueryData(sessionQuery.queryKey, session);
        queryClient.removeQueries({ queryKey: solvedacLinkQuery.queryKey });
        await navigate({ href: next ?? "/" });
        return;
      }
      if (res.status === 401) {
        setErrors({ password: "비밀번호가 올바르지 않습니다" });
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
    <EntryLayout title="로그인">
      <Form
        className={styles.form}
        errors={errors}
        onFormSubmit={(values) => submit(values as { password: string })}
      >
        <HiddenUsername />
        <TextField
          name="password"
          label="비밀번호"
          type="password"
          autoComplete="current-password"
          autoFocus
          required
          maxLength={1024}
          revealable
          messages={{ valueMissing: "비밀번호를 입력하세요" }}
        />
        <Button type="submit" variant="primary" disabled={pending} className={styles.submit}>
          로그인
        </Button>
        <FormAlert>{alert}</FormAlert>
      </Form>
    </EntryLayout>
  );
}
