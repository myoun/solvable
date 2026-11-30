import { createFileRoute } from "@tanstack/react-router";

import { Page } from "../../components/layout/Page/Page";
import { BookmarkletSettings } from "../../components/settings/BookmarkletSettings";
import { ExtensionSettings } from "../../components/settings/ExtensionSettings";
import styles from "../../components/settings/Settings.module.css";

export const Route = createFileRoute("/_app/settings")({
  component: () => (
    <Page title="설정">
      <div className={styles.content}>
        <ExtensionSettings />
        <BookmarkletSettings />
      </div>
    </Page>
  ),
});
