import {describe,it,expect} from 'vitest';
import {bot} from '../src/bot';
import {CENTER,GOAL,KITS} from '../src/data';
import {route,sight,distance} from '../src/path';
import {fresh,step,type Command,type Scenario} from '../src/sim';
import {selectedMoveRoute} from '../src/route-overlay';

describe('captain simulation',()=>{
 it('starts identical rematches with mirrored three-role teams',()=>{
  const a=fresh('hold');
  expect(a).toEqual(fresh('hold'));
  expect(a.heroes.filter(h=>h.team==='blue').map(h=>h.kit)).toEqual(a.heroes.filter(h=>h.team==='red').map(h=>h.kit));
  expect(fresh('flank')).not.toEqual(a);
 });
 it('routes around cover and blocks shots through walls',()=>{
  const a={x:11.5,y:5.5},b={x:21.5,y:5.5};
  expect(sight(a,b)).toBe(false);
  const p=route(a,b);
  expect(p.length).toBeGreaterThan(1);
  expect(p.at(-1)).toEqual(b);
  expect(p.every((point,i)=>sight(i?p[i-1]:a,point))).toBe(true);
 });
 it('applies fire simultaneously and blocks it through cover',()=>{
  const a=fresh('hold');
  a.heroes.forEach(h=>h.hp=0);
  const [blue,red]=[a.heroes[1],a.heroes[4]];
  blue.hp=red.hp=1;blue.p=blue.anchor={x:11.5,y:5.5};red.p=red.anchor={x:18.5,y:5.5};
  const covered=step(a,[]).state;
  expect(covered.heroes[1].hp).toBe(1);
  expect(covered.heroes[4].hp).toBe(1);
  blue.p=blue.anchor={x:12.5,y:10.5};red.p=red.anchor={x:14.5,y:10.5};
  const open=step(a,[]).state;
  expect(open.heroes[1].hp).toBe(0);
  expect(open.heroes[4].hp).toBe(0);
  expect(open.winner).toBe('draw');
  expect(a.heroes[1].hp).toBe(1);
 });
 it('keeps individual repositioning free and lets a team call override it',()=>{
  let s=fresh('hold');
  const h=s.heroes[1],target={x:9.5,y:5.5};
  s=step(s,[{team:'blue',kind:'move',id:h.id,point:target}]).state;
  expect(s.squads.blue.energy).toBeGreaterThan(5);
  expect(s.heroes[1].order).toEqual(target);
  expect(distance(s.heroes[1].p,target)).toBeLessThan(distance(h.p,target));
  s=step(s,[{team:'blue',kind:'stance',value:'Retreat'}]).state;
  expect(s.heroes[1].order).toBeNull();
  expect(s.squads.blue.stance).toBe('Retreat');
 });
 it('spends energy on a valid ability and rejects a repeat during cooldown',()=>{
  const a=fresh('hold');
  a.heroes[0].hp=90;
  const heal:Command={team:'blue',kind:'skill',id:'blue2'};
  const first=step(a,[heal]);
  expect(first.events.some(e=>e.text.includes('Surge'))).toBe(true);
  expect(first.state.heroes[0].hp).toBeGreaterThan(170);
  expect(first.state.squads.blue.energy).toBeLessThan(3.1);
  const repeat=step(first.state,[heal]);
  expect(repeat.events.some(e=>e.text.includes('Surge'))).toBe(false);
  expect(repeat.state.heroes[2].cool).toBeLessThan(KITS.Mender.cooldown);
 });
 it('scores only uncontested objective time and stops on a win',()=>{
  const s=fresh('hold');
  s.heroes[0].p=s.heroes[0].anchor={...CENTER};
  s.heroes[3].p=s.heroes[3].anchor={...CENTER};
  const tied=step(s,[]).state;
  expect(tied.zone).toBe('contested');
  expect(tied.squads.blue.points).toBe(0);
  s.heroes[3].p=s.heroes[3].anchor={x:24,y:12};
  s.squads.blue.points=GOAL.points-.05;
  const win=step(s,[]).state;
  expect(win.winner).toBe('blue');
  expect(step(win,[]).state).toBe(win);
 });
 it('replays the same player and bot commands deterministically',()=>{
  function run(scenario:Scenario){
   let s=fresh(scenario);
   const commands:Command[]=[];
   while(s.tick<800&&!s.winner){
    const c=bot(s);
    if(s.tick===0)c.push({team:'blue',kind:'stance',value:'Push'});
    commands.push(...c);
    s=step(s,c).state;
   }
   expect(s.winner).not.toBeNull();
   return {s,commands};
  }
  expect(run('flank')).toEqual(run('flank'));
  expect(run('hold').commands).not.toEqual(run('flank').commands);
 });
});

describe('move route feedback',()=>{
 it('exposes the actual remaining detour only for a living selected ally with a manual order',()=>{
  const initial=fresh('hold');
  const start={x:11.5,y:5.5},goal={x:21.5,y:5.5};
  initial.heroes[0].p=initial.heroes[0].anchor=start;
  const moving=step(initial,[{team:'blue',kind:'move',id:'blue0',point:goal}]).state;
  expect(selectedMoveRoute(moving,'blue0')?.path).toEqual(route(start,goal));
  expect(selectedMoveRoute(moving,'blue0')?.path.length).toBeGreaterThan(1);
  expect(selectedMoveRoute(moving,'blue1')).toBeNull();
  expect(selectedMoveRoute({...moving,winner:'red'},'blue0')).toBeNull();
  moving.heroes[0].hp=0;
  expect(selectedMoveRoute(moving,'blue0')).toBeNull();
 });
});
