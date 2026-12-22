import type { Board, Block, Cell, Gate } from './types';
export const COLORS = ['#ff647c','#ffb84d','#58d6c7','#7f8cff','#c18bff','#e6d75b'];
export const cloneBoard = (b:Board):Board => JSON.parse(JSON.stringify(b)) as Board;
export function occupied(blocks:Block[], except=-1):Set<string> {
  const s=new Set<string>();
  blocks.forEach(b=>{if(b.id!==except)b.cells.forEach(c=>s.add(`${b.x+c.x},${b.y+c.y}`));});
  return s;
}
export function canMove(board:Board, block:Block, dx:number,dy:number):boolean {
  const used=occupied(board.blocks,block.id);
  return block.cells.every(c=>{
    const x=block.x+c.x+dx,y=block.y+c.y+dy;
    return x>=0&&y>=0&&x<board.cols&&y<board.rows&&!used.has(`${x},${y}`);
  });
}
export function moveBlock(board:Board,id:number,dx:number,dy:number):boolean {
  const b=board.blocks.find(x=>x.id===id); if(!b||(!dx&&!dy))return false;
  if(!canMove(board,b,dx,dy))return false;
  b.x+=dx;b.y+=dy;return true;
}
export function exitGate(board:Board,b:Block):Gate|undefined {
  const candidates=board.gates.filter(g=>g.color===b.color&&g.size>=b.cells.length);
  return candidates.find(g=>{
    if(g.side==='left')return b.x===0;
    if(g.side==='right')return b.x+Math.max(...b.cells.map(c=>c.x))+1===board.cols;
    if(g.side==='top')return b.y===0;
    return b.y+Math.max(...b.cells.map(c=>c.y))+1===board.rows;
  });
}
export function slideToExit(board:Board,id:number):boolean {
  const b=board.blocks.find(x=>x.id===id); if(!b)return false;
  const gate=exitGate(board,b); if(!gate)return false;
  const dx=gate.side==='left'?-1:gate.side==='right'?1:0;
  const dy=gate.side==='top'?-1:gate.side==='bottom'?1:0;
  let steps=0;
  while(steps++<12 && canMove(board,b,dx,dy)){b.x+=dx;b.y+=dy;}
  // The block leaves only when it reaches its matching edge and the path is clear.
  const atEdge=(gate.side==='left'&&b.x===0)||(gate.side==='right'&&b.x+Math.max(...b.cells.map(c=>c.x))+1===board.cols)||(gate.side==='top'&&b.y===0)||(gate.side==='bottom'&&b.y+Math.max(...b.cells.map(c=>c.y))+1===board.rows);
  if(atEdge){board.blocks=board.blocks.filter(x=>x.id!==id);return true;}
  return false;
}
export function createClassic(seed:number):Board {
  let s=seed>>>0; const rand=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};
  const cols=6,rows=6,blocks:Block[]=[];
  const shapes=[[[0,0]],[[0,0],[1,0]],[[0,0],[1,0],[0,1],[1,1]],[[0,0],[0,1],[1,1]],[[0,0],[1,0],[2,0]]];
  const cells=new Set<string>();
  for(let i=0;i<7;i++){
    let placed=false;
    for(let tries=0;tries<100&&!placed;tries++){
      const shape=shapes[Math.floor(rand()*shapes.length)],x=Math.floor(rand()*6),y=Math.floor(rand()*6);
      if(shape.every(([a,b])=>x+a<6&&y+b<6&&!cells.has(`${x+a},${y+b}`))){
        shape.forEach(([a,b])=>cells.add(`${x+a},${y+b}`));
        blocks.push({id:i,color:Math.floor(rand()*6),cells:shape.map(([a,b])=>({x:a,y:b})),x,y});placed=true;
      }
    }
  }
  const gates=blocks.map((b,i)=>({side:(['left','right','top','bottom'] as const)[i%4],color:b.color,size:b.cells.length,slot:i%6}));
  return {cols,rows,blocks,gates,time:0,title:'Classic Run'};
}
