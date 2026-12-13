export type Point = {x:number; y:number};
export type Team = 'blue'|'red';
export type Kit = 'Bulwark'|'Vesper'|'Mender';
export const TICK = 0.1;
export const W = 32, H = 20;
export const CENTER: Point = {x:16,y:10};
export const WALLS = [{x:13,y:4,w:6,h:3},{x:13,y:13,w:6,h:3}];
export const BASES = {blue:{x:3,y:10},red:{x:29,y:10}};
export const GOAL = {points:18,seconds:75,radius:3};
export const KITS = {
  Bulwark:{role:'Tank',hp:325,speed:2.7,range:4.7,damage:31,color:0x84a8ef,skill:'Ward',cost:3,cooldown:10},
  Vesper:{role:'Damage',hp:165,speed:3.3,range:7.6,damage:42,color:0xffae74,skill:'Burst',cost:3,cooldown:8},
  Mender:{role:'Support',hp:175,speed:3.1,range:6,damage:14,color:0x76deb0,skill:'Surge',cost:2,cooldown:8},
} as const;
export const FORM = [{x:1.55,y:0},{x:-0.8,y:1.7},{x:-1.7,y:-1.5}];
