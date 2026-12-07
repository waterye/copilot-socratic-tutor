import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const COPILOT_HOME = process.env.COPILOT_HOME || join(homedir(), ".copilot");
const ARTIFACTS_DIR = join(COPILOT_HOME, "extensions", "socratic-tutor", "artifacts");
const STORE_PATH = join(ARTIFACTS_DIR, "courses.json");

export const LEVEL_LABELS = {
    en: [
        "unaware",
        "heard of it",
        "can follow along",
        "can do with help",
        "can do independently",
        "can teach / edge cases",
    ],
    zh: [
        "尚未了解",
        "有所耳闻",
        "能跟上思路",
        "提示下能完成",
        "可独立掌握",
        "可教学 / 应对边界",
    ],
};

function slugify(value, fallback = "item") {
    const raw = String(value || "")
        .trim()
        .toLowerCase()
        .replace(/[^\p{L}\p{N}]+/gu, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 48);
    return raw || `${fallback}-${Date.now().toString(36)}`;
}

function clampInt(value, min, max, fallback) {
    const num = Number(value);
    if (!Number.isFinite(num)) return fallback;
    return Math.min(max, Math.max(min, Math.round(num)));
}

function createEmptyDb() {
    return {
        version: 1,
        lang: "zh",
        activeCourseId: null,
        courses: {},
    };
}

function normalizeSubskill(raw, idx) {
    const name = String(raw?.name || `Subskill ${idx + 1}`).trim();
    const id = String(raw?.id || slugify(name, `skill-${idx + 1}`)).trim();
    const level = clampInt(raw?.level, 0, 5, 0);
    const checks = clampInt(raw?.checks, 0, 99, 0);
    const attempts = Array.isArray(raw?.attempts)
        ? raw.attempts.slice(-20).map((a) => ({
              timestamp: a?.timestamp || new Date().toISOString(),
              outcome: String(a?.outcome || "check"),
              kind: String(a?.kind || "check"),
              summary: String(a?.summary || "").slice(0, 280),
          }))
        : [];
    return {
        id,
        name,
        branch: raw?.branch ? String(raw.branch).trim() : "",
        level,
        checks,
        unpromptedRecall: Boolean(raw?.unpromptedRecall),
        reviewDue: Boolean(raw?.reviewDue),
        notes: String(raw?.notes || "").trim(),
        lastReviewedAt: raw?.lastReviewedAt || null,
        updatedAt: raw?.updatedAt || new Date().toISOString(),
        attempts,
    };
}

function normalizeMisconception(raw, idx) {
    return {
        id: String(raw?.id || `mc-${Date.now().toString(36)}-${idx}`),
        subskillId: raw?.subskillId ? String(raw.subskillId) : "",
        description: String(raw?.description || "").trim(),
        resolved: Boolean(raw?.resolved),
        createdAt: raw?.createdAt || new Date().toISOString(),
        resolvedAt: raw?.resolved ? raw?.resolvedAt || new Date().toISOString() : null,
    };
}

function computeStats(course) {
    const subskills = course.subskills || [];
    const target = clampInt(course.targetLevel, 4, 5, 4);
    if (subskills.length === 0) {
        return {
            overallPercent: 0,
            targetProgressPercent: 0,
            atTargetCount: 0,
            totalSubskills: 0,
            reviewDueCount: 0,
            openMisconceptions: 0,
            readyForFinal: false,
        };
    }
    const maxPoints = subskills.length * 5;
    const sumLevels = subskills.reduce((acc, s) => acc + clampInt(s.level, 0, 5, 0), 0);
    const overallPercent = Math.round((sumLevels / maxPoints) * 100);

    const targetMax = subskills.length * target;
    const cappedSum = subskills.reduce((acc, s) => acc + Math.min(target, clampInt(s.level, 0, 5, 0)), 0);
    const targetProgressPercent = Math.round((cappedSum / targetMax) * 100);

    const atTargetCount = subskills.filter((s) => s.level >= target).length;
    const reviewDueCount = subskills.filter((s) => s.reviewDue).length;
    const openMisconceptions = (course.misconceptions || []).filter((m) => !m.resolved).length;

    return {
        overallPercent,
        targetProgressPercent,
        atTargetCount,
        totalSubskills: subskills.length,
        reviewDueCount,
        openMisconceptions,
        readyForFinal: atTargetCount === subskills.length,
    };
}

function displayWidth(str) {
    let w = 0;
    for (const ch of String(str || "")) {
        const code = ch.codePointAt(0) || 0;
        // CJK, fullwidth forms, and wide symbols occupy 2 columns in monospace fonts
        w +=
            (code >= 0x1100 && code <= 0x115f) ||
            (code >= 0x2e80 && code <= 0xa4cf) ||
            (code >= 0xac00 && code <= 0xd7a3) ||
            (code >= 0xf900 && code <= 0xfaff) ||
            (code >= 0xfe10 && code <= 0xfe6f) ||
            (code >= 0xff00 && code <= 0xff60) ||
            (code >= 0xffe0 && code <= 0xffe6)
                ? 2
                : 1;
    }
    return w;
}

function padDisplay(str, targetCols) {
    let out = "";
    let w = 0;
    for (const ch of String(str || "")) {
        const cw = displayWidth(ch);
        if (w + cw > targetCols - 1 && w + cw < displayWidth(str)) {
            out += "…";
            w += 1;
            break;
        }
        if (w + cw > targetCols) break;
        out += ch;
        w += cw;
    }
    return out + " ".repeat(Math.max(0, targetCols - w));
}

export function renderAsciiMap(course) {
    if (!course) return "";
    const stats = computeStats(course);
    const filledOverall = Math.round((stats.overallPercent / 100) * 10);
    const overallBar = "█".repeat(filledOverall) + "░".repeat(10 - filledOverall);
    const headerLeft = `Topic: ${course.topic}`;
    const headerRight = `overall: ${overallBar} ${stats.overallPercent}%`;
    const pad = Math.max(2, 68 - displayWidth(headerLeft) - displayWidth(headerRight));
    const lines = [
        `${headerLeft}${" ".repeat(pad)}${headerRight}`,
        "-".repeat(68),
    ];

    const nameCols = Math.min(
        38,
        Math.max(22, ...course.subskills.map((s) => displayWidth(s.branch ? `${s.branch} / ${s.name}` : s.name)))
    );

    for (const s of course.subskills) {
        const label = s.branch ? `${s.branch} / ${s.name}` : s.name;
        const aligned = padDisplay(label, nameCols);
        const filled = clampInt(s.level, 0, 5, 0) * 2;
        const bar = "█".repeat(filled) + "░".repeat(10 - filled);
        const tags = [];
        if (s.id === course.focusSubskillId) tags.push("<- current focus");
        if (s.level >= course.targetLevel) tags.push(s.level === 5 ? "* mastery" : "* independent");
        if (s.reviewDue) tags.push("[review due]");
        lines.push(`${aligned}  [${bar}]  ${s.level}/5${tags.length ? "  " + tags.join(" ") : ""}`);
    }
    lines.push("-".repeat(68));
    return lines.join("\n");
}

export function formatSaveState(course) {
    if (!course) return "";
    const lines = [
        "resume from:",
        `Topic: ${course.topic}`,
        `Course ID: ${course.id}`,
        `Phase: ${course.phase} | Target: ${course.targetLevel}/5 | Difficulty: ${course.difficulty}`,
        "",
        renderAsciiMap(course),
        "",
        "Subskill notes:",
    ];
    for (const s of course.subskills) {
        const extra = [
            s.branch ? `branch="${s.branch}"` : null,
            `level=${s.level}/5`,
            `checks=${s.checks}`,
            s.unpromptedRecall ? "unprompted_recall=yes" : "unprompted_recall=no",
            s.reviewDue ? "review_due=yes" : null,
            s.id === course.focusSubskillId ? "focus=yes" : null,
            s.notes ? `notes="${s.notes}"` : null,
        ]
            .filter(Boolean)
            .join(", ");
        lines.push(`- ${s.name} (${s.id}): ${extra}`);
    }
    const openMc = (course.misconceptions || []).filter((m) => !m.resolved);
    const resolvedMc = (course.misconceptions || []).filter((m) => m.resolved);
    lines.push("");
    lines.push("Open misconceptions:");
    if (openMc.length === 0) {
        lines.push("- None");
    } else {
        for (const m of openMc) {
            lines.push(`- ${m.subskillId ? `[${m.subskillId}] ` : ""}${m.description}`);
        }
    }
    if (resolvedMc.length > 0) {
        lines.push("Resolved misconceptions:");
        for (const m of resolvedMc) {
            lines.push(`- ${m.subskillId ? `[${m.subskillId}] ` : ""}${m.description}`);
        }
    }
    if (course.summary) {
        lines.push("");
        lines.push(`Summary: ${course.summary}`);
    }
    return lines.join("\n");
}

export function parseSaveStateText(text) {
    const raw = String(text || "").trim();
    if (!raw) throw new Error("Empty save state text");

    const lines = raw.split(/\r?\n/);
    let topic = "";
    let targetLevel = 4;
    let phase = "learning";
    let difficulty = "normal";
    let focusSubskillId = null;
    const barSubskills = [];
    const noteSubskills = [];
    const misconceptions = [];
    let section = "";
    const summaryLines = [];

    for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || /^-{5,}$/.test(trimmed)) continue;

        const topicMatch = trimmed.match(/^Topic:\s*(.+?)(?:\s{2,}overall:.*)?$/i);
        if (topicMatch && !topic) {
            topic = topicMatch[1].trim();
            continue;
        }
        const phaseMatch = trimmed.match(/^Phase:\s*([a-z_]+)/i);
        if (phaseMatch) {
            const p = phaseMatch[1].toLowerCase();
            if (["diagnostic", "learning", "review", "final_assessment", "mastered"].includes(p)) {
                phase = p;
            }
            const targetMatch = trimmed.match(/Target:\s*([45])\/5/i);
            if (targetMatch) targetLevel = Number(targetMatch[1]);
            const diffMatch = trimmed.match(/Difficulty:\s*(easier|normal|harder)/i);
            if (diffMatch) difficulty = diffMatch[1].toLowerCase();
            continue;
        }

        if (/^Subskill notes:/i.test(trimmed)) {
            section = "notes";
            continue;
        }
        if (/^Open misconceptions:/i.test(trimmed)) {
            section = "open_mc";
            continue;
        }
        if (/^Resolved misconceptions:/i.test(trimmed)) {
            section = "resolved_mc";
            continue;
        }
        if (/^Summary:/i.test(trimmed)) {
            section = "summary";
            const rest = trimmed.replace(/^Summary:\s*/i, "").trim();
            if (rest) summaryLines.push(rest);
            continue;
        }

        // Parse ASCII skill map row: "subskill name   [████░░░░░░]  2/5  <- current focus"
        const barMatch = trimmed.match(/^(.+?)\s+\[[█░#.=\-\s]{4,12}\]\s+([0-5])\/5(.*)$/);
        if (barMatch) {
            const rawName = barMatch[1].trim();
            const level = Number(barMatch[2]);
            const trailing = barMatch[3] || "";
            let branch = "";
            let name = rawName;
            if (rawName.includes(" / ")) {
                const [b, ...rest] = rawName.split(" / ");
                branch = b.trim();
                name = rest.join(" / ").trim();
            }
            const id = slugify(name);
            barSubskills.push({
                id,
                name,
                branch,
                level,
                checks: 0,
                unpromptedRecall: false,
                reviewDue: /review due/i.test(trailing),
                notes: "",
            });
            if (/current focus/i.test(trailing)) {
                focusSubskillId = id;
            }
            continue;
        }

        if (section === "notes" && trimmed.startsWith("- ")) {
            const m = trimmed.match(/^-\s+(.+?)(?:\s+\(([^)]+)\))?:\s*(.*)$/);
            if (m) {
                const name = m[1].trim();
                const id = (m[2] || slugify(name)).trim();
                const meta = m[3] || "";
                const entry = {
                    id,
                    name,
                    branch: "",
                    level: 0,
                    checks: 0,
                    unpromptedRecall: false,
                    reviewDue: false,
                    notes: "",
                };
                const branchMatch = meta.match(/branch="([^"]*)"/i);
                if (branchMatch) entry.branch = branchMatch[1];
                const lvl = meta.match(/level=([0-5])\/5/i);
                if (lvl) entry.level = Number(lvl[1]);
                const chk = meta.match(/checks=(\d+)/i);
                if (chk) entry.checks = Number(chk[1]);
                if (/unprompted_recall=yes/i.test(meta)) entry.unpromptedRecall = true;
                if (/review_due=yes/i.test(meta)) entry.reviewDue = true;
                if (/focus=yes/i.test(meta)) focusSubskillId = id;
                const notesMatch = meta.match(/notes="([^"]*)"/i);
                if (notesMatch) entry.notes = notesMatch[1];
                noteSubskills.push(entry);
            }
            continue;
        }

        if ((section === "open_mc" || section === "resolved_mc") && trimmed.startsWith("- ")) {
            const body = trimmed.slice(2).trim();
            if (body && !/^none$/i.test(body)) {
                const tag = body.match(/^\[([^\]]+)\]\s*(.*)$/);
                misconceptions.push({
                    subskillId: tag ? tag[1].trim() : "",
                    description: tag ? tag[2].trim() : body,
                    resolved: section === "resolved_mc",
                });
            }
            continue;
        }

        if (section === "summary") {
            summaryLines.push(trimmed);
        }
    }

    if (!topic) {
        topic = "Imported Course";
    }
    const subskills = noteSubskills.length > 0 ? noteSubskills : barSubskills;
    if (subskills.length === 0) {
        throw new Error("Could not find any subskills in the pasted state block");
    }

    const resolvedFocus = subskills.some((s) => s.id === focusSubskillId) ? focusSubskillId : subskills[0].id;

    return {
        topic,
        targetLevel,
        phase,
        difficulty,
        focusSubskillId: resolvedFocus,
        subskills,
        misconceptions,
        summary: summaryLines.join(" ").trim(),
    };
}

export function createTutorStore() {
    let db = loadDb();

    function loadDb() {
        try {
            if (!existsSync(STORE_PATH)) return createEmptyDb();
            const parsed = JSON.parse(readFileSync(STORE_PATH, "utf8"));
            if (!parsed || typeof parsed !== "object" || typeof parsed.courses !== "object") {
                return createEmptyDb();
            }
            const clean = createEmptyDb();
            clean.lang = parsed.lang === "en" ? "en" : "zh";
            clean.activeCourseId = parsed.activeCourseId || null;
            for (const [id, c] of Object.entries(parsed.courses)) {
                if (!c || typeof c !== "object") continue;
                clean.courses[id] = {
                    id,
                    topic: String(c.topic || id),
                    targetLevel: clampInt(c.targetLevel, 4, 5, 4),
                    phase: ["diagnostic", "learning", "review", "final_assessment", "mastered"].includes(c.phase)
                        ? c.phase
                        : "diagnostic",
                    difficulty: ["easier", "normal", "harder"].includes(c.difficulty) ? c.difficulty : "normal",
                    focusSubskillId: c.focusSubskillId || null,
                    currentQuestion: String(c.currentQuestion || ""),
                    diagnosticCount: clampInt(c.diagnosticCount, 0, 50, 0),
                    summary: String(c.summary || ""),
                    createdAt: c.createdAt || new Date().toISOString(),
                    updatedAt: c.updatedAt || new Date().toISOString(),
                    subskills: Array.isArray(c.subskills) ? c.subskills.map(normalizeSubskill) : [],
                    misconceptions: Array.isArray(c.misconceptions)
                        ? c.misconceptions.map(normalizeMisconception)
                        : [],
                };
            }
            if (clean.activeCourseId && !clean.courses[clean.activeCourseId]) {
                clean.activeCourseId = Object.keys(clean.courses)[0] || null;
            }
            return clean;
        } catch {
            return createEmptyDb();
        }
    }

    function saveDb() {
        mkdirSync(ARTIFACTS_DIR, { recursive: true });
        const tmpPath = `${STORE_PATH}.${process.pid}.tmp`;
        writeFileSync(tmpPath, JSON.stringify(db, null, 2), "utf8");
        renameSync(tmpPath, STORE_PATH);
    }

    function resolveCourse(courseId) {
        const id = courseId || db.activeCourseId;
        if (!id || !db.courses[id]) return null;
        return db.courses[id];
    }

    function findSubskill(course, idOrName) {
        if (!course || !idOrName) return null;
        const needle = String(idOrName).trim().toLowerCase();
        return (
            course.subskills.find((s) => s.id.toLowerCase() === needle) ||
            course.subskills.find((s) => s.name.toLowerCase() === needle) ||
            course.subskills.find((s) => slugify(s.name) === needle) ||
            null
        );
    }

    function getCourseSummaries() {
        return Object.values(db.courses)
            .sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)))
            .map((c) => {
                const stats = computeStats(c);
                return {
                    id: c.id,
                    topic: c.topic,
                    phase: c.phase,
                    targetLevel: c.targetLevel,
                    overallPercent: stats.overallPercent,
                    atTargetCount: stats.atTargetCount,
                    totalSubskills: stats.totalSubskills,
                    reviewDueCount: stats.reviewDueCount,
                    updatedAt: c.updatedAt,
                };
            });
    }

    function getSnapshot(courseId = null, extras = {}) {
        const course = resolveCourse(courseId);
        return {
            lang: db.lang,
            activeCourseId: course ? course.id : null,
            course: course
                ? {
                      ...course,
                      stats: computeStats(course),
                      asciiMap: renderAsciiMap(course),
                  }
                : null,
            courses: getCourseSummaries(),
            storagePath: STORE_PATH,
            ...extras,
        };
    }

    function setLang(lang) {
        if (lang !== "zh" && lang !== "en") return getSnapshot();
        db.lang = lang;
        saveDb();
        return getSnapshot();
    }

    function openWithInput(input = {}) {
        let changed = false;
        if (input.lang === "zh" || input.lang === "en") {
            db.lang = input.lang;
            changed = true;
        }
        if (input.courseId && db.courses[input.courseId]) {
            db.activeCourseId = input.courseId;
            changed = true;
        } else if (input.topic) {
            const slug = slugify(input.topic, "course");
            const existing =
                db.courses[slug] ||
                Object.values(db.courses).find(
                    (c) => c.topic.trim().toLowerCase() === String(input.topic).trim().toLowerCase()
                );
            if (existing) {
                db.activeCourseId = existing.id;
                changed = true;
            }
        }
        if (changed) saveDb();
        return getSnapshot();
    }

    function startCourse(payload) {
        const topic = String(payload.topic || "").trim();
        if (!topic) throw new Error("topic is required");

        const id = payload.courseId ? slugify(payload.courseId, "course") : slugify(topic, "course");
        const now = new Date().toISOString();
        const existing = db.courses[id];

        const seenIds = new Set();
        const subskills = (payload.subskills || []).map((raw, idx) => {
            const norm = normalizeSubskill(raw, idx);
            let uniqueId = norm.id;
            let suffix = 2;
            while (seenIds.has(uniqueId)) {
                uniqueId = `${norm.id}-${suffix++}`;
            }
            seenIds.add(uniqueId);
            norm.id = uniqueId;
            // Preserve prior attempts if updating existing subskill
            if (existing) {
                const prev = existing.subskills.find((s) => s.id === norm.id);
                if (prev && norm.attempts.length === 0) {
                    norm.attempts = prev.attempts;
                    norm.lastReviewedAt = prev.lastReviewedAt;
                }
            }
            return norm;
        });

        const focusSubskillId =
            payload.focusSubskillId && subskills.some((s) => s.id === payload.focusSubskillId)
                ? payload.focusSubskillId
                : existing?.focusSubskillId && subskills.some((s) => s.id === existing.focusSubskillId)
                  ? existing.focusSubskillId
                  : subskills[0]?.id || null;

        db.courses[id] = {
            id,
            topic,
            targetLevel: clampInt(payload.targetLevel, 4, 5, existing?.targetLevel || 4),
            phase: payload.phase || existing?.phase || "diagnostic",
            difficulty: payload.difficulty || existing?.difficulty || "normal",
            focusSubskillId,
            currentQuestion:
                payload.currentQuestion !== undefined
                    ? String(payload.currentQuestion)
                    : existing?.currentQuestion || "",
            diagnosticCount: existing?.diagnosticCount || 0,
            summary: payload.summary !== undefined ? String(payload.summary) : existing?.summary || "",
            createdAt: existing?.createdAt || now,
            updatedAt: now,
            subskills,
            misconceptions: Array.isArray(payload.misconceptions)
                ? payload.misconceptions.map(normalizeMisconception)
                : existing?.misconceptions || [],
        };

        if (payload.lang === "zh" || payload.lang === "en") {
            db.lang = payload.lang;
        }
        db.activeCourseId = id;
        saveDb();
        return getSnapshot(id);
    }

    function updateSubskill(payload) {
        const course = resolveCourse(payload.courseId);
        if (!course) throw new Error("No active course. Call start_course first.");

        const sub = findSubskill(course, payload.subskillId);
        if (!sub) {
            throw new Error(`Subskill '${payload.subskillId}' not found in course '${course.id}'`);
        }

        const now = new Date().toISOString();
        const prevLevel = sub.level;

        if (payload.level !== undefined) {
            sub.level = clampInt(payload.level, 0, 5, sub.level);
            // Reset check progress for next level if level changed and checks wasn't explicitly set
            if (sub.level !== prevLevel && payload.checks === undefined) {
                sub.checks = 0;
                sub.unpromptedRecall = false;
            }
        }
        if (payload.checks !== undefined) {
            sub.checks = clampInt(payload.checks, 0, 99, sub.checks);
        }
        if (payload.unpromptedRecall !== undefined) {
            sub.unpromptedRecall = Boolean(payload.unpromptedRecall);
        }
        if (payload.reviewDue !== undefined) {
            sub.reviewDue = Boolean(payload.reviewDue);
        }
        if (payload.notes !== undefined) {
            sub.notes = String(payload.notes).trim();
        }
        if (payload.focus === true) {
            course.focusSubskillId = sub.id;
        }

        if (payload.attempt && typeof payload.attempt === "object") {
            const outcome = String(payload.attempt.outcome || "check");
            const kind = String(payload.attempt.kind || "check");
            sub.attempts.push({
                timestamp: now,
                outcome,
                kind,
                summary: String(payload.attempt.summary || "").slice(0, 280),
            });
            if (sub.attempts.length > 30) {
                sub.attempts = sub.attempts.slice(-30);
            }
            if (kind === "diagnostic") {
                course.diagnosticCount = (course.diagnosticCount || 0) + 1;
            }
            if (kind === "review" || outcome === "review_pass" || outcome === "review_fail") {
                sub.lastReviewedAt = now;
                if (outcome === "review_pass" && payload.reviewDue === undefined) {
                    sub.reviewDue = false;
                }
                if (outcome === "review_fail" && payload.reviewDue === undefined) {
                    sub.reviewDue = true;
                }
            }
            if (kind === "recall" && outcome === "pass" && payload.unpromptedRecall === undefined) {
                sub.unpromptedRecall = true;
            }
            if ((outcome === "pass" || outcome === "review_pass") && payload.checks === undefined && payload.level === undefined) {
                sub.checks += 1;
            }
        }

        // Spaced review heuristic: if another subskill >= level 2 hasn't been touched recently
        // while the user advances 2+ updates elsewhere, flag oldest stale one as reviewDue
        sub.updatedAt = now;
        course.updatedAt = now;

        saveDb();
        return getSnapshot(course.id);
    }

    function setSessionState(payload) {
        const course = resolveCourse(payload.courseId);
        if (!course) throw new Error("No active course. Call start_course first.");

        if (payload.phase) {
            course.phase = payload.phase;
        }
        if (payload.focusSubskillId !== undefined) {
            const sub = findSubskill(course, payload.focusSubskillId);
            if (!sub) {
                throw new Error(`Subskill '${payload.focusSubskillId}' not found in course '${course.id}'`);
            }
            course.focusSubskillId = sub.id;
        }
        if (payload.difficulty) {
            course.difficulty = payload.difficulty;
        }
        if (payload.currentQuestion !== undefined) {
            course.currentQuestion = String(payload.currentQuestion);
        }
        if (payload.diagnosticCount !== undefined) {
            course.diagnosticCount = clampInt(payload.diagnosticCount, 0, 50, course.diagnosticCount);
        }
        if (payload.targetLevel !== undefined) {
            course.targetLevel = clampInt(payload.targetLevel, 4, 5, course.targetLevel);
        }
        if (payload.summary !== undefined) {
            course.summary = String(payload.summary);
        }

        course.updatedAt = new Date().toISOString();
        saveDb();
        return getSnapshot(course.id);
    }

    function logMisconception(payload) {
        const course = resolveCourse(payload.courseId);
        if (!course) throw new Error("No active course. Call start_course first.");

        const now = new Date().toISOString();
        if (payload.id) {
            const existing = course.misconceptions.find((m) => m.id === payload.id);
            if (!existing) {
                throw new Error(`Misconception '${payload.id}' not found`);
            }
            if (payload.description !== undefined) existing.description = String(payload.description).trim();
            if (payload.subskillId !== undefined) {
                const sub = findSubskill(course, payload.subskillId);
                existing.subskillId = sub ? sub.id : String(payload.subskillId);
            }
            if (payload.resolved !== undefined) {
                existing.resolved = Boolean(payload.resolved);
                existing.resolvedAt = existing.resolved ? now : null;
            }
        } else {
            const desc = String(payload.description || "").trim();
            if (!desc) throw new Error("description is required when logging a new misconception");
            const sub = payload.subskillId ? findSubskill(course, payload.subskillId) : null;
            course.misconceptions.unshift({
                id: `mc-${Date.now().toString(36)}-${Math.floor(Math.random() * 1000)}`,
                subskillId: sub ? sub.id : String(payload.subskillId || ""),
                description: desc,
                resolved: Boolean(payload.resolved),
                createdAt: now,
                resolvedAt: payload.resolved ? now : null,
            });
        }

        course.updatedAt = now;
        saveDb();
        return getSnapshot(course.id);
    }

    function selectCourse(courseId) {
        if (!courseId || !db.courses[courseId]) {
            throw new Error(`Course '${courseId}' not found`);
        }
        db.activeCourseId = courseId;
        saveDb();
        return getSnapshot(courseId);
    }

    function deleteCourse(courseId) {
        if (!courseId || !db.courses[courseId]) {
            throw new Error(`Course '${courseId}' not found`);
        }
        delete db.courses[courseId];
        if (db.activeCourseId === courseId) {
            db.activeCourseId = getCourseSummaries()[0]?.id || null;
        }
        saveDb();
        return getSnapshot();
    }

    function exportState(courseId = null) {
        const course = resolveCourse(courseId);
        if (!course) throw new Error("No active course to export");
        return {
            courseId: course.id,
            topic: course.topic,
            asciiMap: renderAsciiMap(course),
            saveStateBlock: formatSaveState(course),
        };
    }

    function importSaveState(text) {
        const parsed = parseSaveStateText(text);
        return startCourse(parsed);
    }

    return {
        getSnapshot,
        setLang,
        openWithInput,
        startCourse,
        updateSubskill,
        setSessionState,
        logMisconception,
        selectCourse,
        deleteCourse,
        exportState,
        importSaveState,
    };
}
