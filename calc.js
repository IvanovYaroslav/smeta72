const el=id=>document.getElementById(id),num=id=>el(id).valueAsNumber,fmt=x=>x.toLocaleString('ru-RU',{maximumFractionDigits:4}),rub=n=>fmt(n)+' ₽'
let report=''
function calc(){
 const vals=spec.fields.map((_,i)=>num('f'+i)),q=spec.quantities(vals),rows=spec.items.map(([label,unit],i)=>[label,fmt(q[i]??0)+' '+unit+' × '+rub(num('r'+i)),Math.round(q[i]*num('r'+i))])
 let subtotal=rows.reduce((v,r)=>v+r[2],num('extra')),margin=Math.round(subtotal*num('margin')/100),total=subtotal+margin
 const ok=el('form').checkValidity()&&q.length===rows.length&&Number.isSafeInteger(total)&&total<1e12&&q.every(n=>n>=0)
 for(const id of ['ask','copy','pdf'])el(id).disabled=!ok
 el('status').textContent='';el('rows').replaceChildren();report=''
 if(!ok){
 el('total').textContent='Проверьте данные'
 el('status').textContent=!q.length?'Проверьте размеры проёмов. Они должны помещаться в указанные габариты.':el('form').querySelector(':invalid')?.validationMessage||'Уточните размеры и стоимость.'
 el('dock').textContent='Проверить расчёт';return
 }
 rows.push(['Прочие расходы','',num('extra')],['Резерв',num('margin')+'%',margin])
 el('total').textContent=rub(total);el('dock').textContent='К смете · '+rub(total)
 el('rows').innerHTML=rows.map(([n,d,c])=>'<div class="row"><div>'+n+'<small>'+d+'</small></div><b>'+rub(c)+'</b></div>').join('')
 report=['Смета72 · Тюмень · '+spec.name,...spec.fields.map(([n],i)=>n+' — '+fmt(vals[i])),'',...rows.map(([n,d,c])=>n+' '+d+' — '+rub(c)),'Итого с резервом — '+rub(total),'Предварительный расчёт. Прошу уточнить состав работ, цены и сроки.'].join('\n')
}
el('form').oninput=calc;el('form').onreset=()=>setTimeout(calc,0);el('form').onsubmit=e=>e.preventDefault()
el('pdf').onclick=()=>window.print()
el('close').onclick=()=>el('modal').close()
el('ask').onclick=()=>{el('msg').value=report;el('take').textContent='Скопировать';el('modal').showModal()}
async function copy(dialog){
 try{await navigator.clipboard.writeText(dialog?el('msg').value:report);el(dialog?'take':'status').textContent='Скопировано'}
 catch{if(!dialog)el('ask').click();el('msg').select();el('take').textContent='Скопируйте выделенный текст'}
}
el('copy').onclick=()=>copy(false);el('take').onclick=()=>copy(true);el('msg').oninput=()=>el('take').textContent='Скопировать'
calc()
