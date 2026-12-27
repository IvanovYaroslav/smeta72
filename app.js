const el=id=>document.getElementById(id),num=id=>Number(el(id).value),money=n=>Math.round(n).toLocaleString('ru-RU')+' ₽',jump=id=>el(id).scrollIntoView(),form=el('form')
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const fields=['area','rate','type','state','demo','extra','reserve','share','p0','p1','p2'],titles=['Базовый','Стандарт','Премиум'],colors=['#95dfcb','#82b6ff','#f9af99','#d0baff','#ffd686']
const samples=['repeating-linear-gradient(90deg,#d9bc9a,#ead3b3 12px,#ba9571 13px)','repeating-linear-gradient(45deg,#ad7954,#cf9c6e 14px,#926246 15px)','linear-gradient(145deg,#d6d4cc,#fff 40%,#aaa 42%,#eee 44%,#fff 60%,#c9c4ba)']
let detailed=false,report='',current=0,saved=[],valid=false
try{saved=JSON.parse(localStorage.getItem('smeta72-v2')||'[]')}catch{}
el('prices').innerHTML=titles.map((n,i)=>'<label class="row">'+n+', ₽/м²<input type="number" id="p'+i+'" min="1" max="500000" required value="'+(28000+i*4000)+'"></label>').join('')
for(const id of ['demo','extra'])Object.assign(el(id),{min:0,max:50000000,required:true})
function packs(){
 el('packs').innerHTML=titles.map((n,i)=>'<label><input type="radio" name="pack" value="'+num('p'+i)+'"><span><i class="swatch" style="background:'+samples[i]+'"></i>'+n+'<small>'+money(num('p'+i))+'</small></span></label>').join('')
}
function rooms(){return [...el('rooms').children].map(r=>[...r.querySelectorAll('input')].map(e=>e.value))}
function renderRooms(list){
 el('rooms').innerHTML=list.map(([name,a,r],i)=>'<div class="unit"><label>Помещение<input type="text" maxlength="40" required pattern=".*\\S.*" value="'+esc(name)+'"></label><label>м²<input type="number" min="0.1" max="1000" required step="0.1" value="'+esc(a)+'"></label><label>₽/м²<input type="number" min="1" max="500000" required value="'+esc(r)+'"></label><button aria-label="Убрать помещение" type="button" onclick="removeRoom('+i+')" '+(list.length===1?'disabled':'')+'>×</button></div>').join('')
}
function removeRoom(i){renderRooms(rooms().filter((_,j)=>i!==j));update()}
el('add').onclick=()=>{renderRooms([...rooms(),['Комната',10,num('rate')||32000]]);update()}
function mode(d){
 detailed=d
 if(d&&!rooms().length){
 const t=Math.round((num('area')||45)*10),parts=[.55,.25,.12].map(x=>Math.round(t*x));parts.push(t-parts.reduce((a,b)=>a+b))
 renderRooms(['Гостиная','Кухня','Санузел','Прихожая'].map((n,i)=>[n,parts[i]/10,num('rate')||32000]))
 }
 el('simple').hidden=d;el('detail').hidden=!d
 for(const id of ['simple','detail'])el(id).querySelectorAll('input').forEach(e=>e.disabled=el(id).hidden)
 el('fast').setAttribute('aria-pressed',!d);el('full').setAttribute('aria-pressed',d)
 update()
}
el('fast').onclick=()=>mode(false);el('full').onclick=()=>mode(true)
function row(n,v){return '<div class="row"><span>'+n+'</span><b>'+money(v)+'</b></div>'}
function update(){
 el('tip').textContent=['Уточните, входят ли в ставку стяжка, штукатурка и разводка коммуникаций.','Запросите ставку с учётом уже выполненных работ застройщика.','Внесите стоимость снятия покрытий и вывоза мусора в поле демонтажа.'][el('state').selectedIndex]+' Состояние не меняет ставку автоматически.'
 const list=detailed?rooms():[['Квартира',num('area'),num('rate')]],area=+list.reduce((v,r)=>v+Number(r[1]),0).toFixed(1)
 el('slider').value=num('area')
 const rates=titles.map((_,i)=>num('p'+i))
 ;[...form.elements.pack].forEach((p,i)=>p.checked=rates.indexOf(num('rate'))===i)
 valid=form.checkValidity()&&area>0
 for(const id of ['pdf','save','copy','ask'])el(id).disabled=!valid
 el('status').textContent='Для PDF выберите «Сохранить как PDF» в окне печати.'
 el('error').textContent=valid?'':'Проверьте значения полей. '+(form.querySelector(':invalid')?.validationMessage||'')
 for(const id of ['lines','bar','options','formula','print'])el(id).textContent=''
 el('total').textContent=el('mini').textContent='Проверьте поля'
 if(!valid)return
 const costs=list.map(([,a,r])=>Math.round(a*r)),base=costs.reduce((a,b)=>a+b),work=Math.round(base*num('share')/100),demo=num('demo'),extra=num('extra'),reserve=x=>Math.round((x+demo)*num('reserve')/100),sum=x=>x+demo+reserve(x)+extra
 current=sum(base)
 const parts=[work,base-work,demo,extra,reserve(base)],names=['Работы · '+num('share')+'%','Материалы · '+(100-num('share'))+'%','Демонтаж','Мебель и техника','Резерв · '+num('reserve')+'%']
 el('total').textContent=el('mini').textContent=money(current)
 el('formula').textContent=area+' м² · '+money(base)+' за ремонт'
 el('bar').innerHTML=parts.map((n,i)=>n?'<div style="background:'+colors[i]+';flex:'+n+'"></div>':'').join('')
 el('lines').innerHTML=parts.map((n,i)=>row('<i style="background:'+colors[i]+'"></i>'+names[i],n)).join('')+(detailed?'<details><summary>По помещениям</summary>'+list.map(([n],i)=>row(esc(n),costs[i])).join('')+'</details>':'')
 el('options').innerHTML=rates.map((r,i)=>row(titles[i]+' · '+money(r)+'/м²',sum(Math.round(area*r)))+'<div class="track"><div style="width:'+100*sum(Math.round(area*r))/sum(Math.round(area*Math.max(...rates)))+'%"></div></div>').join('')
 report=['Предварительная смета от '+new Date().toLocaleDateString('ru-RU'),el('type').value+' · '+el('state').value+' · '+area+' м²','',...list.map(([n,a,r],i)=>n+' — '+a+' м² × '+money(+r)+' = '+money(costs[i])),'','Ремонт с материалами — '+money(base),...parts.map((v,i)=>names[i]+' — '+money(v)),'','Общий бюджет — '+money(current),'','Работы и материалы входят в стоимость ремонта. Их доли условные.','Резерв начислен на ремонт и демонтаж. Итог уточняется после замера.','Ставки по умолчанию — buropraktika.ru/uslugi/.'].join('\n')
 el('print').textContent=report
}
form.oninput=({target:t})=>{
 if(t.name==='pack')el('rate').value=t.value
 if(t.id==='slider')el('area').value=t.value
 if(/^p\d$/.test(t.id))packs()
 if(t.id==='type')el('state').selectedIndex=t.selectedIndex?2:0
 update()
}
form.onsubmit=e=>e.preventDefault()
el('reset').onclick=()=>{form.reset();renderRooms([]);packs();mode(false)}
el('pdf').onclick=()=>window.print()
function modal(title,html){el('heading').textContent=title;el('content').innerHTML=html;el('dialog').showModal()}
function textModal(title,text){
 modal(title,'<p>Проверьте текст перед отправкой. Сервис никому его не пересылает.</p><textarea aria-label="Текст сообщения" id="msg"></textarea><button class="cta" id="take">Скопировать текст</button>')
 el('msg').value=text;el('take').onclick=async()=>{try{await navigator.clipboard.writeText(el('msg').value);el('take').textContent='Скопировано'}catch{el('msg').select();el('take').textContent='Нажмите Ctrl+C'}}
}
el('copy').onclick=async()=>{try{await navigator.clipboard.writeText(report);el('status').textContent='Смета скопирована.'}catch{textModal('Смета',report)}}
el('ask').onclick=()=>{
 modal('Смета в Telegram',`
 <p>Проверьте расчёт. Не указывайте адрес, телефон или документы.</p>
 <textarea id="msg" aria-label="Текст для бота"></textarea>
 <div id="limit" role="status"></div>
 <button class="cta" id="take">1. Скопировать текст</button>
 <a href="https://t.me/Smeta72CalcBot" target="_blank" rel="noopener noreferrer" id="telegram">2. Открыть @Smeta72CalcBot ↗</a>
 <p>Нажмите «Старт», если бот ещё не запущен. Вставьте текст в чат и отправьте его боту.</p>
 <small>Черновик действует 15 минут. Команда <b>/send</b> передаст текст и ваше публичное имя Telegram владельцу проекта для ответа. Нужен @username. Для отмены отправьте <b>/cancel</b>.</small>`)
 const msg=el('msg'),take=el('take'),limit=el('limit')
 msg.value='Здравствуйте! Хочу уточнить стоимость ремонта в Тюмени. Какие работы и материалы входят в расчёт?\n\n'+report
 const check=()=>{
  const text=msg.value.trim()
  take.disabled=text.length<10||text.length>3000||text.startsWith('/')
  limit.textContent=take.disabled?'Нужен текст от 10 до 3 000 символов, без команды в начале.':text.length+' из 3 000 символов'
  limit.style.color=take.disabled?'#ae223a':'#54697b'
  take.textContent='1. Скопировать текст'
 }
 msg.oninput=check;check()
 take.onclick=async()=>{
  try{await navigator.clipboard.writeText(msg.value.trim());take.textContent='Текст скопирован ✓'}
  catch{msg.focus();msg.select();limit.textContent='Скопируйте выделенный текст через меню устройства или Ctrl+C.'}
 }
}
function draw(){
 el('count').textContent=saved.length
 el('saved').innerHTML=saved.map((v,i)=>'<div class="box">'+row(esc(v.name),v.total)+'<small>'+esc(v.summary)+'</small><div><button onclick="restore('+i+')">Открыть</button><button onclick="discard('+i+')">Удалить</button></div></div>').join('')
}
function store(){try{localStorage.setItem('smeta72-v2',JSON.stringify(saved))}catch{el('status').textContent='Хранилище недоступно. Вариант останется только до закрытия страницы.'}draw()}
function discard(i){if(confirm('Удалить сохранённую смету?')){saved.splice(i,1);store()}}
function restore(i){const v=saved[i];fields.forEach(k=>el(k).value=v.values[k]);renderRooms(v.rooms);packs();mode(v.detailed);jump('calc')}
el('save').onclick=()=>{
 modal('Сохранить вариант','<label>Название<input type="text" maxlength="60" id="title"></label><p>Сохраняется в этом браузере на устройстве.</p><button id="commit" class="cta">Сохранить</button>')
 el('title').value='Вариант '+(saved.length+1)
 el('commit').onclick=()=>{saved.unshift({name:el('title').value.trim()||'Смета',total:current,summary:report.split('\n')[1],detailed,rooms:rooms(),values:Object.fromEntries(fields.map(k=>[k,el(k).value]))});store();el('dialog').close();jump('compare')}
}
function materials(){
 let [s,p,w,c,l]=['surface','packSize','waste','packCost','layers'].map(num)
 let n=Math.ceil(Math.round(s*l*(1+w/100)/p*1e8)/1e8)
 el('matTotal').textContent=s>0&&p>0&&w>=0&&c>=0&&el('waste').value&&el('packCost').value&&l>0&&Number.isInteger(l)&&Number.isSafeInteger(n)&&n>0&&n*c<1e12?'Упаковок — '+n+' · Покупка — '+money(n*c):'Введите площадь и покрытие больше нуля, целое число слоёв, цену и запас от нуля.'
}
el('materials').oninput=e=>{if(e.target.id==='material'){const i=e.target.selectedIndex;el('packSize').value=[2.2,1.44,40,5][i];el('packCost').value=[2500,2100,3500,1800][i];el('layers').value=i===2?2:1}materials()}
packs();mode(false);draw();materials()

const examples={"studio":[28,28000,0,0],"novostroyka":[45,32000,0,0],"vtorichka":[60,32000,85000,0]}
const preset=new URLSearchParams(location.search).get('example')
if(Object.hasOwn(examples,preset)){
 const [a,r,d,s]=examples[preset]
 el('area').value=a;el('rate').value=r;el('demo').value=d;el('state').selectedIndex=d?2:s;el('type').selectedIndex=d?1:0;update()
}
