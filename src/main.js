import './style.css';

const app=document.querySelector('#app');
app.innerHTML=`
<header><div><b>🌿 DREAMCRAFT</b><small>WORLD</small></div><div class="stats"><span id="day">DAY 1</span><span id="wood">🪵 0</span><span id="stone">🪨 0</span></div></header>
<main><canvas id="world" aria-label="DreamCraft game world"></canvas><div class="hint" id="hint">Explore • Gather • Build your world</div>
<div class="hud"><div class="pad"><button data-move="left">◀</button><button data-move="up">▲</button><button data-move="down">▼</button><button data-move="right">▶</button></div><div class="actions"><button id="gather">⛏ Gather</button><button id="build">🧱 Build</button><button id="save">💾 Save</button></div></div>
</main><footer><span>🌞 Peaceful survival</span><span id="message">Welcome, explorer!</span></footer>`;
const canvas=document.querySelector('#world'),ctx=canvas.getContext('2d');
const W=25,H=19, tile=34;let world=[],player={x:12,y:9},wood=0,stone=0,day=1,selected='grass';
const palette={grass:'#5eaa58',dirt:'#9a6843',water:'#4b9ed0',tree:'#286b42',rock:'#858b91'};
function makeWorld(){world=Array.from({length:H},(_,y)=>Array.from({length:W},(_,x)=>{let n=Math.sin(x*12.989+y*4.141)*43758.5453;n=Math.abs(n%1);return n<.07?'water':n<.17?'tree':n<.22?'rock':n<.42?'dirt':'grass'}));world[player.y][player.x]='grass';}
function resize(){const r=canvas.getBoundingClientRect();canvas.width=Math.floor(r.width*devicePixelRatio);canvas.height=Math.floor(r.height*devicePixelRatio);ctx.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0);draw();}
function draw(){const cw=canvas.clientWidth,ch=canvas.clientHeight;ctx.clearRect(0,0,cw,ch);ctx.fillStyle='#a7d9e9';ctx.fillRect(0,0,cw,ch);const s=Math.min((cw-20)/W,(ch-20)/H),ox=(cw-W*s)/2,oy=(ch-H*s)/2;
for(let y=0;y<H;y++)for(let x=0;x<W;x++){const t=world[y][x],px=ox+x*s,py=oy+y*s;ctx.fillStyle=palette[t];ctx.fillRect(px,py,s-1,s-1);ctx.fillStyle='rgba(255,255,255,.10)';ctx.fillRect(px,py,s-1,2);if(t==='tree'){ctx.fillStyle='#754b2b';ctx.fillRect(px+s*.42,py+s*.48,s*.16,s*.42);ctx.fillStyle='#205c39';ctx.beginPath();ctx.arc(px+s*.5,py+s*.39,s*.35,0,Math.PI*2);ctx.fill();}if(t==='rock'){ctx.fillStyle='#bdc4c8';ctx.beginPath();ctx.arc(px+s*.5,py+s*.52,s*.27,0,Math.PI*2);ctx.fill();}}
const px=ox+(player.x+.5)*s,py=oy+(player.y+.5)*s;ctx.fillStyle='#f5c451';ctx.beginPath();ctx.arc(px,py,s*.27,0,Math.PI*2);ctx.fill();ctx.fillStyle='#253b35';ctx.fillRect(px-s*.11,py-s*.1,s*.22,s*.22);ctx.fillStyle='#fff';ctx.font='bold 12px sans-serif';ctx.textAlign='center';ctx.fillText('YOU',px,py-s*.42);}
function say(t){document.querySelector('#message').textContent=t;}
function move(dx,dy){const x=Math.max(0,Math.min(W-1,player.x+dx)),y=Math.max(0,Math.min(H-1,player.y+dy));if(world[y][x]!=='water'){player={x,y};draw();}}
document.querySelectorAll('[data-move]').forEach(b=>b.addEventListener('click',()=>{const d=b.dataset.move;move(d==='left'?-1:d==='right'?1:0,d==='up'?-1:d==='down'?1:0)}));
function nearby(){return [[0,-1],[1,0],[0,1],[-1,0]].map(([dx,dy])=>[player.x+dx,player.y+dy]).find(([x,y])=>x>=0&&x<W&&y>=0&&y<H&&['tree','rock'].includes(world[y][x]));}
document.querySelector('#gather').onclick=()=>{const p=nearby();if(!p){say('Move beside a tree or rock first.');return;}const [x,y]=p,t=world[y][x];if(t==='tree')wood+=3;else stone+=2;world[y][x]='grass';document.querySelector('#wood').textContent='🪵 '+wood;document.querySelector('#stone').textContent='🪨 '+stone;say(t==='tree'?'Collected 3 wood!':'Collected 2 stone!');draw();};
document.querySelector('#build').onclick=()=>{if(wood<2){say('Need 2 wood to build. Gather a tree!');return;}const p=nearby();if(!p){say('Stand next to an empty tile to build.');return;}const [x,y]=p;if(world[y][x]!=='grass'&&world[y][x]!=='dirt'){say('That spot is occupied.');return;}world[y][x]='rock';wood-=2;document.querySelector('#wood').textContent='🪵 '+wood;say('A stone block placed!');draw();};
document.querySelector('#save').onclick=()=>{localStorage.setItem('dreamcraft-save',JSON.stringify({world,player,wood,stone,day}));say('World saved on this device.');};
try{const save=JSON.parse(localStorage.getItem('dreamcraft-save'));if(save&&save.world?.length===H){({world,player,wood,stone,day}=save);document.querySelector('#wood').textContent='🪵 '+wood;document.querySelector('#stone').textContent='🪨 '+stone;}}catch{}
makeWorldIfNeeded();function makeWorldIfNeeded(){if(!world.length)makeWorld();}
window.addEventListener('resize',resize);resize();let touchStart=null;canvas.addEventListener('touchstart',e=>{touchStart=[e.touches[0].clientX,e.touches[0].clientY]},{passive:true});canvas.addEventListener('touchend',e=>{if(!touchStart)return;const dx=e.changedTouches[0].clientX-touchStart[0],dy=e.changedTouches[0].clientY-touchStart[1];if(Math.max(Math.abs(dx),Math.abs(dy))>25)move(Math.abs(dx)>Math.abs(dy)?Math.sign(dx):0,Math.abs(dy)>Math.abs(dx)?Math.sign(dy):0);touchStart=null},{passive:true});
