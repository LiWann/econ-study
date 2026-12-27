'use strict'
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],root=$('#root'),chapters=[],lessons=[],bank=[],byId={}
const num=i=>String(i+1).padStart(2,'0'),letters='ABCDE',esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
function item(l,id,[prompt,options,key,why]){
 let type=options==='?'?'简答题':options.startsWith('#')?'计算题':'不定项选择'
 let q={l,id,prompt,options,key,why,type};bank.push(q);byId[id]=q;return q
}
for(let row of raw.split('\n').map(s=>s.trim()).filter(Boolean)){
 if(row[0]==='@'){let [title,sub,from]=row.slice(1).split('|');chapters.push({i:chapters.length,title,sub,from,ls:[],qs:[]});continue}
 let c=chapters.at(-1),[title,page,lead,body,formula,example,trap,...quiz]=row.split('|'),l={title,page,lead,body,formula,example,trap,c,i:c.ls.length,n:lessons.length}
 c.ls.push(l);lessons.push(l);l.q=item(l,'L'+l.n,quiz)
}
extra.trim().split('\n').forEach((row,z)=>{let [loc,...params]=row.split('|'),[i,j]=loc.split('.').map(Number),c=chapters[i-1];c.qs.push(item(c.ls[j-1],'Q'+z,params))})
const noteSections=notesText.trim().split('\n').filter(Boolean).map(row=>{
 const [loc,source,title,body,...params]=row.split('|'),[i,j]=loc.split('.').map(Number),c=chapters[i-1],l=c.ls[j-1]
 const q=item(l,'N'+loc.replace('.','-'),params)
 c.qs.push(q)
 const note={source:+source,title,body,q,l}
 l.note=note
 return note
})
const storeKey='macro-reader-v1'
const {details,paper}=registerPractice()
const essays=loadEssays()
const currentExam=()=>location.hash.split('/')[0]==='#final'?st.final:st.exam
let st={final:null,result:{},draft:{},last:0,exam:null,marked:{}},safe=true
try{Object.assign(st,JSON.parse(localStorage.getItem(storeKey)||'{}'))}catch{safe=false}
function save(){try{localStorage.setItem(storeKey,JSON.stringify(st))}catch{safe=false}if(!safe)$('footer span').textContent='当前环境无法保存进度'}
const score=q=>st.result[q.id]?.pct, right=q=>score(q)===100,wrong=q=>!right(q)&&(score(q)!=null||!!st.marked[q.id])
const count=ls=>ls.filter(l=>right(l.q)).length, link=l=>'#lesson/'+l.n, go=(href,name,cls='')=>'<a class="'+cls+'" href="'+href+'">'+name+'</a>'
const titles=['课程目录','章节练习','模拟考试','错题本'],routes=['home','practice','exam','errors']
const noteLink=l=>link(l)+'/note'
const reviewLink=q=>q.code?essayHref(q):q.detail?detailLink(q.detail):q.id.startsWith('N')?noteLink(q.l):link(q.l)
const sourceName=['国民经济核算','长期经济增长','储蓄与投资','金融学基础','货币制度','通货膨胀','失业','开放经济的基本概念','开放经济的基本理论','短期经济波动']
function noteIndex(){
 const all=noteSections.concat(chapters[8].ls.filter(l=>l.page==='笔记 27').map(l=>({source:27,title:l.title,q:l.q,l})))
 return '<div class="narrow">'+heading(go('#home','← 课程目录')+'　/　2025 秋','宏观笔记精读','按原笔记第 18 至 27 讲查找。点击标题即可到达对应讲解和练习。')+
 '<div class="noteprogress">配套练习已答对 '+all.filter(t=>right(t.q)).length+' / '+all.length+bar(all.filter(t=>right(t.q)).length,all.length)+'</div>'+
 sourceName.map((name,i)=>'<section class="notegroup"><div class="eyebrow">第 '+(i+18)+' 讲</div><h3>'+name+'</h3>'+all.filter(t=>t.source===i+18).map(({l,q,title})=>go(l.note?noteLink(l):link(l),'<span><small>'+num(l.c.i)+' · '+num(l.i)+'　'+q.type+'</small><strong>'+title+'</strong></span><b>'+(right(q)?'✓':'→')+'</b>')).join('')+'</section>').join('')+'</div>'
}
function noteBlock(l){
 let n=l.note;if(!n)return ''
 return '<section id="note" class="noteblock"><div class="row"><span class="eyebrow">2025 秋笔记　·　第 '+n.source+' 讲</span>'+go('#notes','笔记目录 ↗')+'</div><h3>'+n.title+'</h3>'+paras(n.body)+go(link(l)+'/try','做这道变式题 ↓','trylink')+'</section>'
}
function locator(l){
 if(l.page==='笔记 27')return go('#notes','2025 秋笔记 · 第 27 讲')
 return l.c.i===8?'12 月 31 日作业 · '+l.page:'课件第 '+l.page+' 页'
}
const symbols=[
'M4 26h26M7 22v-6h4v6m4 0V10h4v12m4 0V5h4v17M5 11l6-4 4 1 6-5',
'M4 4v23h24M8 22q12-1 18-17m-7 1 7-1 1 7M10 17h2m3-4h2',
'M5 12l11-7 11 7H5Zm2 4h18M6 26h20M9 16v7m7-7v7m7-7v7',
'M16 4a12 12 0 1 0 12 12H16ZM20 3v9h9a11 11 0 0 0-9-9Z',
'M4 8h24v16H4ZM7 12q2 0 2-2m14 0q0 2 2 2M7 20q2 0 2 2m14 0q0-2 2-2M13 13l3 3 3-3m-3 3v5m-3-4h6',
'M7 23 24 6M10 5a4 4 0 1 0 .01 8A4 4 0 0 0 10 5M22 18a4 4 0 1 0 .01 8A4 4 0 0 0 22 18',
'M16 4a12 12 0 1 0 .1 0M4 16h24M16 4c-8 6-8 18 0 24 8-6 8-18 0-24M6 10h20M6 22h20',
'M4 11h23l-6-6m6 16H4l6 6M4 11l5-4m18 14-5 4',
'M4 4v23h24M8 7l18 16M7 23 26 6m-9-3v23']
const icon=i=>'<svg viewBox="0 0 32 32" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+symbols[i]+'"/></svg>'
const bar=(a,b)=>'<div class="bar"><i style="width:'+a/b*100+'%"></i></div>'
function home(){
 let n=count(lessons),l=lessons[st.last]||lessons[0];if(right(l.q))l=lessons.slice(l.n+1).find(x=>!right(x.q))||lessons.find(x=>!right(x.q))||l
 return '<section class="hero"><div class="intro"><div class="eyebrow"><i></i>经济学原理　/　期末复习</div><h1>宏观经济学</h1><p>从一顿饭的价格，读懂整个经济的运行。</p><div class="facts">'+chapters.length+' 章 <em></em> '+lessons.length+' 个知识点 <em></em> '+bank.length+' 道练习</div>'+go(link(l),(n||st.last?'继续学习':'开始学习')+' <span>→</span>','primary')+go('#notes','宏观笔记精读 ↗','readnotes')+'</div><img src="cover.svg" alt="银行、钱币与增长曲线的线描插画"></section>'+launchpad()+CurveLab.entry()+essayMenu()+'<div class="row sectionhead"><h2>课程目录</h2><div class="progress">随堂题答对 <b>'+n+' / '+lessons.length+'</b>'+bar(n,lessons.length)+'</div></div><div class="grid">'+chapters.map(c=>card(c,false)).join('')+'</div><details class="about"><summary>学习顺序与资料范围</summary><p>建议按章节顺序学习。每节先读原理，再独立复算例题，最后做随堂题。每章 6 道综合题和 3 道笔记变式题，做错后可回到对应知识点重练。进度以最近一次提交为准。</p><p>前八章依据本次提供的宏观经济学课件编写，第九章依据 12 月 31 日作业和 2025 秋笔记第 27 讲编写。各章结合第 18 至 27 讲补充例子与辨析，涉及不同记号时以本学期课件为准。页码按原 PDF 页序计。两份同名作业按日期区分。案例、模拟题及评分标准用于自学，未获教师审定。本站不含此前的微观经济学内容。</p></details>'
}
function card(c,practice){
 let qs=practice?c.qs:c.ls.map(l=>l.q),n=qs.filter(right).length
 return go(practice?'#practice/'+c.i:link(c.ls.find(l=>!right(l.q))||c.ls[0]),'<div class="row"><span class="index">'+('第 '+num(c.i)+' 章')+'</span><div class="symbol">'+icon(c.i)+'</div></div><h3>'+c.title+'</h3><p>'+c.sub+'</p><div class="row cardfoot"><span>'+ (practice?'答对 '+n+' / '+c.qs.length+' 题':c.ls.length+' 个知识点　·　'+c.qs.length+' 道章末题')+'</span><span class="arrow">'+(n===qs.length?'✓':'→')+'</span></div>'+bar(n,qs.length),'card tone'+(c.i%3))
}
function side(c,l){
 return '<aside><details '+(innerWidth>820?'open':'')+'><summary>章节导航</summary>'+chapters.map(ch=>'<div class="group '+(ch===c?'selected':'')+'">'+go(link(ch.ls[0]),num(ch.i)+'　'+ch.title,'chapter')+(ch===c?ch.ls.map(x=>go(link(x),(right(x.q)?'✓　':(x.i+1)+'　')+x.title,l===x?'current':'')).join('')+(c.i>=7?go(c.i===7?'#motion/deficit':'#motion/exports','曲线分步动画　→'):'')+go('#practice/'+c.i,'章末练习　→')+go('#essays/c'+(c.i+1),'本章简答题　→'):'')+'</div>').join('')+'</details></aside>'
}
function labFor(l){return l.n===58?9:l.n===26?10:l.c.i}
function article(l){
 const c=l.c;st.last=l.n;save()
 return '<div class="layout">'+side(c,l)+'<article><div class="crumb">'+go('#home','课程目录')+'　/　'+c.title+'</div><div class="eyebrow">'+num(c.i)+' · '+num(l.i)+'　 '+locator(l)+'</div><h1>'+l.title+'</h1><p class="lead">'+l.lead+'</p>'+CurveLab.lessonLink(l)+'<h3>原理推导</h3>'+paras(l.body)+'<div class="formula">'+l.formula+'</div><h3>用例子理解</h3>'+paras(l.example)+'<div class="trap"><b>易错点</b>'+l.trap+'</div>'+noteBlock(l)+sublinks(l)+'<details class="demo" '+([4,0,3,0,3,2,4,0,2][c.i]===l.i||labFor(l)>8?'open':'')+'><summary>互动演示 · '+labs[labFor(l)][0]+'</summary>'+lab(labFor(l))+'</details><h3 id="quiz">随堂练习</h3>'+question(l.q,0,false)+(l.note?'<h3 id="try">笔记变式题</h3>'+question(l.note.q,0,false):'')+'<div class="row next">'+(l.n?go(link(lessons[l.n-1]),'← 上一节'):'<span></span>')+(l.i+1===c.ls.length?go('#practice/'+c.i,'进入章末练习 →','primary'):go(link(lessons[l.n+1]),'下一节 →','primary'))+'</div></article></div>'
}
const paras=s=>s.split('~').map(p=>'<p>'+p+'</p>').join('')
function compare(q,a){
 if(q.options[0]==='#'){if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[%％])?$/.test(String(a).trim()))return false;const n=Number(String(a).trim().replace(/[％%]$/,''));return Number.isFinite(n)&&Math.abs(n-Number(q.key))<0.00501}
 return a===q.key
}
function question(q,k,exam=false){
 let e=currentExam(),done=exam?e.done:false,res=exam?(done?e.results[q.id]:null):st.result[q.id],a=exam?e.answers[q.id]:st.draft[q.id]??res?.a??'',isEssay=q.options==='?',numeric=q.options[0]==='#',label=numeric?q.options.slice(1):'',hide=exam&&!done
 let control=isEssay?'<textarea rows="5" placeholder="写下推导过程，再对照评分点…" aria-label="简答题答案">'+esc(a)+'</textarea>':numeric?'<div class="answer"><input type="text" inputmode="decimal" placeholder="填数值，最多保留两位小数" aria-label="数值答案" value="'+esc(a)+'"><span>'+label+'</span></div>':q.options.split('^').map((x,j)=>'<label class="opt '+(res?q.key.includes(letters[j])?'yes':(a||'').includes(letters[j])?'no':'':'')+'"><input type="checkbox" value="'+letters[j]+'" '+((a||'').includes(letters[j])?'checked':'')+'><b>'+letters[j]+'</b>'+x+'</label>').join('')
 let feedback=''
 if(res){
 let key=numeric?q.key+' '+label:q.key.split('').join('、')
 feedback='<div class="feedback '+(res.pct===100?'correct':'')+'">'+(isEssay?'<b>逐项自评 · 每项 '+(q.points?'2 分':'25%')+'</b>'+q.why.split('~').map((t,i)=>'<label class="rubric"><input type="checkbox" '+(exam&&!String(a||'').trim()?'disabled ':'')+'value="'+i+'" '+(res.ticks?.includes(i)?'checked':'')+'><span><strong>'+q.key.split('^')[i]+'</strong>　'+t+'</span></label>').join('')+'<strong class="self">'+(exam&&!String(a||'').trim()?'未作答 · 0 分':q.points?'已得 '+res.pct*q.points/100+' / '+q.points+' 分':'已得 '+res.pct+'%')+'</strong>':'<b>'+(res.pct===100?'回答正确':a?'再想一步':'未作答')+'　·　参考答案 '+key+'</b>'+paras(q.why))+(q.id[0]==='Q'||exam||location.hash.startsWith('#errors')||q.id[0]==='N'?go(reviewLink(q),'回看讲解 · '+(q.id[0]==='N'?q.l.note.title:q.l.title)+' →'):'')+'</div>'
 }
 return '<section class="question" data-id="'+q.id+'" id="q'+q.id+'"><div class="qtop">'+(k?String(k).padStart(2,'0')+'　':'')+q.type+(exam?'　·　'+(q.points||(isEssay?'10':'4'))+' 分':'')+(q.type==='不定项选择'?(q.detail||q.points?'　·　选 1 或 2 项，全部选对得分':'　·　选出所有符合题意的选项'):'')+'</div><h4>'+q.prompt+'</h4><fieldset '+(res?'disabled':'')+'>'+control+'</fieldset><div class="actions">'+(exam?'':res?'<button class="outline retry">重新作答</button>':'<button class="primary check">'+(isEssay?'对照评分点':'提交答案')+'</button>')+'<span class="error" role="alert"></span></div>'+feedback+'</section>'
}
function grade(q,a){return {a:a||'',pct:q.options!=='?'&&compare(q,a??'')&&String(a??'').trim()!==''?100:0,ticks:[]}}
function bindQuestions(exam){
 $$('.question').forEach(el=>{
 let id=el.dataset.id,q=byId[id],fs=el.querySelector('fieldset')
 const read=()=>q.options==='?'?fs.querySelector('textarea').value:q.options[0]==='#'?fs.querySelector('input').value:[...fs.querySelectorAll('input:checked')].map(x=>x.value).join('')
 fs.oninput=()=>{(exam?currentExam().answers:st.draft)[id]=read();save();if(exam)examStatus()}
 const rebuild=()=>{
 const state=$$('.demo,aside details').map(d=>d.open),pair=$$('.controls input,.controls select').map(u=>u.value),y=el.getBoundingClientRect().top
 render(false)
 $$('.demo,aside details').forEach((d,i)=>d.open=state[i])
 $$('.controls input,.controls select').forEach((u,i)=>{u.value=pair[i];u.dispatchEvent(new Event('input'))})
 window.scrollBy(0,$('#q'+id).getBoundingClientRect().top-y)
 }
 el.querySelector('.check')?.addEventListener('click',()=>{
 let a=read().trim()
 if(!a||(q.options.startsWith('#')&&!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[%％])?$/.test(a))){el.querySelector('.error').textContent=a?'请输入有效数值':'请先作答';return}
 st.result[id]=grade(q,a);delete st.marked[id];delete st.draft[id];save();rebuild()
 })
 el.querySelector('.retry')?.addEventListener('click',()=>{if(wrong(q))st.marked[id]=true;delete st.result[id];delete st.draft[id];save();rebuild()})
 el.querySelectorAll('.rubric input').forEach(cb=>cb.onchange=()=>{
 let res=exam?currentExam().results[id]:st.result[id]
 res.ticks=[...el.querySelectorAll('.rubric input:checked')].map(x=>+x.value);res.pct=res.ticks.length*100/q.why.split('~').length
 el.querySelector('.self').textContent=q.points?'已得 '+res.pct*q.points/100+' / '+q.points+' 分':'已得 '+res.pct+'%';el.querySelector('.feedback').classList.toggle('correct',res.pct===100)
 st.result[id]={...res};save();if(exam)examStatus();updateNav();updateCounts()
 })
 })
}
function heading(label,title,desc){return '<div class="pagehead"><div class="eyebrow">'+label+'</div><h1>'+title+'</h1><p>'+desc+'</p></div>'}
function practice(c){
 if(!c)return heading('按章训练','章节练习','每章 6 道作业型综合题和 3 道笔记变式题。先独立作答，再逐题看解析。')+essayMenu()+'<div class="grid">'+chapters.map(x=>card(x,true)).join('')+'</div>'
 return '<div class="narrow">'+heading(go('#practice','← 章节练习')+'　 /　 第 '+num(c.i)+' 章',c.title,'对应 '+c.from+' 作业题型　·　不定项选择须全部选对　·　数值可保留两位小数')+go('#essays/c'+(c.i+1),'本章简答题 · 推导与评分 →','switcher')+go('#review/'+c.i,'本章细节选择题 →','switcher')+'<div class="row sethead">'+go(link(c.ls[0]),'回到本章讲解')+'<b id="counts"></b></div>'+c.qs.map((q,i)=>(i===6?'<h2 class="noteheading">笔记变式题</h2>':'')+question(q,i+1)).join('')+'<div class="row">'+go('#practice','← 全部练习')+(c.i<8?go(link(chapters[c.i+1].ls[0]),'学习下一章 →','primary'):go('#exam','模拟考试 →','primary'))+'</div></div>'
}
function updateCounts(){let c=chapters[+location.hash.split('/')[1]];if($('#counts')&&c)$('#counts').textContent='已答对 '+c.qs.filter(right).length+' / '+c.qs.length}
const shuffle=a=>{a=a.slice();for(let j=a.length-1;j>0;j--){let k=Math.floor(Math.random()*(j+1));[a[k],a[j]]=[a[j],a[k]]}return a}
function newExam(){
 let qs=chapters.flatMap(c=>{let all=shuffle([...c.ls.map(l=>l.q),...c.qs]);return ['不定项选择','计算题'].map(t=>all.find(q=>q.type===t))})
 qs.push(...shuffle(bank.filter(q=>!q.points&&!q.detail&&!qs.includes(q)&&q.options!=='?')).slice(0,2))
 let pick=[...qs.filter(q=>q.type==='不定项选择'),...qs.filter(q=>q.type==='计算题'),...shuffle(bank.filter(q=>!q.points&&q.options==='?')).slice(0,2)]
 st.exam={ids:pick.map(q=>q.id),done:false,answers:{},results:{}};save();render()
}
function examPage(){
 let e=st.exam
 if(!e)return '<div class="narrow">'+heading('综合训练','百分制模拟考试','覆盖 9 章，从随堂题与章末题中抽取。每章至少一道选择题和一道计算题。')+'<section class="empty"><div class="big">100 <small>分</small></div><h3>20 道客观题 × 4 分 ＋ 2 道简答 × 10 分</h3><p>不定项选择全部选对才得分。计算结果可保留两位小数。交卷后显示解析，简答题按 4 个评分点自行核分。答案自动保存在本机，可中途离开。</p><button id="start" class="primary">开始答卷　→</button></section></div>'
 return '<div class="narrow">'+heading('综合训练',e.done?'模拟卷复盘':'百分制模拟考试',e.done?'简答题请逐项勾选写到的要点，得分会自动更新。':'计算结果可保留两位小数。所有题目交卷后统一显示解析。')+'<div class="row examstatus"><b id="status"></b><button class="primary" id="finish">'+(e.done?'重新组卷':'交卷')+'</button></div>'+e.ids.map((id,k)=>question(byId[id],k+1,true)).join('')+'<button class="outline" id="backtop">回到卷首 ↑</button></div>'
}
function examStatus(){let e=currentExam();if(!$('#status'))return
 let sum=type=>e.ids.filter(id=>(byId[id].options==='?')===type).reduce((n,id)=>n+e.results[id].pct*(byId[id].points||(type?10:4))/100,0)
 $('#status').textContent=e.done?'总分 '+(sum(true)+sum(false))+' / 100　客观 '+sum(false)+'　自评 '+sum(true):'已作答 '+e.ids.filter(id=>e.answers[id]?.trim()).length+' / '+e.ids.length}
function errors(){
 let qs=bank.filter(wrong)
 return '<div class="narrow">'+heading('查漏补缺','错题本',qs.length?'共有 '+qs.length+' 道待复习。重做时隐藏解析，答对后自动移出。简答题按自评结果记录。':'暂无待复习题。答错的题目和没有拿满分的简答题会出现在这里。')+(qs.length?qs.map(q=>'<div class="errorrow"><div><small>第 '+num(q.l.c.i)+' 章　·　'+q.type+'</small><h4>'+q.prompt+'</h4>'+go(reviewLink(q),'回看讲解　↗')+'</div><button class="outline redo" data-id="'+q.id+'">重做</button></div>').join(''):go('#practice','去做练习 →','primary'))+'</div>'
}
function updateNav(){let r=location.hash.slice(1).split('/')[0]||'home';$('#nav').innerHTML=routes.map((route,j)=>go('#'+route,titles[j]+(j===3&&bank.some(wrong)?'<sup>'+bank.filter(wrong).length+'</sup>':''),route===(r==='final'?'exam':['essay','essays'].includes(r)?'practice':['motion','lesson','notes','pages','review','point'].includes(r)?'home':r)?'active':'')).join('')}
function render(top=true){
 CurveLab.dispose()
 let [r,arg]=location.hash.slice(1).split('/'),c=chapters[+arg],l=lessons[+arg]
 updateNav()
 if(r==='motion'){CurveLab.mount(arg)}
 else if(r==='lesson'&&l){root.innerHTML=article(l);bindLab(labFor(l))}
 else if(r==='notes'){root.innerHTML=noteIndex()}
 else if(r==='practice'){root.innerHTML=practice(c);updateCounts()}
 else if(r==='essays'){root.innerHTML=writingIndex(arg)}
 else if(r==='essay'&&byId['W'+arg]?.code){
  const q=byId['W'+arg],mode=location.hash.split('/')[2]
  root.innerHTML=essayPage(q,mode);bindWriting(q,mode)
 }
 else if(r==='review'){root.innerHTML=detailIndex(c)}
 else if(r==='pages'){root.innerHTML=pageIndex(arg)}
 else if(r==='point'&&details[+arg]){root.innerHTML=detailPage(details[+arg])}
 else if(r==='exam'||r==='final'){
 const mock=r==='final',start=mock?startPaper:newExam
 root.innerHTML=mock?mockPage():'<div class="narrow switcher">'+go('#essays','简答题专题 · 五组 70 分练习 →')+'<br>'+go('#final','2025 秋题型仿真卷 · 15 道选择 ＋ 10 道简答 →')+'</div>'+examPage();examStatus()
 if($('#start'))$('#start').onclick=start
 if($('#finish')){$('#backtop').onclick=()=>scrollTo(0,0);$('#finish').onclick=()=>{
 let e=currentExam();if(e.done){if(confirm(mock?'重新作答将清空本卷答案，原有错题保留到下次交卷。继续吗？':'重新组卷会替换当前试卷，已记录的练习结果保留。确定继续？'))start();return}
 let missed=e.ids.filter(id=>!e.answers[id]?.trim()).length
 if(!confirm((missed?'还有 '+missed+' 道未答，未答题按零分计。':'')+'确认交卷并查看解析？'))return
 e.done=true;for(let id of e.ids){e.results[id]=grade(byId[id],e.answers[id]);st.result[id]={...e.results[id]};delete st.marked[id];delete st.draft[id]}save();render()
 }}
 }else if(r==='errors'){
 let q=byId[arg];if(q?.code){location.replace(essayHref(q));return}root.innerHTML=q?'<div class="narrow">'+heading(go('#errors','← 错题本'),q.l.title,'重做后按照最新结果更新错题本。')+question(q,0)+go('#errors','返回错题本 →','outline')+'</div>':errors()
 $$('.redo').forEach(btn=>btn.onclick=()=>{let id=btn.dataset.id;if(st.result[id]){st.marked[id]=true;delete st.result[id];delete st.draft[id]}save();location.hash=byId[id].code?essayHref(byId[id]):'errors/'+id})
 }else root.innerHTML=home()
 bindQuestions(r==='exam'||r==='final');document.title=(root.querySelector('h1')?.textContent||'宏观经济学')+' · 经原自习室';if(top){
 const src=r==='pages'?document.getElementById('source'+location.hash.split('/')[2]):null
 if(src?.querySelector('.oral'))src.querySelector('.oral').open=true
 const target=src||(r==='lesson'&&['note','try'].includes(location.hash.split('/')[2])?document.getElementById(location.hash.split('/')[2]):null)
 if(target)target.scrollIntoView({block:'start'})
 else scrollTo(0,0)
 }
}
const finder=$('#finder'),searchText=$('#searchText')
function find(){
 let k=searchText.value.trim().toLowerCase()
 let hits=lessons.filter(l=>[l.title,l.lead,l.body,l.formula,l.example,l.trap,l.c.title,l.q.prompt,...l.c.qs.filter(q=>q.l===l&&q.id[0]!=='N').map(q=>q.prompt)].join(' ').toLowerCase().includes(k))
 let hitsNotes=k?noteSections.filter(n=>[n.title,n.body,n.q.prompt,'第'+n.source+'讲'].join(' ').toLowerCase().includes(k)):[]
 $('#results').innerHTML=hitsNotes.map(n=>go(noteLink(n.l),'<small>笔记第 '+n.source+' 讲　·　'+n.l.c.title+'</small><strong>'+n.title+'</strong>')).join('')+hits.map(l=>go(link(l),'<small>'+num(l.c.i)+' · '+num(l.i)+'　'+l.c.title+'</small><strong>'+l.title+'</strong>')).join('')+(k?details.filter(d=>[d.title,d.body,d.q.prompt,d.q.options].join(' ').toLowerCase().includes(k)).map(d=>go(detailLink(d),'<small>细节题 · '+sources(d)+'</small><strong>'+d.title+'</strong>')).join('')+CurveLab.hits(k)+writingHits(k)+findPages(k):'')||'<p>没有匹配结果，请试试更短的关键词。</p>'
}
$('#search').onclick=()=>{finder.showModal();searchText.value='';find();searchText.focus()}
searchText.oninput=find;$('#close').onclick=()=>finder.close();$('#results').onclick=e=>{if(e.target.closest('a'))finder.close()}
document.addEventListener('keydown',e=>{if(e.key==='/'&&!finder.open&&!['TEXTAREA','INPUT','SELECT'].includes(e.target.tagName)){e.preventDefault();$('#search').click()}})
addEventListener('hashchange',()=>render());render()
