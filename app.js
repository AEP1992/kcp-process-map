// ─── Baseline stages — my best guess at how KCP runs today ────────────────
// Each stage now also captures:
//   system: which app handles it (Foundation CRM, KCP Field, both, or none)
//   handoff: short note describing the data crossing between systems at this step
// Reorder, edit, delete to correct.
const BASELINE = [
  {
    id: cryptoId(),
    title: "Lead comes in",
    desc: "Inquiry hits a website form, referral, or call-in. Today: lands in HubSpot. Tomorrow: same flow into Foundation CRM.",
    owner: "lead",
    tools: "HubSpot (today), website form",
    duration: "Immediate",
    system: "crm",
    handoff: "CRM creates a new Lead. No Field involvement yet.",
    pain: false,
  },
  {
    id: cryptoId(),
    title: "Auto-routes to a salesperson",
    desc: "HubSpot routing rules assign the lead to one of the sales designers. Foundation will mirror this rule set.",
    owner: "admin",
    tools: "HubSpot (today)",
    duration: "Same day",
    system: "crm",
    handoff: "Stays in the CRM. Owner field set on the lead.",
    pain: false,
  },
  {
    id: cryptoId(),
    title: "Initial discovery call",
    desc: "Salesperson calls the prospect to qualify and learn what they're after. Sets the on-site visit.",
    owner: "sales",
    tools: "Phone, HubSpot notes (today)",
    duration: "20–30 min",
    system: "crm",
    handoff: "Call logged in the CRM. No Field involvement.",
    pain: false,
  },
  {
    id: cryptoId(),
    title: "On-site visit",
    desc: "Salesperson goes to the home — takes dimensions, photos, talks through scope and finishes with the customer.",
    owner: "sales",
    tools: "Tape measure, phone camera, notebook",
    duration: "1–2 hours",
    system: "none",
    handoff: "Today: paper / notebook — nothing is captured in any system. Tomorrow: structured visit record in Foundation (photos + dimensions attached to the Lead).",
    pain: true,
  },
  {
    id: cryptoId(),
    title: "Design phase",
    desc: "Salesperson designs the kitchen in 2020 Design. Multiple iterations.",
    owner: "sales",
    tools: "2020 Design",
    duration: "Days to weeks",
    system: "crm",
    handoff: "2020 Design exports (PDFs) attached to the Deal record in the CRM.",
    pain: false,
  },
  {
    id: cryptoId(),
    title: "Revisions with customer",
    desc: "Back-and-forth on layout, finishes, pricing. Email + calls until customer is happy.",
    owner: "sales",
    tools: "Email, phone, 2020 Design",
    duration: "1–4 weeks",
    system: "crm",
    handoff: "Each revision attached to the Deal so there's a record of what was promised.",
    pain: true,
  },
  {
    id: cryptoId(),
    title: "Customer commits / signs",
    desc: "Proposal accepted, deposit paid. Deal moves to Closed Won.",
    owner: "customer",
    tools: "HubSpot (today) → Foundation",
    duration: "Single event",
    system: "crm",
    handoff: "Deal moves to Closed Won. Tomorrow this triggers Luke's scheduling queue inside Foundation.",
    pain: false,
  },
  {
    id: cryptoId(),
    title: "Luke schedules the job",
    desc: "Luke takes the committed deal and slots it onto the install calendar. Picks the crew, sets dates, sets the kickoff meeting.",
    owner: "scheduler",
    tools: "Today: calendar + spreadsheet. Tomorrow: Foundation scheduling view.",
    duration: "Within a few days",
    system: "crm",
    handoff: "Today: lives outside any system. Tomorrow: schedule lives on the Deal in Foundation. Field doesn't see the job yet — hasn't been handed off.",
    pain: true,
  },
  {
    id: cryptoId(),
    title: "Pre-install kickoff meeting",
    desc: "~1 week before the job starts: sales designer + install crew sit down and go over everything — plans, scope, customer details, finishes, quirks.",
    owner: "sales",
    tools: "In person (today). Foundation review screen (tomorrow).",
    duration: "1 hour",
    system: "handoff",
    handoff: "This is THE handoff. Today: verbal, nothing recorded. Tomorrow: sales clicks 'Send to Field' in Foundation — a project is created in KCP Field with customer info, plans, schedule, and sales-to-crew notes from the meeting. Customer info becomes read-only in Field after this.",
    pain: true,
  },
  {
    id: cryptoId(),
    title: "Crew runs the job",
    desc: "Day-to-day execution. KCP Field iPad app for check-ins, photos, daily notes, daily crew roster.",
    owner: "crew",
    tools: "KCP Field (iPad)",
    duration: "Days to weeks",
    system: "field",
    handoff: "Tomorrow: Field polls a live snapshot back to Foundation every ~30s — designer sees today's roster, latest photos, check-in notes, hub messages on the Deal page without logging into Field. Today: HubSpot has none of this, sales has to call/text the crew for updates.",
    pain: false,
  },
  {
    id: cryptoId(),
    title: "Office <-> crew messaging",
    desc: "Designer or admin pings the crew about something mid-job. Crew responds.",
    owner: "sales",
    tools: "Today: texts, phone calls. Tomorrow: Foundation 'Message Crew' ↔ KCP Hub.",
    duration: "As needed",
    system: "both",
    handoff: "Tomorrow: designer types from Foundation → lands in KCP Hub on the iPad attributed 'Mike (via CRM)'. Crew replies in Hub → appears as unread on the Deal page. Today: scattered across texts and phone calls with no audit trail.",
    pain: false,
  },
  {
    id: cryptoId(),
    title: "Final inspection",
    desc: "Inspector walks the 4-gate pre-check, runs the checklist item-by-item (Pass / Fixed / Incomplete), submits.",
    owner: "inspector",
    tools: "KCP Field (iPad)",
    duration: "Same day",
    system: "field",
    handoff: "Tomorrow: Field calculates the score and pushes the grade + any incomplete items back to Foundation — designer sees inspection result on the Deal. Today: stays in KCP Field only.",
    pain: false,
  },
  {
    id: cryptoId(),
    title: "Punch list / service visit (if needed)",
    desc: "Crew comes back to address any items the inspector flagged. Each item gets signatures when resolved.",
    owner: "crew",
    tools: "KCP Field (iPad)",
    duration: "Variable",
    system: "field",
    handoff: "Tomorrow: punch progress visible on the Foundation Deal page so designer / customer service knows when it's truly done.",
    pain: false,
  },
  {
    id: cryptoId(),
    title: "Job marked complete",
    desc: "Final sign-off. Performance grade recorded. Customer record finalized.",
    owner: "admin",
    tools: "KCP Field + CRM",
    duration: "Single event",
    system: "both",
    handoff: "Field marks complete, CRM Deal goes to 'Job Complete' stage. Final invoice / collections triggered from the CRM. Customer record has the full history in both systems.",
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

// Labels reflect today's reality: HubSpot is the live CRM. Foundation CRM is the
// replacement we're building. We show both so the team knows what they're using now
// vs. what's coming.
const SYSTEM_LABEL = {
  crm:     "HubSpot → Foundation CRM",
  field:   "KCP Field",
  both:    "Both — live sync",
  handoff: "→ Handoff between systems",
  none:    "Not in a system yet",
};

// ─── State ────────────────────────────────────────────────────────────────
let stages = loadFromStorage() || structuredClone(BASELINE);
let editingId = null;
let dragId = null;

// ─── Storage / share ──────────────────────────────────────────────────────
// State only lives in memory + a URL hash for sharing. No localStorage — the demo
// environment doesn't allow it. The URL hash is auto-updated on every change so a
// page refresh preserves the layout, and a share-link feature is built in.
function saveToStorage() {
  try {
    const data = encodeURIComponent(btoa(unescape(encodeURIComponent(JSON.stringify(stages)))));
    history.replaceState(null, "", `${location.pathname}#data=${data}`);
  } catch {/* ignore */}
}
function loadFromStorage() {
  if (location.hash.startsWith("#data=")) {
    try {
      const raw = decodeURIComponent(escape(atob(decodeURIComponent(location.hash.slice(6)))));
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    } catch { /* fall through */ }
  }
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

    // System badge (Foundation / Field / Both / Handoff / None) on the title row
    const sysBadge = node.querySelector(".system-badge");
    if (stage.system && SYSTEM_LABEL[stage.system]) {
      sysBadge.textContent = SYSTEM_LABEL[stage.system];
      sysBadge.dataset.system = stage.system;
      sysBadge.hidden = false;
    } else {
      sysBadge.hidden = true;
    }

    // Handoff / how-they-talk note, shown right below the description
    const handoffEl = node.querySelector(".stage-handoff");
    if (stage.handoff) {
      handoffEl.innerHTML = `<span class="handoff-icon">⇄</span><span>${escape(stage.handoff)}</span>`;
      handoffEl.hidden = false;
    } else {
      handoffEl.hidden = true;
    }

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
    system: "crm",
    handoff: "",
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
  document.getElementById("m-system").value = stage.system || "crm";
  document.getElementById("m-handoff").value = stage.handoff || "";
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
  stage.system = document.getElementById("m-system").value;
  stage.handoff = document.getElementById("m-handoff").value.trim();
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
    if (s.system) meta.push(`System: ${SYSTEM_LABEL[s.system] || s.system}`);
    if (s.tools) meta.push(`Tools: ${s.tools}`);
    if (s.duration) meta.push(`Duration: ${s.duration}`);
    lines.push(`   ${meta.join("  ·  ")}`);
    if (s.handoff) lines.push(`   ⇄ ${s.handoff}`);
    lines.push("");
  });
  return lines.join("\n");
}
function asShareUrl() {
  const data = encodeURIComponent(btoa(unescape(encodeURIComponent(JSON.stringify(stages)))));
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
