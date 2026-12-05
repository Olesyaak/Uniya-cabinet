const Activity = (() => {
  const actions = {
    login:'Вход по PIN', resume:'Возврат в открытый кабинет', finish_prompt:'Открыто окно завершения смены', finish_cancel:'Отменено завершение смены',
    checkin:'Начать смену', lunch_start:'Начать обед', lunch_end:'Вернуться с обеда',
    break_start:'Начать перерыв', break_end:'Вернуться с перерыва', finish:'Подтвердить завершение смены'
  };
  const reasons = {
    already:'Смена уже открыта', status:'Статус смены не допускает действие', limit:'Перерыв пока недоступен',
    busy:'Предыдущая отметка ещё обрабатывается', conflict:'Данные смены уже изменились', db:'База отклонила запись',
    network:'Нет ответа от базы', device:'Ошибка на устройстве'
  };
  const clock = new Intl.DateTimeFormat('ru-RU',{timeZone:'Asia/Yekaterinburg',hour:'2-digit',minute:'2-digit',second:'2-digit'});
  const dayFmt = new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Yekaterinburg',year:'numeric',month:'2-digit',day:'2-digit'});
  const current = () => state.data.employees.find(e=>e.id===state.sessionUserId && !e.archived);
  const prefix = () => 'uniya.activity.v1.'+(IS_SUPABASE ? SUPABASE_URL : 'demo')+'.';
  const key = e => prefix()+e.attempt+'.'+e.stage;
  const inflight = new Set();
  let flushing=false, request=0, storageWarning=false;
  const memory = new Map();
  function entries() {
    const map=new Map(memory);
    try {
      for(let i=0;i<localStorage.length;i++) {
        const k=localStorage.key(i);
        if(k?.startsWith(prefix())) {
          try { map.set(k, JSON.parse(localStorage.getItem(k))); } catch { /* Ignore an incomplete local item. */ }
        }
      }
    } catch { /* Events still in memory can be sent in this session. */ }
    return [...map.values()].filter(Boolean);
  }
  function enqueue(attempt,stage,detail='') {
    const e={...attempt,stage,detail,received_at:new Date().toISOString()};
    const k=key(e);
    try { localStorage.setItem(k,JSON.stringify(e)); }
    catch {
      memory.set(k,e);
      if(!storageWarning) {storageWarning=true;showToast('Хранилище телефона недоступно. Держите приложение открытым до восстановления связи.','warning');}
    }
    void flush();
  }
  async function flush() {
    if(!IS_SUPABASE || flushing || !navigator.onLine) return;
    flushing=true;
    try {
      for(const e of entries()) {
        const owner=state.data.employees.find(u=>u.id===e.employee_id);
        if(!owner) continue;
        const {error}=await sb.rpc('uni_activity_send',{p_employee:owner.id,p_pin:String(owner.pin),
          p_attempt:e.attempt,p_stage:e.stage,p_action:e.action,p_at:e.action_at,p_detail:e.detail});
        if(error?.code==='42501') continue;
        if(error) break;
        localStorage.removeItem(key(e));memory.delete(key(e));
      }
    } catch { /* Keep the same event IDs for the next sync. */ }
    finally { flushing=false; }
  }
  function newAttempt(action,user) {
    return {attempt:crypto.randomUUID(),employee_id:user.id,action,action_at:new Date().toISOString()};
  }
  function observe(action) {
    const user=current();
    if(user?.role==='consultant') enqueue(newAttempt(action,user),'seen');
  }
  document.addEventListener('visibilitychange',()=>{
    if(document.visibilityState==='visible'){observe('resume');void flush();}
  });
  window.addEventListener('online',flush);
  setInterval(flush,15000);

  function block(a,reason,message) {
    enqueue(a,'blocked',reason);showToast(message||reasons[reason],'info');
    return false;
  }
  async function run(action,fn) {
    const user=current();if(user?.role!=='consultant') return;
    const a=newAttempt(action,user);
    enqueue(a,'tap');
    if(inflight.has(user.id)) return block(a,'busy');
    inflight.add(user.id);
    try { await fn(a); }
    catch { if(!a.committed) enqueue(a,'unknown','device');showToast('Проверьте состояние смены. Возникла ошибка на устройстве.','warning'); }
    finally { inflight.delete(user.id); }
  }
  function remember(row) {
    sync.revision++;
    const list=state.data.shift_logs, i=list.findIndex(r=>r.id===row.id);
    if(i<0) list.unshift(row);else list[i]=row;
  }
  async function refreshShift(id) {
    try {
      const {data,error}=await sb.from('shift_logs').select('*').eq('id',id).maybeSingle();
      if(!error && data) {remember(data);renderApp();}
    } catch { /* The next guarded write also checks the previous database state. */ }
  }
  async function write(a,shift,changes) {
    const patch={...changes,activity_id:a.attempt,activity_time:a.action_at};
    if(!IS_SUPABASE) {
      const proposed={...shift,...patch}, old=state.data.shift_logs.slice();
      remember(proposed);
      try {persistLocal();} catch(err) {state.data.shift_logs=old;throw err;}
      enqueue(a,'confirmed');a.committed=true;return true;
    }
    const id=shift?.id||patch.id;
    try {
      let query;
      if(shift) {
        query=sb.from('shift_logs').update(patch).eq('id',id).eq('employee_id',a.employee_id).eq('status',shift.status);
        query=shift.activity_id?query.eq('activity_id',shift.activity_id):query.is('activity_id',null);
      } else { query=sb.from('shift_logs').insert(patch); }
      const {data,error,status}=await query.select('*').maybeSingle();
      if(error && (status===0 || status>=500 || !status)) throw Error('no confirmation');
      if(error || !data) {
        const conflict=!error || error.code==='23505';
        enqueue(a,'error',conflict?'conflict':'db');
        showToast(conflict?'Смена уже изменилась. Проверьте актуальную отметку.':'База отклонила отметку. Сообщите руководителю.','error');
        if(conflict) await refreshShift(id);
        return false;
      }
      remember(data);a.committed=true;return true;
    } catch {
      enqueue(a,'unknown','network');
      showToast('Ответ не получен. Попытка записана в журнал. Проверьте статус смены после подключения.','warning');
      if(navigator.onLine) await refreshShift(id);
      return false;
    }
  }
  function close() {request++;document.getElementById('activity-dialog')?.remove();}
  function open(id) {
    const user=current(),emp=state.data.employees.find(e=>e.id===id);
    if(user?.role!=='admin' || !emp) return;
    void refreshData();
    close();
    const d=document.createElement('dialog');
    d.id='activity-dialog';d.className='ug-dialog';d.setAttribute('aria-labelledby','activity-title');
    d.innerHTML=`<div class="ug-head"><h2 id="activity-title">История действий · ${esc(emp.name)}</h2><button class="ug-btn" data-close>Закрыть</button></div>
      <div class="ug"><label>Дата по Тюмени<input type="date"></label><button class="ug-choice" data-refresh>Обновить</button><div aria-live="polite" data-events></div></div>`;
    document.body.append(d);d.showModal();
    const date=d.querySelector('input'),box=d.querySelector('[data-events]');
    date.value=dayFmt.format(new Date());
    d.querySelector('[data-close]').onclick=()=>d.close();
    d.addEventListener('close',()=>d.remove(),{once:true});
    const reload=async()=>{
      const token=++request, day=date.value;
      if(!day){box.textContent='Выберите дату.';return;}
      box.textContent='Загружаем события…';
      try {
        let rows=[];
        if(IS_SUPABASE) {
          for(let offset=0;;offset+=200) {
            const {data,error}=await sb.rpc('uni_activity_day',{p_admin:user.id,p_pin:String(user.pin),p_employee:id,p_day:day,p_offset:offset});
            if(token!==request || !d.open) return;
            if(error) throw error;
            rows.push(...data);if(data.length<200) break;
          }
        } else {rows=entries().filter(e=>e.employee_id===id && dayFmt.format(new Date(e.action_at))===day);}
        if(token===request && d.open) box.innerHTML=timeline(rows);
      } catch {if(token===request) box.textContent='Журнал не загрузился. Проверьте связь и установку activity.sql, затем нажмите «Обновить».';}
    };
    d.querySelector('[data-refresh]').onclick=reload;date.onchange=reload;void reload();
  }
  function timeline(rows) {
    if(!rows.length) return '<p>За выбранный день событий не поступало. Записи с телефона без связи могут появиться позже.</p>';
    const groups=new Map();
    for(const e of rows) {
      if(!groups.has(e.attempt))groups.set(e.attempt,[]);
      groups.get(e.attempt).push(e);
    }
    const sorted=[...groups.values()].sort((a,b)=>Date.parse(b[0].action_at)-Date.parse(a[0].action_at));
    const last=action=>sorted.find(g=>g.some(action))?.[0];
    const time=e=>e?clock.format(new Date(e.action_at)):'—';
    const lastTap=last(e=>e.stage==='tap');
    const summary=tableSummary([
      ['Последний вход по PIN',time(last(e=>e.action==='login'))],
      ['Последнее открытие кабинета',time(last(e=>['login','resume'].includes(e.action)))],
      ['Последнее нажатие', lastTap?time(lastTap)+' · '+actions[lastTap.action]:'—']
    ]);
    const stamp=v=>new Intl.DateTimeFormat('ru-RU',{timeZone:'Asia/Yekaterinburg',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit'}).format(new Date(v));
    return summary+'<p><small>Время события — по часам телефона, время получения — '+(IS_SUPABASE?'по часам сервера.':'локальное (деморежим).')+'</small></p>'+sorted.map(g=>{
      const first=g[0], confirmed=g.find(e=>e.stage==='confirmed'), tap=g.find(e=>e.stage==='tap'), seen=g.find(e=>e.stage==='seen');
      const issue=g.find(e=>['error','blocked','unknown'].includes(e.stage));
      const lines=[];
      if(seen||tap) lines.push('Получено '+esc(stamp((seen||tap).received_at)));
      if(confirmed) lines.push((IS_SUPABASE?'✓ База подтвердила':'✓ Сохранено на этом устройстве')+' · '+esc(stamp(confirmed.received_at)));
      else if(!seen && !issue) lines.push('Подтверждения пока нет');
      if(issue) lines.push(esc(reasons[issue.detail]||'Действие не подтверждено'));
      return `<article style="border-top:1px solid #e2e6ee;padding:10px 0"><strong>${time(first)} · ${tap?'Нажатие · ':''}${esc(actions[first.action])}</strong><br>${lines.join('<br>')}</article>`;
    }).join('');
  }
  function tableSummary(rows) {
    return '<dl>'+rows.map(([label,value])=>`<div><dt>${label}</dt><dd><strong>${esc(value)}</strong></dd></div>`).join('')+'</dl>';
  }
  return {observe,flush,block,run,write,open,close};
})();
