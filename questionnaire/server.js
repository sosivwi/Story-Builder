'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const { generateQuestionnairePdf, buildQuestionnaireSections } = require('./pdfGenerator');

const HOST = '127.0.0.1';
const PREFERRED_PORT = Number(process.env.PORT || 4173);
const PUBLIC_DIR = path.join(__dirname, 'public');
const SAVED_DIR = path.join(__dirname, 'saved');
const MAX_BODY_BYTES = 2 * 1024 * 1024;

fs.mkdirSync(SAVED_DIR, { recursive: true });

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload, null, 2);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

function sendError(res, statusCode, message) {
  sendJson(res, statusCode, { ok: false, error: message });
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;

    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > MAX_BODY_BYTES) {
        reject(Object.assign(new Error('Request payload exceeds 2 MB limit'), { statusCode: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      try {
        const text = Buffer.concat(chunks).toString('utf8');
        resolve(text ? JSON.parse(text) : {});
      } catch (err) {
        reject(Object.assign(new Error('Invalid JSON payload'), { statusCode: 400 }));
      }
    });

    req.on('error', reject);
  });
}

function toSafeSlug(input, fallback = 'video-pack') {
  const slug = String(input || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return slug || fallback;
}

function isSafeSubmissionId(id) {
  return /^[a-zA-Z0-9_-]{3,80}$/.test(String(id || ''));
}

function escapeHtml(str) {
  return String(str === null || str === undefined ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function generateSummaryHtml(data) {
  const sections = buildQuestionnaireSections(data);
  const title = escapeHtml(data.title || 'Untitled Video Project Pack');
  const sectionHtml = sections
    .map((section) => {
      const itemsHtml = section.items
        .map((item) => {
          return `<div class="qa"><h3>${escapeHtml(item.q)}</h3><pre>${escapeHtml(item.a)}</pre></div>`;
        })
        .join('\n');
      return `<section><h2>${escapeHtml(section.title)}</h2>${itemsHtml}</section>`;
    })
    .join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${title} - Questionnaire Summary</title>
<style>
  body { font-family: system-ui, -apple-system, sans-serif; color: #161b26; max-width: 820px; margin: 40px auto; padding: 0 20px; line-height: 1.5; }
  h1 { font-size: 1.6rem; margin-bottom: 6px; }
  .meta { color: #525c70; margin-bottom: 24px; }
  section { margin-bottom: 24px; padding-top: 12px; border-top: 1px solid #dde2eb; }
  h2 { font-size: 1.15rem; color: #2653d4; margin-bottom: 12px; }
  .qa { margin-bottom: 12px; }
  h3 { font-size: 0.92rem; margin: 0 0 4px 0; color: #364154; }
  pre { margin: 0; white-space: pre-wrap; font-family: inherit; background: #f5f6f8; padding: 8px 12px; border-radius: 6px; }
</style>
</head>
<body>
  <h1>${title}</h1>
  <p class="meta">Saved locally by Story Builder Questionnaire | ${escapeHtml(data.updatedAt || new Date().toISOString())}</p>
  ${sectionHtml}
</body>
</html>`;
}

function makeTimestampSuffix() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
}

function saveSubmissionFiles(rawPayload) {
  const nowIso = new Date().toISOString();
  const existingId = isSafeSubmissionId(rawPayload.id) ? rawPayload.id : null;
  const slugSource = rawPayload.packSlug || rawPayload.title || 'video-pack';
  const id = existingId || `${toSafeSlug(slugSource)}-${makeTimestampSuffix()}`;

  const data = {
    ...rawPayload,
    id,
    updatedAt: nowIso,
    createdAt: rawPayload.createdAt || nowIso
  };

  const jsonPath = path.join(SAVED_DIR, `${id}.json`);
  const pdfPath = path.join(SAVED_DIR, `${id}.pdf`);
  const htmlPath = path.join(SAVED_DIR, `${id}.html`);

  const pdfBuffer = generateQuestionnairePdf(data);
  const htmlText = generateSummaryHtml(data);

  fs.writeFileSync(jsonPath, JSON.stringify(data, null, 2), 'utf8');
  fs.writeFileSync(pdfPath, pdfBuffer);
  fs.writeFileSync(htmlPath, htmlText, 'utf8');

  return {
    id,
    data,
    pdfBuffer,
    files: {
      json: `questionnaire/saved/${id}.json`,
      pdf: `questionnaire/saved/${id}.pdf`,
      html: `questionnaire/saved/${id}.html`
    }
  };
}

function listSavedSubmissions() {
  const entries = fs.readdirSync(SAVED_DIR, { withFileTypes: true });
  const items = [];

  for (const entry of entries) {
    if (!entry.isFile() || !entry.name.endsWith('.json')) continue;
    const fullPath = path.join(SAVED_DIR, entry.name);
    try {
      const parsed = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
      const id = entry.name.replace(/\.json$/, '');
      items.push({
        id,
        title: parsed.title || 'Untitled Project Pack',
        packSlug: parsed.packSlug || '',
        projectType: parsed.projectType || '',
        platforms: Array.isArray(parsed.platforms) ? parsed.platforms : [],
        primaryAspectRatio: parsed.primaryAspectRatio || '',
        updatedAt: parsed.updatedAt || '',
        pdfFile: `questionnaire/saved/${id}.pdf`
      });
    } catch (_) {
      // Skip malformed JSON files without crashing listing
    }
  }

  items.sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
  return items;
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.json': 'application/json; charset=utf-8'
};

function serveStaticFile(res, urlPath) {
  const cleanRel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
  const resolved = path.resolve(PUBLIC_DIR, cleanRel);
  if (!resolved.startsWith(PUBLIC_DIR + path.sep) && resolved !== path.join(PUBLIC_DIR, 'index.html')) {
    sendError(res, 403, 'Forbidden');
    return;
  }

  if (!fs.existsSync(resolved) || !fs.statSync(resolved).isFile()) {
    sendError(res, 404, 'Not found');
    return;
  }

  const ext = path.extname(resolved).toLowerCase();
  res.writeHead(200, {
    'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
    'Cache-Control': 'no-store'
  });
  fs.createReadStream(resolved).pipe(res);
}

function createAppServer() {
  return http.createServer(async (req, res) => {
    const parsedUrl = new URL(req.url, `http://${HOST}`);
    const pathname = parsedUrl.pathname;

    try {
      if (req.method === 'GET' && pathname === '/api/health') {
        return sendJson(res, 200, { ok: true, savedDir: 'questionnaire/saved' });
      }

      if (req.method === 'GET' && pathname === '/api/submissions') {
        return sendJson(res, 200, { ok: true, items: listSavedSubmissions() });
      }

      const itemMatch = pathname.match(/^\/api\/submissions\/([a-zA-Z0-9_-]+)$/);
      if (itemMatch && req.method === 'GET') {
        const id = itemMatch[1];
        if (!isSafeSubmissionId(id)) return sendError(res, 400, 'Invalid submission ID');
        const jsonPath = path.join(SAVED_DIR, `${id}.json`);
        if (!fs.existsSync(jsonPath)) return sendError(res, 404, 'Submission not found');
        const data = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
        return sendJson(res, 200, { ok: true, data });
      }

      if (itemMatch && req.method === 'DELETE') {
        const id = itemMatch[1];
        if (!isSafeSubmissionId(id)) return sendError(res, 400, 'Invalid submission ID');
        for (const ext of ['.json', '.pdf', '.html']) {
          const filePath = path.join(SAVED_DIR, `${id}${ext}`);
          if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
        }
        return sendJson(res, 200, { ok: true, deleted: id });
      }

      const pdfMatch = pathname.match(/^\/api\/submissions\/([a-zA-Z0-9_-]+)\/pdf$/);
      if (pdfMatch && req.method === 'GET') {
        const id = pdfMatch[1];
        if (!isSafeSubmissionId(id)) return sendError(res, 400, 'Invalid submission ID');
        const pdfPath = path.join(SAVED_DIR, `${id}.pdf`);
        if (!fs.existsSync(pdfPath)) return sendError(res, 404, 'PDF not found');
        const buf = fs.readFileSync(pdfPath);
        res.writeHead(200, {
          'Content-Type': 'application/pdf',
          'Content-Disposition': `attachment; filename="${id}-questionnaire.pdf"`,
          'Content-Length': buf.length,
          'Cache-Control': 'no-store'
        });
        return res.end(buf);
      }

      if (req.method === 'POST' && pathname === '/api/save') {
        const payload = await readJsonBody(req);
        const saved = saveSubmissionFiles(payload);
        return sendJson(res, 200, {
          ok: true,
          id: saved.id,
          data: saved.data,
          files: saved.files
        });
      }

      if (req.method === 'POST' && pathname === '/api/pdf') {
        const payload = await readJsonBody(req);
        const saved = saveSubmissionFiles(payload);
        const downloadSlug = toSafeSlug(saved.data.packSlug || saved.data.title || saved.id);
        res.writeHead(200, {
          'Content-Type': 'application/pdf',
          'Content-Disposition': `attachment; filename="${downloadSlug}-questionnaire.pdf"`,
          'Content-Length': saved.pdfBuffer.length,
          'X-Saved-Id': saved.id,
          'X-Saved-Pdf-Path': saved.files.pdf,
          'Cache-Control': 'no-store'
        });
        return res.end(saved.pdfBuffer);
      }

      if (req.method === 'GET') {
        return serveStaticFile(res, pathname);
      }

      return sendError(res, 405, 'Method not allowed');
    } catch (err) {
      const code = err && err.statusCode ? err.statusCode : 500;
      return sendError(res, code, err.message || 'Internal server error');
    }
  });
}

function listenWithFallback(server, startPort, maxTries = 10) {
  return new Promise((resolve, reject) => {
    let port = startPort;
    let attempts = 0;

    function tryListen() {
      server.once('error', (err) => {
        if (err.code === 'EADDRINUSE' && attempts < maxTries && !process.env.PORT) {
          attempts += 1;
          port += 1;
          tryListen();
        } else {
          reject(err);
        }
      });

      server.listen(port, HOST, () => {
        resolve(server.address().port);
      });
    }

    tryListen();
  });
}

if (require.main === module) {
  const server = createAppServer();
  listenWithFallback(server, PREFERRED_PORT)
    .then((actualPort) => {
      console.log(`Story Builder Questionnaire running at http://${HOST}:${actualPort}`);
      console.log(`Saved questionnaires directory: ${SAVED_DIR}`);
    })
    .catch((err) => {
      console.error('Failed to start questionnaire server:', err);
      process.exit(1);
    });
}

module.exports = {
  createAppServer,
  listenWithFallback,
  saveSubmissionFiles,
  listSavedSubmissions
};
