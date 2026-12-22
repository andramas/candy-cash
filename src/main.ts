import './style.css';
import { LEVELS } from './data/levels';
import { COLORS, cloneBoard, createClassic, slideToExit } from './core';
import { load, save, today } from './save';
import { AdManager } from './ads';
import type { Board, Mode, Screen, SaveData } from './types';

const app=document.querySelector<HTMLDivElement>('#app')!;
let data:SaveData=load(), screen:Screen='home', mode:Mode='adventure', board:Board|null=null;
let seconds=0, score=0, combo=0, removed=0, timer:number|undefined, drag:{id:number,x:number,y:number}|null=null;
const ads=new AdManager();
const t=(en:string,id:string)=>data.language==='en'?en:id;
const persist=()=>save(data);
const coin=(n:number)=>{data.coins=Math.max(0,data.coins+n);persist();};
const button=(label:string,cls='secondary',action='')=>`<button class="${cls}" data-action="${action}">${label}</button>`;
function shell(content:string){app.innerHTML=`<div class="ambient"><i></i><i></i><i></i></div><header class="topbar"><button class="brand" data-action="home"><span class="brand-mark">▦</span><span>BLOCK<span class="brand-light">POP</span><small>COLOR SLIDE PUZZLE</small></span></button><div class="coin-pill"><span class="coin">✦</span><b>${data.coins}</b><button data-action="shop" aria-label="Shop">＋</button></div></header><main>${content}</main><footer class="footer">BLOCKPOP <span>·</span> THINK IN COLORS</footer></div>`;wire();}
function home(){
 screen='home';stopTimer();
 shell(`<section class="hero"><div class="hero-kicker"><span class="live-dot"></span> A LITTLE COLOR. A LOT OF BRAINPOWER.</div><div class="logo-art"><div class="logo-tile a"></div><div class="logo-tile b"></div><div class="logo-tile c"></div><div class="logo-tile d"></div><div class="logo-tile e"></div></div><h1>BLOCK<span>POP</span></h1><p class="hero-sub">${t('Slide smart. Match the gate. Clear the board.','Geser dengan cerdas. Cocokkan gerbang. Bersihkan papan.')}</p></section>
 <section class="mode-grid"><button class="mode-card adventure" data-action="levels"><span class="mode-icon">✧</span><span class="mode-copy"><b>Adventure</b><small>${t('50 handcrafted levels','50 level pilihan')}</small></span><span class="mode-arrow">↗</span></button><button class="mode-card classic" data-action="classic"><span class="mode-icon">∞</span><span class="mode-copy"><b>Classic</b><small>${t('Endless · beat your best','Tanpa batas · pecahkan rekor')}</small></span><span class="mode-arrow">↗</span></button></section>
 <section class="quick-grid"><button class="quick-card" data-action="daily"><span>◷</span><b>Daily</b><small>New puzzle</small></button><button class="quick-card" data-action="shop"><span>✦</span><b>Shop</b><small>Power up</small></button><button class="quick-card" data-action="stats"><span>▤</span><b>Stats</b><small>Your journey</small></button><button class="quick-card" data-action="settings"><span>⚙</span><b>Settings</b><small>Make it yours</small></button></section>
 <section class="home-bottom"><div class="streak-card"><span class="streak-icon">☀</span><div><b>${t('Daily reward','Hadiah harian')}</b><small>${t('Come back and collect coins','Kembali dan kumpulkan koin')}</small></div>${button('Claim','claim-btn','claim')}</div><div id="banner"></div></section>`);
 ads.banner(document.querySelector('#banner')!);
}
function levels(){
 screen='levels';stopTimer();
 const cards=LEVELS.map((_,i)=>{const n=i+1,stars=data.stars[n]||0,locked=n>data.level;return `<button class="level ${locked?'locked':''} ${n===data.level?'current':''}" data-level="${n}" ${locked?'disabled':''}><b>${String(n).padStart(2,'0')}</b><span>${locked?'LOCKED':stars?'★'.repeat(stars)+'☆'.repeat(3-stars):n===data.level?'PLAY NOW':'READY'}</span></button>`}).join('');
 shell(`<div class="page-head"><button class="back" data-action="home">←</button><div><div class="eyebrow">THE JOURNEY</div><h2>Adventure map</h2><p>Clear the path, one color at a time.</p></div></div><div class="level-progress"><div><b>YOUR PROGRESS</b><span>${Math.min(50,data.level-1)} / 50</span></div><div class="progress"><i style="width:${Math.min(100,(data.level-1)/50*100)}%"></i></div></div><div class="levels-grid">${cards}</div><div id="banner"></div>`);
 ads.banner(document.querySelector('#banner')!);
}
function start(m:Mode,n=1){
 mode=m;board=m==='classic'?createClassic(Date.now()):cloneBoard(m==='daily'?LEVELS[(new Date().getDate()+new Date().getMonth())%50]:LEVELS[n-1]);
 screen='game';seconds=board.time;score=0;combo=0;removed=0;renderGame();if(m!=='classic')startTimer();
}
function stopTimer(){if(timer)clearInterval(timer);timer=undefined;}
function startTimer(){stopTimer();timer=window.setInterval(()=>{if(screen!=='game'||mode==='classic')return;seconds--;const el=document.querySelector('#clock');if(el)el.textContent=String(Math.max(0,seconds));if(seconds<=0)gameOver();},1000);}
function renderGame(){
 if(!board)return;screen='game';const currentBoard=board;
 const cells=Array.from({length:currentBoard.rows*currentBoard.cols},(_,i)=>`<div class="grid-cell" style="--x:${i%currentBoard.cols};--y:${Math.floor(i/currentBoard.cols)}"></div>`).join('');
 const blocks=board.blocks.map(b=>`<button class="piece" data-piece="${b.id}" style="--bx:${b.x};--by:${b.y};--color:${COLORS[b.color]}" aria-label="Move block"><span class="piece-inner">${b.cells.map(c=>`<i style="--cx:${c.x};--cy:${c.y}"></i>`).join('')}</span></button>`).join('');
 const gates=board.gates.map(g=>`<div class="gate gate-${g.side}" style="--color:${COLORS[g.color]};--slot:${g.slot}"><i></i></div>`).join('');
 shell(`<div class="game-head"><button class="back" data-action="pause">Ⅱ</button><div class="game-title"><div class="eyebrow">${mode.toUpperCase()} MODE</div><b>${board.title}</b></div><div class="timer-box"><small>${mode==='classic'?'SCORE':'TIME LEFT'}</small><b id="clock">${mode==='classic'?score:seconds}</b></div></div><div class="game-tip">${t('Slide a block to a matching color gate.','Geser blok ke gerbang dengan warna yang sama.')}</div><div class="board-wrap"><div class="board" style="--cols:${board.cols};--rows:${board.rows}">${cells}${gates}${blocks}</div></div><div class="game-status"><span>BLOCKS LEFT <b id="left">${board.blocks.length}</b></span><span>COMBO <b id="combo">${combo}×</b></span></div><div class="booster-row"><button data-boost="hint"><b>✧</b><span>Hint</span><small>50</small></button><button data-boost="freeze"><b>❄</b><span>Freeze</span><small>90</small></button><button data-boost="hammer"><b>⌁</b><span>Hammer</span><small>100</small></button><button data-boost="vacuum"><b>◉</b><span>Vacuum</span><small>150</small></button><button data-boost="magnet"><b>⌖</b><span>Magnet</span><small>120</small></button></div><div class="game-actions">${button('Exit to menu','ghost','pause')}${button('Restart','secondary','restart')}</div>`);
 document.querySelectorAll<HTMLButtonElement>('.piece').forEach(el=>el.addEventListener('pointerdown',e=>pointerStart(e,Number(el.dataset.piece))));
}
function pointerStart(e:PointerEvent,id:number){
 if(!board)return;const startX=e.clientX,startY=e.clientY;const el=e.currentTarget as HTMLElement;el.setPointerCapture(e.pointerId);
 const move=(ev:PointerEvent)=>{if(!board)return;const dx=ev.clientX-startX,dy=ev.clientY-startY;if(Math.max(Math.abs(dx),Math.abs(dy))<22)return;const b=board.blocks.find(x=>x.id===id);if(!b)return;const cell=document.querySelector('.board')!.getBoundingClientRect().width/board.cols;const sx=Math.round(dx/cell),sy=Math.round(dy/cell);if(Math.abs(sx)>=Math.abs(sy)){b.x+=sx;b.x=Math.max(0,Math.min(board!.cols-1-Math.max(...b.cells.map(c=>c.x)),b.x));}else{b.y+=sy;b.y=Math.max(0,Math.min(board!.rows-1-Math.max(...b.cells.map(c=>c.y)),b.y));}renderGame();el.removeEventListener('pointermove',move);};
 const end=()=>{el.removeEventListener('pointermove',move);el.removeEventListener('pointerup',end);el.removeEventListener('pointercancel',end);attemptExit(id);};
 el.addEventListener('pointermove',move);el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);
}
function attemptExit(id:number){
 if(!board)return;const before=board.blocks.length;const b=board.blocks.find(x=>x.id===id);if(!b)return;
 const match=board.gates.some(g=>g.color===b.color&&g.size>=b.cells.length&&((g.side==='left'&&b.x===0)||(g.side==='right'&&b.x+Math.max(...b.cells.map(c=>c.x))+1===board!.cols)||(g.side==='top'&&b.y===0)||(g.side==='bottom'&&b.y+Math.max(...b.cells.map(c=>c.y))+1===board!.rows)));
 if(match){const ok=slideToExit(board,id);if(ok){removed++;combo++;score+=b.cells.length*100+combo*40;const gate=board.gates.find(g=>g.color===b.color&&g.size>=b.cells.length);if(gate)board.gates=board.gates.filter(g=>g!==gate);toast(`+${b.cells.length*100+combo*40} points`);}}
 else combo=0;
 if(board.blocks.length!==before){if(mode==='classic'){data.mostBlocks=Math.max(data.mostBlocks,removed);data.bestCombo=Math.max(data.bestCombo,combo);}renderGame();if(!board.blocks.length)win();}else renderGame();
}
function win(){
 stopTimer();if(mode==='classic'){const bonus=score>data.highScore?50:0;if(score>data.highScore){data.highScore=score;coin(20+Math.min(80,Math.floor(score/1000)));}data.classicGames++;persist();modal('Board cleared!',`Score ${score.toLocaleString()} · ${removed} blocks cleared`,button('Run again','primary','classic')+button('Home','secondary','home'));return;}
 const stars=seconds>board!.time*.55?3:seconds>board!.time*.25?2:1;const n=mode==='daily'?0:Number(board!.title.match(/\d+/)?.[0]||1);
 if(n){data.stars[n]=Math.max(data.stars[n]||0,stars);data.level=Math.max(data.level,n+1);}
 data.totalClears++;const reward=10+stars*10+Math.max(0,Math.floor(seconds/5));coin(reward);persist();
 modal('Level cleared!',`<div class="big-stars">${'★'.repeat(stars)}<span>${'☆'.repeat(3-stars)}</span></div><p>You earned <b>+${reward} coins</b></p>`,button('Next level','primary','next')+button('Level map','secondary','levels'));
}
function gameOver(){stopTimer();modal('Time is up!',`You still have ${board?.blocks.length||0} blocks on the board.`,button('Watch ad · revive','primary','revive')+button('Try again','secondary','restart')+button('Home','ghost','home'));}
function modal(title:string,body:string,actions:string){const el=document.createElement('div');el.className='modal-backdrop';el.innerHTML=`<div class="modal"><div class="modal-spark">✦</div><h2>${title}</h2><div class="modal-body">${body}</div><div class="modal-actions">${actions}</div></div>`;document.body.append(el);el.querySelectorAll<HTMLButtonElement>('[data-action]').forEach(b=>b.addEventListener('click',()=>{el.remove();handle(b.dataset.action||'');}));}
function toast(msg:string){const el=document.createElement('div');el.className='toast';el.textContent=msg;document.body.append(el);setTimeout(()=>el.remove(),1300);}
function shop(){screen='shop';shell(`<div class="page-head"><button class="back" data-action="home">←</button><div><div class="eyebrow">POWER UP</div><h2>Little helpers</h2><p>Spend coins. Make clever moves.</p></div></div><div class="shop-tabs"><b>BOOSTERS</b><span>SPECIAL</span></div><div class="shop-list">${[['Freeze Time','Pause the clock for 10 seconds','❄',90,'freeze'],['Hammer','Remove one selected block','⌁',100,'hammer'],['Color Vacuum','Clear one color group','◉',150,'vacuum'],['Magnet','Highlight the best matching exit','⌖',120,'magnet'],['Hint','Reveal a useful move','✧',50,'hint'],['Remove Ads','Turn off standard ad placements','◇',2800,'remove']].map(([a,b,c,d,e])=>`<div class="shop-item"><span class="shop-icon">${c}</span><div><b>${a}</b><small>${b}</small></div><button data-buy="${e}" class="buy">${d} ✦</button></div>`).join('')}<div class="starter"><div><div class="eyebrow">LIMITED OFFER · DEMO IAP</div><b>Starter Pack</b><p>1,000 coins + a booster bundle</p></div><button data-buy="starter">GET PACK</button></div></div>`);}
function stats(){screen='stats';shell(`<div class="page-head"><button class="back" data-action="home">←</button><div><div class="eyebrow">PLAYER PROFILE</div><h2>Your journey</h2><p>Every move adds up.</p></div></div><div class="profile-card"><div class="avatar">B</div><div><b>Block Explorer</b><small>Level ${Math.min(50,data.level)} · Puzzle enthusiast</small></div></div><div class="stats-grid">${[['High score',data.highScore.toLocaleString()],['Best combo',`${data.bestCombo}×`],['Blocks cleared',data.mostBlocks],['Levels cleared',data.totalClears],['Classic runs',data.classicGames],['Coins',data.coins]].map(([a,b])=>`<div class="stat-card"><small>${a}</small><b>${b}</b></div>`).join('')}</div>`);}
function settings(){screen='settings';shell(`<div class="page-head"><button class="back" data-action="home">←</button><div><div class="eyebrow">PREFERENCES</div><h2>Settings</h2><p>Your game, your vibe.</p></div></div><div class="settings-list">${[['Music','music'],['Sound effects','sound'],['Haptic feedback','haptic']].map(([a,b])=>`<div class="setting"><b>${a}</b><button class="toggle ${data[b as keyof SaveData]?'on':''}" data-toggle="${b}"><i></i></button></div>`).join('')}<div class="setting"><b>Language</b><button class="language" data-action="language">${data.language==='en'?'English':'Bahasa Indonesia'} ↔</button></div><div class="setting"><b>Reset progress</b><button class="language danger" data-action="reset">Reset</button></div></div>`);}
function daily(){screen='daily';shell(`<div class="page-head"><button class="back" data-action="home">←</button><div><div class="eyebrow">A FRESH PUZZLE EVERY DAY</div><h2>Daily challenge</h2><p>One board. One daily streak.</p></div></div><div class="daily-card"><div class="daily-date">${new Date().toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'})}</div><div class="daily-glyph">✦</div><h3>Today's color mix</h3><p>Clear the daily board and collect a coin bonus.</p>${button('Play daily puzzle','primary','playdaily')}<small>Reward: 50–80 coins</small></div>`);}
function claim(){if(data.dailyClaim===today()){toast('Daily reward already collected');return;}data.dailyStreak=data.lastLogin===new Date(Date.now()-86400000).toISOString().slice(0,10)?data.dailyStreak+1:1;data.lastLogin=today();data.dailyClaim=today();const amount=Math.min(100,50+data.dailyStreak*5);coin(amount);toast(`+${amount} coins · Day ${data.dailyStreak}`);}
function boost(name:string){
 const cost:Record<string,number>={hint:50,freeze:90,hammer:100,vacuum:150,magnet:120};
 if(name==='freeze'&&mode!=='classic'){if(data.coins<90)return toast('Not enough coins');coin(-90);seconds+=10;toast('Time +10 seconds');return;}
 if(name==='hint'||name==='magnet'){if(data.coins<(name==='hint'?50:120))return toast('Not enough coins');coin(-(name==='hint'?50:120));const b=board?.blocks[0];if(b)toast(`Try the ${['left','right','top','bottom'][b.id%4]} side`);return;}
 if(name==='hammer'||name==='vacuum'){if(!board||!board.blocks.length)return;if(data.coins<cost[name])return toast('Not enough coins');coin(-cost[name]);const b=board.blocks[0];board.blocks.shift();removed++;score+=b.cells.length*100;renderGame();toast('Block cleared!');if(!board.blocks.length)win();}
}
function handle(action:string){
 if(action==='home')home();else if(action==='levels')levels();else if(action==='classic')start('classic');else if(action==='daily')daily();else if(action==='playdaily')start('daily');else if(action==='shop')shop();else if(action==='stats')stats();else if(action==='settings')settings();else if(action==='claim')claim();else if(action==='pause'){stopTimer();modal('Take a breather', 'Your progress on this board will be lost if you leave.',button('Resume','primary','resume')+button('Home','secondary','home'));}else if(action==='resume'){if(mode!=='classic')startTimer();}else if(action==='restart')start(mode,Number(board?.title.match(/\d+/)?.[0]||1));else if(action==='next')start('adventure',Math.min(50,data.level));else if(action==='revive'){ads.rewarded('Revive').then(ok=>{if(ok){seconds=25;startTimer();renderGame();}});}else if(action==='language'){data.language=data.language==='en'?'id':'en';persist();settings();}else if(action==='reset'){data={...load(),level:1,stars:{},highScore:0,totalClears:0,coins:400};persist();home();}
}
function wire(){
 app.querySelectorAll<HTMLElement>('[data-action]').forEach(el=>el.addEventListener('click',()=>handle(el.dataset.action||'')));
 app.querySelectorAll<HTMLElement>('[data-level]').forEach(el=>el.addEventListener('click',()=>start('adventure',Number(el.dataset.level))));
 app.querySelectorAll<HTMLElement>('[data-boost]').forEach(el=>el.addEventListener('click',()=>boost(el.dataset.boost||'')));
 app.querySelectorAll<HTMLElement>('[data-buy]').forEach(el=>el.addEventListener('click',()=>{const id=el.dataset.buy||'';if(id==='remove'){if(data.coins<2800)return toast('Not enough coins');coin(-2800);data.removeAds=true;toast('Ads removed in this demo');return;}if(id==='starter'){toast('Demo IAP · connect store billing');return;}boost(id);}));
 app.querySelectorAll<HTMLElement>('[data-toggle]').forEach(el=>el.addEventListener('click',()=>{const k=el.dataset.toggle as 'music'|'sound'|'haptic';data[k]=!data[k];persist();settings();}));
}
home();
