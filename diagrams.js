// 图中参数是示意坐标。实线是移动后的曲线或未移动的曲线，虚线表示原位置。
function econPanel(title,kind,a,b,caption){
 const X=x=>28+1.91*x,Y=y=>165-1.38*y,green='#106055',red='#a64621',grey='#8d9e98'
 const graph=(x,y,u,v,color,old=false)=>'<line x1="'+X(x)+'" y1="'+Y(y)+'" x2="'+X(u)+'" y2="'+Y(v)+'" stroke="'+color+'" stroke-width="'+(old?1.6:2.2)+'" '+(old?'stroke-dasharray="5 4"':'')+'/>'
 const dot=(x,y,color)=>'<circle cx="'+X(x)+'" cy="'+Y(y)+'" r="4.2" fill="'+color+'" stroke="white" stroke-width="1.4"/>'
 const label=(x,y,t,c)=>'<text x="'+X(x)+'" y="'+Y(y)+'" fill="'+c+'" text-anchor="middle">'+t+'</text>'
 const fx=kind==='fx',capital=kind==='capital',ad=kind==='ad',vert=kind==='long'
 const xlabel=ad||vert?'Y':fx?'本币量':capital?'NCO':'资金量'
 const ylabel=ad||vert?'P':fx?'ε':'r'
 let g='<path d="M28 18V165H226" fill="none" stroke="#82938d" stroke-width="1.2"/>'+label(-7,99,ylabel,green)+label(93,-12,xlabel,green)
 function curve(slope,shift,name,color){
  const y=x=>50+slope*(x-50-shift)
  const left=Math.max(5,6+shift),right=Math.min(95,94+shift)
  if(shift)g+=graph(6,y(6+shift),94,y(94+shift),grey,true)
  g+=graph(left,y(left),right,y(right),color)
  const lx=right-(slope>0?5:10)
  g+=label(lx,y(lx)+(slope>0?9:10),name,color)
 }
 let nx,ny
 if(capital){
  curve(-1,b,'NCO',red);ny=50+a;nx=50+b-a
 }else{
  curve(-1,b,fx?'NX':ad||vert?'AD':'I + NCO',red)
  if(fx||vert){
   if(a)g+=graph(50,5,50,93,grey,true)
   g+=graph(50+a,5,50+a,93,green)+label(50+a,99,fx?'NCO':'LRAS',green)
   nx=50+a;ny=50+b-a
  }else{
   curve(1,a,ad?'SRAS':'S',green)
   nx=50+(a+b)/2;ny=50+(b-a)/2
  }
 }
 g+=graph(nx,0,nx,ny,'#a3b7af',true)+graph(0,ny,nx,ny,'#a3b7af',true)
 g+=dot(50,50,grey)+dot(nx,ny,'#102e2b')
 return '<figure><b>'+title+'</b><svg viewBox="0 0 246 192" role="img" aria-label="'+title+'，'+caption+'">'+g+'</svg><figcaption>'+caption+'</figcaption></figure>'
}
function examDiagram(q){
 const open={
 A9:[20,0,0,0,'储蓄供给右移','沿原曲线向右下方移动','本币供给增加，ε 下降'],
 B9:[0,0,0,-20,'两条曲线都不移','利率和净流出不变','需求左移，ε 降、NX 不变'],
 C9:[0,-22,-22,0,'资金需求左移','曲线左移，降息部分抵消','本币供给减少，ε 上升'],
 D9:[14,-14,0,0,'利率下降，图示成交量恰好不变','沿原曲线增加','本币供给右移，ε 下降'],
 E9:[10,20,20,0,'需求右移较多，r 上升','曲线右移，利率上升抵消一部分','供给右移，ε 下降']
 }[q.code]
 let panels=[],note=''
 if(open){
  const [s,d,n,x,t1,t2,t3]=open,dr=(d-s)/2
  panels=[['① 可贷资金','funds',s,d,t1],['② 资本净流出','capital',dr,n,t2],['③ 外汇','fx',n-dr,x,t3]]
  note=q.code==='D9'?'这里画出两条线同幅移动的一例。两者幅度不同，资金成交量既可能增加，也可能减少。':'三图按顺序读取。先确定真实利率 r，再确定资本净流出 NCO，最后确定真实汇率 ε。'
 }else{
  panels={
   A10:[['① 工资未调整','ad',0,-24,'需求下降，产出和物价都下降'],['② 外需持续低迷','ad',24,-24,'工资下调后产出恢复，物价更低'],['③ 外需迅速恢复','ad',0,0,'若工资未变，回到原交点']],
   B10:[['① 无干预','ad',-20,0,'产出下降，物价上涨'],['② 稳产出','ad',-20,20,'扩大需求，物价更高'],['③ 稳物价','ad',-20,-20,'收缩需求，产出更低']],
   C10:[['① 需求扩张更强','ad',10,26,'产出增加，物价上涨'],['② 供给扩张更强','ad',26,10,'产出增加，物价下降']],
   D10:[['① 未预见扩张','ad',0,20,'短期交点为 Y＝110、P＝55'],['② 已准确预见','ad',-20,20,'工资已调整，Y＝100、P＝60']],
   E10:[['① 震后短期','ad',-12,24,'图示需求作用较强，产出暂增'],['② 甲的长期结果','long',0,0,'需求和产能恢复，回到原点'],['③ 乙的长期结果','long',-19,0,'自然产出降低，最终物价更高']]
  }[q.code]
  note={A10:'每幅图都与冲击前相比。后两幅是不同结局。',B10:'三幅图都与能源涨价前相比，短期供给收缩幅度相同。',C10:'两图都画短期。判断后续工资时，还要比较短期产出和新的自然产出。',D10:'两图采用同一条新总需求，区别在于签约时的价格预期。',E10:'首图只画一种可能。若短期供给收缩更强，短期产出也可能下降。后两图画长期总供给。'}[q.code]
 }
 if(!panels)return ''
 return '<div class="ecoCharts"><h4>图形推导</h4><p>'+note+'</p><div class="ecoGrid">'+panels.map(args=>econPanel(...args)).join('')+'</div><small>虚线表示移动前的曲线或辅助线。灰点为原均衡，深色点为新均衡，重合时只显示深色点。图示方向，不按数值比例绘制。</small></div>'
}
