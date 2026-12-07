import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));

function readAsset(filename) {
    return readFileSync(join(__dirname, filename), "utf8");
}

function sendJson(res, statusCode, payload) {
    res.writeHead(statusCode, {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
    });
    res.end(JSON.stringify(payload));
}

function readJsonBody(req) {
    return new Promise((resolve, reject) => {
        const chunks = [];
        let size = 0;
        req.on("data", (chunk) => {
            size += chunk.length;
            if (size > 256 * 1024) {
                reject(new Error("Request body too large"));
                req.destroy();
                return;
            }
            chunks.push(chunk);
        });
        req.on("end", () => {
            if (chunks.length === 0) {
                resolve({});
                return;
            }
            try {
                resolve(JSON.parse(Buffer.concat(chunks).toString("utf8")));
            } catch {
                reject(new Error("Invalid JSON body"));
            }
        });
        req.on("error", reject);
    });
}

export async function createTutorCanvasServer({ instanceId, store, getSessionBusy, onTriggerChat, onStateChanged }) {
    const sseClients = new Set();

    function broadcast(event, data) {
        const frame = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
        for (const res of sseClients) {
            try {
                res.write(frame);
            } catch {
                sseClients.delete(res);
            }
        }
    }

    function snapshotPayload() {
        return store.getSnapshot(null, {
            instanceId,
            sessionBusy: Boolean(getSessionBusy()),
        });
    }

    const server = createServer(async (req, res) => {
        try {
            const url = new URL(req.url || "/", "http://127.0.0.1");
            const path = url.pathname;
            const method = (req.method || "GET").toUpperCase();

            // Static assets (read dynamically so UI tweaks reflect on reload)
            if (method === "GET" && (path === "/" || path === "/index.html")) {
                res.writeHead(200, {
                    "Content-Type": "text/html; charset=utf-8",
                    "Cache-Control": "no-store",
                });
                res.end(readAsset("index.html"));
                return;
            }
            if (method === "GET" && path === "/styles.css") {
                res.writeHead(200, {
                    "Content-Type": "text/css; charset=utf-8",
                    "Cache-Control": "no-store",
                });
                res.end(readAsset("styles.css"));
                return;
            }
            if (method === "GET" && path === "/app.js") {
                res.writeHead(200, {
                    "Content-Type": "application/javascript; charset=utf-8",
                    "Cache-Control": "no-store",
                });
                res.end(readAsset("app.js"));
                return;
            }

            // SSE stream
            if (method === "GET" && path === "/events") {
                res.writeHead(200, {
                    "Content-Type": "text/event-stream; charset=utf-8",
                    "Cache-Control": "no-cache, no-transform",
                    Connection: "keep-alive",
                });
                res.write(`event: state\ndata: ${JSON.stringify(snapshotPayload())}\n\n`);
                sseClients.add(res);
                const keepAlive = setInterval(() => {
                    try {
                        res.write(": ping\n\n");
                    } catch {
                        clearInterval(keepAlive);
                        sseClients.delete(res);
                    }
                }, 20000);
                req.on("close", () => {
                    clearInterval(keepAlive);
                    sseClients.delete(res);
                });
                return;
            }

            // REST API
            if (method === "GET" && path === "/api/state") {
                sendJson(res, 200, snapshotPayload());
                return;
            }

            if (method === "GET" && path === "/api/export") {
                const courseId = url.searchParams.get("courseId") || null;
                sendJson(res, 200, store.exportState(courseId));
                return;
            }

            if (method === "POST" && path === "/api/lang") {
                const body = await readJsonBody(req);
                store.setLang(body.lang);
                onStateChanged();
                sendJson(res, 200, snapshotPayload());
                return;
            }

            if (method === "POST" && path === "/api/course/select") {
                const body = await readJsonBody(req);
                store.selectCourse(body.courseId);
                onStateChanged();
                sendJson(res, 200, snapshotPayload());
                return;
            }

            if (method === "POST" && path === "/api/course/delete") {
                const body = await readJsonBody(req);
                store.deleteCourse(body.courseId);
                onStateChanged();
                sendJson(res, 200, snapshotPayload());
                return;
            }

            if (method === "POST" && path === "/api/import") {
                const body = await readJsonBody(req);
                store.importSaveState(body.text);
                onStateChanged();
                sendJson(res, 200, snapshotPayload());
                return;
            }

            if (method === "POST" && path === "/api/misconception/toggle") {
                const body = await readJsonBody(req);
                store.logMisconception({
                    courseId: body.courseId,
                    id: body.id,
                    resolved: Boolean(body.resolved),
                });
                onStateChanged();
                sendJson(res, 200, snapshotPayload());
                return;
            }

            if (method === "POST" && path === "/api/chat/trigger") {
                const body = await readJsonBody(req);
                const result = await onTriggerChat({ instanceId, ...body });
                sendJson(res, result.ok ? 200 : result.busy ? 409 : 400, result);
                return;
            }

            sendJson(res, 404, { error: "Not found" });
        } catch (err) {
            sendJson(res, 400, { error: err instanceof Error ? err.message : String(err) });
        }
    });

    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
    const address = server.address();
    const port = typeof address === "object" && address ? address.port : 0;

    return {
        url: `http://127.0.0.1:${port}/`,
        broadcast,
        close: async () => {
            for (const client of sseClients) {
                try {
                    client.end();
                } catch {}
            }
            sseClients.clear();
            await new Promise((resolve) => server.close(() => resolve()));
        },
    };
}
