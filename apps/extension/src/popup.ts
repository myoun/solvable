import {
  load,
  originPattern,
  toOrigin,
  type PendingPairing,
  type WorkerReply,
  type WorkerRequest,
} from "./state";

const view = document.getElementById("view")!;

const dark = window.matchMedia("(prefers-color-scheme: dark)");
const applyTheme = () => (document.documentElement.dataset.theme = dark.matches ? "dark" : "light");
applyTheme();
dark.addEventListener("change", applyTheme);

const ERRORS: Record<NonNullable<WorkerReply["error"]>, string> = {
  forbidden: "이 주소에 접근하도록 허용해야 연결할 수 있습니다.",
  rejected: "Solvable이 연결을 거부했습니다. 다시 시도하세요.",
  superseded: "이미 연결되어 있습니다.",
  unreachable: "연결하지 못했습니다. 다시 시도하세요.",
};

function send(request: WorkerRequest): Promise<WorkerReply> {
  return chrome.runtime.sendMessage<WorkerRequest, WorkerReply>(request);
}

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Partial<HTMLElementTagNameMap[K]> & { dataset?: Record<string, string> } = {},
  ...children: (Node | string)[]
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  const { dataset, ...rest } = props;
  Object.assign(node, rest);
  if (dataset) Object.assign(node.dataset, dataset);
  node.append(...children);
  return node;
}

const button = (label: string, variant: "primary" | "secondary" | "ghost", onclick: () => void) =>
  el("button", {
    type: "button",
    className: "button",
    textContent: label,
    onclick,
    dataset: { variant },
  });

function openSolvable(origin: string) {
  void chrome.tabs.create({ url: `${origin}/settings` });
  window.close();
}

async function activeTab(): Promise<chrome.tabs.Tab | undefined> {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  return tab;
}

async function connect(input: HTMLInputElement, message: HTMLElement, submit: HTMLButtonElement) {
  const origin = toOrigin(input.value.trim());
  if (!origin) {
    message.textContent = "http 또는 https 주소를 입력하세요.";
    input.setAttribute("aria-invalid", "true");
    return;
  }
  submit.disabled = true;
  message.textContent = "";

  const origins = [originPattern(origin)];
  if (!(await chrome.permissions.contains({ origins }))) {
    // Chrome may close this popup while its prompt is up; the worker finishes from here.
    const pending: PendingPairing = { origin };
    await chrome.storage.session.set({ pending });
    const granted = await chrome.permissions.request({ origins });
    if (!granted) {
      await chrome.storage.session.remove("pending");
      message.textContent = ERRORS.forbidden;
      submit.disabled = false;
    }
    return;
  }
  const reply = await send({ type: "start_pairing", origin });
  if (reply.error) {
    message.textContent = ERRORS[reply.error];
    submit.disabled = false;
  }
}

async function renderDisconnected() {
  const tab = await activeTab();
  const suggested = (tab?.url && toOrigin(tab.url)) || "";

  const input = el("input", {
    id: "origin",
    className: "control",
    type: "url",
    value: suggested,
    placeholder: "https://solvable.example",
    spellcheck: false,
  });
  const message = el("p", { className: "message", role: "alert" });
  const submit = button("연결", "primary", () => void connect(input, message, submit));
  submit.classList.add("wide");
  input.addEventListener("input", () => input.removeAttribute("aria-invalid"));
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") submit.click();
  });

  view.replaceChildren(
    el(
      "div",
      { className: "field" },
      el("label", { className: "label", htmlFor: "origin", textContent: "Solvable 주소" }),
      input,
      message,
    ),
    submit,
  );
  input.focus();
  input.select();
}

function renderLinked(origin: string, pairing: boolean) {
  const status = el(
    "span",
    { className: "status" },
    el("span", { className: "dot", dataset: pairing ? {} : { on: "" } }),
    pairing ? "연결하는 중" : "연결됨",
  );
  const hint = el("p", {
    className: "hint",
    textContent: pairing ? "Solvable에 로그인하면 연결이 끝납니다." : "",
  });
  const actions = el(
    "div",
    { className: "actions" },
    button("Solvable 열기", "secondary", () => openSolvable(origin)),
    pairing
      ? button("취소", "ghost", () => void send({ type: "cancel_pairing" }).then(render))
      : button("연결 해제", "ghost", () => void send({ type: "disconnect" }).then(render)),
  );

  view.replaceChildren(
    el(
      "div",
      { className: "summary" },
      el("span", { className: "origin", textContent: origin, title: origin }),
      status,
    ),
    hint,
    actions,
  );
}

async function render() {
  const stored = await load();
  const reply = await send({ type: "status" });
  if (!stored.origin) return renderDisconnected();
  if (reply.connectionId) return renderLinked(stored.origin, false);
  if (reply.pairing) return renderLinked(stored.origin, true);
  return renderDisconnected();
}

chrome.storage.onChanged.addListener((_changes, area) => {
  if (area === "local") void render();
});
void render();
