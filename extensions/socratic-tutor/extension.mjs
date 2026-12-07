// Extension: socratic-tutor
// Interactive Socratic Tutor dashboard canvas with live 0-5 skill map,
// spaced review tracking, persistent courses, and bidirectional chat controls.

import manifest from "./extension.json" with { type: "json" };
import { joinSession, createCanvas, CanvasError } from "@microsoft/copilot-sdk/extension";
import { createTutorStore } from "./store.mjs";
import { createTutorCanvasServer } from "./server.mjs";

const [declaration] = manifest.canvases;
const store = createTutorStore();
const servers = new Map(); // instanceId -> { url, broadcast, close }
let sessionRef = null;
let isSessionBusy = false;

function broadcastState() {
    for (const [instanceId, entry] of servers.entries()) {
        const snapshot = store.getSnapshot(null, {
            instanceId,
            sessionBusy: isSessionBusy,
        });
        entry.broadcast("state", snapshot);
    }
}

function broadcastBusy() {
    for (const entry of servers.values()) {
        entry.broadcast("busy", { sessionBusy: isSessionBusy });
    }
}

function buildTriggerPrompt({ instanceId, action, payload = {} }) {
    const snap = store.getSnapshot(payload.courseId || null);
    const isZh = (payload.lang || snap.lang) !== "en";
    const course = snap.course;

    if (action === "start_topic") {
        const topic = String(payload.topic || "").trim();
        if (!topic) return { error: isZh ? "请输入想学习的主题" : "Please enter a topic to study" };
        const targetLevel = payload.targetLevel === 5 ? 5 : 4;
        return {
            prompt: isZh
                ? `请使用 socratic-tutor 技能系统地教我「${topic}」（目标掌握等级：${targetLevel}/5）。请先将主题拆分为 4–10 个具体子技能，调用 socratic-tutor 画布（instanceId: ${instanceId}）的 start_course 动作初始化技能图谱，然后提出第 1 个摸底问题（每次只问 1 题，不要剧透提示）。`
                : `Use the socratic-tutor skill to teach me "${topic}" to mastery (target level: ${targetLevel}/5). Break the topic into 4-10 concrete subskills, call start_course on the socratic-tutor canvas (instanceId: ${instanceId}) to initialize the skill map, and ask diagnostic question #1 (one question only, no hints).`,
        };
    }

    if (!course) {
        return { error: isZh ? "当前还没有活跃课程，请先创建主题" : "No active course yet — start a topic first" };
    }

    if (action === "focus_subskill") {
        const sub = course.subskills.find((s) => s.id === payload.subskillId);
        if (!sub) return { error: "Subskill not found" };
        store.setSessionState({ courseId: course.id, focusSubskillId: sub.id, phase: "learning" });
        broadcastState();
        return {
            prompt: isZh
                ? `[Socratic Tutor 画布操作] 我想专注学习子技能「${sub.name}」（当前 ${sub.level}/5，已完成独立检验 ${sub.checks} 次）。请按 socratic-tutor 规则向我提 1 个问题（不要附提示），评估后调用 update_subskill 同步画布（instanceId: ${instanceId}）。`
                : `[Socratic Tutor Canvas] Focus on subskill "${sub.name}" (currently ${sub.level}/5, ${sub.checks} checks). Ask me 1 Socratic question (no hints) and update the canvas (instanceId: ${instanceId}) with update_subskill after grading.`,
        };
    }

    if (action === "spaced_review") {
        const specific = payload.subskillId
            ? course.subskills.find((s) => s.id === payload.subskillId)
            : course.subskills.find((s) => s.reviewDue) ||
              [...course.subskills]
                  .filter((s) => s.level >= 1)
                  .sort((a, b) => String(a.lastReviewedAt || "").localeCompare(String(b.lastReviewedAt || "")))[0] ||
              course.subskills[0];

        if (!specific) return { error: "No subskill available for review" };
        store.setSessionState({ courseId: course.id, focusSubskillId: specific.id, phase: "review" });
        broadcastState();
        return {
            prompt: isZh
                ? `[Socratic Tutor 画布操作] 请对我进行一次间隔复习抽查，重点考察子技能「${specific.name}」（当前 ${specific.level}/5）。请出 1 道需要无提示回忆、迁移应用或压力反问的题（不给提示）；如未通过请按规则降级，并用 update_subskill 更新画布（instanceId: ${instanceId}）。`
                : `[Socratic Tutor Canvas] Run a spaced review check on subskill "${specific.name}" (currently ${specific.level}/5). Ask 1 unprompted-recall, transfer, or adversarial question (no hints); lower the level if I fail, and update the canvas (instanceId: ${instanceId}) via update_subskill.`,
        };
    }

    if (action === "difficulty") {
        const difficulty = payload.difficulty === "harder" || payload.difficulty === "easier" ? payload.difficulty : "normal";
        store.setSessionState({ courseId: course.id, difficulty });
        broadcastState();
        if (difficulty === "harder") {
            return {
                prompt: isZh
                    ? `[Socratic Tutor 画布操作] harder — 请调高难度，围绕当前重点出 1 道更具挑战性的问题（如边界情况、找错或压力追问），评估后同步画布（instanceId: ${instanceId}）。`
                    : `[Socratic Tutor Canvas] harder — raise the difficulty and ask 1 harder question (edge case, flaw-finding, or adversarial follow-up) on the current focus, syncing canvas (instanceId: ${instanceId}) afterward.`,
            };
        }
        return {
            prompt: isZh
                ? `[Socratic Tutor 画布操作] easier — 请适当降低难度，将当前概念拆成更小一步提出 1 个引导问题，评估后同步画布（instanceId: ${instanceId}）。`
                : `[Socratic Tutor Canvas] easier — lower the difficulty and break the current concept into a smaller step with 1 guiding question, syncing canvas (instanceId: ${instanceId}) afterward.`,
        };
    }

    if (action === "just_tell_me") {
        return {
            prompt: isZh
                ? `[Socratic Tutor 画布操作] just tell me — 仅针对当前这一题跳过苏格拉底追问，直接简明解释答案和推理过程，随后立刻换一个角度重新出 1 道题检验我是否真正掌握，并更新画布（instanceId: ${instanceId}）。`
                : `[Socratic Tutor Canvas] just tell me — override Socratic mode for the current question only: give a concise explanation of the answer, then immediately re-test the same idea from a different angle and update canvas (instanceId: ${instanceId}).`,
        };
    }

    if (action === "final_assessment") {
        store.setSessionState({ courseId: course.id, phase: "final_assessment" });
        broadcastState();
        return {
            prompt: isZh
                ? `[Socratic Tutor 画布操作] 开始「${course.topic}」的结业综合考核（目标等级 ${course.targetLevel}/5）。请覆盖所有子技能并包含至少 1 道跨概念综合题，每次只问 1 题，考核完成后更新画布（instanceId: ${instanceId}）的 phase（通过设为 mastered，未通过退回 learning）和总结。`
                : `[Socratic Tutor Canvas] Begin the final mixed assessment for "${course.topic}" (target ${course.targetLevel}/5), covering every subskill plus an integrative problem, one question at a time. Update canvas (instanceId: ${instanceId}) phase to 'mastered' on pass or back to 'learning' otherwise.`,
        };
    }

    if (action === "drill_misconception") {
        const mc = (course.misconceptions || []).find((m) => m.id === payload.misconceptionId);
        if (!mc) return { error: "Misconception not found" };
        return {
            prompt: isZh
                ? `[Socratic Tutor 画布操作] 请针对我的这个误区出 1 道苏格拉底式辨析题：「${mc.description}」。如果我证明已经真正纠正，请调用 log_misconception（id: "${mc.id}", resolved: true）在画布（instanceId: ${instanceId}）中标记为已解决。`
                : `[Socratic Tutor Canvas] Quiz me with 1 Socratic question targeting this misconception: "${mc.description}". If I prove I truly corrected it, call log_misconception (id: "${mc.id}", resolved: true) on canvas (instanceId: ${instanceId}).`,
        };
    }

    if (action === "resume_course") {
        const exported = store.exportState(course.id);
        return {
            prompt: isZh
                ? `请使用 socratic-tutor 技能恢复以下学习进度，并持续同步更新 socratic-tutor 画布（instanceId: ${instanceId}）。恢复后直接继续当前重点子技能的下 1 道问题（每次只问 1 题，不给提示）：\n\n${exported.saveStateBlock}`
                : `Use the socratic-tutor skill to restore this saved learning state and keep the socratic-tutor canvas (instanceId: ${instanceId}) synchronized. Continue directly with the next single Socratic question on the focused subskill:\n\n${exported.saveStateBlock}`,
        };
    }

    return { error: `Unknown trigger action: ${action}` };
}

async function handleTriggerChat(req) {
    if (!sessionRef) {
        return { ok: false, error: "Copilot session is not connected yet." };
    }
    if (isSessionBusy) {
        return { ok: false, busy: true, error: "Copilot is currently responding. Wait for it to finish." };
    }
    const built = buildTriggerPrompt(req);
    if (built.error) {
        return { ok: false, error: built.error };
    }
    isSessionBusy = true;
    broadcastBusy();
    try {
        await sessionRef.send({ prompt: built.prompt });
        return { ok: true };
    } catch (err) {
        isSessionBusy = false;
        broadcastBusy();
        return { ok: false, error: err instanceof Error ? err.message : String(err) };
    }
}

const actionHandlers = {
    get_state: async (ctx) => {
        const snap = store.getSnapshot(ctx.input?.courseId || null, {
            instanceId: ctx.instanceId,
            sessionBusy: isSessionBusy,
        });
        return snap;
    },
    start_course: async (ctx) => {
        try {
            const snap = store.startCourse(ctx.input || {});
            broadcastState();
            return snap;
        } catch (err) {
            throw new CanvasError("invalid_course", err instanceof Error ? err.message : String(err));
        }
    },
    update_subskill: async (ctx) => {
        try {
            const snap = store.updateSubskill(ctx.input || {});
            broadcastState();
            return snap;
        } catch (err) {
            throw new CanvasError("subskill_update_failed", err instanceof Error ? err.message : String(err));
        }
    },
    set_session_state: async (ctx) => {
        try {
            const snap = store.setSessionState(ctx.input || {});
            broadcastState();
            return snap;
        } catch (err) {
            throw new CanvasError("session_state_failed", err instanceof Error ? err.message : String(err));
        }
    },
    log_misconception: async (ctx) => {
        try {
            const snap = store.logMisconception(ctx.input || {});
            broadcastState();
            return snap;
        } catch (err) {
            throw new CanvasError("misconception_failed", err instanceof Error ? err.message : String(err));
        }
    },
    export_state: async (ctx) => {
        try {
            return store.exportState(ctx.input?.courseId || null);
        } catch (err) {
            throw new CanvasError("export_failed", err instanceof Error ? err.message : String(err));
        }
    },
    select_course: async (ctx) => {
        try {
            const snap = store.selectCourse(ctx.input?.courseId);
            broadcastState();
            return snap;
        } catch (err) {
            throw new CanvasError("course_not_found", err instanceof Error ? err.message : String(err));
        }
    },
};

const session = await joinSession({
    canvases: {
        definitions: [
            createCanvas({
                ...declaration,
                actions: declaration.actions?.map((action) => ({
                    ...action,
                    handler: actionHandlers[action.name],
                })),
                open: async (ctx) => {
                    const input = ctx.input && typeof ctx.input === "object" ? ctx.input : {};
                    const snap = store.openWithInput(input);
                    let entry = servers.get(ctx.instanceId);
                    if (!entry) {
                        entry = await createTutorCanvasServer({
                            instanceId: ctx.instanceId,
                            store,
                            getSessionBusy: () => isSessionBusy,
                            onTriggerChat: handleTriggerChat,
                            onStateChanged: broadcastState,
                        });
                        servers.set(ctx.instanceId, entry);
                    } else {
                        broadcastState();
                    }
                    const title = snap.course ? `Socratic Tutor · ${snap.course.topic}` : "Socratic Tutor";
                    return {
                        title,
                        url: entry.url,
                    };
                },
                onClose: async (ctx) => {
                    const entry = servers.get(ctx.instanceId);
                    if (entry) {
                        servers.delete(ctx.instanceId);
                        await entry.close();
                    }
                },
            }),
        ],
    },
});

sessionRef = session;

session.on("assistant.turn_start", () => {
    if (!isSessionBusy) {
        isSessionBusy = true;
        broadcastBusy();
    }
});

session.on("session.idle", () => {
    if (isSessionBusy) {
        isSessionBusy = false;
        broadcastBusy();
    }
});

session.on("session.error", () => {
    if (isSessionBusy) {
        isSessionBusy = false;
        broadcastBusy();
    }
});

