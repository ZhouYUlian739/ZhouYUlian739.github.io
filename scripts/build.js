const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const POSTS_DIR = path.join(ROOT, 'content', 'posts');
const SITE_DIR = path.join(ROOT, 'site');
const DIST_DIR = path.join(ROOT, 'dist');

function escapeHtml(value) { return String(value).replace(/[&<>'"]/g, char => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', "'":'&#39;', '"':'&quot;' }[char])); }
function renderInline(text) { return escapeHtml(text).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*(.+?)\*/g, '<em>$1</em>').replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noreferrer">$1</a>'); }
function renderMarkdown(markdown) {
  const html = []; let paragraph = []; let listType = null; let inCode = false; let code = [];
  const closeParagraph = () => { if (paragraph.length) { html.push(`<p>${paragraph.map(renderInline).join('<br>')}</p>`); paragraph = []; } };
  const closeList = () => { if (listType) { html.push(`</${listType}>`); listType = null; } };
  for (const line of markdown.replace(/\r\n/g, '\n').split('\n')) {
    if (line.startsWith('```')) { closeParagraph(); closeList(); if (inCode) { html.push(`<pre><code>${escapeHtml(code.join('\n'))}</code></pre>`); code = []; } inCode = !inCode; continue; }
    if (inCode) { code.push(line); continue; }
    if (!line.trim()) { closeParagraph(); closeList(); continue; }
    const heading = line.match(/^(#{1,3})\s+(.+)$/); const unordered = line.match(/^[-*]\s+(.+)$/); const ordered = line.match(/^\d+\.\s+(.+)$/);
    if (heading) { closeParagraph(); closeList(); html.push(`<h${heading[1].length}>${renderInline(heading[2])}</h${heading[1].length}>`); }
    else if (unordered || ordered) { closeParagraph(); const type = unordered ? 'ul' : 'ol'; if (listType !== type) { closeList(); html.push(`<${type}>`); listType = type; } html.push(`<li>${renderInline((unordered || ordered)[1])}</li>`); }
    else if (line.startsWith('> ')) { closeParagraph(); closeList(); html.push(`<blockquote>${renderInline(line.slice(2))}</blockquote>`); }
    else if (line === '---') { closeParagraph(); closeList(); html.push('<hr>'); }
    else paragraph.push(line);
  }
  closeParagraph(); closeList(); if (inCode) html.push(`<pre><code>${escapeHtml(code.join('\n'))}</code></pre>`); return html.join('\n');
}
function parsePost(fileName) {
  const fullPath = path.join(POSTS_DIR, fileName); const raw = fs.readFileSync(fullPath, 'utf8'); const stats = fs.statSync(fullPath);
  const match = raw.match(/^---\s*\n([\s\S]*?)\n---\s*\n?([\s\S]*)$/); const fields = {}; const body = match ? match[2] : raw;
  if (match) match[1].split('\n').forEach(line => { const item = line.match(/^([\w-]+):\s*(.*)$/); if (item) fields[item[1]] = item[2].replace(/^['"]|['"]$/g, ''); });
  const id = path.basename(fileName, '.md'); const firstHeading = body.match(/^#\s+(.+)$/m);
  return { id, title: fields.title || (firstHeading && firstHeading[1]) || id, date: fields.date || stats.mtime.toISOString().slice(0, 10), category: fields.category || '随笔', summary: fields.summary || body.replace(/^#.*$/m, '').replace(/[#*`>\-]/g, '').replace(/\s+/g, ' ').trim().slice(0, 100), content: renderMarkdown(body) };
}
if (!fs.existsSync(POSTS_DIR)) throw new Error('缺少 content/posts 文件夹。');
const posts = fs.readdirSync(POSTS_DIR).filter(file => file.toLowerCase().endsWith('.md') && file.toLowerCase() !== 'readme.md').map(parsePost).sort((a, b) => b.date.localeCompare(a.date));
fs.rmSync(DIST_DIR, { recursive: true, force: true }); fs.cpSync(SITE_DIR, DIST_DIR, { recursive: true });
fs.writeFileSync(path.join(DIST_DIR, 'data', 'posts.json'), JSON.stringify(posts, null, 2));
console.log(`已生成 ${posts.length} 篇文章到 dist/。`);
