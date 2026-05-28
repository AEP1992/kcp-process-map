// ─── Baseline stages — my best guess at how KCP runs today ────────────────
// Reorder, edit, delete to correct.
const BASELINE = [
  {
    id: cryptoId(),
    title: "Lead comes in",
    desc: "Inquiry hits a website form, referral, or call-in. Today lands in HubSpot.",
    owner: "lead",
    tools: "HubSpot, website form",
    duration: "Immediate",
    pain: false,
  },
  {
    id: cryptoId(),
    title: "Auto-routes to a salesperson",
    desc: "HubSpot routing rules assign the lead to one of the sales designers.",
    owner: "admin",
    tools: "HubSpot",
    duration: "Same day",
    pain: false,
  },
  {
    id: cryptoId(),
    title: "Initial discovery call",
    desc: "Salesperson calls the prospect to qualify and learn what they're after. Sets the on-site visit.",
    owner: "sales",
    tools: "Phone, HubSpot notes",
    duration: "20–30 min",
    pain: false,
  },
  {
    id: cryptoId(),
    title: "On-site visit",
    desc: "Salesperson goes to the home — takes dimensions, photos, talks through scope and finishes with the customer.",
    owner: "sales",
    tools: "Tape measure, phone camera, notebook",
    duration: "1–2 hours",
    pain: true,
  },
  {
    id: cryptoId(),
    title: "Design phase",
    desc: "Salesperson designs the kitchen in 2020 Design. Multiple iterations.",
    owner: "sales",
    tools: "2020 Design",
    duration: "Days to weeks",
    pain: false,
  },
  {
    id: cryptoId(),
    title: "Revisions with customer",
    desc: "Back-and-forth on layout, finishes, pricing. Email + calls until customer is happy.",
    owner: "sales",
    tools: "Email, phone, 2020 Design",
    duration: "1–4 weeks",
    pain: true,
  },
  {
    id: cryptoId(),
    title: "Customer commits / signs",
    desc: "Proposal accepted, deposit paid. Deal is officially won in HubSpot.",
    owner: "customer",
    tools: "HubSpot",
    duration: "Single event",
    pain: false,
  },
  {
    id: cryptoId(),
    title: "Luke schedules the job",
    desc: "Luke takes the committed deal and slots it onto the install calendar. Picks the crew, sets dates.",
    owner: "scheduler",
    tools: "Calendar, spreadsheet",
    duration: "Within a few days",
    pain: true,
  },
  {
    id: cryptoId(),
    title: "Pre-install kickoff meeting",
    desc: "~1 week before the job starts: sales designer + install crew sit down and go over everything — plans, scope, customer details, finishes, quirks.",
    owner: "sales",
    tools: "In person",
    duration: "1 hour",
    pain: true,
  },
  {
    id: cryptoId(),
    title: "Crew runs the job",
    desc: "Day-to-day execution. Today: KCP Field iPad app for check-ins, photos, daily notes.",
    owner: "crew",
    tools: "KCP Field (iPad)",
    duration: "Days to weeks",
    pain: false,
  },
  {
    id: cryptoId(),
    title: "Final inspection",
    desc: "Inspector grades the work. Punch items captured if anything's incomplete.",
    owner: "inspector",
    tools: "KCP Field (iPad)",
    duration: "Same day",
    pain: false,
  },
  {
    id: cryptoId(),
    title: "Punch list / service visit (if needed)",
    desc: "Crew comes back to address any items the inspector flagged.",
    owner: "crew",
    tools: "KCP Field (iPad)",
    duration: "Variable",
    pain: false,
  },
  {
    id: cryptoId(),
    title: "Job marked complete",
    desc: "Final sign-off. Performance grade recorded. Customer record finalized.",
    owner: "admin",
    tools: "KCP Field, HubSpot",
    duration: "Single event",
    pain: false,
  },
];

const OWNER_LABEL = {
  lead: "Lead source",
  sales: "Sales designer",
  customer: "Customer",
  scheduler: "Luke (scheduling)",
  crew: "Install crew",
  inspector: "Inspector",
  admin: "Admin / ops",
};

// ─── State ────────────────────────────────────────────────────────────────
let stages = loadFromStorage() || structuredClone(BASELINE);
let editingId = null;
let dragId = null;

// ─── Storage / share ──────────────────────────────────────────────────────
const STORAGE_KEY = "kcp-process-map-v1";
function saveToStorage() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stages));
  } catch {/* ignore quota errors */}
}
function loadFromStorage() {
  // First check URL hash for shared layout
  if (location.hash.startsWith("#data=")) {
    try {
      const raw = atob(decodeURIComponent(location.hash.slice(6)));
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        history.replaceState(null, "", location.pathname); // clean hash
        return parsed;
      }
    } catch { /* fall through */ }
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {/* ignore */}
  return null;
}

// ─── Util ─────────────────────────────────────────────────────────────────
function cryptoId() {
  return "s_" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}
function escape(s) {
  return String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]));
}
function toast(msg, ms = 2200) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toast._t);
  toast._t = setTimeout(() => { el.hidden = true; }, ms);
}

// ─── Render ───────────────────────────────────────────────────────────────
function render() {
  const list = document.getElementById("stages");
  list.innerHTML = "";
  const tmpl = document.getElementById("stage-template");

  stages.forEach((stage, i) => {
    const node = tmpl.content.firstElementChild.cloneNode(true);
    node.dataset.id = stage.id;
    node.dataset.owner = stage.owner || "admin";
    if (stage.pain) node.classList.add("pain-point");

    node.querySelector(".stage-num").textContent = i + 1;
    node.querySelector(".stage-title").textContent = stage.title;
    node.querySelector(".stage-desc").textContent = stage.desc || "";

    const ownerPill = node.querySelector(".owner-pill");
    ownerPill.textContent = OWNER_LABEL[stage.owner] || "—";
    ownerPill.dataset.owner = stage.owner || "admin";

    const toolsPill = node.querySelector(".tools-pill");
    toolsPill.textContent = stage.tools || "";

    const durPill = node.querySelector(".duration-pill");
    durPill.textContent = stage.duration || "";

    // Open edit on body click
    const body = node.querySelector(".stage-body");
    body.addEventListener("click", (e) => {
      e.stopPropagation();
      openEdit(stage.id);
    });

    // Delete
    node.querySelector(".stage-delete").addEventListener("click", (e) => {
      e.stopPropagation();
      if (confirm(`Delete "${stage.title}"?`)) {
        stages = stages.filter(s => s.id !== stage.id);
        saveAndRender();
        toast("Stage removed");
      }
    });

    // Insert after
    node.querySelector(".insert-after").addEventListener("click", (e) => {
      e.stopPropagation();
      const newStage = blankStage();
      const idx = stages.findIndex(s => s.id === stage.id);
      stages.splice(idx + 1, 0, newStage);
      saveAndRender();
      openEdit(newStage.id);
    });

    // Drag
    node.addEventListener("dragstart", onDragStart);
    node.addEventListener("dragend", onDragEnd);
    node.addEventListener("dragover", onDragOver);
    node.addEventListener("dragleave", onDragLeave);
    node.addEventListener("drop", onDrop);

    list.appendChild(node);
  });

  document.getElementById("stage-count").textContent =
    `${stages.length} stage${stages.length === 1 ? "" : "s"}`;
}
function saveAndRender() { saveToStorage(); render(); }

function blankStage() {
  return {
    id: cryptoId(),
    title: "New stage",
    desc: "",
    owner: "sales",
    tools: "",
    duration: "",
    pain: false,
  };
}

// ─── Drag & drop ──────────────────────────────────────────────────────────
function onDragStart(e) {
  dragId = e.currentTarget.dataset.id;
  e.currentTarget.classList.add("dragging");
  e.dataTransfer.effectAllowed = "move";
  // Firefox needs data set
  try { e.dataTransfer.setData("text/plain", dragId); } catch {/* ignore */}
}
function onDragEnd(e) {
  e.currentTarget.classList.remove("dragging");
  document.querySelectorAll(".stage").forEach(s =>
    s.classList.remove("drag-over-top", "drag-over-bottom")
  );
  dragId = null;
}
function onDragOver(e) {
  e.preventDefault();
  const target = e.currentTarget;
  if (target.dataset.id === dragId) return;
  const rect = target.getBoundingClientRect();
  const midpoint = rect.top + rect.height / 2;
  const isAbove = e.clientY < midpoint;
  document.querySelectorAll(".stage").forEach(s =>
    s.classList.remove("drag-over-top", "drag-over-bottom")
  );
  target.classList.add(isAbove ? "drag-over-top" : "drag-over-bottom");
}
function onDragLeave(e) {
  e.currentTarget.classList.remove("drag-over-top", "drag-over-bottom");
}
function onDrop(e) {
  e.preventDefault();
  const target = e.currentTarget;
  const targetId = target.dataset.id;
  if (!dragId || targetId === dragId) return;

  const rect = target.getBoundingClientRect();
  const isAbove = e.clientY < rect.top + rect.height / 2;

  const dragIdx = stages.findIndex(s => s.id === dragId);
  const targetIdx = stages.findIndex(s => s.id === targetId);
  if (dragIdx < 0 || targetIdx < 0) return;

  const [moved] = stages.splice(dragIdx, 1);
  // After splice, recompute insertion point
  let insertAt = stages.findIndex(s => s.id === targetId);
  if (!isAbove) insertAt += 1;
  stages.splice(insertAt, 0, moved);

  saveAndRender();
  toast("Stage reordered");
}

// ─── Edit modal ───────────────────────────────────────────────────────────
function openEdit(id) {
  const stage = stages.find(s => s.id === id);
  if (!stage) return;
  editingId = id;
  document.getElementById("m-title").value = stage.title;
  document.getElementById("m-desc").value = stage.desc || "";
  document.getElementById("m-owner").value = stage.owner || "sales";
  document.getElementById("m-tools").value = stage.tools || "";
  document.getElementById("m-duration").value = stage.duration || "";
  document.getElementById("m-broken").checked = !!stage.pain;
  document.getElementById("edit-modal").hidden = false;
  setTimeout(() => document.getElementById("m-title").focus(), 50);
}
function closeEdit() {
  document.getElementById("edit-modal").hidden = true;
  editingId = null;
}
function saveEdit() {
  if (!editingId) return;
  const stage = stages.find(s => s.id === editingId);
  if (!stage) return;
  stage.title = document.getElementById("m-title").value.trim() || "Untitled";
  stage.desc = document.getElementById("m-desc").value.trim();
  stage.owner = document.getElementById("m-owner").value;
  stage.tools = document.getElementById("m-tools").value.trim();
  stage.duration = document.getElementById("m-duration").value.trim();
  stage.pain = document.getElementById("m-broken").checked;
  saveAndRender();
  closeEdit();
  toast("Saved");
}

// ─── Export ───────────────────────────────────────────────────────────────
function asPlainText() {
  const lines = [
    "How a job gets done at Kitchen Concepts Plus — today",
    "(Per Anthony's best guess — please correct.)",
    "",
  ];
  stages.forEach((s, i) => {
    lines.push(`${i + 1}. ${s.title}${s.pain ? "  ⚠️ KNOWN PAIN POINT" : ""}`);
    if (s.desc) lines.push(`   ${s.desc}`);
    const meta = [];
    meta.push(`Owner: ${OWNER_LABEL[s.owner] || s.owner}`);
    if (s.tools) meta.push(`Tools: ${s.tools}`);
    if (s.duration) meta.push(`Duration: ${s.duration}`);
    lines.push(`   ${meta.join("  ·  ")}`);
    lines.push("");
  });
  return lines.join("\n");
}
function asShareUrl() {
  const data = encodeURIComponent(btoa(JSON.stringify(stages)));
  return `${location.origin}${location.pathname}#data=${data}`;
}

// ─── Controls ─────────────────────────────────────────────────────────────
function bindControls() {
  document.getElementById("reset-btn").addEventListener("click", () => {
    if (!confirm("Reset to the original layout? You'll lose any edits.")) return;
    stages = structuredClone(BASELINE);
    saveAndRender();
    toast("Reset to baseline");
  });

  document.getElementById("add-stage-btn").addEventListener("click", () => {
    const newStage = blankStage();
    stages.push(newStage);
    saveAndRender();
    openEdit(newStage.id);
  });

  // Edit modal
  document.getElementById("modal-close").addEventListener("click", closeEdit);
  document.getElementById("m-cancel").addEventListener("click", closeEdit);
  document.getElementById("m-save").addEventListener("click", saveEdit);
  document.getElementById("m-delete").addEventListener("click", () => {
    if (!editingId) return;
    const stage = stages.find(s => s.id === editingId);
    if (!confirm(`Delete "${stage.title}"?`)) return;
    stages = stages.filter(s => s.id !== editingId);
    saveAndRender();
    closeEdit();
    toast("Stage removed");
  });
  document.getElementById("edit-modal").addEventListener("click", (e) => {
    if (e.target === e.currentTarget) closeEdit();
  });
  // Enter to save (when input focused; not in textarea)
  document.getElementById("m-title").addEventListener("keydown", (e) => {
    if (e.key === "Enter") { e.preventDefault(); saveEdit(); }
  });

  // Export modal
  document.getElementById("export-btn").addEventListener("click", () => {
    document.getElementById("export-modal").hidden = false;
    document.getElementById("export-text").hidden = true;
  });
  document.getElementById("export-close").addEventListener("click", () => {
    document.getElementById("export-modal").hidden = true;
  });
  document.getElementById("export-modal").addEventListener("click", (e) => {
    if (e.target === e.currentTarget) document.getElementById("export-modal").hidden = true;
  });

  document.getElementById("copy-text").addEventListener("click", async () => {
    const text = asPlainText();
    try {
      await navigator.clipboard.writeText(text);
      toast("Plain-text version copied to clipboard");
    } catch {
      const ta = document.getElementById("export-text");
      ta.value = text;
      ta.hidden = false;
      ta.select();
      toast("Couldn't auto-copy — select and copy manually");
    }
  });

  document.getElementById("copy-link").addEventListener("click", async () => {
    const url = asShareUrl();
    try {
      await navigator.clipboard.writeText(url);
      toast("Share URL copied (loads this exact layout)");
    } catch {
      const ta = document.getElementById("export-text");
      ta.value = url;
      ta.hidden = false;
      ta.select();
      toast("Couldn't auto-copy — select and copy manually");
    }
  });

  document.getElementById("print-btn").addEventListener("click", () => {
    document.getElementById("export-modal").hidden = true;
    setTimeout(() => window.print(), 250);
  });

  document.getElementById("dl-json").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(stages, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "kcp-process-map.json";
    a.click();
    URL.revokeObjectURL(a.href);
    toast("Downloaded JSON");
  });

  // Keyboard escape
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeEdit();
      document.getElementById("export-modal").hidden = true;
    }
  });
}

// ─── Boot ─────────────────────────────────────────────────────────────────
bindControls();
render();
