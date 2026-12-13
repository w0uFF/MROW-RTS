import {CENTER,TICK,type Point,type Team} from './data';
import {distance} from './path';

export const CONVOY={radius:2.6,start:8,length:16,speed:.7} as const;
export type Convoy={attacker:Team;travel:number;status:'Waiting for escort'|'Escorting'|'Blocked'|'Contested'|'Delivered'|'Stopped'};
type Unit={team:Team;p:Point;hp:number};

export function cartPoint(convoy:Convoy):Point{
 const x=CONVOY.start+convoy.travel;
 return {x:convoy.attacker==='blue'?x:CENTER.x*2-x,y:CENTER.y};
}

export function advanceConvoy(current:Convoy,heroes:readonly Unit[],remaining:number){
 const defender:Team=current.attacker==='blue'?'red':'blue';
 const point=cartPoint(current);
 const near=(team:Team)=>heroes.some(h=>h.hp>0&&h.team===team&&distance(h.p,point)<=CONVOY.radius);
 const escort=near(current.attacker), contest=near(defender);
 const travel=escort&&!contest?Math.min(CONVOY.length,current.travel+CONVOY.speed*TICK):current.travel;
 const delivered=travel>=CONVOY.length;
 const stopped=remaining<1e-8||!heroes.some(h=>h.hp>0&&h.team===current.attacker);
 const status:Convoy['status']=delivered?'Delivered':stopped?'Stopped':contest?(escort?'Contested':'Blocked'):escort?'Escorting':'Waiting for escort';
 return {convoy:{...current,travel,status},winner:delivered?current.attacker:stopped?defender:null};
}
