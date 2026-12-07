(() => {
  const I18N = {
    zh: {
      synced: "已同步",
      busy: "Copilot 思考中…",
      offline: "连接中断",
      newTopic: "+ 新主题",
      stateBtn: "存档 / 课程",
      easier: "更简单",
      harder: "更难",
      justTellMe: "这题直给",
      spacedReview: "间隔抽查",
      resumeInChat: "在当前对话恢复",
      finalAssessment: "结业考核",
      finalReady: "发起结业考核 ★",
      emptyTitle: "开始苏格拉底式私教学习",
      emptySubtitle: "不讲课、不敷衍。通过持续追问、0–5 级技能图谱、无提示回忆与间隔抽查带你真正掌握任何主题。",
      p1Title: "先摸底再开讲",
      p1Desc: "3–5 道由浅入深诊断题，精准定位每个子技能起点。",
      p2Title: "每次只问 1 题",
      p2Desc: "答错暴露逻辑漏洞，答对偶尔唱反调检验是否真懂。",
      p3Title: "严格升级 + 抽查",
      p3Desc: "2+ 次独立检验含无提示回忆才升级，随时抽查旧知识。",
      p4Title: "持久化 + 双向联动",
      p4Desc: "进度持久保存在本地，画布按钮可直接驱动对话出题。",
      topicLabel: "想系统掌握什么主题？",
      topicPlaceholder: "例如：后量子加密、OCaml 类型系统、TCP 拥塞控制…",
      targetLabel: "目标掌握等级",
      target4: "4/5 · 可独立掌握（默认）",
      target5: "5/5 · 完全掌握 / 可教学",
      startLearning: "开始摸底测试",
      importExisting: "或从 save state 文本恢复进度",
      presets: ["后量子加密", "Rust 所有权与借用", "Transformer 注意力机制", "分布式共识 Raft"],
      phases: {
        diagnostic: "摸底",
        learning: "学习",
        review: "抽查",
        final_assessment: "终考",
        mastered: "已掌握",
      },
      levels: [
        "尚未了解",
        "有所耳闻",
        "能跟上思路",
        "提示下能完成",
        "可独立掌握",
        "可教学 / 应对边界",
      ],
      difficulty: {
        easier: "难度：偏易",
        normal: "难度：标准",
        harder: "难度：偏难",
      },
      targetBadge: (t) => `目标 ${t}/5`,
      atTarget: (done, total, t) => `已达标 ${done}/${total} (≥${t}/5)`,
      reviewDueCount: (n) => `${n} 项待复习`,
      focusSection: "当前聚焦",
      focusTag: "当前重点",
      reviewDueTag: "待复习",
      masteredTag: "达标",
      checksLabel: (c) => `独立检验 ${c}/2`,
      recallYes: "无提示回忆 ✓",
      recallNo: "待无提示回忆",
      quizBtn: "出题",
      reviewBtn: "抽查",
      skillMapTitle: "技能图谱（0–5 级）",
      misconceptionsTitle: "误区追踪",
      misconceptionsEmpty: "暂无记录的误区。学习中暴露的认知偏差会自动记录在这里。",
      drillMc: "针对出题",
      summaryTitle: "阶段总结",
      modalNewTitle: "开始新的苏格拉底课程",
      cancel: "取消",
      modalStateTitle: "学习存档与课程管理",
      tabExport: "导出 save state",
      tabImport: "导入 resume from:",
      tabCourses: "已保存课程",
      copyBtn: "复制存档块",
      copied: "已复制到剪贴板",
      resumeFromExport: "发到对话继续学",
      importHelp: "粘贴来自任意会话的 save state / resume from: 文本块（支持 Jane Street ASCII 技能图谱格式）：",
      importPlaceholder: "resume from:\nTopic: ...\n...",
      importBtn: "导入到画布",
      importOk: "课程进度已导入",
      noCourses: "还没有已保存的课程。",
      openCourse: "切换",
      deleteCourse: "删除",
      deleted: "已删除课程",
      sentToChat: "已发送到 Copilot 对话",
      busyWait: "Copilot 正在回复中，请稍候…",
      noCourseToExport: "当前没有可导出的活跃课程。",
      diagnosticCount: (n) => `已摸底 ${n} 题`,
    },
    en: {
      synced: "Synced",
      busy: "Copilot thinking…",
      offline: "Disconnected",
      newTopic: "+ New Topic",
      stateBtn: "State / Courses",
      easier: "Easier",
      harder: "Harder",
      justTellMe: "Just tell me",
      spacedReview: "Spaced Review",
      resumeInChat: "Resume in Chat",
      finalAssessment: "Final Assessment",
      finalReady: "Start Final Assessment ★",
      emptyTitle: "Start Socratic Tutoring",
      emptySubtitle: "No lecturing, no flattery. Master any topic through probing questions, a 0–5 skill map, unprompted recall, and spaced review.",
      p1Title: "Diagnostic First",
      p1Desc: "3–5 easy-to-hard probes to place your starting level per subskill.",
      p2Title: "One Question at a Time",
      p2Desc: "Wrong answers expose contradictions; right answers face devil's advocate.",
      p3Title: "Strict Levels + Review",
      p3Desc: "2+ independent checks incl. unprompted recall to level up, plus reviews.",
      p4Title: "Persistent + Bidirectional",
      p4Desc: "Progress persists across sessions; buttons drive Copilot chat directly.",
      topicLabel: "What topic do you want to master?",
      topicPlaceholder: "e.g. Post-Quantum Cryptography, OCaml Types, Raft Consensus…",
      targetLabel: "Target Mastery Level",
      target4: "4/5 · Independent (default)",
      target5: "5/5 · Full Mastery / Teach",
      startLearning: "Start Diagnostic",
      importExisting: "Or import a saved state block",
      presets: ["Post-Quantum Cryptography", "OCaml Type System", "Transformer Attention", "Raft Consensus"],
      phases: {
        diagnostic: "Diagnostic",
        learning: "Learning",
        review: "Review",
        final_assessment: "Final",
        mastered: "Mastered",
      },
      levels: [
        "unaware",
        "heard of it",
        "can follow along",
        "can do with help",
        "can do independently",
        "can teach / edge cases",
      ],
      difficulty: {
        easier: "Difficulty: Easier",
        normal: "Difficulty: Normal",
        harder: "Difficulty: Harder",
      },
      targetBadge: (t) => `Target ${t}/5`,
      atTarget: (done, total, t) => `${done}/${total} at target (≥${t}/5)`,
      reviewDueCount: (n) => `${n} review due`,
      focusSection: "Current Focus",
      focusTag: "FOCUS",
      reviewDueTag: "Review Due",
      masteredTag: "Target Met",
      checksLabel: (c) => `Checks ${c}/2`,
      recallYes: "Unprompted recall ✓",
      recallNo: "Needs unprompted recall",
      quizBtn: "Quiz",
      reviewBtn: "Review",
      skillMapTitle: "Skill Map (0–5)",
      misconceptionsTitle: "Misconceptions",
      misconceptionsEmpty: "No misconceptions logged yet. Reasoning gaps spotted during tutoring appear here.",
      drillMc: "Drill",
      summaryTitle: "Course Summary",
      modalNewTitle: "Start New Socratic Course",
      cancel: "Cancel",
      modalStateTitle: "Save State & Courses",
      tabExport: "Export save state",
      tabImport: "Import resume from:",
      tabCourses: "Saved Courses",
      copyBtn: "Copy State Block",
      copied: "Copied to clipboard",
      resumeFromExport: "Resume in Chat",
      importHelp: "Paste a save state / resume from: block from another session (supports Jane Street ASCII skill maps):",
      importPlaceholder: "resume from:\nTopic: ...\n...",
      importBtn: "Import Course",
      importOk: "Course imported",
      noCourses: "No saved courses yet.",
      openCourse: "Open",
      deleteCourse: "Delete",
      deleted: "Course deleted",
      sentToChat: "Sent to Copilot chat",
      busyWait: "Copilot is currently responding…",
      noCourseToExport: "No active course to export yet.",
      diagnosticCount: (n) => `${n} diagnostic Qs`,
    },
  };

  const PHASE_ORDER = ["diagnostic", "learning", "review", "final_assessment", "mastered"];

  let state = {
    lang: "zh",
    activeCourseId: null,
    course: null,
    courses: [],
    sessionBusy: false,
  };
  let connectionStatus = "synced";
  let toastTimer = null;

  const $ = (id) => document.getElementById(id);

  function t() {
    return I18N[state.lang === "en" ? "en" : "zh"];
  }

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showToast(msg) {
    const el = $("toast");
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add("hidden"), 2400);
  }

  async function api(path, options = {}) {
    const res = await fetch(path, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `HTTP ${res.status}`);
    }
    return data;
  }

  async function triggerChat(action, payload = {}) {
    if (state.sessionBusy) {
      showToast(t().busyWait);
      return false;
    }
    try {
      await api("/api/chat/trigger", {
        method: "POST",
        body: JSON.stringify({ action, payload }),
      });
      showToast(t().sentToChat);
      return true;
    } catch (err) {
      showToast(err.message);
      return false;
    }
  }

  function renderStatus() {
    const pill = $("status-pill");
    const text = $("status-text");
    const d = t();
    if (connectionStatus === "offline") {
      pill.dataset.state = "offline";
      text.textContent = d.offline;
    } else if (state.sessionBusy) {
      pill.dataset.state = "busy";
      text.textContent = d.busy;
    } else {
      pill.dataset.state = "synced";
      text.textContent = d.synced;
    }
  }

  function renderTopbar() {
    const d = t();
    $("btn-new-topic").textContent = d.newTopic;
    $("btn-state-modal").textContent = d.stateBtn;
    $("btn-lang").textContent = state.lang === "en" ? "中文" : "EN";

    const select = $("course-select");
    if (state.courses && state.courses.length > 0) {
      select.classList.remove("hidden");
      select.innerHTML = state.courses
        .map(
          (c) =>
            `<option value="${esc(c.id)}" ${c.id === state.activeCourseId ? "selected" : ""}>${esc(c.topic)} (${c.overallPercent}%)</option>`
        )
        .join("");
    } else {
      select.classList.add("hidden");
    }
    renderStatus();
  }

  function renderDock() {
    const d = t();
    const dock = $("command-dock");
    if (!state.course) {
      dock.classList.add("hidden");
      return;
    }
    dock.classList.remove("hidden");
    $("cmd-easier").textContent = d.easier;
    $("cmd-harder").textContent = d.harder;
    $("cmd-tell").textContent = d.justTellMe;
    $("cmd-review").textContent = d.spacedReview;
    $("cmd-resume").textContent = d.resumeInChat;

    const finalBtn = $("cmd-final");
    const ready = Boolean(state.course.stats?.readyForFinal);
    finalBtn.textContent = ready ? d.finalReady : d.finalAssessment;
    finalBtn.classList.toggle("btn-ok", ready);

    for (const btn of dock.querySelectorAll("button")) {
      btn.disabled = Boolean(state.sessionBusy);
    }
  }

  function renderEmptyState() {
    const d = t();
    const presetsHtml = d.presets
      .map((p) => `<button type="button" class="chip" data-empty-preset="${esc(p)}">${esc(p)}</button>`)
      .join("");

    return `
      <section class="card empty-card">
        <div>
          <h1 class="empty-title">${esc(d.emptyTitle)}</h1>
          <p class="empty-subtitle">${esc(d.emptySubtitle)}</p>
        </div>

        <form id="empty-start-form" style="display:flex;flex-direction:column;gap:10px;">
          <label class="field">
            <span class="field-label">${esc(d.topicLabel)}</span>
            <input id="empty-topic-input" class="text-input" type="text" placeholder="${esc(d.topicPlaceholder)}" required autocomplete="off" />
          </label>
          <div class="preset-chips">${presetsHtml}</div>
          <div class="segmented">
            <label class="seg-option">
              <input type="radio" name="emptyTarget" value="4" checked />
              <span>${esc(d.target4)}</span>
            </label>
            <label class="seg-option">
              <input type="radio" name="emptyTarget" value="5" />
              <span>${esc(d.target5)}</span>
            </label>
          </div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            <button type="submit" class="btn btn-primary" ${state.sessionBusy ? "disabled" : ""}>${esc(d.startLearning)}</button>
            <button type="button" class="btn" id="btn-empty-import">${esc(d.importExisting)}</button>
          </div>
        </form>

        <div class="principle-grid">
          <div class="principle-item"><strong>${esc(d.p1Title)}</strong>${esc(d.p1Desc)}</div>
          <div class="principle-item"><strong>${esc(d.p2Title)}</strong>${esc(d.p2Desc)}</div>
          <div class="principle-item"><strong>${esc(d.p3Title)}</strong>${esc(d.p3Desc)}</div>
          <div class="principle-item"><strong>${esc(d.p4Title)}</strong>${esc(d.p4Desc)}</div>
        </div>
      </section>
    `;
  }

  function renderSkillCard(sub, course) {
    const d = t();
    const isFocus = sub.id === course.focusSubskillId;
    const isAtTarget = sub.level >= course.targetLevel;
    const segments = [1, 2, 3, 4, 5]
      .map((n) => `<span class="segment ${sub.level >= n ? `filled lvl-${sub.level}` : ""}"></span>`)
      .join("");

    const recentAttempts = (sub.attempts || []).slice(-4);
    const attemptsHtml = recentAttempts.length
      ? `<div class="attempts-strip">${recentAttempts
          .map(
            (a) =>
              `<span class="attempt-dot ${esc(a.outcome)}" title="${esc(a.summary || a.kind)}">${esc(a.kind)}:${esc(a.outcome)}</span>`
          )
          .join("")}</div>`
      : "";

    return `
      <div class="skill-card ${isFocus ? "is-focus" : ""} ${sub.reviewDue ? "is-review-due" : ""}">
        <div class="skill-top">
          <div class="skill-name-wrap">
            <span class="skill-name">${esc(sub.name)}</span>
            ${isFocus ? `<span class="badge badge-accent">${esc(d.focusTag)}</span>` : ""}
            ${isAtTarget ? `<span class="badge badge-ok">★ ${esc(d.masteredTag)}</span>` : ""}
            ${sub.reviewDue ? `<span class="badge badge-warn">${esc(d.reviewDueTag)}</span>` : ""}
          </div>
          <span class="skill-score">${sub.level}/5</span>
        </div>

        <div class="segments" aria-label="Level ${sub.level} of 5">${segments}</div>

        <div class="skill-subrow">
          <div class="skill-meta-left">
            <span>${esc(d.levels[sub.level] || "")}</span>
            <span>·</span>
            <span>${esc(d.checksLabel(sub.checks || 0))}</span>
            <span>·</span>
            <span>${esc(sub.unpromptedRecall ? d.recallYes : d.recallNo)}</span>
          </div>
          <div class="skill-actions">
            <button class="btn btn-xs" data-skill-quiz="${esc(sub.id)}" ${state.sessionBusy ? "disabled" : ""} type="button">${esc(d.quizBtn)}</button>
            <button class="btn btn-xs" data-skill-review="${esc(sub.id)}" ${state.sessionBusy ? "disabled" : ""} type="button">${esc(d.reviewBtn)}</button>
          </div>
        </div>

        ${sub.notes ? `<div class="skill-notes">${esc(sub.notes)}</div>` : ""}
        ${attemptsHtml}
      </div>
    `;
  }

  function renderCourse() {
    const d = t();
    const course = state.course;
    const stats = course.stats;
    const phaseIdx = Math.max(0, PHASE_ORDER.indexOf(course.phase));

    const phaseHtml = PHASE_ORDER.map((p, idx) => {
      const cls = idx < phaseIdx ? "done" : idx === phaseIdx ? "current" : "";
      return `<div class="phase-step ${cls}">${esc(d.phases[p] || p)}</div>`;
    }).join("");

    const focusSub = course.subskills.find((s) => s.id === course.focusSubskillId);

    // Group subskills by branch if any branch is set
    const hasBranches = course.subskills.some((s) => s.branch);
    let skillsHtml = "";
    if (hasBranches) {
      const groups = new Map();
      for (const s of course.subskills) {
        const key = s.branch || "";
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(s);
      }
      for (const [branch, items] of groups.entries()) {
        if (branch) {
          skillsHtml += `<div class="branch-heading">${esc(branch)}</div>`;
        }
        skillsHtml += `<div class="skill-list">${items.map((s) => renderSkillCard(s, course)).join("")}</div>`;
      }
    } else {
      skillsHtml = `<div class="skill-list">${course.subskills.map((s) => renderSkillCard(s, course)).join("")}</div>`;
    }

    const misconceptions = course.misconceptions || [];
    const openMcCount = misconceptions.filter((m) => !m.resolved).length;
    const mcHtml = misconceptions.length
      ? `<div class="mc-list">${misconceptions
          .map((m) => {
            const relSub = course.subskills.find((s) => s.id === m.subskillId);
            return `
              <div class="mc-item ${m.resolved ? "resolved" : ""}">
                <div class="mc-main">
                  <input class="mc-checkbox" type="checkbox" data-mc-toggle="${esc(m.id)}" ${m.resolved ? "checked" : ""} />
                  <div>
                    ${relSub ? `<span class="badge" style="margin-bottom:4px;">${esc(relSub.name)}</span><br/>` : ""}
                    <span class="mc-desc">${esc(m.description)}</span>
                  </div>
                </div>
                ${
                  !m.resolved
                    ? `<button class="btn btn-xs" data-mc-drill="${esc(m.id)}" ${state.sessionBusy ? "disabled" : ""} type="button">${esc(d.drillMc)}</button>`
                    : ""
                }
              </div>
            `;
          })
          .join("")}</div>`
      : `<p class="muted-note">${esc(d.misconceptionsEmpty)}</p>`;

    return `
      <!-- Overview -->
      <section class="card">
        <div class="course-header">
          <div>
            <h1 class="course-title">${esc(course.topic)}</h1>
            <div class="course-meta">
              <span class="badge badge-accent">${esc(d.targetBadge(course.targetLevel))}</span>
              <span class="badge">${esc(d.difficulty[course.difficulty] || d.difficulty.normal)}</span>
              ${course.phase === "diagnostic" ? `<span class="badge">${esc(d.diagnosticCount(course.diagnosticCount || 0))}</span>` : ""}
              ${stats.reviewDueCount > 0 ? `<span class="badge badge-warn">${esc(d.reviewDueCount(stats.reviewDueCount))}</span>` : ""}
            </div>
          </div>
        </div>

        <div class="phase-track">${phaseHtml}</div>

        <div class="overall-bar-wrap">
          <div class="overall-bar-labels">
            <span>${esc(d.atTarget(stats.atTargetCount, stats.totalSubskills, course.targetLevel))}</span>
            <span class="overall-pct">${stats.overallPercent}%</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill ${course.phase === "mastered" || stats.readyForFinal ? "mastered" : ""}" style="width:${stats.overallPercent}%"></div>
          </div>
        </div>
      </section>

      <!-- Current focus -->
      ${
        focusSub || course.currentQuestion
          ? `
      <section class="card card-accent">
        <div class="section-header" style="margin-bottom:4px;">
          <h2 class="section-title">${esc(d.focusSection)}</h2>
          ${focusSub ? `<span class="skill-score">${focusSub.level}/5</span>` : ""}
        </div>
        ${focusSub ? `<div class="skill-name">${esc(focusSub.name)}</div>` : ""}
        ${course.currentQuestion ? `<div class="focus-question">${esc(course.currentQuestion)}</div>` : ""}
        ${
          focusSub
            ? `<div class="focus-checks">
                <span class="badge">${esc(d.levels[focusSub.level] || "")}</span>
                <span class="badge">${esc(d.checksLabel(focusSub.checks || 0))}</span>
                <span class="badge ${focusSub.unpromptedRecall ? "badge-ok" : ""}">${esc(focusSub.unpromptedRecall ? d.recallYes : d.recallNo)}</span>
              </div>`
            : ""
        }
      </section>`
          : ""
      }

      <!-- Skill Map -->
      <section>
        <div class="section-header">
          <h2 class="section-title">${esc(d.skillMapTitle)}</h2>
          <span class="badge">${stats.totalSubskills}</span>
        </div>
        ${skillsHtml}
      </section>

      <!-- Misconceptions -->
      <section class="card">
        <div class="section-header">
          <h2 class="section-title">${esc(d.misconceptionsTitle)}</h2>
          ${openMcCount > 0 ? `<span class="badge badge-danger">${openMcCount}</span>` : ""}
        </div>
        ${mcHtml}
      </section>

      ${
        course.summary
          ? `<section class="card">
              <div class="section-header"><h2 class="section-title">${esc(d.summaryTitle)}</h2></div>
              <p class="muted-note" style="color:var(--fg);white-space:pre-wrap;">${esc(course.summary)}</p>
            </section>`
          : ""
      }
    `;
  }

  function renderMain() {
    const main = $("main-content");
    if (!state.course) {
      main.innerHTML = renderEmptyState();
      bindEmptyEvents();
    } else {
      main.innerHTML = renderCourse();
      bindCourseEvents();
    }
  }

  function renderModalsI18n() {
    const d = t();
    $("modal-new-title").textContent = d.modalNewTitle;
    $("lbl-topic-input").textContent = d.topicLabel;
    $("input-topic").placeholder = d.topicPlaceholder;
    $("lbl-target-level").textContent = d.targetLabel;
    $("opt-target-4").textContent = d.target4;
    $("opt-target-5").textContent = d.target5;
    $("btn-new-cancel").textContent = d.cancel;
    $("btn-new-submit").textContent = d.startLearning;
    $("modal-presets").innerHTML = d.presets
      .map((p) => `<button type="button" class="chip" data-modal-preset="${esc(p)}">${esc(p)}</button>`)
      .join("");

    $("modal-state-title").textContent = d.modalStateTitle;
    $("tab-export").textContent = d.tabExport;
    $("tab-import").textContent = d.tabImport;
    $("tab-courses").textContent = d.tabCourses;
    $("btn-copy-export").textContent = d.copyBtn;
    $("btn-resume-from-export").textContent = d.resumeFromExport;
    $("import-help").textContent = d.importHelp;
    $("import-textarea").placeholder = d.importPlaceholder;
    $("btn-import-cancel").textContent = d.cancel;
    $("btn-import-submit").textContent = d.importBtn;
  }

  function renderAll() {
    renderTopbar();
    renderMain();
    renderDock();
    renderModalsI18n();
  }

  function bindEmptyEvents() {
    const form = $("empty-start-form");
    if (form) {
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const topic = $("empty-topic-input").value.trim();
        const target = Number(form.querySelector('input[name="emptyTarget"]:checked')?.value || 4);
        if (!topic) return;
        await triggerChat("start_topic", { topic, targetLevel: target, lang: state.lang });
      });
    }
    for (const chip of document.querySelectorAll("[data-empty-preset]")) {
      chip.addEventListener("click", () => {
        $("empty-topic-input").value = chip.dataset.emptyPreset;
        $("empty-topic-input").focus();
      });
    }
    const importBtn = $("btn-empty-import");
    if (importBtn) {
      importBtn.addEventListener("click", () => openStateModal("import"));
    }
  }

  function bindCourseEvents() {
    for (const btn of document.querySelectorAll("[data-skill-quiz]")) {
      btn.addEventListener("click", () => {
        triggerChat("focus_subskill", { courseId: state.activeCourseId, subskillId: btn.dataset.skillQuiz });
      });
    }
    for (const btn of document.querySelectorAll("[data-skill-review]")) {
      btn.addEventListener("click", () => {
        triggerChat("spaced_review", { courseId: state.activeCourseId, subskillId: btn.dataset.skillReview });
      });
    }
    for (const cb of document.querySelectorAll("[data-mc-toggle]")) {
      cb.addEventListener("change", async () => {
        try {
          const next = await api("/api/misconception/toggle", {
            method: "POST",
            body: JSON.stringify({
              courseId: state.activeCourseId,
              id: cb.dataset.mcToggle,
              resolved: cb.checked,
            }),
          });
          applyState(next);
        } catch (err) {
          showToast(err.message);
        }
      });
    }
    for (const btn of document.querySelectorAll("[data-mc-drill]")) {
      btn.addEventListener("click", () => {
        triggerChat("drill_misconception", {
          courseId: state.activeCourseId,
          misconceptionId: btn.dataset.mcDrill,
        });
      });
    }
  }

  function openModal(id) {
    $(id).classList.remove("hidden");
  }

  function closeModal(id) {
    $(id).classList.add("hidden");
  }

  async function openStateModal(initialTab = "export") {
    openModal("modal-state");
    switchTab(initialTab);
    await refreshExportPreview();
    renderCoursesManager();
  }

  function switchTab(name) {
    for (const btn of document.querySelectorAll(".tab-btn")) {
      btn.classList.toggle("active", btn.dataset.tab === name);
    }
    $("pane-export").classList.toggle("hidden", name !== "export");
    $("pane-import").classList.toggle("hidden", name !== "import");
    $("pane-courses").classList.toggle("hidden", name !== "courses");
  }

  async function refreshExportPreview() {
    const preview = $("export-preview");
    if (!state.course) {
      preview.textContent = t().noCourseToExport;
      $("btn-copy-export").disabled = true;
      $("btn-resume-from-export").disabled = true;
      return;
    }
    $("btn-copy-export").disabled = false;
    $("btn-resume-from-export").disabled = Boolean(state.sessionBusy);
    try {
      const data = await api(`/api/export?courseId=${encodeURIComponent(state.course.id)}`);
      preview.textContent = data.saveStateBlock || "";
    } catch (err) {
      preview.textContent = err.message;
    }
  }

  function renderCoursesManager() {
    const d = t();
    const list = $("courses-manager-list");
    if (!state.courses || state.courses.length === 0) {
      list.innerHTML = `<p class="muted-note">${esc(d.noCourses)}</p>`;
      return;
    }
    list.innerHTML = state.courses
      .map(
        (c) => `
        <div class="course-row ${c.id === state.activeCourseId ? "active" : ""}">
          <div class="course-row-info">
            <div class="course-row-title">${esc(c.topic)}</div>
            <div class="course-row-sub">${esc(d.phases[c.phase] || c.phase)} · ${c.overallPercent}% · ${c.atTargetCount}/${c.totalSubskills}</div>
          </div>
          <div class="course-row-actions">
            <button class="btn btn-xs" data-mgr-open="${esc(c.id)}" type="button">${esc(d.openCourse)}</button>
            <button class="btn btn-xs btn-danger-ghost" data-mgr-del="${esc(c.id)}" type="button">${esc(d.deleteCourse)}</button>
          </div>
        </div>
      `
      )
      .join("");

    for (const btn of list.querySelectorAll("[data-mgr-open]")) {
      btn.addEventListener("click", async () => {
        const next = await api("/api/course/select", {
          method: "POST",
          body: JSON.stringify({ courseId: btn.dataset.mgrOpen }),
        });
        applyState(next);
        closeModal("modal-state");
      });
    }
    for (const btn of list.querySelectorAll("[data-mgr-del]")) {
      btn.addEventListener("click", async () => {
        const next = await api("/api/course/delete", {
          method: "POST",
          body: JSON.stringify({ courseId: btn.dataset.mgrDel }),
        });
        applyState(next);
        renderCoursesManager();
        await refreshExportPreview();
        showToast(t().deleted);
      });
    }
  }

  function applyState(next) {
    state = { ...state, ...next };
    renderAll();
  }

  // Static UI listeners
  $("btn-lang").addEventListener("click", async () => {
    const nextLang = state.lang === "en" ? "zh" : "en";
    const next = await api("/api/lang", {
      method: "POST",
      body: JSON.stringify({ lang: nextLang }),
    });
    applyState(next);
  });

  $("course-select").addEventListener("change", async (e) => {
    const next = await api("/api/course/select", {
      method: "POST",
      body: JSON.stringify({ courseId: e.target.value }),
    });
    applyState(next);
  });

  $("btn-new-topic").addEventListener("click", () => {
    $("input-topic").value = "";
    openModal("modal-new-topic");
    setTimeout(() => $("input-topic").focus(), 20);
  });

  $("btn-state-modal").addEventListener("click", () => openStateModal("export"));

  $("form-new-topic").addEventListener("submit", async (e) => {
    e.preventDefault();
    const topic = $("input-topic").value.trim();
    const targetLevel = Number(
      $("form-new-topic").querySelector('input[name="targetLevel"]:checked')?.value || 4
    );
    if (!topic) return;
    closeModal("modal-new-topic");
    await triggerChat("start_topic", { topic, targetLevel, lang: state.lang });
  });

  $("modal-presets").addEventListener("click", (e) => {
    const chip = e.target.closest("[data-modal-preset]");
    if (!chip) return;
    $("input-topic").value = chip.dataset.modalPreset;
    $("input-topic").focus();
  });

  for (const btn of document.querySelectorAll("[data-close-modal]")) {
    btn.addEventListener("click", () => closeModal(btn.dataset.closeModal));
  }

  for (const backdrop of document.querySelectorAll(".modal-backdrop")) {
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) backdrop.classList.add("hidden");
    });
  }

  for (const tab of document.querySelectorAll(".tab-btn")) {
    tab.addEventListener("click", () => switchTab(tab.dataset.tab));
  }

  $("btn-copy-export").addEventListener("click", async () => {
    const text = $("export-preview").textContent || "";
    try {
      await navigator.clipboard.writeText(text);
      showToast(t().copied);
    } catch {
      showToast("Copy failed");
    }
  });

  $("btn-resume-from-export").addEventListener("click", async () => {
    closeModal("modal-state");
    await triggerChat("resume_course", { courseId: state.activeCourseId });
  });

  $("btn-import-submit").addEventListener("click", async () => {
    const text = $("import-textarea").value.trim();
    if (!text) return;
    try {
      const next = await api("/api/import", {
        method: "POST",
        body: JSON.stringify({ text }),
      });
      applyState(next);
      $("import-textarea").value = "";
      closeModal("modal-state");
      showToast(t().importOk);
    } catch (err) {
      showToast(err.message);
    }
  });

  for (const btn of document.querySelectorAll("[data-trigger]")) {
    btn.addEventListener("click", () => {
      const action = btn.dataset.trigger;
      const payload = { courseId: state.activeCourseId };
      if (btn.dataset.difficulty) payload.difficulty = btn.dataset.difficulty;
      triggerChat(action, payload);
    });
  }

  // Live SSE sync + initial state load
  function connectEvents() {
    const es = new EventSource("/events");
    es.addEventListener("open", () => {
      connectionStatus = "synced";
      renderStatus();
    });
    es.addEventListener("state", (e) => {
      connectionStatus = "synced";
      try {
        applyState(JSON.parse(e.data));
      } catch {}
    });
    es.addEventListener("busy", (e) => {
      try {
        const data = JSON.parse(e.data);
        state.sessionBusy = Boolean(data.sessionBusy);
        renderStatus();
        renderDock();
      } catch {}
    });
    es.addEventListener("error", () => {
      connectionStatus = "offline";
      renderStatus();
    });
  }

  api("/api/state")
    .then(applyState)
    .catch(() => renderAll());
  connectEvents();
})();
