import type {Point} from './data';
import type {State} from './sim';

const SVG_NS='http://www.w3.org/2000/svg';

export function selectedMoveRoute(state:State,selection:string){
 if(state.winner)return null;
 const hero=state.heroes.find(h=>h.id===selection&&h.team==='blue'&&h.hp>0);
 return hero?.order&&hero.path.length?hero:null;
}

export function routeOverlay(canvas:HTMLCanvasElement){
 const svg=document.createElementNS(SVG_NS,'svg');
 const shadow=document.createElementNS(SVG_NS,'polyline');
 const line=document.createElementNS(SVG_NS,'polyline');
 const end=document.createElementNS(SVG_NS,'circle');
 svg.classList.add('move-route');
 svg.setAttribute('aria-hidden','true');
 shadow.classList.add('move-route-shadow');
 end.setAttribute('r','6');
 svg.append(shadow,line,end);
 canvas.after(svg);
 let visible=false,lastPoints='',lastSize='';
 return {
  paint(origin:Point|null,route:readonly Point[],width:number,height:number,project:(p:Point)=>Point){
   const show=origin!==null&&route.length>0;
   if(show!==visible){visible=show;svg.classList.toggle('visible',show);}
   if(!show||!origin)return;
   const size=`0 0 ${width} ${height}`;
   if(size!==lastSize){lastSize=size;svg.setAttribute('viewBox',size);}
   const points=[origin,...route].map(project);
   const coords=points.map(p=>`${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
   if(lastPoints===coords)return;
   lastPoints=coords;
   shadow.setAttribute('points',coords);
   line.setAttribute('points',coords);
   const target=points[points.length-1];
   end.setAttribute('cx',target.x.toFixed(1));
   end.setAttribute('cy',target.y.toFixed(1));
  },
 };
}
