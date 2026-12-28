(()=>{
 const $=id=>document.getElementById(id),db=window.TRAUMA
 const names=['Todas las tarjetas','Casos de guardia',...db.map(d=>d.title)]
 const cards=db.flatMap((d,i)=>d.cards.map(([q,a,r])=>({i,q,a,r})))
 db.forEach((d,i)=>cards.push({i,q:d.case,a:d.reason,r:d.caserefs}))
 function series(v){
   if(v===0)return Array.from({length:36},(_,i)=>6*(i%6)+[3,0,4,2,5,1][Math.floor(i/6)])
   return Array.from({length:6},(_,i)=>(v===1?36:(v-2)*6)+i)
 }
 const start=(v,ids=series(v),round=0)=>({v,ids,round,at:0,again:[],open:false})
 const sessions=names.map((_,i)=>start(i))
 let s
 function current(){
   const q=new URLSearchParams(location.search)
   return q.get('modo')==='casos'?1:/^[0-5]$/.test(q.get('area'))?Number(q.get('area'))+2:0
 }
 function pick(v,write=true){
   if(write&&current()!==v)history.pushState(null,'',location.pathname+(v>1?'?area='+(v-2):v===1?'?modo=casos':''))
   s=sessions[v]
   $('select').value=v
   Array.from($('groups').children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===v)))
   const dest=document.querySelector('a[data-tab="pizarra"]')
   dest.setAttribute('href','pizarra.html'+(v>1?'?area='+(v-2):''))
   render()
 }
 names.forEach((name,v)=>{
   const btn=document.createElement('button')
   const mark=document.createElement('i'),n=document.createElement('b')
   mark.textContent=v<2?(v?'✎':'✳'):'0'+(v-1)
   mark.setAttribute('aria-hidden','true')
   n.textContent=series(v).length
   btn.append(mark,document.createTextNode(name),n)
   btn.onclick=()=>pick(v)
   if(v===2)btn.className='first'
   $('groups').append(btn)
   $('select').add(new Option(name+' · '+n.textContent,v))
 })
 const render=()=>{
   const l=s.ids.length,end=s.at>=l
   $('bar').max=l;$('bar').value=s.at
   $('count').textContent=(s.round?'Repaso '+s.round+' · ':'')+(end?'Completadas':s.v===1?'Caso':'Tarjeta')+' '+Math.min(s.at+1,l)+' de '+l
   $('pending').textContent='Por repasar · '+s.again.length
   $('front').hidden=end;$('back').hidden=end||!s.open;$('done').hidden=!end
   $('show').hidden=end||s.open;$('later').hidden=end||s.open||s.at+1===l
   $('knew').hidden=$('review').hidden=end||!s.open
   $('restart').hidden=!end;$('repeat').hidden=!end||!s.again.length
   if(!end){
     const t=cards[s.ids[s.at]],d=db[t.i]
     document.querySelector('.picture').style.backgroundPosition=(t.i%3)*50+'% '+(t.i>=3?100:0)+'%'
     $('label').textContent=d.title
     $('question').textContent=t.q
     $('answer').textContent=s.open?t.a:''
     const refs=document.querySelector('.refs')
     refs.replaceChildren()
     if(s.open)t.r.forEach(n=>{
       const [label,url]=d.refs[n-1],a=document.createElement('a')
       a.textContent=label;a.rel='noopener noreferrer';a.target='_blank';a.href=url
       refs.append(a)
     })
     $('go').textContent='Pizarra de '+d.tag.toLowerCase()+' →'
     $('go').href='pizarra.html?area='+t.i
     $('notes').textContent='Apunte · pág. '+(4+t.i)+' ↗'
     $('notes').href='cuaderno.pdf#page='+(4+t.i)
     $('notes').target='_blank';$('notes').rel='noopener'
   }else{
     $('headline').textContent=s.again.length?'Ronda terminada':'¡Ronda completa!'
     $('total').textContent='Recordaste '+(l-s.again.length)+' de '+l+'. '+(s.again.length?'Ahora puedes repetir solo las pendientes.':'No quedan preguntas pendientes.')
     $('go').href='resumen.html';$('go').textContent='Ver el resumen visual →'
     $('notes').href='cuaderno.pdf';$('notes').textContent='Cuaderno completo ↗'
   }
 }
 function action(id,fn){
  $(id).onclick=()=>{
   if($(id).hidden)return
   fn();sessions[s.v]=s
   render()
   const focus=s.at===s.ids.length?(s.again.length?'repeat':'restart'):s.open?'knew':'show'
   $(focus).focus({preventScroll:true})
   if(s.open&&$('answer').getBoundingClientRect().bottom>window.innerHeight)$('back').scrollIntoView({block:'center'})
   if(!s.open&&$('front').getBoundingClientRect().top<0)document.querySelector('.board').scrollIntoView({block:'start'})
  }
 }
 action('show',()=>{s.open=true})
 action('later',()=>s.ids.push(s.ids.splice(s.at,1)[0]))
 action('review',()=>{s.again.push(s.ids[s.at++]);s.open=false})
 action('knew',()=>{s.at++;s.open=false})
 action('restart',()=>{s=start(s.v)})
 action('repeat',()=>{s=start(s.v,s.again.slice(),s.round+1)})
 $('select').onchange=()=>pick(Number($('select').value))
 addEventListener('popstate',()=>pick(current(),false))
 pick(current(),false)
})()

