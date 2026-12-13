import * as T from 'three';
import {CENTER,GOAL,H,KITS,W,WALLS,type Point} from './data';
import {type Event,type Hero,type State} from './sim';
import {routeOverlay,selectedMoveRoute} from './route-overlay';
import {cartPoint,CONVOY} from './convoy';
import {PULSE} from './ultimate';
type Visual={group:T.Group; ring:T.Mesh<T.RingGeometry,T.MeshBasicMaterial>; hp:T.Mesh<T.PlaneGeometry,T.MeshBasicMaterial>;p:Point};
export function arena(canvas:HTMLCanvasElement) {
 const renderer=new T.WebGLRenderer({canvas,antialias:true});
 const pixelBudget=1_000_000;
 renderer.setClearColor(0x121c25);
 const scene=new T.Scene();
 scene.add(new T.HemisphereLight(0xe4f7ff,0x405464,2.1));
 const sunlight=new T.DirectionalLight(0xffefd9,2.1);sunlight.position.set(-6,13,7);scene.add(sunlight);
 const camera=new T.OrthographicCamera(-18,18,11,-11,.1,120);
 camera.position.set(W/2,29,H/2+19);camera.lookAt(W/2,0,H/2);
 const mat=(color:number)=>new T.MeshStandardMaterial({color,roughness:.82});
 const plane=new T.Mesh(new T.PlaneGeometry(W,H),mat(0x293d4b));plane.rotation.x=-Math.PI/2;plane.position.set(W/2,-.01,H/2);scene.add(plane);
 const grid=new T.GridHelper(W,W,0x6a8391,0x425968);grid.scale.z=H/W;grid.position.set(W/2,.01,H/2);scene.add(grid);
 function slab(x:number,y:number,w:number,h:number,level:number,color:number){
  const block=new T.Mesh(new T.BoxGeometry(w,level,h),mat(color));block.position.set(x+w/2,level/2,y+h/2);scene.add(block);
 }
 for(const wall of WALLS){slab(wall.x,wall.y,wall.w,wall.h,1.6,0x52667c);slab(wall.x+.13,wall.y+.13,wall.w-.26,wall.h-.26,1.65,0x698192);}
 for(const [x,y,w,h,color] of [[.35,6.6,3.8,6.8,0x33536d],[W-4.15,6.6,3.8,6.8,0x61463f],[8.8,.4,14.4,1.1,0x3e555d],[8.8,18.5,14.4,1.1,0x3e555d]])slab(x,y,w,h,.025,color);
 const ringMat=new T.MeshBasicMaterial({color:0xe9bb6d,side:T.DoubleSide});
 const zone=new T.Mesh(new T.RingGeometry(GOAL.radius-.11,GOAL.radius,64),ringMat);zone.rotation.x=-Math.PI/2;zone.position.set(CENTER.x,.037,CENTER.y);scene.add(zone);
 const plate=new T.Mesh(new T.CircleGeometry(GOAL.radius-.13,64),new T.MeshBasicMaterial({color:0xaf9667,transparent:true,opacity:.13}));
 plate.rotation.x=-Math.PI/2;plate.position.set(CENTER.x,.025,CENTER.y);scene.add(plate);
 const cart=new T.Group();
 const cargo=new T.Mesh(new T.BoxGeometry(1.45,.82,.95),mat(0xe4ac53));
 cargo.position.y=.54;cart.add(cargo);
 const escortRing=new T.Mesh(new T.RingGeometry(CONVOY.radius-.12,CONVOY.radius,64),ringMat);
 escortRing.rotation.x=-Math.PI/2;escortRing.position.y=.055;cart.add(escortRing);scene.add(cart);
 const railMaterial=new T.MeshBasicMaterial({color:0x8e774d});
 const rail=new T.Mesh(new T.PlaneGeometry(CONVOY.length,.16),railMaterial);
 rail.rotation.x=-Math.PI/2;rail.position.set(CENTER.x,.036,CENTER.y);scene.add(rail);
 const ends=[CONVOY.start,CONVOY.start+CONVOY.length].map(x=>{
  const bar=new T.Mesh(new T.PlaneGeometry(.18,3.8),railMaterial);
  bar.rotation.x=-Math.PI/2;bar.position.set(x,.04,CENTER.y);scene.add(bar);return bar;
 });
 const threatGeometry=new T.RingGeometry(PULSE.radius-.16,PULSE.radius,64);
 const threats=(['blue','red'] as const).map(team=>{
  const ring=new T.Mesh(threatGeometry,new T.MeshBasicMaterial({color:team==='blue'?0x9fe5f4:0xff866d,side:T.DoubleSide}));
  ring.rotation.x=-Math.PI/2;ring.visible=false;scene.add(ring);return {team,ring};
 });
 const visuals=new Map<string,Visual>(),clock=()=>performance.now();
 const traces:{line:T.Line;time:number}[]=[];
 const orders=routeOverlay(canvas);
 const projected=new T.Vector3();
 function project(point:Point):Point{
  projected.set(point.x,0,point.y).project(camera);
  return {x:(projected.x+1)*sizeX/2,y:(1-projected.y)*sizeY/2};
 }
 const ray=new T.Raycaster(),ground=new T.Plane(new T.Vector3(0,1,0),0),pick=new T.Vector3();
 let sizeX=0,sizeY=0,pixelRatio=0,lastPaint=clock();
 function resize(){
  const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight);
  const ratioLimit=Math.min(window.devicePixelRatio,1.5,Math.sqrt(pixelBudget/(w*h)));
  if(w===sizeX&&h===sizeY&&ratioLimit===pixelRatio)return;
  sizeX=w;sizeY=h;
  if(ratioLimit!==pixelRatio){renderer.setPixelRatio(ratioLimit);pixelRatio=ratioLimit;}
  renderer.setSize(w,h,false);
  const ratio=w/h,hhalf=Math.max(9.25,17.6/ratio);
  Object.assign(camera,{top:hhalf,bottom:-hhalf,left:-hhalf*ratio,right:hhalf*ratio});camera.updateProjectionMatrix();camera.updateMatrixWorld();
 }
 function make(h:Hero):Visual {
  const group=new T.Group();
  const tank=h.kit==='Bulwark',support=h.kit==='Mender';
  const geometry=tank?new T.BoxGeometry(.8,1.06,.7):support?new T.SphereGeometry(.48,12,8):new T.CapsuleGeometry(.29,.62,5,12);
  const body=new T.Mesh(geometry,mat(KITS[h.kit].color));body.position.y=.69;group.add(body);
  const collar=new T.Mesh(new T.CylinderGeometry(.34,.32,.13,20),mat(h.team==='blue'?0x3dbafb:0xd96152));collar.position.y=.45;group.add(collar);
  const ring=new T.Mesh(new T.RingGeometry(.54,.65,36),new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide}));
  ring.rotation.x=-Math.PI/2;ring.position.y=.05;group.add(ring);
  const bg=new T.Mesh(new T.PlaneGeometry(1.37,.13),new T.MeshBasicMaterial({color:0x142331,depthTest:false}));
  bg.position.y=1.55;bg.quaternion.copy(camera.quaternion);bg.renderOrder=2;
  const hp=new T.Mesh(new T.PlaneGeometry(1.28,.071),new T.MeshBasicMaterial({color:h.team==='blue'?0x94ecff:0xff9a86,depthTest:false}));
  hp.position.y=1.55;hp.quaternion.copy(camera.quaternion);hp.renderOrder=3;group.add(bg,hp);
  scene.add(group);
  return {group,ring,hp,p:{...h.p}};
 }
 function events(batch:Event[]){
  for(const e of batch)if(e.from&&e.to&&e.fx){
   if(traces.length>=36)break;
   const color=e.fx==='heal'?0x84fea7:e.fx==='ward'?0x9bdfff:e.fx==='burst'?0xffd17c:e.team==='blue'?0x95d7fe:0xfe927f;
   const geometry=new T.BufferGeometry().setFromPoints([new T.Vector3(e.from.x,.8,e.from.y),new T.Vector3(e.to.x,.7,e.to.y)]);
   const line=new T.Line(geometry,new T.LineBasicMaterial({color,transparent:true,opacity:.82}));
   scene.add(line);traces.push({line,time:clock()});
  }
 }
 function paint(state:State,selection:string){
  resize();
  const now=clock(),blend=1-Math.exp(-Math.max(0,now-lastPaint)/26);
  lastPaint=now;
  for(const h of state.heroes){
   const v=visuals.get(h.id)??make(h);visuals.set(h.id,v);
   if(distanceSquared(v.p,h.p)>12)v.p={...h.p};else {v.p.x+=(h.p.x-v.p.x)*blend;v.p.y+=(h.p.y-v.p.y)*blend;}
   v.group.position.set(v.p.x,0,v.p.y);v.group.visible=h.hp>0;
   v.ring.material.color.setHex(h.id===selection?0xffdc86:h.ward>0?0xd4f4ff:state.squads.blue.focus===h.id?0xf9ac6a:h.team==='blue'?0x4ab7f7:0xf07f6d);
   v.hp.scale.x=Math.max(.02,h.hp/KITS[h.kit].hp);
  }
  cart.visible=rail.visible=!!state.convoy;
  for(const end of ends)end.visible=!!state.convoy;
  zone.visible=plate.visible=!state.convoy;
  if(state.convoy){
   const p=cartPoint(state.convoy);cart.position.set(p.x,0,p.y);
   ringMat.color.setHex(state.convoy.status==='Contested'?0xff8e78:state.convoy.status==='Escorting'?0x9fe5f4:0xffdf8d);
  }else ringMat.color.setHex(state.zone==='blue'?0x7ed7ff:state.zone==='red'?0xff9e8d:state.zone==='contested'?0xffdf8d:0xc2a675);
  for(let i=traces.length-1;i>=0;i--){
   const tr=traces[i],ratio=(now-tr.time)/260;
   if(ratio>=1){scene.remove(tr.line);tr.line.geometry.dispose();(tr.line.material as T.Material).dispose();traces.splice(i,1);}
   else (tr.line.material as T.LineBasicMaterial).opacity=.78*(1-ratio);
  }
  for(const {team,ring} of threats){
   const pulse=state.ultimates?.blasts.find(b=>b.owner===team);
   ring.visible=!!pulse;
   if(pulse)ring.position.set(pulse.center.x,.085,pulse.center.y);
  }
  const ordered=selectedMoveRoute(state,selection);
  orders.paint(ordered?.p??null,ordered?.path??[],sizeX,sizeY,project);
  renderer.render(scene,camera);
 }
 return {paint,events,at(clientX:number,clientY:number):Point|null{
  resize();
  const rect=canvas.getBoundingClientRect();
  const coords=new T.Vector2((clientX-rect.x)*2/rect.width-1,1-(clientY-rect.y)*2/rect.height);
  ray.setFromCamera(coords,camera);
  return ray.ray.intersectPlane(ground,pick)?{x:pick.x,y:pick.z}:null;
 }};
}
const distanceSquared=(a:Point,b:Point)=>(a.x-b.x)**2+(a.y-b.y)**2;
