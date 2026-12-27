export type Week={newcomers:number;began:number;leftSetup:number;starters:number;noMatch:number;participants:number;oneOnly:number;noReturn:number;from:number;end:number;arrivals:number;starts:number;active:number;returningBrowsers:number;played:number;sessions:number;seconds:number;setups:number;cancelled:number;careers:number;matches:number;retention:{n:number;eligible:number;returned:number}[]};
const date=(n:number)=>new Date(n*86400000).toISOString().slice(0,10);
const ratio=(a:number,b:number)=>b?a+" / "+b+" ("+(a*100/b).toFixed(1)+"%)":"—";
export function Weekly({weeks,views}:{weeks:Week[];views:{day:number;mobile:number;views:number;load_ms:number;samples:number}[]}){
  if(!weeks.length)return null;
  const reports=weeks.map(w=>{
    const v=views.filter(r=>r.day>=w.from && r.day<=w.end);
    const sum=(k:"views"|"load_ms"|"samples")=>v.reduce((n,x)=>n+x[k],0);
    const phone=v.filter(r=>r.mobile);
    const samples=phone.reduce((n,x)=>n+x.samples,0);
    return [
      ["UTC",date(w.from)+" – "+date(w.end)],["Page views",sum("views")],
      ["Phone load · mean",samples?Math.round(phone.reduce((n,x)=>n+x.load_ms,0)/samples)+" ms":"—"],
      ["Phone load samples",samples],
      ["Page views on phones",phone.reduce((n,x)=>n+x.views,0)],
      ["Search visits",w.arrivals],["Visits starting a career",ratio(w.starts,w.arrivals)],
      ["Active browsers",w.active],["Careers started",w.careers],["Matches",w.matches],
      ["Returning from earlier weeks",ratio(w.returningBrowsers,w.active)],
      ["Browsers completing a match",ratio(w.played,w.active)],
      ["Matches per active browser",w.active?(w.matches/w.active).toFixed(2):"—"],
      ["Game sessions",w.sessions],["Active minutes",(w.seconds/60).toFixed(1)],
      ["Career setups opened",w.setups],["Setups cancelled",w.cancelled],
      ["First visit dates",date(w.from-6)+" – "+date(w.end-6)],
      ["New browsers observed for seven days",w.newcomers??"Awaiting data"],
      ["Setup opened without creation",ratio(w.leftSetup,w.began)],
      ["Career created without a match",ratio(w.noMatch,w.starters)],
      ["Only one match",ratio(w.oneOnly,w.participants)],
      ["No second active day",ratio(w.noReturn,w.newcomers)],
      ...w.retention.map(r=>["Day "+r.n+" return",r.eligible?ratio(r.returned,r.eligible):"Awaiting data"])
    ]
  });
  function download(){
    const csv=reports[0]!.map(([label],i)=>[label,...reports.map(r=>r[i]![1])].join(",")).join("\r\n");
    const a=document.createElement("a");
    a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));a.download="FPS27-week-"+date(weeks[0]!.end)+".csv";a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  }
  return <section style={{minWidth:0}}>
    <h3>Weekly search &amp; retention</h3>
    <p>Last seven complete UTC days compared with the previous seven. Opted-in activity only. Earlier days may have incomplete coverage.</p>
    <p>{weeks[0]!.retention.filter(r=>r.n===1||r.n===7).map(r=>
      <span key={r.n} style={{display:"block"}}>Day {r.n} · {r.eligible ? r.returned+" returned out of "+r.eligible+" eligible browsers" : "No eligible browsers yet"}</span>)}</p>
    {weeks[0]!.active<20&&<p role="note">Small sample · {weeks[0]!.active} active browsers. Treat percentage changes with caution.</p>}
    <h4>First week drop-off</h4>
    <p>Each new browser gets seven complete UTC days starting on its first recorded day. Counts cover browsers that opened setup, created a career or played a match, respectively. Activity on the same day counts together. A pause can be temporary.</p>
    {weeks[0]!.newcomers==null?<p role="status">First-week counts unavailable. Refresh to retry.</p>:weeks[0]!.newcomers<20&&<p role="note">Limited first-week data · {weeks[0]!.newcomers} eligible browsers. Wait for more activity before drawing conclusions.</p>}
    <p>Returning browsers first played before this reporting week. Match participation counts each browser once. A session can start in a different week from its matches.</p>
    <div style={{overflowX:"auto"}} tabIndex={0} role="region" aria-label="Weekly comparison">
      <table style={{width:"100%",textAlign:"start",fontVariantNumeric:"tabular-nums"}}>
        <thead><tr><th>Metric</th><th>Latest</th><th>Previous</th></tr></thead>
        <tbody>{reports[0]!.map(([label],i)=><tr key={label}><th scope="row" style={{textAlign:"start"}}>{label}</th>{reports.map((r,j)=><td key={j} style={{padding:"6px"}}>{r[i]![1]}</td>)}</tr>)}</tbody>
      </table>
    </div>
    <p>Search estimates require both opt-ins and a recognised search referrer. One conversion per tab within 30 minutes, credited to the arrival date. Missing referrers and consent choices affect totals. Returns count browsers due back on each exact day. Awaiting data means no browsers qualified for that return date. A dash means no measured sample. Compare load times alongside sample counts.</p>
    <button onClick={download}>Download comparison (.csv)</button>{" "}
    <a target="_blank" rel="noreferrer" href="https://search.google.com/search-console/performance/search-analytics?resource_id=sc-domain%3Afootballplayersimulator.com&amp;num_of_days=7">Production Search Console ↗</a>
  </section>
}
