(() => {
 if(location.hostname!=='ivanovyaroslav.github.io'||!location.pathname.startsWith('/smeta72/'))return
 const id=116007605,key='smeta72:metrics:1'
 let active=false,choice=''
 try{choice=localStorage.getItem(key)}catch{}
 const style=document.createElement('style')
 style.textContent='#stats-choice{display:block;font:14px Segoe UI,sans-serif;margin:12px auto 80px;color:#155bd5}#stats{width:min(92%,680px);margin:18px auto;padding:16px;background:#fff;border:1px solid #bacadb;border-radius:14px;color:#162e41;font:15px/1.45 Segoe UI,sans-serif}#stats button{margin:8px 14px 0 0;padding:8px 12px;border:1px solid #155bd5;color:#155bd5;border-radius:7px}#stats button:hover{background:#edf4ff}@media print{#stats,#stats-choice{display:none!important}}'
 document.head.append(style)
 const panel=document.createElement('div'),settings=document.createElement('button')
 panel.id='stats';settings.id='stats-choice';settings.textContent='Настройки аналитики'
 panel.innerHTML='<strong>Разрешить аналитику?</strong><div>Яндекс Метрика использует cookie и данные браузера, чтобы считать посещения и переходы в Telegram. Мы не передаём текст смет или сообщений. Сайт работает и без аналитики. Решение можно изменить внизу страницы. <a href="https://yandex.ru/legal/confidential/" rel="noreferrer" target="_blank">Политика Яндекса</a></div><button type="button" value="yes">Разрешить</button><button type="button" value="no">Отказаться</button>'
 panel.hidden=true
 document.body.append(settings)
 const anchor=document.querySelector('.hero')||document.querySelector('main h1')
 anchor.after(panel)
 function start(){
  if(active)return
  active=true
  window.ym=window.ym||function(){(window.ym.a=window.ym.a||[]).push(arguments)}
  window.ym.l=Date.now()
  const script=document.createElement('script')
  script.async=true;script.src='https://mc.yandex.ru/metrika/tag.js?id='+id
  window.ym(id,'init',{webvisor:false,clickmap:false,trackLinks:false,accurateTrackBounce:true,url:location.origin+location.pathname,referrer:document.referrer?new URL(document.referrer).origin:''})
  document.head.append(script)
 }
 function show(){panel.hidden=false;settings.hidden=true}
 settings.onclick=()=>{show();panel.scrollIntoView({block:'center'})}
 panel.onclick=e=>{
  if(e.target.tagName!=='BUTTON')return
  choice=e.target.value
  try{localStorage.setItem(key,choice)}catch{}
  panel.hidden=true;settings.hidden=false
  if(choice==='yes')start()
  else if(active){active=false;window.ym(id,'destruct');location.reload()}
 }
 if(choice==='yes')start()
 else if(choice!=='no')show()
 document.addEventListener('click',e=>{
  if(!active)return
  const action=e.target.closest('#ask,#telegram,#pdf,#commit')
  if(action)window.ym(id,'reachGoal',({ask:'quote_preview',telegram:'telegram_click',pdf:'print_open',commit:'estimate_saved'})[action.id])
 },true)
})()
