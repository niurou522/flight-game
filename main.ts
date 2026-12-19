// Sky Dash - a tiny offline flight game. Open in a browser via a simple HTML wrapper,
// or run the bundled index logic. Controls: Arrow keys / WASD / mouse / touch. Space to restart.
const canvas = document.createElement('canvas');
canvas.width = 800; canvas.height = 500;
document.body.style.margin = '0'; document.body.style.background = '#0b1026';
document.body.appendChild(canvas);
const ctx = canvas.getContext('2d')!;
type Ent = { x: number; y: number; r: number; v: number };
let plane = { x: 120, y: 250, vy: 0 };
let obstacles: Ent[] = [], coins: Ent[] = [], clouds: Ent[] = [];
let score = 0, lives = 3, frame = 0, over = false, invuln = 0;
const keys: Record<string, boolean> = {};
addEventListener('keydown', e => { keys[e.key.toLowerCase()] = true; if (e.key === ' ' && over) reset(); });
addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });
canvas.addEventListener('pointermove', e => { const r = canvas.getBoundingClientRect(); plane.y += ((e.clientY - r.top) - plane.y) * 0.2; });
function reset() { plane = { x: 120, y: 250, vy: 0 }; obstacles = []; coins = []; score = 0; lives = 3; frame = 0; over = false; }
function spawn() {
  if (frame % 70 === 0) obstacles.push({ x: 830, y: 40 + Math.random() * 420, r: 18 + Math.random() * 22, v: 3.5 + Math.random() * 2.5 });
  if (frame % 110 === 0) coins.push({ x: 830, y: 40 + Math.random() * 420, r: 10, v: 3 });
  if (frame % 45 === 0) clouds.push({ x: 830, y: Math.random() * 500, r: 24 + Math.random() * 30, v: 1 + Math.random() });
}
function drawPlane() {
  ctx.save(); ctx.translate(plane.x, plane.y); ctx.rotate(Math.max(-0.4, Math.min(0.4, plane.vy * 0.04)));
  ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.moveTo(26, 0); ctx.lineTo(-18, -10); ctx.lineTo(-10, 0); ctx.lineTo(-18, 10); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ef476f'; ctx.beginPath(); ctx.moveTo(-2, 0); ctx.lineTo(-14, -22); ctx.lineTo(-20, -22); ctx.lineTo(-14, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#118ab2'; ctx.beginPath(); ctx.arc(8, -3, 6, 0, 7); ctx.fill(); ctx.restore();
}
function loop() {
  requestAnimationFrame(loop);
  const g = ctx.createLinearGradient(0, 0, 0, 500); g.addColorStop(0, '#0b1026'); g.addColorStop(1, '#1d3557');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 800, 500);
  ctx.fillStyle = 'rgba(255,255,255,.85)';
  for (let i = 0; i < 60; i++) ctx.fillRect((i * 137 + frame * 0.4) % 800, (i * 89) % 500, 2, 2);
  clouds.forEach(c => { c.x -= c.v; ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, 7); ctx.arc(c.x + c.r * .7, c.y + 6, c.r * .7, 0, 7); ctx.fill(); });
  clouds = clouds.filter(c => c.x > -80);
  if (!over) {
    frame++; spawn();
    if (keys['arrowup'] || keys['w']) plane.vy -= 0.55;
    if (keys['arrowdown'] || keys['s']) plane.vy += 0.55;
    plane.vy *= 0.92; plane.y = Math.max(24, Math.min(476, plane.y + plane.vy));
    score += 0.12; if (invuln > 0) invuln--;
    obstacles.forEach(o => { o.x -= o.v + frame / 900; });
    coins.forEach(c => { c.x -= c.v; });
    obstacles = obstacles.filter(o => o.x > -60); coins = coins.filter(c => c.x > -40);
    for (const o of obstacles) if (invuln === 0 && Math.hypot(o.x - plane.x, o.y - plane.y) < o.r + 16) { lives--; invuln = 90; if (lives <= 0) over = true; }
    coins = coins.filter(c => { if (Math.hypot(c.x - plane.x, c.y - plane.y) < c.r + 18) { score += 25; return false; } return true; });
  }
  obstacles.forEach(o => { ctx.fillStyle = '#8d6e63'; ctx.beginPath(); ctx.arc(o.x, o.y, o.r, 0, 7); ctx.fill(); ctx.fillStyle = '#6d4c41'; ctx.beginPath(); ctx.arc(o.x - o.r * .3, o.y - o.r * .2, o.r * .35, 0, 7); ctx.fill(); });
  coins.forEach(c => { ctx.fillStyle = '#ffd700'; ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, 7); ctx.fill(); ctx.fillStyle = '#b8860b'; ctx.font = 'bold 12px sans-serif'; ctx.fillText('$', c.x - 3.5, c.y + 4); });
  if (invuln % 12 < 8) drawPlane();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 20px sans-serif';
  ctx.fillText('Score ' + Math.floor(score), 16, 30);
  ctx.fillText('Lives ' + '♥'.repeat(Math.max(0, lives)), 660, 30);
  ctx.font = '14px sans-serif'; ctx.fillText('Arrows / WASD / mouse to fly, collect coins, dodge rocks', 16, 484);
  if (over) { ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(0, 0, 800, 500); ctx.fillStyle = '#fff'; ctx.font = 'bold 42px sans-serif'; ctx.fillText('GAME OVER', 270, 240); ctx.font = '20px sans-serif'; ctx.fillText('Score ' + Math.floor(score) + '  -  press Space to restart', 250, 285); }
}
reset(); loop();
