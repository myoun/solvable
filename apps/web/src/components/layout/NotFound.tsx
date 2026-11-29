import { Page } from "./Page/Page";

export function NotFoundPage() {
  return (
    <Page title="찾을 수 없음">
      <p style={{ padding: "var(--space-6) var(--space-4)", color: "var(--color-text-secondary)" }}>
        이 주소에 해당하는 페이지가 없습니다.
      </p>
    </Page>
  );
}
