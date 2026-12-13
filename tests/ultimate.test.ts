import {describe,expect,it} from 'vitest';
import {fresh,step,type Command,type State} from '../src/sim';
import {PULSE} from '../src/ultimate';

function setup(){
 const s=fresh('escort');
 for(const [index,x,y] of [[0,12,10],[1,11,11],[2,9,10],[3,28,10],[4,17,10],[5,26,10]]){
  const h=s.heroes[index];h.p=h.anchor={x,y};
 }
 return s;
}
const plan:Command={team:'blue',kind:'set-counter',id:'blue2'};
const enemy:Command={team:'red',kind:'cast-ultimate',id:'red1'};
function impact(s:State){for(let i=0;i<PULSE.windupTicks;i++)s=step(s,[]).state;return s;}

describe('observable conditional ultimate',()=>{
 it('arms without spending, answers the enemy cast once and mitigates the later hit',()=>{
  const ready=step(setup(),[plan]).state;
  expect(ready.ultimates?.counter.blue.status).toBe('Armed');
  expect(ready.ultimates?.spent).toEqual([]);
  const active=step(ready,[enemy]);
  expect(active.events.map(e=>e.text)).toContain('Vesper is casting Pulse');
  expect(active.state.ultimates?.counter.blue.status).toBe('Fired');
  expect(active.state.ultimates?.spent).toEqual(['red1','blue2']);
  const plain=step(step(setup(),[]).state,[enemy]).state;
  expect(impact(active.state).heroes[0].hp).toBeGreaterThan(impact(plain).heroes[0].hp+60);
  expect(step(active.state,[enemy]).state.ultimates?.blasts).toHaveLength(1);
 });
 it('reports the lane being out of reach without spending Shelter',()=>{
  const s=setup();s.heroes[2].p=s.heroes[2].anchor={x:2,y:4};
  const armed=step(s,[plan]).state;
  const result=step(armed,[enemy]).state;
  expect(result.ultimates?.counter.blue).toMatchObject({status:'Blocked',reason:'Threatened allies out of reach'});
  expect(result.ultimates?.spent).toEqual(['red1']);
 });
 it('lets the captain cancel the response and preserves original Domination rules',()=>{
  const armed=step(setup(),[plan]).state;
  const cancelled=step(armed,[{...plan,id:null},enemy]).state;
  expect(cancelled.ultimates?.counter.blue.status).toBe('Idle');
  expect(cancelled.ultimates?.spent).not.toContain('blue2');
  expect(step(fresh('hold'),[plan,enemy]).state.ultimates).toBeNull();
 });
});
