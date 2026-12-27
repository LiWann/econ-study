'use strict'
const CurveLab=(()=>{
const {cases,story,f}=FlowLessons
const colors=['#087762','#c15a26','#5264a6'],ink='#173f3b',gray='#94a5a1'
const lookup=id=>cases.find(c=>c.id===id)||cases[0]
const lessonIds=[['saveLess','deficit','quota','flight','pessimism'],['priceOnly','tech','exports','reform','oil','surprise','disaster']]
const essayIds={A9:'surplus',B9:'exportBan',C9:'inflow',D9:'pessimism',E9:'mix',A10:'exports',B10:'stabilize',C10:'reform',D10:'expected',E10:'scar'}
const pair={deficit:'surplus',saveLess:'saveMore',investment:'slowInvestment',quota:'exportBan',flight:'inflow',pegIn:'pegOut',exports:'temporary',oil:'cheap',stabilize:'target',tech:'damage',rebuild:'disaster',expected:'surprise'}
const compare=id=>pair[id]||Object.keys(pair).find(k=>pair[k]===id)
const icon='<svg width="48" height="39" viewBox="0 0 48 39" fill="none" aria-hidden="true"><path d="M3 2v33h42" stroke="#74a59c" stroke-width="1.6"/><path d="M8 29L37 5M16 29L45 5" stroke="#107265" stroke-width="2.3"/><path d="M8 5L42 30" stroke="#bf602c" stroke-width="2.3"/><circle cx="28.5" cy="20" r="4" stroke="white" fill="#16433d" stroke-width="1.4"/></svg>'
function entry(){
 return '<div class="curveEntry">'+icon+'<div><strong>曲线分步动画</strong><span>先看哪条线移动，再看均衡点怎么走</span></div>'+go('#motion/deficit','08　开放经济 →')+go('#motion/exports','09　总需求与总供给 →')+'</div>'
}
function shortcut(id){
 return id?go('#motion/'+id,'<span>▶　逐步看图</span>　'+lookup(id).name+'　→','curveJump'):''
}
const lessonLink=l=>shortcut(lessonIds[l.c.i-7]?.[l.i])
const essayLink=q=>shortcut(essayIds[q.code])
const hits=k=>cases.filter(c=>(c.name+c.question+c.cause).toLowerCase().includes(k)).map(c=>go('#motion/'+c.id,'<small>曲线动画 · 第 '+c.ch+' 章</small><strong>'+c.name+'</strong>')).join('')
// 横坐标是数量，纵坐标是价格。把每条曲线存为给定价格时的数量函数。
function panels(c,state){
 if(c.ch===9){
  const [d,k,cost,w,p]=state,ad=y=>200+d-y,sras=y=>y+k+cost-w
  const slope=c.id==='priceOnly'
  return [{name:slope?'沿总需求曲线读数':'总需求与总供给',x:'真实产出 Y',y:'物价 P',xr:[56,144],yr:[56,144],p,
   curves:slope?[[1,'AD 总需求',ad]]:[[1,'AD 需求',ad],[0,'SRAS 短期供给',sras],[2,'LRAS 长期供给',()=>100+k]],
   values:slope?[['需求量',ad(p)]]:[['需求',ad(p)],['供给',sras(p)],['Y*',100+k]]}]
 }
 if(!c.delta){
  const [n,e,o]=state
  return [{name:'外汇市场 · 固定汇率',x:'本币数量',y:'真实汇率 ε',xr:[0,12],yr:[.2,1.8],p:e,
   curves:[[0,'合计净供给',()=>n+o],[1,'NX 净需求',y=>15-10*y]],values:[['私人',n],['央行',o],['合计',n+o]],target:true}]
 }
 const [s,i,n,x,r,rn,b,e]=state
 return [
 {name:'可贷资金市场',x:'资金量',y:'真实利率 r (%)',xr:[16,44],yr:[0,10],p:r,curves:[[0,'S 储蓄',y=>20+2*y+s],[1,'I＋NCO 需求',y=>40+i+n-2*y]],values:[['供给',20+2*r+s],['需求',40+i+n-2*r]]},
 {name:'资本净流出',x:'资本净流出量',y:'真实利率 r (%)',xr:[0,12],yr:[0,10],p:rn,curves:[[1,'NCO 资本净流出',y=>10+n-y]],values:[['NCO',10+n-rn]]},
 {name:'外汇市场',x:'本币数量',y:'真实汇率 ε',xr:[0,12],yr:[.2,1.8],p:e,curves:[[0,'NCO 本币供给',()=>b],[1,'NX 本币需求',y=>15+x-10*y]],values:[['供给',b],['需求',15+x-10*e]]}]
}
function chart(panel,base,prev,i,frame){
 const {xr,yr,p,curves,values}=panel,[xl,xh]=xr,[yl,yh]=yr
 const X=x=>47+(x-xl)*285/(xh-xl),Y=y=>205-(y-yl)*171/(yh-yl)
 const path=(x,y,u,v,color,w=1,dash='')=>'<path d="M'+x+' '+y+'L'+u+' '+v+'" fill="none" stroke="'+color+'" stroke-width="'+w+'" stroke-dasharray="'+dash+'"/>'
 const text=(x,y,s,anchor='middle',color='#5f7370')=>'<text x="'+x+'" y="'+y+'" font-size="12" text-anchor="'+anchor+'" fill="'+color+'">'+s+'</text>'
 const dot=(x,y,co,r)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+co+'" stroke="#fff" stroke-width="1.7"/>'
 const arrow=(a,b,y,co)=>{
  const v=Math.sign(b-a),u=b-6*v
  if(Math.abs(a-b)<8)return ''
  return path(a,y,u,y,co,2.2)+'<path fill="'+co+'" d="M'+b+' '+y+'L'+u+' '+(y-4)+'v8Z"/>'
 }
 const id='box'+i
 const line=(fn,color,w,dash='')=>path(X(fn(yl)),Y(yl),X(fn(yh)),Y(yh),color,w,dash)
 let g='<defs><clipPath id="'+id+'"><rect x="47" y="34" width="285" height="171"/></clipPath></defs>'
 g+=text(7,17,panel.y,'start',ink)+text(337,244,panel.x,'end',ink)
 const xs=curves.slice(0,2).map(l=>l[2](p)),u=X(xs[0]),v=Y(p),z=X(xs.at(-1)),same=Math.abs(u-z)<.5
 for(let k=0;k<=4;k++){
  const a=xl+(xh-xl)*k/4,b=yl+(yh-yl)*k/4
  g+=path(X(a),34,X(a),205,'#e8ede9')+path(47,Y(b),332,Y(b),'#e8ede9')
  if(Math.abs(X(a)-u)>29||!same)g+=text(X(a),222,f(a))
  if(Math.abs(Y(b)-v)>18)g+=text(38,Y(b)+4,f(b),'end')
 }
 g+=path(47,31,47,205,'#8a9e99',1.25)+path(47,205,337,205,'#8a9e99',1.25)
 g+='<g clip-path="url(#'+id+')">'
 if(panel.target)g+=path(47,Y(1),332,Y(1),colors[2],1.6,'4 4')
 const arrows=[]
 curves.forEach(([col,_,fn],j)=>{
  const orig=base.curves[j][2],was=prev.curves[j][2]
  if(Math.abs(fn(yl)-orig(yl))>.001)g+=line(orig,gray,1.6,'5 4')
  if(Math.abs(was(yl)-orig(yl))>.001&&Math.abs(was(yl)-fn(yl))>.001)g+=line(was,colors[col],1.35,'2 5')
  const ys=col===1?[.78,.23,.64,.34]:col===0?[.24,.78,.35,.65]:[.88,.12]
  for(const frac of ys){
   const y=yl+(yh-yl)*frac,a=X(was(y)),b=X(fn(y))
   if(Math.min(a,b)>48&&Math.max(a,b)<331&&Math.abs(y-p)>.08*(yh-yl)){arrows.push(arrow(a,b,Y(y),colors[col]));break}
  }
 })
 if(frame.distance&&curves[2]){
  const x2=X(curves[2][2](p))
  g+='<rect x="'+Math.min(x2,u)+'" y="34" width="'+Math.abs(u-x2)+'" height="171" fill="#647abc" opacity=".13"/>'
 }
 curves.forEach(([col,_,fn])=>g+=line(fn,colors[col],col===2?2.2:2.8))
 g+=arrows.join('')+path(47,v,Math.max(u,z),v,ink,1.2,'3 4')
 for(const pos of new Set([u,z]))g+=path(pos,v,pos,205,ink,1.1,'3 4')
 if(!same)g+=path(u,v,z,v,'#bc8630',4)
 const ox=X(base.curves[0][2](base.p)),oy=Y(base.p)
 g+=dot(ox,oy,gray,5.1)
 // 沿未改变的曲线作轨迹标记。原点和上一帧读数可能不同。
 if(same){
  for(let j=0;j<Math.min(2,curves.length);j++){
   const fn=curves[j][2],last=prev.curves[j][2]
   if(Math.abs(fn(p)-last(p))>.001)continue
   const a=X(last(prev.p)),b=Y(prev.p),length=Math.hypot(a-u,b-v)
   if(length>11){
    const angle=Math.atan2(v-b,u-a)*180/Math.PI
    g+=dot(a,b,'#f8fcf9',4.5)+'<circle cx="'+a+'" cy="'+b+'" r="4.4" fill="none" stroke="'+ink+'" stroke-width="1.5"/>'
    g+='<g transform="translate('+a+' '+b+') rotate('+angle+')">'+arrow(4,length-5,0,ink)+'</g>'
   }
  }
  g+=dot(u,v,ink,5.8)
 }
 else g+=dot(u,v,colors[curves[0][0]],5.4)+dot(z,v,colors[curves[1][0]],5.4)
 g+='</g><rect x="1" y="'+(v-10)+'" width="41" height="20" rx="5" fill="#dcefe8"/>'+text(21.5,v+4,f(p),'middle',ink)
 if(same)g+='<rect x="'+(u-20)+'" y="207" width="40" height="20" rx="5" fill="#e0f0e9"/>'+text(u,221,f(xs[0]),'middle',ink)
 const read=[panel.y.split(' ').at(-1)==='(%)'?'r '+f(p)+'%':(panel.y.includes('ε')?'ε ':'P ')+f(p),...values.map(([n,val])=>n+' '+f(val))]
 return '<svg viewBox="0 0 350 250" role="img" aria-label="'+panel.name+'，'+read.join('，')+'">'+g+'</svg><div class="flLegend">'+curves.map(([col,label])=>'<span style="--tone:'+colors[col]+'">'+label+'</span>').join('')+'</div><div class="flRead">'+read.map(t=>'<span>'+t+'</span>').join('')+'</div>'
}
function range(c){
 if(['mix','pessimism'].includes(c.id))return ['储蓄供给增加',2,c.id==='mix'?6:14,2,4]
 if(['reform','disaster','scar'].includes(c.id))return ['总需求增加',4,28,4,20]
}
function basics(c){
 if(c.ch===9)return 'AD 表示在不同物价下想买的本国产品数量，SRAS 表示工资与预期暂时给定时企业愿意提供的数量。LRAS 是由设备、劳动与技术决定的长期产能。~示例从 Y＝100、P＝100 出发。AD 为 Y＝200－P，SRAS 为 Y＝Y*＋(P－Pᵉ)，最初 Y* 和预期物价 Pᵉ 都是 100。暂时成本冲击另加在短期供给上。图中移动的中间帧只展示推导顺序。'
 if(!c.delta)return '先只分析眼前的兑换压力，给定利率和两国物价。绿色竖线是私人和官方合计拿来换外币的本币净额。橙线是购买本国净出口所需要的本币。蓝色横虚线是央行要守住的汇率。'
 return '本章给定国内产出和物价，假设汇率浮动。r 是国内真实利率，5 表示 5%。ε 是本国一篮商品与外国同篮商品折成同币后的价格比，升高表示本币真实升值。~图一，出借资金来自国民储蓄 S＝20＋2r。用途包括在国内购置新资本 I＝30－r 和对外净投资 NCO＝10－r，交点满足 S＝I＋NCO。~图二，NCO 等于居民买外国资产减去外国人买本国资产。把图一的利率带入，就能读出净流出量。~图三，NX＝出口－进口＝15－10ε。给定 r 后，本币供给竖线画在 NCO 处。均衡满足 NX＝NCO。三张图描述同一个均衡。分步推导时，还没有轮到的图暂时保留上一步的读数。'
}
function page(c){
 const ch=c.ch,group=cases.filter(a=>a.ch===ch),dual=range(c),three=ch===8&&c.delta
 const contrast=compare(c.id),related=contrast?go('#motion/'+contrast,'对照看 · '+lookup(contrast).name+' →'):''
 return '<div class="fl"><div class="flHead"><div>'+go('#home','← 课程目录')+'<h1>曲线分步动画</h1></div><div class="flCh">'+go('#motion/deficit','08　开放经济',ch===8?'on':'')+go('#motion/exports','09　总需求与总供给',ch===9?'on':'')+'</div></div>'+
 '<div class="flSetup"><label>选择情形<select id="flCase">'+group.map((d,i)=>'<option value="'+d.id+'" '+(c===d?'selected':'')+'>'+num(i)+'　'+d.name+'</option>').join('')+'</select></label><h3>'+c.question+'</h3></div>'+
 '<div class="flBox"><div class="flTrack" id="flTrack"></div>'+
 (dual?'<label class="flAdjust">'+dual[0]+' <b id="flAmount">'+dual[4]+'</b><input type="range" min="'+dual[1]+'" max="'+dual[2]+'" step="'+dual[3]+'" value="'+dual[4]+'" id="flRange"><span>拖动比较不同幅度</span></label>':'')+
 '<div class="flBody '+(three?'three':'one')+'"><div class="flFigures">'+(three?'<div class="flTabs">'+['① 资金','② 净流出','③ 外汇'].map((s,i)=>'<button data-graph="'+i+'">'+s+'</button>').join('')+'</div>':'')+
 '<div id="flGraphs">'+panels(c,story(c)[0].state).map((p,i)=>'<section class="flPlot"><h4>'+(three?'0'+(i+1)+'　':'')+p.name+'</h4><div id="flGraph'+i+'"></div></section>').join('')+'</div>'+
 '<div class="flKey">灰色为初始位置，横箭头指示移线方向。<span>空心点是沿线移动的起点，金线表示供求缺口。</span></div></div>'+
 '<div id="flText" aria-live="polite"></div></div>'+
 '<div class="flTools"><button id="flReset" aria-label="重置动画" title="回到起点">↺ <span>重置</span></button><button id="flReplay" title="重看这一步">重播<span>本步</span></button><button id="flAuto">▶ 播放</button><button id="flPrev" class="outline">上一步</button><button id="flNext" class="primary">下一步 →</button></div></div>'+
 '<div class="flLinks">'+go(link(chapters[ch-1].ls[c.lesson-1]),'回到本节讲解 ↗')+related+(c.essay?go('#essay/'+c.essay,'练习简答题 '+c.essay+' →'):'')+'</div>'+
 '<details class="flBasics"><summary>第一次看图？先认坐标、符号和计算公式</summary>'+paras(basics(c))+'<p>数值用于示范，采用简化线性函数。箭头比较上一步与当前曲线的位置，彩色点线表示上一步的曲线。可用键盘左右方向键换步。</p></details>'+
 '<details class="flBasics"><summary>全部情形 · '+group.length+' 种</summary><div class="flList">'+group.map((d,i)=>go('#motion/'+d.id,num(i)+'　'+d.name,c===d?'on':'')).join('')+'</div></details></div>'
}
let stop=null
function dispose(){if(stop){stop();stop=null}}
function mount(id){
 const c=lookup(id)
 root.innerHTML=page(c)
 let frames=story(c),at=0,displayed=frames[0].state,raf=0,timer=0,auto=false,view=0,paused=false,from,elapsed=0,duration=0
 const base=panels(c,frames[0].state),reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const btn=name=>document.getElementById('fl'+name)
 const prev=btn('Prev'),next=btn('Next'),play=btn('Auto'),replay=btn('Replay')
 btn('Track').innerHTML=frames.map((a,i)=>'<button data-at="'+i+'"><span>'+(i+1)+'</span>'+a.short+'</button>').join('')
 function visible(index){
  view=index
  $$('.flPlot').forEach((el,i)=>{el.classList.toggle('flSelected',i===view);el.classList.toggle('active',i===frames[at].focus)})
  $$('.flTabs button').forEach((el,i)=>{el.classList.toggle('flSelected',i===view);el.setAttribute('aria-pressed',String(i===view))})
 }
 function draw(state){
  displayed=state
  const prior=panels(c,frames[Math.max(0,at-1)].state)
  panels(c,state).forEach((p,i)=>{btn('Graph'+i).innerHTML=chart(p,base[i],prior[i],i,frames[at])})
 }
 function describe(){
  const m=frames[at]
  btn('Text').innerHTML='<div class="flGuide"><div class="eyebrow">第 '+(at+1)+' / '+frames.length+' 步</div><h2>'+m.title+'</h2><div class="flMath">'+m.math+'</div></div><div>'+paras(m.body)+'<div class="flTip">'+m.tip+'</div></div>'
  $$('#flTrack button').forEach((el,i)=>{el.classList.toggle('past',i<at);el.setAttribute('aria-current',i===at?'step':'false')})
  prev.disabled=at===0;next.textContent=at===frames.length-1?'再看 ↺':'下一步 →'
  replay.disabled=at===0;visible(m.focus)
 }
 function halt(){cancelAnimationFrame(raf);clearTimeout(timer);raf=timer=0}
 function controls(){
  play.textContent=auto?'Ⅱ 暂停':paused?'▶ 继续':'▶ 播放'
  play.setAttribute('aria-pressed',String(auto))
 }
 function wait(){
  if(!auto)return
  if(at===frames.length-1){auto=false;controls();return}
  timer=setTimeout(()=>show(at+1,true),Math.max(5600,frames[at].body.length*79))
 }
 function animate(){
  const target=frames[at].state,begin=performance.now()-elapsed
  function tick(t){
   elapsed=Math.max(0,t-begin)
   const x=duration?Math.min(1,elapsed/duration):1,k=x*x*(3-2*x)
   draw(x===1?target:from.map((v,i)=>v+(target[i]-v)*k))
   if(x<1)raf=requestAnimationFrame(tick)
   else{raf=0;wait()}
  }
  tick(performance.now())
 }
 function reveal(){
  const box=$('.flBox').getBoundingClientRect()
  if(box.top<-6||box.bottom>innerHeight+3)window.scrollBy(0,box.top-8)
 }
 function show(index,running=false,redo=false){
  halt();auto=running;paused=false
  at=Math.max(0,Math.min(frames.length-1,index))
  from=redo?frames[Math.max(0,at-1)].state:displayed
  elapsed=0;duration=reduced.matches?0:950
  describe();controls();reveal();animate()
 }
 function toggle(){
  if(auto){paused=!!raf;halt();auto=false;controls();return}
  if(paused){paused=false;auto=true;controls();animate();return}
  if(at===frames.length-1&&!raf){show(0,true);return}
  auto=true;controls()
  if(!raf)show(at+1,true)
 }
 btn('Case').onchange=e=>location.hash='motion/'+e.target.value
 btn('Reset').onclick=()=>show(0)
 replay.onclick=()=>show(at,false,true)
 prev.onclick=()=>show(at-1)
 next.onclick=()=>show(at===frames.length-1?0:at+1)
 play.onclick=toggle
 $$('#flTrack button').forEach((el,i)=>el.onclick=()=>show(i,false,i===at))
 $$('.flTabs button').forEach((el,i)=>el.onclick=()=>visible(i))
 if(btn('Range'))btn('Range').oninput=e=>{
  halt();auto=false;paused=false;btn('Amount').textContent=e.target.value
  frames=story(c,+e.target.value)
  if(!at||frames[at].short==='冲击结束'||(c.id==='scar'&&at===frames.length-1))at=frames.findIndex(a=>a.short==='短期交点'||a.short==='调利率')
  describe();controls();draw(frames[at].state)
 }
 const keys=e=>{
  if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||document.querySelector('dialog[open]')||e.target.matches('select,input,textarea'))return
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();show(at+(e.key==='ArrowLeft'?-1:1))}
 }
 document.addEventListener('keydown',keys)
 stop=()=>{halt();document.removeEventListener('keydown',keys)}
 describe();controls();draw(displayed)
}
return {entry,mount,dispose,lessonLink,essayLink,hits,panels}
})()
