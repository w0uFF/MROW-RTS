import { W,H,WALLS,type Point } from './data';
export const distance = (a:Point,b:Point) => Math.hypot(a.x-b.x,a.y-b.y);
export const walkable = (x:number,y:number) => x>=0 && y>=0 && x<W && y<H &&
  !WALLS.some(w=>x>=w.x && x<w.x+w.w && y>=w.y && y<w.y+w.h);
export function sight(a:Point,b:Point) {
  const count=Math.ceil(distance(a,b)*5);
  for(let i=1;i<=count;i++) {
    const t=i/count;
    if(!walkable(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t)) return false;
  }
  return true;
}
export function closestCell(p:Point):Point {
  const x = Math.max(0,Math.min(W-1,Math.floor(p.x)));
  const y = Math.max(0,Math.min(H-1,Math.floor(p.y)));
  if(walkable(x,y)) return {x:x+.5,y:y+.5};
  for(let k=1;k<7;k++)for(let j=y-k;j<=y+k;j++)for(let i=x-k;i<=x+k;i++){
    if(Math.abs(x-i)+Math.abs(y-j)===k && walkable(i,j))return {x:i+.5,y:j+.5};
  }
  return {x:3.5,y:10.5};
}
export function route(a:Point,b:Point):Point[] {
  const goal=closestCell(b);
  if(sight(a,goal))return [goal];
  const cell=(x:number,y:number)=>y*W+x;
  const start=cell(Math.floor(a.x),Math.floor(a.y));
  const stop=cell(Math.floor(goal.x),Math.floor(goal.y));
  const came=new Map([[start,-1]]),queue=[start];
  for(let i=0;i<queue.length;i++){
    const c=queue[i];
    if(c===stop){
      const path:Point[]=[];
      for(let n=stop;n!==start;n=came.get(n)!) path.unshift({x:n%W+.5,y:Math.floor(n/W)+.5});
      path.unshift(a);
      const short:Point[]=[];
      for(let j=0;j<path.length-1;) {
        let k=path.length-1;
        while(k>j+1&&!sight(path[j],path[k]))k--;
        short.push(path[k]);j=k;
      }
      return short;
    }
    const x=c%W,y=Math.floor(c/W);
    for(const [nx,ny] of [[x+1,y],[x,y+1],[x-1,y],[x,y-1]]){
      const n=cell(nx,ny);
      if(walkable(nx,ny)&&!came.has(n)){came.set(n,c);queue.push(n);}
    }
  }
  return [];
}
