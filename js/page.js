import {
  FIRMWARE,
  STEPS,
  TWEETS,
  agentPack,
  blobUrl,
  rawUrl
} from "./seed-path.js";

const ROLE_COLOR = {
  entropy: "#a06b12",
  crypto: "#3d4a6b",
  keys: "#7a3e5d"
};

const root = document.getElementById("report");
if (root) {
  render(root);
  bind(root);
}

function render(el) {
  el.innerHTML = `
    <section class="credits">
      ${tweetCard(TWEETS.idea, "The ask")}
      ${tweetCard(TWEETS.how, "The path")}
    </section>

    <section class="flow-wrap" id="path">
      <div class="section-head">
        <h2>The seed path</h2>
        <p>
          Firmware ${escape(FIRMWARE.versions)}, pinned to
          <code>${escape(FIRMWARE.commit.slice(0, 7))}</code>.
          Click a layer. The panel is the function COLDCARD linked — not a rewrite.
        </p>
      </div>
      <div class="flow-grid">
        <ol class="flow" aria-label="COLDCARD seed generation steps">
          ${STEPS.map((step, i) => stepLayer(step, i)).join("")}
        </ol>
        <aside class="detail" id="detail" aria-live="polite"></aside>
      </div>
    </section>

    <section class="sources" id="sources">
      <div class="section-head">
        <h2>Source for a human or an agent</h2>
        <p>
          Juan wanted the links in one place so you can follow them — or paste them into a model.
          These nine blobs are exactly the ones in
          <a href="${escape(TWEETS.how.url)}">COLDCARD’s reply</a>.
        </p>
      </div>
      <p class="pack-actions">
        <button type="button" id="copy-pack">Copy agent pack</button>
        <span id="copy-status" role="status"></span>
      </p>
      <div class="table-wrap">
        <table>
          <thead>
            <tr><th>Step</th><th>File</th><th>Lines</th><th>Raw</th></tr>
          </thead>
          <tbody>
            ${STEPS.map((step) => sourceRow(step)).join("")}
          </tbody>
        </table>
      </div>
    </section>
  `;
  paintDetail(el, STEPS[0].id);
}

function tweetCard(t, kicker) {
  return `<blockquote class="tweet">
    <p class="kicker">${escape(kicker)}</p>
    <p>${escape(t.text)}</p>
    <footer>
      <a href="${escape(t.url)}">@${escape(t.author)}</a>
      · ${escape(t.date)}
    </footer>
  </blockquote>`;
}

function stepLayer(step, i) {
  const color = ROLE_COLOR[step.role] || ROLE_COLOR.crypto;
  const branch = step.branch ? " branch" : "";
  const bricks = step.bricks
    .map(
      (b) =>
        `<span class="brick" style="--role:${color}"><span class="brick-n">${escape(b.label)}</span><span class="brick-mark">${escape(b.meta)}</span></span>`
    )
    .join("");
  return `<li class="layer${branch}${i === 0 ? " is-on" : ""}" data-step="${escape(step.id)}">
    <button type="button" class="step" data-step="${escape(step.id)}" aria-current="${i === 0 ? "true" : "false"}">
      <p class="step-label">${String(i + 1).padStart(2, "0")} · ${escape(step.kicker)}</p>
      <strong>${escape(step.title)}</strong>
      <div class="bricks">${bricks}</div>
    </button>
  </li>`;
}

function sourceRow(step) {
  const src = step.source;
  const file = `${src.owner}/${src.repo}/${src.path}`;
  return `<tr>
    <td>${escape(step.title)}</td>
    <td><a href="${escape(blobUrl(src))}"><code>${escape(file)}</code></a></td>
    <td class="mono">L${src.lines[0]}–${src.lines[1]}</td>
    <td><a href="${escape(rawUrl(src))}">raw</a></td>
  </tr>`;
}

function paintDetail(scope, id) {
  const step = STEPS.find((s) => s.id === id);
  const panel = (scope || document).querySelector("#detail");
  if (!step || !panel) return;
  const src = step.source;
  panel.innerHTML = `
    <p class="kicker">${escape(step.kicker)}</p>
    <h3>${escape(step.title)}</h3>
    <p>${escape(step.body)}</p>
    <pre class="snippet"><code>${escape(step.snippet)}</code></pre>
    <p class="file">
      <a href="${escape(blobUrl(src))}">${escape(src.path)}#L${src.lines[0]}–L${src.lines[1]}</a>
      · <a href="${escape(rawUrl(src))}">raw</a>
      · ${escape(src.owner)}/${escape(src.repo)}@<code>${escape(src.commit.slice(0, 7))}</code>
    </p>
  `;
}

function bind(scope) {
  const flow = scope.querySelector(".flow");
  flow?.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-step]");
    if (!btn) return;
    const id = btn.dataset.step;
    for (const layer of flow.querySelectorAll("li[data-step]")) {
      const on = layer.dataset.step === id;
      layer.classList.toggle("is-on", on);
      const b = layer.querySelector("button[data-step]");
      if (b) b.setAttribute("aria-current", on ? "true" : "false");
    }
    paintDetail(scope, id);
  });

  const copyBtn = scope.querySelector("#copy-pack");
  const status = scope.querySelector("#copy-status");
  copyBtn?.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(agentPack());
      if (status) status.textContent = "Copied nine GitHub blobs plus the mix formula.";
    } catch {
      if (status) status.textContent = "Clipboard blocked — the pack is in the table.";
    }
  });
}

function escape(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
