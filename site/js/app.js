document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  loadProfile();
  if (document.getElementById('hero')) initHero();
  if (document.getElementById('postContainer')) loadPosts();
  else if (document.getElementById('articleBody')) loadSinglePost();
});

const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[char]));

function initTheme() {
  const button = document.getElementById('themeToggle');
  document.documentElement.dataset.theme = localStorage.getItem('theme') || 'light';
  button.addEventListener('click', () => {
    const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('theme', theme);
  });
}

function initHero() {
  const photos = ['photo-1497250681960-ef046c08a56e','photo-1494438639946-1ebd1d20bf85','photo-1500534623283-312aade485b7','photo-1470770841072-f978cf4d019e','photo-1441974231531-c6227db76b6e'];
  document.getElementById('heroImage').style.backgroundImage = `url('https://images.unsplash.com/${photos[Math.floor(Math.random() * photos.length)]}?auto=format&fit=crop&w=2200&q=85')`;
  const canvas = document.getElementById('particleCanvas'); const ctx = canvas.getContext('2d'); let particles = [];
  const resize = () => { const w = canvas.offsetWidth, h = canvas.offsetHeight, dpr = devicePixelRatio; canvas.width = w * dpr; canvas.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); particles = Array.from({ length: Math.max(28, Math.floor(w / 28)) }, () => ({ x:Math.random()*w, y:Math.random()*h, r:Math.random()*1.7+.5, vx:(Math.random()-.5)*.18, vy:-Math.random()*.24-.04, a:Math.random()*.55+.16 })); };
  const draw = () => { const w = canvas.offsetWidth, h = canvas.offsetHeight; ctx.clearRect(0, 0, w, h); particles.forEach(p => { p.x += p.vx; p.y += p.vy; if (p.y < -5) { p.y = h + 5; p.x = Math.random() * w; } if (p.x < -5 || p.x > w + 5) p.vx *= -1; ctx.beginPath(); ctx.fillStyle = `rgba(255,255,255,${p.a})`; ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); }); requestAnimationFrame(draw); };
  resize(); addEventListener('resize', resize); draw();
}

async function loadProfile() {
  try {
    const data = await (await fetch('data/profile.json')).json();
    ['avatar', 'name', 'title', 'bio'].forEach(key => { const el = document.getElementById(key); key === 'avatar' ? el.src = data[key] : el.textContent = data[key]; });
    document.getElementById('socialLinks').innerHTML = `<a href="${data.links.github}" target="_blank" rel="noreferrer">GitHub</a><a href="${data.links.blog}" target="_blank" rel="noreferrer">博客</a><a href="${data.links.email}">邮箱</a>`;
  } catch (error) { console.error('加载个人信息失败', error); }
}

async function getPosts() { return (await (await fetch('data/posts.json')).json()); }

async function loadPosts() {
  const container = document.getElementById('postContainer');
  try { const posts = await getPosts(); container.innerHTML = posts.map(post => `<article class="post-card"><div class="post-meta">${escapeHtml(post.date)} · ${escapeHtml(post.category)}</div><h3 class="post-title"><a href="post.html?id=${encodeURIComponent(post.id)}">${escapeHtml(post.title)}</a></h3><p class="post-summary">${escapeHtml(post.summary)}</p></article>`).join(''); }
  catch { container.innerHTML = '<p>文章列表加载失败。</p>'; }
}

async function loadSinglePost() {
  const container = document.getElementById('articleBody'); const id = new URLSearchParams(location.search).get('id');
  if (!id) { container.innerHTML = '<p>未指定文章。</p>'; return; }
  try { const post = (await getPosts()).find(item => item.id === id); if (!post) throw new Error('文章未找到。'); document.title = `${post.title} · 于连`; container.innerHTML = `<div class="post-meta">${escapeHtml(post.date)} · ${escapeHtml(post.category)}</div><h1>${escapeHtml(post.title)}</h1><div class="post-detail-content">${post.content}</div>`; }
  catch (error) { container.innerHTML = `<p>${escapeHtml(error.message)}</p>`; }
}
