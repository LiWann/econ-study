'use strict'
const slideCounts=[16,23,13,16,16,13,12,16]
const lectureRanges=[[72,77],[78,84],[85,90],[91,95],[95,100],[100,103],[104,108],[109,112],[112,118],[118,123]]
const inRange=(spec,p)=>spec.split(',').some(s=>{let [a,b=a]=s.split('-').map(Number);return p>=a&&p<=b})
const detailLink=d=>'#point/'+d.i
function registerPractice(){
 const locate=loc=>{const [c,l]=loc.split('.');return chapters[c-1].ls[l-1]}
 const details=detailText.trim().split('\n').map((row,i)=>{
  const [loc,slides,notes,title,body,...args]=row.split('|'),l=locate(loc),q=item(l,'D'+i,args)
  const d={i,slides,notes,title,body,l,q}
  q.detail=d;(l.details??=[]).push(d)
  return d
 })
 const paper=paperText.trim().split('\n').map((row,i)=>{
  const [loc,topic,...args]=row.split('|'),q=item(locate(loc),'F'+i,args)
  q.topic=topic;q.points=q.options==='?'?q.why.split('~').length*2:2
  return q
 })
 return {details,paper}
}
function launchpad(){
 return '<div class="launch">'+go('#review','<span><strong>细节选择题</strong><small>按章查漏 · '+details.length+' 道单选与双选</small></span><b>→</b>')+go('#pages','<span><strong>逐页索引</strong><small>169 道口头自测 · 去年卷考点</small></span><b>→</b>')+go('#final','<span><strong>2025 秋题型仿真卷</strong><small>15 道选择 ＋ 10 道简答</small></span><b>→</b>')+'</div>'
}
function sources(d){
 const lecture=d.l.c.i===1&&d.l.i>=4?24:[18,19,20,21,22,23,25,26,27][d.l.c.i]
 return [d.slides&&'课件 '+d.slides+' 页',d.notes&&'笔记第 '+lecture+' 讲 · '+d.notes+' 页'].filter(Boolean).join('　/　')
}
function detailRow(d){
 return go(detailLink(d),'<span><small>'+sources(d)+'</small><strong>'+d.title+'</strong></span><b>'+(right(d.q)?'✓':wrong(d.q)?'重练':'→')+'</b>')
}
function sublinks(l){
 if(!l.details)return ''
 return '<section class="notegroup morequiz"><div class="row"><h3>细节辨析</h3>'+go('#review/'+l.c.i,'本章全部 →')+'</div>'+l.details.map(detailRow).join('')+'</section>'
}
function selection(r,c){
 return '<div class="filters">'+[null,...chapters].map(x=>go('#'+r+(x?'/'+x.i:''),x?num(x.i):'全部',x===c||(!c&&!x)?'chosen':'')).join('')+'</div>'
}
function detailIndex(c){
 const list=details.filter(d=>!c||d.l.c===c),ok=list.filter(d=>right(d.q)).length,first=list.find(d=>!right(d.q))||list[0]
 return '<div class="narrow">'+heading(go('#home','← 课程目录')+'　/　'+go('#pages','逐页索引 ↗'),'细节选择题','每题有 1 或 2 个符合题意的选项，多选、少选、错选均不得分。先做题，卡住时再展开讲解。')+selection('review',c)+
 '<div class="row"><div class="noteprogress">已答对 '+ok+' / '+list.length+bar(ok,list.length)+'</div>'+go(detailLink(first),ok?'继续练习 →':'开始练习 →','primary')+'</div>'+
 (c?[c]:chapters).map(x=>'<section class="notegroup morequiz"><div class="eyebrow">第 '+num(x.i)+' 章</div><h3>'+x.title+'</h3>'+list.filter(d=>d.l.c===x).map(detailRow).join('')+'</section>').join('')+go('#final','挑战 2025 秋题型仿真卷 →','primary')+'</div>'
}
function detailPage(d){
 const {l,q,i}=d,src=d.slides?'s'+l.c.i:'n9'
 return '<div class="narrow point">'+heading(go('#review/'+l.c.i,'← '+l.c.title)+'　/　'+go('#pages/'+src,'逐页索引 ↗'),d.title,'第 '+(i+1)+' / '+details.length+' 题　·　'+sources(d))+
 question(q,0)+'<details class="explain" '+(st.result[q.id]?'open':'')+'><summary>原理与例子</summary>'+paras(d.body)+go(link(l),'回到课程 · '+l.title+' →')+'</details>'+
 '<div class="row next">'+(i?go(detailLink(details[i-1]),'← 上一题'):go('#review','← 全部考点'))+(details[i+1]?go(detailLink(details[i+1]),'下一题 →','primary'):go('#final','进入仿真卷 →','primary'))+'</div></div>'
}
function pageIndex(arg){
 const slide=chapters.slice(0,8).map((c,i)=>['s'+i,num(i)+' '+c.title,1,slideCounts[i],p=>details.filter(d=>d.l.c===c&&inRange(d.slides,p))])
 const notes=lectureRanges.map(([a,b],i)=>['n'+i,'第 '+(18+i)+' 讲　'+sourceName[i],a,b,p=>details.filter(d=>inRange(d.notes,p)&&sources(d).includes('第 '+(18+i)+' 讲'))])
 const active=[...slide,...notes].find(x=>x[0]===arg)||slide[0]
 const groups=[['课件',slide],['笔记',notes]]
 let out='<div class="narrow">'+heading(go('#home','← 课程目录')+'　/　'+go('#review','细节选择题 ↗'),'逐页索引','117 个课件正文页和 52 个笔记页各有一问，点击可核对答案。课件按 PDF 页序列出，含 8 页封面。笔记按本次核对版第 72–123 页定位，原 Word 换行可能不同，请同时看讲次。跨页的考点会重复显示。')
 out+='<div class="sourcepick">'+groups.map(([name,items])=>'<div><small>'+name+'</small>'+items.map(([id,title],i)=>go('#pages/'+id,id[0]==='s'?num(i):String(i+18),active[0]===id&&arg!=='paper'?'chosen':'')).join('')+'</div>').join('')+go('#pages/paper','2025 秋期末卷 · 逐题对照 →',arg==='paper'?'chosen':'')+'</div>'
 if(arg==='paper'){
  return out+'<h2>去年卷考点对照</h2><p>题号按原卷排列。展开考点看原卷解题思路。仿真卷按相同顺序另编，数值和方向可能改变。</p>'+go('#final','进入仿真卷 →','primary')+paper.map((q,i)=>(i===0||i===15?'<h3 class="noteheading">'+(i?'简答题 · 70 分':'选择题 · 30 分')+'</h3>':'')+'<div class="sourceRow"><b>第 '+(i<15?i+1:i-14)+' 题</b>'+'<div><details class="oral"><summary>'+q.topic+' · '+q.points+' 分</summary><p>'+examGuides[i]+'</p></details>'+go(link(q.l),'回看课程 · '+q.l.title+' ↗')+'</div>'+'</div>').join('')+'</div>'
 }
 const [id,title,a,b,get]=active
 out+='<h2>'+title+'</h2><p>'+(id[0]==='s'?'课件页码':'笔记核对版页码')+'　·　展开问题查看参考答案，点击下方链接做选择题</p>'
 for(let p=a;p<=b;p++){
  const items=get(p)
  out+='<div class="sourceRow" id="source'+p+'"><b>第 '+p+' 页</b><div>'+(p===1?'封面 · '+title.slice(3):pageDrill(id,p)+items.map(d=>go(detailLink(d),d.title+'　'+(right(d.q)?'✓':'↗'))).join(''))+'</div></div>'
 }
 const items=[...slide,...notes],next=items[items.indexOf(active)+1]
 return out+'<div class="row next">'+go('#review','← 全部细节题')+go('#pages/'+(next?next[0]:'paper'),next?'下一份 →':'去年卷 →','primary')+'</div></div>'
}
function startPaper(){
 st.final={ids:paper.map(q=>q.id),done:false,answers:{},results:{}};save();render()
}
function mockPage(){
 const e=st.final
 const top=heading(go('#exam','← 随机模拟考试')+'　/　'+go('#pages/paper','去年卷考点对照 ↗'),e?.done?'仿真卷复盘':'2025 秋题型仿真卷',e?.done?'选择题自动计分。简答题对照自己的答案，逐项勾选已写出的要点，每项 2 分。':'按去年试卷的题序、题型和分值另编。选择题每题选 1 或 2 项，全选对得 2 分。简答题交卷后按要点自评。')
 if(!e)return '<div class="narrow">'+top+'<section class="empty"><div class="big">100 <small>分</small></div><h3>15 道选择题 · 30 分　＋　10 道简答题 · 70 分</h3><p>可中途离开，答案会保存在本机。交卷前不显示解析。本卷固定，同随机模拟卷分别保存进度。评分点供自学使用。</p><button id="start" class="primary">开始答卷　→</button></section></div>'
 return '<div class="narrow">'+top+'<div class="row examstatus"><b id="status"></b><button class="primary" id="finish">'+(e.done?'重做本卷':'交卷')+'</button></div>'+paper.map((q,i)=>(i===0||i===15?'<h2 class="noteheading">'+(i?'二、简答题 · 70 分':'一、选择题 · 30 分')+'</h2>':'')+question(q,i<15?i+1:i-14,true)).join('')+'<button class="outline" id="backtop">回到卷首 ↑</button></div>'
}
