import type { ReactNode } from "react";

import { ThemeToggle } from "../layout/ThemeToggle/ThemeToggle";
import styles from "./EntryLayout.module.css";

const ONBOARDING_STEPS = ["비밀번호", "solved.ac"] as const;

interface EntryLayoutProps {
  title: string;
  description?: ReactNode;
  onboardingStep?: 1 | 2;
  children: ReactNode;
}

export function EntryLayout({ title, description, onboardingStep, children }: EntryLayoutProps) {
  return (
    <div className={styles.page}>
      <div className={styles.corner}>
        <ThemeToggle />
      </div>
      <main className={styles.column}>
        <header className={styles.header}>
          <p className={styles.brand}>Solvable</p>
          {onboardingStep && <OnboardingSteps current={onboardingStep} />}
          <h1 className={styles.title}>{title}</h1>
          {description && <p className={styles.description}>{description}</p>}
        </header>
        {children}
      </main>
    </div>
  );
}

function OnboardingSteps({ current }: { current: 1 | 2 }) {
  return (
    <ol
      className={styles.steps}
      aria-label={`온보딩 ${ONBOARDING_STEPS.length}단계 중 ${current}단계`}
    >
      {ONBOARDING_STEPS.map((label, i) => {
        const step = i + 1;
        const state = step < current ? "done" : step === current ? "current" : "upcoming";
        return (
          <li
            key={label}
            data-state={state}
            aria-current={state === "current" ? "step" : undefined}
          >
            <span className={styles.visuallyHidden}>{label}</span>
          </li>
        );
      })}
    </ol>
  );
}

export function HiddenUsername() {
  return (
    <input
      type="text"
      name="username"
      autoComplete="username"
      value="Solvable"
      readOnly
      tabIndex={-1}
      aria-hidden="true"
      className={styles.visuallyHidden}
    />
  );
}

export function FormAlert({ children }: { children: ReactNode }) {
  if (!children) return null;
  return (
    <p role="alert" className={styles.alert}>
      {children}
    </p>
  );
}
