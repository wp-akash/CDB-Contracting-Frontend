/* Preview the site on this computer: node tools/serve.js, then open http://localhost:4173
   PHP does not run here, so the contact form shows its "not sent" message. */
const http = require("http");
const fs = require("fs");
const path = require("path");
const ROOT = path.join(__dirname, "..");
const PORT = Number(process.argv[2]) || 4173;
const PRIVATE = /(^|[\\/])(\.|tools([\\/]|$)|.*\.php$)/;
const TYPES = {
  ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".xml": "application/xml",
  ".txt": "text/plain", ".jpg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".svg": "image/svg+xml", ".ico": "image/x-icon", ".mp4": "video/mp4", ".pdf": "application/pdf",
};
http
  .createServer((req, res) => {
    let rel;
    try {
      rel = path.normalize(decodeURIComponent(req.url.split("?")[0])).replace(/^[\\/]+|[\\/]+$/g, "") || "index.html";
    } catch {
      rel = "..";
    }
    const file = path.join(ROOT, path.extname(rel) ? rel : rel + ".html");
    const ok = !rel.startsWith("..") && !PRIVATE.test(rel) && req.method === "GET" && fs.existsSync(file);
    res.writeHead(ok ? 200 : 404, { "Content-Type": ok ? TYPES[path.extname(file)] || "application/octet-stream" : "text/plain" });
    if (ok) fs.createReadStream(file).pipe(res);
    else res.end("Not found");
  })
  .listen(PORT, "127.0.0.1", () => console.log(`http://localhost:${PORT}`));
