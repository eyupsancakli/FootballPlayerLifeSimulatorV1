import type {Slot} from "./engine.ts"

export const choicesEnabled767=true
export const trainingId767=1060
export type TrainingStory={
  version:1; id:1060; sent:number; answered:number; choice:0|1; club:number
  due:number; expires:number
} & ({status:"waiting"}|{status:"expired";day:number}|{status:"resolved";day:number;read:boolean})

export function enabled767(s:Slot){
  return choicesEnabled767 && !s.stories?.pause767
}

export function message767(s:Slot){
  const story=s.stories?.training767
  return enabled767(s)&&story?.status==="resolved"?story:undefined
}

// Club history matters even if the player later returns to the same team.
export function expire767(s:Slot):Slot{
  const t=s.stories,story=t?.training767
  if(!t||story?.status!=="waiting"||(!s.retired&&story.club===s.career?.active.id&&s.today<=story.expires))return s
  return {...s,stories:{...t,training767:{...story,status:"expired",day:s.today}}}
}

export function validTraining767(s:Slot){
  const t=s.stories,x=t?.training767
  if(t?.pause767!==undefined&&typeof t.pause767!=="boolean")return false
  if(x===undefined)return true
  const date=(n:number)=>Number.isSafeInteger(n)&&n>0&&n<=s.today
  if(!x||x.version!==1||x.id!==trainingId767||!Number.isSafeInteger(x.club)||!x.club||
    (x.choice!==0&&x.choice!==1)||!date(x.sent)||!date(x.answered)||x.answered<x.sent||x.answered>x.sent+5||
    x.due!==x.answered+84||x.expires!==x.due+42)return false
  if(x.status==="waiting")return !("day" in x)
  return date(x.day)&&x.day>=x.answered&&(x.status==="expired"||
    (x.status==="resolved"&&x.day>=x.due&&x.day<=x.expires&&typeof x.read==="boolean"))
}
