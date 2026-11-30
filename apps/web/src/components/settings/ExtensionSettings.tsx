import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import type { ExtensionConnection } from "@solvable/core";

import {
  extensionConnectionsQuery,
  helloExtension,
  pairExtension,
  revokeExtension,
  useBridge,
} from "../../lib/extension";
import { Button } from "../ui/Button/Button";
import styles from "./Settings.module.css";

const dateTime = new Intl.DateTimeFormat("ko", { dateStyle: "medium", timeStyle: "short" });
const formatTime = (iso: string) => dateTime.format(new Date(iso));

export function ExtensionSettings() {
  useEffect(helloExtension, []);

  return (
    <section aria-labelledby="extension-settings" className={styles.section}>
      <h2 id="extension-settings" className={styles.heading}>
        브라우저 확장
      </h2>
      <div className={styles.panel}>
        <ThisBrowser />
      </div>
      <Connections />
    </section>
  );
}

function ThisBrowser() {
  const state = useBridge((s) => s.state);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setFailed(false);
    try {
      await action();
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  let status: string;
  let hint: string | null = null;
  let control = null;
  if (state.kind === "checking") {
    status = "확인 중";
  } else if (state.kind === "absent") {
    status = "연결 안 됨";
    hint = "확장 프로그램 아이콘을 누르고 이 주소를 연결하세요.";
  } else if (state.connectionId === null) {
    status = state.pairing ? "연결하는 중" : "연결 안 됨";
    control = (
      <Button variant="primary" disabled={busy || state.pairing} onClick={() => run(pairExtension)}>
        연결
      </Button>
    );
  } else {
    const id = state.connectionId;
    status = "연결됨";
    control = (
      <Button variant="secondary" disabled={busy} onClick={() => run(() => revokeExtension(id))}>
        연결 해제
      </Button>
    );
  }
  const connected = state.kind === "present" && state.connectionId !== null;
  const error = failed || (state.kind === "present" && state.failed);

  return (
    <div className={styles.row}>
      <div className={styles.rowText}>
        <span className={styles.label}>이 브라우저</span>
        <span className={styles.description}>
          <span className={styles.dot} data-on={connected || undefined} aria-hidden />
          {status}
        </span>
        <span className={error ? styles.error : styles.hint} role={error ? "alert" : undefined}>
          {error ? "연결하지 못했습니다. 다시 시도하세요." : hint}
        </span>
      </div>
      {control}
    </div>
  );
}

function Connections() {
  const connections = useQuery(extensionConnectionsQuery);
  const current = useBridge((s) => (s.state.kind === "present" ? s.state.connectionId : null));
  const list = connections.data ?? [];
  if (list.length === 0) return null;

  return (
    <>
      <h3 className={styles.subheading}>연결된 브라우저</h3>
      <ul className={styles.panel}>
        {list.map((c) => (
          <ConnectionRow key={c.id} connection={c} current={c.id === current} />
        ))}
      </ul>
    </>
  );
}

function ConnectionRow({
  connection: c,
  current,
}: {
  connection: ExtensionConnection;
  current: boolean;
}) {
  const [busy, setBusy] = useState(false);
  return (
    <li className={styles.row}>
      <div className={styles.rowText}>
        <span className={styles.label}>
          {c.label}
          {current && <span className={styles.badge}>이 브라우저</span>}
        </span>
        <span className={styles.description}>
          연결 {formatTime(c.createdAt)}
          {c.lastUsedAt && ` · 마지막 사용 ${formatTime(c.lastUsedAt)}`}
        </span>
      </div>
      <Button
        variant="ghost"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          try {
            await revokeExtension(c.id);
          } finally {
            setBusy(false);
          }
        }}
      >
        해제
      </Button>
    </li>
  );
}
