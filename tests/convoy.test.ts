import {describe,expect,it} from 'vitest';
import {advanceConvoy,cartPoint,CONVOY,type Convoy} from '../src/convoy';
import {bot} from '../src/bot';
import {fresh,step} from '../src/sim';

const convoy:Convoy={attacker:'blue',travel:0,status:'Waiting for escort'};
const blue={team:'blue' as const,p:cartPoint(convoy),hp:100};
const red={...blue,team:'red' as const};

describe('convoy',()=>{
 it('moves only under an uncontested live escort, without losing distance while blocked',()=>{
  const past={...convoy,travel:1};
  expect(advanceConvoy(past,[blue],60).convoy.travel).toBeGreaterThan(1);
  expect(advanceConvoy(past,[blue,red],60).convoy).toMatchObject({travel:1,status:'Contested'});
  expect(advanceConvoy(past,[{...blue,p:{x:1,y:1}},red],60).convoy).toMatchObject({travel:1,status:'Blocked'});
  expect(advanceConvoy(past,[blue,{...red,hp:0}],60).convoy.status).toBe('Escorting');
 });
 it('awards delivery to attackers and expiration or attacker wipe to defenders',()=>{
  const almost={...convoy,travel:CONVOY.length-.01};
  expect(advanceConvoy(almost,[{...blue,p:cartPoint(almost)}],1).winner).toBe('blue');
  expect(advanceConvoy(convoy,[blue,red],0).winner).toBe('red');
  expect(advanceConvoy(convoy,[{...blue,hp:0},red],60).winner).toBe('red');
  expect(advanceConvoy(convoy,[blue,{...red,hp:0}],60).winner).toBeNull();
 });
 it('reverses the route for the red attack and supports the bot on either side',()=>{
  const attack=fresh('escort'),defend=fresh('intercept');
  expect(cartPoint(attack.convoy!).x+cartPoint(defend.convoy!).x).toBe(CONVOY.start*2+CONVOY.length);
  expect(defend.convoy!.attacker).toBe('red');
  for(const initial of [attack,defend]){
   let s=initial;
   for(let i=0;i<80;i++)s=step(s,bot(s)).state;
   expect(s.squads.red.stance).toBe('Push');
   if(initial===defend)expect(s.convoy!.travel).toBeGreaterThan(0);
  }
  expect(fresh('hold').convoy).toBeNull();
 });
});
