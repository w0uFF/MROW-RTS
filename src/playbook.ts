export type Cue<Kind extends string=string>={kind:Kind;actor:string;team:string};
export type Trigger<Kind extends string=string>={kind:Kind;actor?:string;team?:string};
export type PlanStep<Action>={actor:string;action:Action};
export type OrderPlan<Action,Kind extends string=string>={when:Trigger<Kind>;steps:readonly PlanStep<Action>[]};
export type PlanResult={status:'Fired'|'Blocked';completed:number;reason:string};

export function dispatchPlan<Action,Kind extends string>(
 plan:OrderPlan<Action,Kind>,
 cue:Cue<Kind>,
 perform:(step:PlanStep<Action>)=>string|null,
):PlanResult|null{
 const t=plan.when;
 if(t.kind!==cue.kind||t.team!==undefined&&t.team!==cue.team||t.actor!==undefined&&t.actor!==cue.actor)return null;
 for(let i=0;i<plan.steps.length;i++){
  const failure=perform(plan.steps[i]);
  if(failure!==null)return {status:'Blocked',completed:i,reason:failure};
 }
 return {status:'Fired',completed:plan.steps.length,reason:''};
}
