export const challengeComplete=(progress:number,target:number)=>target>0 && progress>=target

export function secondCountry(c:{country:string;second?:string}){
  return c.second && c.second!==c.country ? c.second : undefined
}

type Campaign={level:"U21"|"Senior"; country?:string;games:{minutes:number}[]}
// Campaigns are newest first. An unused call-up is not an appearance.
export function youthTeam(campaigns:Campaign[],home:string){
  const latest=campaigns.find(c=>c.games.some(g=>g.minutes>0))
  return latest?.level==="U21" ? latest.country||home : undefined
}
