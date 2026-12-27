'use strict'
function loadEssays(){
 return essayText.trim().split('\n').map(line=>{
  const [code,loc,topic,prompt,steps,answer,marks,pitfall]=line.split('|')
  const [c,j]=loc.split('.').map(Number),l=chapters[c-1].ls[j-1]
  const criteria=marks.split('~'),q=item(l,'W'+code,[prompt,'?',criteria.map((_,i)=>'要点 '+(i+1)).join('^'),marks])
  Object.assign(q,{code,topic,steps,answer,pitfall,criteria,points:2*criteria.length,series:code[0],position:+code.slice(1)})
  return q
 })
}
const writingGroups=[...'ABCDE']
const essayHref=(q,mode='')=>'#essay/'+q.code+(mode?'/'+mode:'')
function essayMenu(){
 return '<div class="writingLink">'+go('#essays','<span><strong>简答题专题</strong>　50 题 · 逐步推导、卷面答案与得分点</span><b>按章练习 →</b>')+go('#essays/A','每组 70 分 · 从 A 组开始 →')+'</div>'
}
function essaySet(key){
 if(writingGroups.includes(key))return essays.filter(q=>q.series===key)
 return essays.filter(q=>key==='c'+(q.l.c.i+1))
}
function writingScore(list){
 const graded=list.filter(q=>score(q)!=null)
 const max=list.reduce((s,q)=>s+q.points,0)
 const total=graded.reduce((s,q)=>s+2*st.result[q.id].ticks.length,0)
 return '已评 '+graded.length+' / '+list.length+' 题　·　'+total+' / '+max+' 分'
}
function writingIndex(key){
 const sets=writingGroups.includes(key),chapter=chapters.find(c=>'c'+(c.i+1)===key),list=essaySet(key)
 const menu='<div class="writingTabs">'+go('#essays','全部章节',!key?'selected':'')+chapters.map(c=>go('#essays/c'+(c.i+1),num(c.i),c===chapter?'selected':'')).join('')+'</div>'+
 '<div class="writingTabs"><b>按卷练习</b>'+writingGroups.map(k=>go('#essays/'+k,k+' 组',key===k?'selected':'')).join('')+'</div>'
 const group=(name,qs,where)=>{
  const next=qs.find(q=>st.draft[q.id]?.trim())||qs.find(q=>score(q)==null)||qs.find(wrong)||qs[0]
  return '<section class="writeGroup"><div class="row"><div><h3>'+name+'</h3><small>'+writingScore(qs)+'</small></div>'+go(essayHref(next,where),qs.some(q=>st.draft[q.id]||score(q)!=null)?'继续练习 →':'开始练习 →','outline')+'</div>'+
   qs.map(q=>go(essayHref(q,where),'<small>'+q.code+'</small><span>'+q.topic+'</span><b>'+(score(q)!=null?st.result[q.id].ticks.length*2+' / '+q.points+' 分':(st.draft[q.id]?'草稿 · ':st.marked[q.id]?'重练 · ':'')+q.points+' 分')+'</b>', 'writeRow '+(right(q)?'passed':wrong(q)?'again':''))).join('')+'</section>'
 }
 return '<div class="narrow writing">'+heading(go('#home','← 课程目录')+'　/　'+go('#pages/paper','去年卷考点 ↗'),'简答题专题','50 道原创题，按九章复习，也可按去年卷的题序练习。第 2 章分增长、就业两类，其余各章各 5 题。每组 10 题、70 分，两种入口共享作答记录。推导、卷面答案与评分细则供自学参考。')+menu+
 (sets?group(key+' 组 · 70 分',list,key):(chapter?[chapter]:chapters).map(c=>group(num(c.i)+'　'+c.title,essaySet('c'+(c.i+1)),'c'+(c.i+1))).join(''))+
 go('#final','进入百分制仿真卷 →','primary')+'</div>'
}
function essayPage(q,mode){
 const bySet=writingGroups.includes(mode)&&mode===q.series,c=q.l.c,key=bySet?mode:'c'+(c.i+1)
 const list=essaySet(key),i=list.indexOf(q),res=st.result[q.id],back='#essays/'+key
 const sub=bySet?mode+' 组 · 70 分':c.title
 const summary=heading(go('#essays','← 简答题专题')+'　/　'+go(back,sub),q.topic,'第 '+(i+1)+' / '+list.length+' 题　·　'+q.points+' 分　·　参照 2025 秋简答第 '+q.position+' 题的题型与分值')
 const input='<section class="writePrompt"><div class="eyebrow">'+q.code+'　/　第 '+num(c.i)+' 章　·　'+q.points+' 分</div><h3>'+q.prompt.replace(/([①②])/g,'<br>$1')+'</h3>'+
 (res?.paper&&!res.a?'<span hidden>':'')+'<label for="response">我的答案</label><textarea id="response" rows="6" '+(res?'readonly':'')+' placeholder="先写判断，再写依据、推导和成立条件。也可以在纸上作答。">'+esc(res?.a??st.draft[q.id]??'')+'</textarea>'+(res?.paper&&!res.a?'</span>':'')+
 '<div class="writeActions">'+(res?'<button class="outline" id="restart">重新作答</button>':'<button class="primary" id="assess">提交并自评</button><button class="outline" id="onpaper">已在纸上作答</button>')+
 '<span role="status" id="saveStatus">'+(res?.paper?'纸上作答':res?'已提交':st.draft[q.id]?'草稿已保存':'')+'</span></div></section>'
 const guide='<details class="guide" '+(res?'open':'')+'><summary>'+(res?'推导与参考答案':'直接看讲解与得分点')+'</summary>'+
 '<section><h3>逐步推导</h3><ol>'+q.steps.split('~').map(t=>'<li>'+t+'</li>').join('')+'</ol>'+(typeof examDiagram==='function'?examDiagram(q):'')+CurveLab.essayLink(q)+'</section>'+
 '<section class="modelAnswer"><h3>卷面参考答案</h3>'+paras(q.answer)+'</section>'+
 '<section><h3>得分点 <small>每项 2 分 · 共 '+q.points+' 分</small></h3><p class="writeHint">'+(res?'只勾选自己写出的要点。相同含义的表述也可给分。':'先提交答案或选择纸上作答，即可勾选自评。')+' 分值拆分为自评建议。</p>'+
 q.criteria.map((t,j)=>'<label class="writeMark"><input type="checkbox" value="'+j+'" '+(!res?'disabled':res.ticks.includes(j)?'checked':'')+'><span>'+t+'</span><b>2 分</b></label>').join('')+
 '<div id="writeTotal" aria-live="polite"></div></section><div class="trap"><b>易失分处</b>'+q.pitfall+'</div>'+go(link(q.l),'回看原理 · '+q.l.title+' →')+'</details>'
 return '<div class="narrow writing">'+summary+input+guide+'<div class="row next">'+(i?go(essayHref(list[i-1],key),'← 上一题'):go(back,'← 本组目录'))+(i+1<list.length?go(essayHref(list[i+1],key),'下一题 →','primary'):go(back,'查看得分 →','primary'))+'</div></div>'
}
function bindWriting(q,mode){
 const box=$('#response'),feedback=$('#saveStatus')
 const refresh=()=>{
  const res=st.result[q.id]
  if(!res)return
  const set=essaySet(q.series)
  $('#writeTotal').textContent='本题 '+2*res.ticks.length+' / '+q.points+' 分　｜　'+q.series+' 组 '+writingScore(set)
 }
 refresh()
 box.oninput=()=>{st.draft[q.id]=box.value;save();feedback.textContent=safe?'草稿已保存':'未能保存草稿'}
 function submit(paper){
  if(!paper&&!box.value.trim()){feedback.textContent='请先写下答案，或选择纸上作答';box.focus();return}
  st.result[q.id]={...grade(q,box.value),paper}
  delete st.draft[q.id];delete st.marked[q.id];save();render(false);$('.guide').scrollIntoView({block:'start'})
 }
 if($('#assess')){$('#assess').onclick=()=>submit(false);$('#onpaper').onclick=()=>submit(true)}
 if($('#restart'))$('#restart').onclick=()=>{
  if(!confirm('清空本题答案与自评，重新练习？'))return
  if(wrong(q))st.marked[q.id]=true
  delete st.result[q.id];delete st.draft[q.id];save();render();$('#response').focus()
 }
 $$('.writeMark input').forEach(cb=>cb.onchange=()=>{
  const ticks=$$('.writeMark input:checked').map(el=>+el.value)
  Object.assign(st.result[q.id],{ticks,pct:100*ticks.length/q.criteria.length})
  save();refresh();updateNav()
 })
}
function writingHits(k){
 return essays.filter(q=>[q.topic,q.prompt,q.answer,q.steps].join(' ').toLowerCase().includes(k)).map(q=>go(essayHref(q),'<small>简答专题 · '+q.code+' · '+q.points+' 分</small><strong>'+q.topic+'</strong>')).join('')
}
