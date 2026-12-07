import fs from 'node:fs';
const dir='/Users/jiyu/Works_jiyu/sites/radar/content/';
const days=['2026-12-07','2026-12-06','2026-12-05'].map(d=>({d,...JSON.parse(fs.readFileSync(dir+d+'.json','utf8'))}));
const TAG={'ui-review':'화면 검수','prompt':'프롬프트','tooling':'도구','agent':'에이전트','deploy':'배포','app':'앱 만들기','design-system':'디자인 시스템','skill-hook':'스킬·훅'};
const EFF={small:'작음',medium:'보통',large:'큼'};
const WD=['일','월','화','수','목','금','토'];
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
const all=days.flatMap(d=>d.picks);
const cnt={};all.forEach(p=>p.tags.forEach(t=>cnt[t]=(cnt[t]||0)+1));
const tags=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a]);
const md=d=>{const [,m,dd]=d.split('-');return `${+m}월 ${+dd}일`};
const wd=d=>WD[new Date(d+'T00:00:00Z').getUTCDay()]+'요일';
const sd=n=>String(n).padStart(2,'0');
// chart
const chart=[...days].reverse().map(x=>{
 const skipped=x.stats.total-x.picks.length;const g=Math.ceil(skipped/3);
 const cells='<i class="is-off"></i>'.repeat(g)+'<i></i>'.repeat(x.picks.length);
 const [,m,dd]=x.d.split('-');
 return `<li><span class="sd" role="img" aria-label="${md(x.d)}, 수집 ${x.stats.total}건 중 ${x.picks.length}건 선택"><span class="sd-n"><b>${x.picks.length}</b> / ${x.stats.total}</span><span class="sd-stack">${cells}</span><span class="sd-d">${+dd}</span>${x.d==='2026-12-05'?'<span class="sd-m">12월</span>':''}</span></li>`}).join('');
const chips=`<button type="button" class="fc" data-filter="all" aria-pressed="true"><span>전체</span><span class="fc-c">${all.length}</span></button>`+tags.map(t=>`<button type="button" class="fc" data-filter="${t}" aria-pressed="false"><span>${TAG[t]}</span><span class="fc-c">${cnt[t]}</span></button>`).join('');
let n=0;
const groups=days.map(x=>{
 const pct=Math.round(x.picks.length/x.stats.total*100);
 const rows=x.picks.map(p=>{
  const meta=[`<a href="${p.source.url}" class="m-src">${esc(p.source.channel)}<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3.5 8.5l5-5M4 3.5h4.5V8" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg></a>`,`노력 ${EFF[p.effort]}`];
  if(p.needsKey)meta.push('키 필요');
  return `<li style="--i:${Math.min(n++,14)}" data-tags="${p.tags.join(' ')}"><article class="row"><h3 class="r-t">${esc(p.title.ko)}</h3><p class="r-w">${esc(p.what.ko)}</p><p class="r-u"><span class="r-l">어디에 쓰나</span><span>${esc(p.use.ko)}</span></p><p class="r-m">${meta.map(m=>`<span>${m}</span>`).join('')}${p.claim?'<span class="claim" title="원문이 말하는 내용을 옮긴 것이에요. 직접 확인한 결과가 아니에요.">글 주장</span>':''}<span class="r-tags">${p.tags.map(t=>TAG[t]).join(' · ')}</span></p></article></li>`}).join('');
 return `<section class="grp" data-day="${x.d}"><header class="grp-h"><div class="grp-s"><h2>${md(x.d)}</h2><p class="grp-m"><span>${wd(x.d)}</span><b class="gc">써 볼 것 ${x.picks.length}</b></p><span class="mix" role="img" aria-label="수집 ${x.stats.total}건 중 ${x.picks.length}건"><i style="flex:${x.picks.length}"></i><i class="is-off" style="flex:${x.stats.total-x.picks.length}"></i></span><p class="mix-t">${x.stats.total}건 중 ${x.picks.length}건</p></div></header><ol class="rows">${rows}</ol></section>`}).join('');
const css=fs.readFileSync(new URL('./style.css',import.meta.url),'utf8');
const html=`<!doctype html>
<html lang="ko" class="pg-log">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>테크 레이더 | 오늘 써 볼 것</title>
<link rel="stylesheet" href="fonts/pretendard.css">
<style>${css}</style>
</head>
<body>
<header class="top" id="top-h">
 <div class="top-bar">
  <a class="logo" href="#" aria-label="테크 레이더"><img src="icon.webp" alt="" width="26" height="26">테크 레이더</a>
  <nav class="nav" aria-label="메인"><a href="#" aria-current="page">이번 호</a><a href="#">지난 호</a><a href="#">소개</a></nav>
  <div class="gn-r"><div class="lang" role="group" aria-label="언어"><button type="button" aria-pressed="false">EN</button><button type="button" aria-pressed="true">KO</button></div></div>
 </div>
</header>
<main>
<section class="wrap lead-in">
 <div>
  <p class="eyebrow">RADAR</p>
  <h1>오늘 써 볼 것</h1>
  <p class="lead">${esc(days[0].headline.ko)}</p>
  <div class="stats">
   <div><b>${days[0].stats.total}</b><span>수집</span></div>
   <div><b>${days[0].picks.length}</b><span>써 볼 것</span></div>
   <div><b>${days[0].stats.total-days[0].picks.length}</b><span>넘긴 것</span></div>
  </div>
  <a class="rss" href="/rss.xml"><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="3.6" cy="12.4" r="1.6" fill="currentColor"/><path d="M2.2 7.2a6.6 6.6 0 0 1 6.6 6.6M2.2 2.6A11.2 11.2 0 0 1 13.4 13.8" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg><span>RSS로 받기</span><code>/rss.xml</code></a>
 </div>
 <div class="strip">
  <p class="strip-h"><span>날짜별 수집</span><span>12월 5일 → 12월 7일</span></p>
  <ol>${chart}</ol>
  <p class="legend"><span><i></i>고른 것 1칸 = 1건</span><span><i class="is-off"></i>넘긴 것 1칸 = 3건</span></p>
 </div>
</section>
<div id="bar-mark" aria-hidden="true"></div>
<div class="bar" id="bar"><div class="wrap" role="group" aria-label="주제별 거르기">${chips}</div></div>
<section class="list"><div class="wrap">
 <div class="lbar"><p class="result" aria-live="polite"><b id="res">써 볼 것 ${all.length}건</b></p><div class="gsel"><span>묶음</span><div class="seg" role="group" aria-label="묶음"><button type="button" aria-pressed="true">일</button><button type="button" aria-pressed="false">주</button></div></div></div>
 <div id="groups">${groups}
 <p class="end"><i aria-hidden="true"></i><span>첫 호</span><time datetime="2026-12-05">2026-12-05</time></p></div>
</div></section>
</main>
<footer class="sf"><div class="sf-in">
 <div class="sf-top">
  <div class="sf-brand"><a class="sf-logo" href="#"><img src="icon.webp" alt="" width="22" height="22">테크 레이더</a><p>매일 아침, 써 볼 것만 골라요</p></div>
  <nav class="sf-col" aria-label="레이더"><h2>레이더</h2><a href="#">이번 호</a><a href="#">지난 호</a><a href="#">소개</a><a href="/rss.xml">RSS</a></nav>
  <nav class="sf-col" aria-label="스튜디오"><h2>스튜디오</h2><a href="#">작업</a><a href="#">로그</a><a href="#">문서</a></nav>
  <div class="sf-col"><h2>만든 곳</h2><span class="sf-txt">BrainChild</span><h3>연락</h3><a href="mailto:hello@brainchild.works">hello@brainchild.works</a><h3>다른 곳</h3><a href="#">앱</a></div>
 </div>
 <div class="sf-bot"><span class="sf-copy">© 2026 BrainChild · <a href="https://brainchild.works">Brainchild Works ↗</a></span>
 <span class="sf-soc"><a href="#" aria-label="Instagram"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg></a><a href="#" aria-label="Threads"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M16.5 11.2c-.4-2.6-2.1-3.9-4.4-3.9-2.6 0-4.3 1.9-4.3 4.7 0 3 1.9 4.9 4.6 4.9 2.4 0 4-1.4 4-3.4 0-1.9-1.6-3-3.7-3-1.9 0-3 .9-3 2.1 0 1.1.9 1.8 2.1 1.8 1.7 0 2.8-1.5 2.7-4.4"/><path d="M19.5 8.5C18.3 5 15.6 3 12 3 6.8 3 3.5 6.8 3.5 12S6.8 21 12 21c3.6 0 6.3-1.8 7.4-5"/></svg></a></span></div>
</div></footer>
<script>
const top_=document.getElementById('top-h');
const onS=()=>top_.classList.toggle('is-float',scrollY>16);addEventListener('scroll',onS,{passive:true});onS();
const bar=document.getElementById('bar'),mk=document.getElementById('bar-mark');
new IntersectionObserver(e=>bar.classList.toggle('is-stuck',!e[0].isIntersecting),{rootMargin:'-79px 0px 0px 0px'}).observe(mk);
const chips=[...document.querySelectorAll('.fc')];
chips.forEach(c=>c.addEventListener('click',()=>{
 chips.forEach(x=>x.setAttribute('aria-pressed',x===c));
 const f=c.dataset.filter;let tot=0;
 document.querySelectorAll('.grp').forEach(g=>{let k=0;
  g.querySelectorAll('.rows li').forEach(li=>{const on=f==='all'||li.dataset.tags.split(' ').includes(f);li.hidden=!on;if(on)k++});
  g.hidden=!k;g.querySelector('.gc').textContent='써 볼 것 '+k;tot+=k});
 document.getElementById('res').textContent=(f==='all'?'':c.firstElementChild.textContent+' ')+'써 볼 것 '+tot+'건';
}));
</script>
</body></html>`;
fs.writeFileSync('/private/tmp/claude-501/s/351799116679/scratchpad/radar-log-sample/index.html',html);
