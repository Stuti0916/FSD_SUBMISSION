'use strict';

/**
 * practical10.js
 * Minimal, secure log viewer for .txt files in a logs/ directory.
 */

const express = require('express');
const morgan = require('morgan');
const fs = require('fs');
const fsp = require('fs/promises');
const path = require('path');

const app = express();

// --- Config ---
const PORT = process.env.PORT || 10000;
// Only serve files from this directory
const LOG_DIR = process.env.LOG_DIR || path.join(__dirname, 'logs');

// --- Middleware ---
app.use(morgan('dev'));

// --- Helpers ---
function escapeHtml(str = '') {
  return str
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function isTxtFile(fileName) {
  return path.extname(fileName).toLowerCase() === '.txt';
}

function safeJoinLogs(fileName) {
  // Prevent path traversal by normalizing and verifying prefix
  const resolved = path.join(LOG_DIR, fileName);
  const logsPrefix = path.resolve(LOG_DIR) + path.sep;
  const candidate = path.resolve(resolved);
  if (!candidate.startsWith(logsPrefix)) {
    return null; // attempt to escape logs dir
  }
  return candidate;
}

async function listTxtLogs() {
  const entries = await fsp.readdir(LOG_DIR, { withFileTypes: true });
  const files = entries
    .filter((d) => d.isFile() && isTxtFile(d.name))
    .map((d) => d.name);

  // Attach stats (mtime & size) and sort by newest first
  const enriched = await Promise.all(
    files.map(async (name) => {
      const full = path.join(LOG_DIR, name);
      const st = await fsp.stat(full);
      return {
        name,
        mtime: st.mtime,
        size: st.size
      };
    })
  );
  enriched.sort((a, b) => b.mtime - a.mtime);
  return enriched;
}

// --- Routes ---

// Home: list available .txt logs
app.get('/', async (req, res, next) => {
  try {
    // Ensure logs dir exists
    await fsp.mkdir(LOG_DIR, { recursive: true });
    const logs = await listTxtLogs();

    const rows = logs.map(l => `
      <tr>
        <td><a href="/view?file=${encodeURIComponent(l.name)}">${escapeHtml(l.name)}</a></td>
        <td>${(l.size / 1024).toFixed(2)} KB</td>
        <td>${l.mtime.toLocaleString()}</td>
        <td><a href="/download?file=${encodeURIComponent(l.name)}">Download</a></td>
      </tr>
    `).join('');

    res.status(200).send(`
      <!doctype html>
      <html lang="en">
      <head>
        <meta charset="utf-8"/>
        <meta name="viewport" content="width=device-width, initial-scale=1"/>
        <title>Log Viewer · practical10</title>
        <style>
          body { font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif; margin: 24px; }
          h1 { margin-bottom: 8px; }
          .card { border: 1px solid #e5e7eb; border-radius: 12px; padding: 16px; }
          table { width: 100%; border-collapse: collapse; margin-top: 12px; }
          th, td { border-bottom: 1px solid #e5e7eb; padding: 8px; text-align: left; }
          th { background: #f9fafb; }
          .note { color: #6b7280; font-size: 0.9rem; }
          .search { margin-top: 12px; }
          input[type="text"] { padding: 8px; width: 260px; }
          button { padding: 8px 12px; border-radius: 8px; border: 1px solid #e5e7eb; background: #111827; color: white; cursor: pointer; }
          a { color: #2563eb; text-decoration: none; }
          a:hover { text-decoration: underline; }
        </style>
      </head>
      <body>
        <h1>Log Viewer</h1>
        <div class="note">Serving <code>.txt</code> files from <code>${escapeHtml(LOG_DIR)}</code>. Only this directory is accessible.</div>

        <div class="card search">
          <form method="GET" action="/view">
            <label>Open specific file:&nbsp;</label>
            <input type="text" name="file" placeholder="e.g., sample-error.txt" required />
            <button type="submit">View</button>
          </form>
        </div>

        <div class="card">
          <h2>Available Logs</h2>
          <table>
            <thead>
              <tr><th>File</th><th>Size</th><th>Modified</th><th>Actions</th></tr>
            </thead>
            <tbody>
              ${rows || '<tr><td colspan="4">No .txt logs found.</td></tr>'}
            </tbody>
          </table>
        </div>
      </body>
      </html>
    `);
  } catch (err) {
    next(err);
  }
});

// Stream a selected log inside a <pre> block (handles big files)
app.get('/view', async (req, res, next) => {
  try {
    const file = req.query.file;
    if (!file) {
      return res.status(400).send('Missing "file" query parameter.');
    }
    if (!isTxtFile(file)) {
      return res.status(400).send('Only .txt files are allowed.');
    }

    const fullPath = safeJoinLogs(file);
    if (!fullPath) {
      return res.status(400).send('Invalid path.');
    }

    // Check existence/permissions first for nicer errors
    let stat;
    try {
      stat = await fsp.stat(fullPath);
    } catch (e) {
      if (e.code === 'ENOENT') return res.status(404).send('Log file not found.');
      if (e.code === 'EACCES') return res.status(403).send('Log file not accessible (permissions).');
      throw e;
    }
    if (!stat.isFile()) {
      return res.status(400).send('Not a file.');
    }

    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.write(`<!doctype html>
      <html lang="en"><head>
        <meta charset="utf-8"/>
        <meta name="viewport" content="width=device-width, initial-scale=1"/>
        <title>Viewing ${escapeHtml(path.basename(fullPath))}</title>
        <style>
          body { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace; margin: 0; }
          .bar { display:flex; align-items:center; gap:12px; padding:12px 16px; background:#111827; color:white; }
          .bar a { color:#93c5fd; text-decoration:none; }
          .wrap { padding: 16px; }
          pre { white-space: pre-wrap; word-wrap: break-word; background:#0b1020; color:#e5e7eb; padding:16px; margin:0; min-height: calc(100vh - 56px); }
        </style>
      </head><body>
        <div class="bar">
          <strong>Viewing:</strong> ${escapeHtml(path.basename(fullPath))}
          <span style="flex:1"></span>
          <a href="/">Back</a>
          <a href="/download?file=${encodeURIComponent(path.basename(fullPath))}">Download</a>
        </div>
        <div class="wrap"><pre>`);

    const stream = fs.createReadStream(fullPath, { encoding: 'utf8' });
    stream.on('data', (chunk) => res.write(escapeHtml(chunk)));
    stream.on('end', () => {
      res.end(`</pre></div></body></html>`);
    });
    stream.on('error', (e) => {
      if (!res.headersSent) {
        if (e.code === 'ENOENT') return res.status(404).send('Log file not found.');
        if (e.code === 'EACCES') return res.status(403).send('Log file not accessible (permissions).');
      }
      next(e);
    });
  } catch (err) {
    next(err);
  }
});

// Download endpoint (optional but handy)
app.get('/download', async (req, res, next) => {
  try {
    const file = req.query.file;
    if (!file || !isTxtFile(file)) {
      return res.status(400).send('Provide a .txt file to download.');
    }
    const fullPath = safeJoinLogs(file);
    if (!fullPath) return res.status(400).send('Invalid path.');

    // Check for better error messages
    try {
      await fsp.access(fullPath, fs.constants.R_OK);
    } catch (e) {
      if (e.code === 'ENOENT') return res.status(404).send('Log file not found.');
      if (e.code === 'EACCES') return res.status(403).send('Log file not accessible (permissions).');
      throw e;
    }
    res.download(fullPath);
  } catch (err) {
    next(err);
  }
});

// --- Error handler ---
app.use((err, req, res, next) => {
  // Centralized error handling
  console.error('[Server Error]', err);
  if (res.headersSent) return next(err);
  res.status(500).send('Internal Server Error.');
});

// --- Start server ---
app.listen(PORT, () => {
  console.log(`✅ practical10 running on http://localhost:${PORT}`);
  console.log(`📁 Serving logs from: ${LOG_DIR}`);
});
