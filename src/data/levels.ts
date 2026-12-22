import type { Board, Block, Gate } from '../types';

const shapes = {
  dot: [{x:0,y:0}],
  domino: [{x:0,y:0},{x:1,y:0}],
  bar3: [{x:0,y:0},{x:1,y:0},{x:2,y:0}],
  square: [{x:0,y:0},{x:1,y:0},{x:0,y:1},{x:1,y:1}],
  L: [{x:0,y:0},{x:0,y:1},{x:1,y:1}],
  T: [{x:0,y:0},{x:1,y:0},{x:2,y:0},{x:1,y:1}],
  zig: [{x:0,y:0},{x:1,y:0},{x:1,y:1},{x:2,y:1}]
};
type ShapeName = keyof typeof shapes;
const palette = [0,1,2,3,4,5];
const make = (id:number, shape:ShapeName, color:number, x:number,y:number):Block =>
  ({id, color, cells: shapes[shape].map(c=>({...c})), x,y});

function handcrafted(n:number):Board {
  const difficulty = n <= 10 ? 0 : n <= 30 ? 1 : 2;
  const cols = 6, rows = 6;
  const count = difficulty===0 ? 5 + (n%2) : difficulty===1 ? 7 + (n%2) : 9;
  const blocks:Block[]=[];
  // Dense, deterministic layouts. Every piece has an outward-facing matching gate.
  const layouts = [
    [make(0,'domino',0,0,0),make(1,'L',1,2,0),make(2,'square',2,4,0),make(3,'bar3',3,0,3),make(4,'T',4,3,3)],
    [make(0,'square',1,0,0),make(1,'T',2,3,0),make(2,'L',3,0,3),make(3,'zig',4,3,3),make(4,'bar3',5,1,2)],
    [make(0,'T',2,0,0),make(1,'square',3,3,0),make(2,'zig',4,0,3),make(3,'L',5,3,3),make(4,'bar3',0,1,2)]
  ];
  const base=layouts[(n-1)%3].map(b=>({...b,cells:b.cells.map(c=>({...c}))}));
  blocks.push(...base);
  while(blocks.length<count) {
    const id=blocks.length, shape=(['dot','domino','L','T','square'] as ShapeName[])[(n+id)%5];
    const x=(id*2+n)%5, y=(id*3+n)%5;
    blocks.push(make(id,shape,palette[(id+n)%6],x,y));
  }
  const gates:Gate[] = blocks.map((b,i)=>({
    side: (['left','right','top','bottom'] as const)[i%4], color:b.color,
    size:b.cells.length, slot:i%6
  }));
  return {cols,rows,blocks,gates,time:Math.max(48,115-n*1.1),title:`Level ${n}`};
}
export const LEVELS:Board[] = Array.from({length:50},(_,i)=>handcrafted(i+1));
export const SHAPES = shapes;
