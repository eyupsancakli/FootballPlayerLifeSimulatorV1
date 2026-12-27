import assert from "node:assert/strict";
export function audit(read,live){
  const origin="https://"+(live?"":"test.")+"footballplayersimulator.com";
  const urls=[...read("sitemap.xml").matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);
  const all=new Set(urls),langs=["en","es","fr","de","ar","it","pt","tr"];
  assert.equal(all.size,urls.length);
  assert.equal(all.size,152);
  const links=new Set();
  let articles=0;
  for(const url of urls){
    const {pathname,origin:host}=new URL(url);
    assert.equal(host,origin);
    const lang=langs.slice(1).find(x=>pathname.startsWith("/"+x+"/"))||"en";
    const path=lang==="en"?pathname:pathname.slice(3);
    const html=read(pathname.slice(1)+(pathname.endsWith("/")?"index":"")+".html");
    assert(!/^\/(play|report|admin|api)/.test(path));
    assert.equal((html.match(/<h1[ >]/g)||[]).length,1,url);
    assert(html.includes('<html lang="'+lang+'" dir="'+(lang==="ar"?"rtl":"ltr")+'">'),url);
    assert(html.includes('name="robots" content="'+(live?'index, follow':'noindex, nofollow')),url);
    assert.equal((html.match(/rel="canonical"/g)||[]).length,1,url);
    assert(html.includes('rel="canonical" href="'+url+'"'),url);
    assert(html.includes('property="og:url" content="'+url+'"'),url);
    assert(/<title>[^<]+<\/title>/.test(html)&&/name="description" content="[^"]+"/.test(html),url);
    assert.equal((html.match(/hreflang=/g)||[]).length,9,url);
    for(const code of [...langs,"x-default"]){
      const target=origin+(['en','x-default'].includes(code)?'':'/'+code)+path;
      assert(all.has(target)&&html.includes('hreflang="'+code+'" href="'+target+'"'),url+" "+code);
    }
    const graphs=[...html.matchAll(/<script type="application\/ld\+json">([^<]+)<\/script>/g)].map(m=>JSON.parse(m[1]));
    const entry=graphs.find(x=>x.url===url);
    assert(entry?.inLanguage===lang && entry.name && entry.description && entry.image,url);
    if(path==="/")assert.equal(entry["@type"],"VideoGame");
    if(path.startsWith("/guides/")&&path!=="/guides/"){
      articles++;
      assert.equal(entry["@type"],"Article");
      const list=graphs.find(x=>x["@type"]==="BreadcrumbList").itemListElement;
      assert.equal(list.length,3);
      assert.equal(list[2].item,url);
      list.forEach((v,i)=>assert(v.name&&v.position===i+1&&all.has(v.item)));
    }
    for(const [,href] of html.matchAll(/<a\b[^>]*?href="(\/[^"]*)"/g)){
      const target=new URL(href,url);
      if(!["/play","/report","/admin-reports"].includes(target.pathname)){
        assert(all.has(origin+target.pathname),url+" → "+href);
        if(target.pathname!==pathname)links.add(target.pathname);
      }
    }
  }
  assert.equal(articles,72);
  for(const u of urls)assert(links.has(new URL(u).pathname),"No incoming link: "+u);
  for(const f of ["play","report","admin-reports","404"])assert(read(f+".html").includes('name="robots" content="noindex'));
  assert.equal(read("robots.txt").includes("Sitemap: "),live);
  console.log("PASS SEO",urls.length,"URLs,",articles,"guides, reciprocal hreflang, metadata, structured data and internal links");
}
