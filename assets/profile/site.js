"use strict";
document.documentElement.classList.add("js");
const one = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));

const menu = one("#site-menu");
const toggle = one(".menu-button");
function setMenu(open) {
  menu.classList.toggle("open", open);
  toggle.setAttribute("aria-expanded", String(open));
}
toggle.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
document.addEventListener("click", e => {
  if (!toggle.contains(e.target)) setMenu(false);
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && menu.classList.contains("open")) {
    setMenu(false);
    toggle.focus();
  }
});
document.addEventListener("focusin", e => {
  if (!e.target.closest(".masthead")) setMenu(false);
});
matchMedia("(min-width:961px)").addEventListener("change", () => setMenu(false));
function trackSections(selector) {
  const links = all(selector);
  const entries = links.filter(link => link.getAttribute("href").startsWith("#"))
    .map(link => ({link, section:document.getElementById(link.hash.slice(1))})).filter(item => item.section);
  if (!entries.length) return;
  const paint = () => {
    const threshold = one(".masthead").offsetHeight + 80;
    let active = entries.filter(item => item.section.getBoundingClientRect().top <= threshold).pop();
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) active = entries[entries.length - 1];
    for (const entry of entries) {
      if (entry === active) entry.link.setAttribute("aria-current", "location");
      else entry.link.removeAttribute("aria-current");
    }
  };
  window.addEventListener("scroll", paint, {passive:true});
  window.addEventListener("resize", paint);
  paint();
}
trackSections(one(".class-page") ? ".course-toc nav a" : "#site-menu a");

if (one(".papers")) {
  const papers = all(".paper");
  const types = all("[data-kind]");
  for(const type of ["journal","conference"]) one("#total-"+type).textContent = papers.filter(item=>item.dataset.type===type).length;
  const search = one("#find-paper");
  const years = one("#paper-year");
  const more = one("#show-more");
  const pageSize = 6;
  const normal = s => s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^\p{L}\p{N}]+/gu," ").trim();
  const index = papers.map(el => normal(el.textContent));
  const uniqueYears = [...new Set(papers.map(el => el.dataset.year))].sort().reverse();
  years.replaceChildren(new Option("All years", ""), ...uniqueYears.map(y => new Option(y,y)));
  let kind = "all", expanded = false;
  const matchesType = (p, type) => type === "all" || p.dataset.type === type;
  function update() {
    const tokens = normal(search.value).split(" ").filter(Boolean);
    const matching = papers.filter((p,i) => (!years.value || years.value === p.dataset.year) && tokens.every(term => index[i].includes(term)));
    const selected = matching.filter(p => matchesType(p, kind));
    const filtering = Boolean(tokens.length || years.value);
    const show = new Set(expanded || filtering ? selected : selected.slice(0,pageSize));
    for (const p of papers) p.hidden = !show.has(p);
    for (const button of types) {
      button.setAttribute("aria-pressed", String(button.dataset.kind === kind));
      button.querySelector("span").textContent = matching.filter(p => matchesType(p,button.dataset.kind)).length;
    }
    more.parentElement.hidden = selected.length <= pageSize || filtering;
    more.setAttribute("aria-expanded",String(expanded));
    more.firstChild.nodeValue = (expanded ? "Show fewer" : "Show all " + selected.length + " " + (kind === "journal" ? "journal articles" : kind === "conference" ? "conference papers" : "publications")) + " ";
    one(".no-results").hidden = selected.length !== 0;
    one("#result-status").textContent = show.size + " of " + selected.length + " matching entries shown.";
  }
  for (const button of types) button.addEventListener("click", () => {kind=button.dataset.kind;expanded=false;update()});
  search.addEventListener("input",()=>{expanded=false;update()});
  years.addEventListener("change",()=>{expanded=false;update()});
  more.addEventListener("click",()=>{
    expanded=!expanded;
    update();
    if (!expanded) one("#publications").scrollIntoView();
    else {
      const row=all(".paper:not([hidden])")[pageSize];
      if(row) { row.tabIndex=-1; row.focus({preventScroll:true}); }
    }
  });
  one(".clear-search").addEventListener("click",()=>{
    kind="all";expanded=false;years.value="";search.value="";update();search.focus();
  });
  update();
}

let toastTimer;
for (const b of all(".copy-btn")) {
  b.addEventListener("click", async () => {
    let content = b.dataset.copy;
    if (!content) {
      const row = b.closest(".paper");
      content = row.querySelector(".authors").textContent.trim() + ', “' + row.querySelector("h3").textContent.trim() + ',” ' + row.querySelector(".venue").textContent.trim();
      const publisher = row.querySelector("h3 a");
      if (publisher) content += " " + publisher.href;
    }
    try { await navigator.clipboard.writeText(content); }
    catch {
      const textArea=document.createElement("textarea");
      textArea.value=content;
      textArea.className="sr";
      document.body.append(textArea);
      textArea.select();
      let copied = false;
      try { copied = document.execCommand("copy"); } catch {}
      textArea.remove();
      b.focus({preventScroll:true});
      if (!copied) { window.prompt("Copy this text",content); return; }
    }
    b.classList.add("copied");
    one("#copy-status").textContent=b.dataset.copy?"Email address copied":"Citation copied";
    clearTimeout(toastTimer);
    setTimeout(()=>b.classList.remove("copied"),1800);
    toastTimer=setTimeout(()=>{one("#copy-status").textContent=""},2000);
  });
}

// A length-eight binary complementary pair. Each stem is computed at its actual lag.
if (one("#correlation")) {
  const a=[1,1,1,-1,1,1,-1,1], b=[1,1,1,-1,-1,-1,1,-1];
  const lags=Array.from({length:a.length*2-1},(_,i)=>i-a.length+1);
  const acf = seq=>lags.map(t=>seq.reduce((sum,x,k)=>sum+x*(seq[k+Math.abs(t)]||0),0));
  const ca=acf(a), cb=acf(b);
  const values = {a:ca,b:cb,sum:ca.map((x,i)=>x+cb[i])};
  const feedback = {
    a:"At lag 3, sequence A has autocorrelation +3.",
    b:"At lag 3, sequence B has autocorrelation −3.",
    sum:"All 14 nonzero lags cancel. The peak at lag 0 is 16."
  };
  function plot(mode) {
    const data=values[mode], cy=y=>136-y*7, cx=i=>36+i*26.3;
    const figure=document.createElementNS("http://www.w3.org/2000/svg","svg");
    figure.setAttribute("viewBox","0 0 426 214");
    figure.setAttribute("role","img");
    figure.setAttribute("aria-label","Aperiodic autocorrelation for "+(mode==="sum"?"the sum":"sequence "+mode.toUpperCase())+", lags −7 through 7. Values in order are "+data.join(", ")+".");
    let markup='<g font-size="14" fill="#415c62" font-family="Source Sans, sans-serif">';
    for (const t of [-4,0,4,8,12,16]) {
      markup+='<line x1="30" x2="416" y1="'+cy(t)+'" y2="'+cy(t)+'" stroke="'+(t===0?'#829fa0':'#dce8e3')+'"/><text x="21" y="'+(cy(t)+4)+'" text-anchor="end">'+t+'</text>';
    }
    data.forEach((y,i)=>{
      const x=cx(i), color=lags[i]===0?'#be381b':'#00646c';
      markup+='<path d="M'+x+' 136V'+cy(y)+'" stroke="'+color+'" stroke-width="2.4"/><circle cx="'+x+'" cy="'+cy(y)+'" r="4.5" fill="'+color+'"><title>Lag '+lags[i]+', value '+y+'</title></circle><text x="'+x+'" y="184" text-anchor="middle">'+lags[i]+'</text>';
    });
    figure.innerHTML=markup+'<text x="220" y="208" text-anchor="middle" font-weight="650">Lag</text></g>';
    one("#correlation").replaceChildren(figure);
    one("#insight").textContent=feedback[mode];
    for(const button of all("[data-mode]")) button.setAttribute("aria-pressed",String(button.dataset.mode===mode));
  }
  for(const button of all("[data-mode]"))button.addEventListener("click",()=>plot(button.dataset.mode));
  plot("a");
}
