// Report scores are player-club first even when the fixture is away.
export function outcome75(gf:number,ga:number,pens?:readonly number[]|null){
 const [a,b]=pens??[]
 const diff=gf===ga&&a!=null&&b!=null?a-b:gf-ga
 return diff>0?"Won":diff<0?"Lost":"Draw"
}
