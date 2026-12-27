import type {Slot} from '@fpls/simulator'
type Game=Pick<Slot["reports"][number],"day"|"goals"|"assists"|"rating"|"detail">
export function stats7315(reports:Game[],year=0){
 const played=reports.filter(r=>(r.detail?r.detail.off>r.detail.on:r.rating>0)&&(!year||r.day>=Date.UTC(year,6,1)/86400000&&r.day<Date.UTC(year+1,6,1)/86400000))
 let goals=0,assists=0,ratings=0,rated=0,run=0,longest=0
 const best=[undefined,undefined,undefined] as (Game|undefined)[]
 for(const r of played){
   goals+=r.goals;assists+=r.assists
   if(r.rating>0){ratings+=r.rating;rated++}
   run=r.goals?run+1:0;longest=Math.max(longest,run)
   for(const [i,k] of (["goals","assists","rating"] as const).entries())if(r[k]>(best[i]?.[k]??0))best[i]=r
 }
 return {best,longest,values:[played.length,goals,assists,rated?ratings/rated:null,played.length?(goals+assists)/played.length:null]}
}
