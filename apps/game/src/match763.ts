// Display only. The event index is always the index in the original viewer stream.
export function matchScale(minutes: number[], extra = false) {
  return Math.max(extra ? 120 : 90, ...minutes.map(n => Math.floor(n)))
}
export function eventTime(minute: number, extra = false) {
  const whole = Math.floor(minute)
  const end = extra ? 120 : 90
  return (whole > end ? end + "+" + (whole - end) : String(whole)) + "′"
}
export function lanes(minutes:number[], end:number) {
  const edges:number[]=[]
  return minutes.map(minute=>{
    const point=Math.min(100,Math.max(0,100*Math.floor(minute)/end))
    const left=Math.max(0,Math.min(82,point-9))
    const available=edges.findIndex(edge=>edge<=left)
    const lane=available<0 ? edges.length : available
    edges[lane]=left+19
    return {point,left,lane}
  })
}
