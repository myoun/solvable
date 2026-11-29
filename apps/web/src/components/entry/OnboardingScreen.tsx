import type { SolvedacLinkResult } from "@solvable/core";

import { Button } from "../ui/Button/Button";
import styles from "./EntryForm.module.css";
import { EntryLayout, FormAlert } from "./EntryLayout";

const RESULT_MESSAGE: Partial<Record<SolvedacLinkResult, string>> = {
  denied: "solved.ac에서 연결을 취소했습니다.",
  failed: "연결하지 못했습니다. 다시 시도하세요.",
  invalid_state: "연결 요청이 만료되었습니다. 다시 시도하세요.",
};

export function OnboardingScreen({ result }: { result?: SolvedacLinkResult }) {
  return (
    <EntryLayout
      title="solved.ac 연결"
      onboardingStep={2}
      description="프로필, 풀이 기록, 북마크 읽기·쓰기, 로그인 유지 권한을 요청합니다."
    >
      <FormAlert>{result && RESULT_MESSAGE[result]}</FormAlert>
      <Button
        variant="primary"
        className={styles.submit}
        onClick={() => window.location.assign("/api/solvedac/authorize")}
      >
        solved.ac 연결
      </Button>
      <p className={styles.footnote}>Solvable은 solved.ac와 제휴하지 않은 독립 프로젝트입니다.</p>
    </EntryLayout>
  );
}
