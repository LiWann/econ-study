const labs=[
 ['换个价格，看 GDP 怎么变','面包价格',1,6,.5,3,' 元','牛奶价格',2,10,1,6,' 元'],
 ['复利会拉开多大差距','年增长率',1,8,.5,3,'%','年数',5,80,5,40,' 年'],
 ['储蓄、投资和真实利率','政府赤字',0,15,1,5,'','投资需求增量',0,10,1,0,''],
 ['同一笔回报，今天值多少','年利率',0,15,.5,5,'%','等待期',1,30,1,10,' 年'],
 ['银行如何逐轮创造存款','准备金率',5,50,5,20,'%','每轮贷款留作现金的比例',0,50,5,0,'%'],
 ['货币增长一定带来通胀吗','货币增速',-10,30,1,10,'%','流通速度增速',-15,15,1,0,'%'],
 ['通胀差与本币升贬值','国内通胀率',0,50,1,25,'%','国外通胀率',0,50,1,5,'%'],
 ['从利率到汇率，读懂三张图','外生冲击',0,4,1,0,'','冲击幅度',1,6,1,4,''],
 ['短期与长期均衡','总需求变动',-30,30,5,-20,'','潜在产出变动',-20,30,5,0,''],
 ['同样涨价，预期不同会怎样','实际物价 P',6,14,1,12,'','预期物价 Pᵉ',6,14,1,10,''],
 ['从风险到保费','可能损失的金额',0,100,1,64,' 元','发生损失的概率',0,100,5,50,'%']
]
const fmt=x=>Number(x.toFixed(2)),shocks=['初始均衡','财政赤字扩大','限制进口','出口受限','资本外逃','外国资金流入']
function lab(i){
 const [name,...p]=labs[i]
 return '<section class="lab"><div class="eyebrow">动手试一试</div><h3>'+name+'</h3><div class="controls">'+[0,6].map((k,j)=>i===7&&!j?'<label>外生冲击<select id="s0">'+shocks.map((x,z)=>'<option value="'+z+'">'+x+'</option>').join('')+'</select></label>':'<label>'+p[k]+'<b id="v'+j+'"></b><input type="range" id="s'+j+'" min="'+p[k+1]+'" max="'+p[k+2]+'" step="'+p[k+3]+'" value="'+p[k+4]+'"></label>').join('')+'</div><div id="output"></div></section>'
}
function plot(xlabel,ylabel,x1,x2,y1,y2,lines,dots=[]){
 const X=x=>46+262*(x-x1)/(x2-x1),Y=y=>187-155*(y-y1)/(y2-y1)
 const colors=['#146c60','#c15c31','#757fad','#526568']
 const line=(x,y,u,v,stroke='#cfdbd6',w=1,dash='')=>'<path d="M'+x+' '+y+'L'+u+' '+v+'" stroke="'+stroke+'" fill="none" stroke-width="'+w+'" stroke-dasharray="'+dash+'"/>'
 const label=(x,y,t,anchor='middle')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" font-size="11" fill="#365551" stroke="#fafcf9" stroke-width="3" paint-order="stroke">'+t+'</text>'
 let s=label(8,15,ylabel,'start')+label(311,223,xlabel,'end')
 for(let k=0;k<=4;k++){let x=46+262*k/4,y=187-155*k/4;s+=line(x,32,x,187)+line(46,y,308,y)+label(x,202,fmt(x1+(x2-x1)*k/4))+label(39,y+4,fmt(y1+(y2-y1)*k/4),'end')}
 s+=line(46,32,46,187,'#708780')+line(46,187,308,187,'#708780')
 let key=''
 lines.forEach(([title,f,dash],j)=>{
 let points=typeof f==='number'?[[f,y1],[f,y2]]:Array.from({length:101},(_,k)=>{let x=x1+(x2-x1)*k/100;return [x,f(x)]})
 s+='<svg x="46" y="32" width="262" height="155" overflow="hidden"><polyline fill="none" stroke="'+colors[j]+'" stroke-width="2.3" stroke-dasharray="'+(dash?'5 4':'none')+'" points="'+points.filter(([x,y])=>Number.isFinite(y)).map(([x,y])=>[X(x)-46,Y(y)-32].join(',')).join(' ')+'"/></svg>'
 key+='<span style="color:'+colors[j]+'">'+(dash?'┄ ':'━ ')+title+'</span> '
 })
 dots.forEach(([x,y,t],k)=>{let u=X(x),v=Y(y);s+=line(46,v,u,v,'#75978d',1,'3 3')+line(u,v,u,187,'#75978d',1,'3 3')+'<circle cx="'+u+'" cy="'+v+'" r="4.2" stroke="white" fill="#173f3c"/>'+label(u+(u>256?-7:7),v+(k||v<48||t==='平均效用'&&v<161?16:-10),t,u>256?'end':'start')})
 return '<div class="plot"><svg role="img" aria-label="'+xlabel+'与'+ylabel+'关系图" viewBox="0 0 326 230">'+s+'</svg><div>'+key+'</div></div>'
}
function bindLab(i){
 let inputs=[0,1].map(j=>document.querySelector('#s'+j))
 function draw(){
 let [a,b]=inputs.map((u,j)=>{let tag=document.querySelector('#v'+j);if(tag)tag.textContent=u.value+labs[i][6+6*j];return +u.value})
 let vals,txt,g=''
 if(i===0){let n=30*a+10*b;vals=['名义 GDP '+n,'真实 GDP 110','平减指数 '+fmt(n/1.1)];txt='产量固定为 30 个面包和 10 瓶牛奶。基年单价分别为 2 元和 5 元。只改变今年价格，真实产出不变。'}
 if(i===1){let f=x=>100*(1+a/100)**x;vals=['起点 100','终值 '+fmt(f(b)),'倍数 '+fmt(f(b)/100)];txt='虚线是每年固定增加初始值的 '+a+'%。实线把前面增加的部分一起投入下一年。';g=plot('年数','产出',0,b,0,Math.ceil(f(b)/40)*40,[['复利',f],['固定增量',x=>100+a*x,true]],[[b,f(b),fmt(f(b))]])}
 if(i===2){let r=(30+a+b)/5,q=50+b-3*r;vals=['真实利率 '+fmt(r)+'%','私人投资 '+fmt(q),'私人储蓄 '+fmt(q+a)];txt='S＝20＋2r－赤字，I＝50－3r＋需求增量。单独增加赤字使供给左移，单独增加投资需求则使需求右移。';g=plot('可贷资金','真实利率 %',0,64,0,12,[['国民储蓄',q=>(q-20+a)/2],['投资',q=>(50+b-q)/3]],[[q,r,'均衡']])}
 if(i===3){let f=x=>100/(1+a/100)**x;vals=['到期收款 100','现值 '+fmt(f(b)),'折价 '+fmt(100-f(b))];txt='将未来 100 元除以 (1＋利率) 的等待期次方。把利率设为零，比较不同日期的现值。';g=plot('等待年数','现值 / 元',0,32,0,104,[['现值',f]],[[b,f(b),fmt(f(b))]])}
 if(i===4){let k=(1-a/100)*(1-b/100),m=100/(1-k);vals=['总存款 '+fmt(m),'总贷款 '+fmt(m*(1-a/100)),'每轮再存 '+fmt(100*k)+'%'];txt='初始存入 100。前四轮存款为 '+[0,1,2,3].map(n=>fmt(100*k**n)).join(' → ')+'。总存款＝100÷(1－再存比例)。留出的现金仍属于公众持币。'}
 if(i===5){let p=((1+a/100)*(1+b/100)/1.05-1)*100;vals=['真实增速 5%','精确通胀 '+fmt(p)+'%','近似 '+(a+b-5)+'%'];txt='按数量方程，价格增长因子＝货币增长因子×速度增长因子÷1.05。'+(p<0?'当前物价下降，出现通缩。':'试着调低流通速度，观察货币增加时物价能否下降。')}
 if(i===6){let v=(100+b)/(100+a);vals=['原 e ＝ 0.20','新 e ＝ '+Number((.2*v).toFixed(4)),'变化 '+fmt(100*v-100)+'%'];txt='真实汇率保持不变。新 e＝0.20×(1＋国外通胀率)÷(1＋国内通胀率)。'+(a>b?'本币名义贬值。':a<b?'本币名义升值。':'两国通胀相同，名义汇率不变。')}
 if(i===7){let d=a===1?b:0,f=a===4?b:a===5?-b:0,h=a===2?b:a===3?-b:0,r=(20+d+f)/4,q=20+2*r-d,n=10+f-r,e=(15+h-n)/10;vals=['r ＝ '+r+'%','I ＝ '+fmt(30-r),'NCO＝NX＝'+n,'ε ＝ '+fmt(e)];txt=['基准 S＝20＋2r，I＝30－r，NCO＝10－r，NX＝15－10ε。第一张图读 r，第二张图读 NCO，第三张图读 ε。','储蓄供给左移，利率升高，外流减少，本币升值。','进口减少使本币需求右移，升值抵消最初的净出口增量。','本币需求左移，贬值恢复原净出口。','资本外逃同时提高资金需求和外流意愿。利率上升只抵消部分外流，本币贬值。','外国更愿意持有本国资产，NCO 曲线左移，真实利率下降，本币升值。'][a];g=plot('① 可贷资金','真实利率 %',12,48,0,12,[['S',x=>(x-20+d)/2],['I＋NCO',x=>(40+f-x)/2]],[[q,r,'均衡']])+plot('② 资本净流出','真实利率 %',0,16,0,12,[['NCO',x=>10+f-x]],[[n,r,'外流 '+n]])+plot('③ 本币数量','真实汇率 ε',0,16,0,2,[['NCO',n],['NX',x=>(15+h-x)/10]],[[n,e,'均衡']])}
 if(i===8){let ys=100+(a+b)/2,ps=100+(a-b)/2,yl=100+b,pl=100+a-b;vals=['短期 Y '+ys+'，P '+ps,'长期 Y '+yl+'，P '+pl];txt='初始均衡 (100, 100)。新 AD 为 Y＝200＋需求变动－P。短期 Y＝P＋产能变动。'+(ys>yl?'短期超过新产能，工资和预期价格上调，短期供给左移。':ys<yl?'短期低于新产能，工资和预期价格下调，短期供给右移。':'短期已在新长期均衡。');g=plot('真实产出 Y','价格水平 P',40,160,40,160,[['AD',x=>200+a-x],['SRAS',x=>x-b],['LRAS',yl,true]],ys===yl?[[yl,pl,'均衡']]:[[ys,ps,'短期'],[yl,pl,'长期']])}
 if(i===9){let y=100+2*(a-b);vals=['价格意外 '+(a-b),'短期产出 '+y,'潜在产出 100'];txt='保持 P 不变，调高预期物价。每多预期到 1 个单位的涨价，模型中的短期增产就少 2 个单位。两者相等时，这个渠道的增产消失。';g=plot('实际物价 P','产出 Y',6,14,84,116,[['当前预期下的产出',x=>100+2*(x-b)],['潜在产出',x=>100,true]],[[a,y,'Y＝'+y]])}
 if(i===10){let p=b/100,mean=100-a*p,eu=p*Math.sqrt(100-a)+(1-p)*10,ce=eu**2
 vals=['平均损失 '+fmt(a*p),'最高保费 '+fmt(100-ce),'风险溢价 '+fmt(mean-ce)]
 txt='初始财富 100 元，效用取平方根。图中的点表示两种效用按概率加权的结果。先从点向左读出平均效用 '+fmt(eu)+'，再平方得到确定性等价 '+fmt(ce)+' 元。最高保费等于 100 减去这个金额。'
 let lo=100-a;g=plot('最终财富','效用',0,100,0,10,[['效用曲线',Math.sqrt],['两种结果的连线',x=>x<lo?NaN:10-(100-x)/(10+Math.sqrt(lo)),true]],[[mean,eu,'平均效用']])}
 document.querySelector('#output').innerHTML='<div class="metrics">'+vals.map(v=>'<b>'+v+'</b>').join('')+'</div><div class="graphs">'+g+'</div><p>'+txt+'</p>'
 }
 inputs.forEach(el=>el.oninput=draw);draw()
}
