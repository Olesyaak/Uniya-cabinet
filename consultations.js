const Consult = (() => {
  const zone = 'Asia/Yekaterinburg';
  const dayFmt = new Intl.DateTimeFormat('sv-SE',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'});
  const hourFmt = new Intl.DateTimeFormat('en-GB',{timeZone:zone,hour:'2-digit',hourCycle:'h23'});
  const rub = new Intl.NumberFormat('ru-RU',{style:'currency',currency:'RUB',maximumFractionDigits:2});
  const today = () => dayFmt.format(new Date());
  const actor = () => state.data.employees.find(e=>e.id===state.sessionUserId && !e.archived);
  let selectedDay='', snapshot='', busy=false, saleId='', draft='';
  const rows = () => state.data.consultations || [];
  const date = () => actor()?.role==='admin' && selectedDay ? selectedDay : today();
  const context = () => JSON.stringify([state.sessionUserId,date()]);
  const ready = () => !IS_SUPABASE || snapshot===context();
  const live = id => rows().find(r=>r.employee_id===id && !r.ended_at);
  function reset() { selectedDay='';snapshot='';saleId='';draft=''; }
  async function read(user,day,signal) {
    if(!user) return [];
    const list=[];
    for(let offset=0;;offset+=250) {
      const {data,error}=await sb.rpc('uni_consult_day',{p_user:user.id,p_pin:String(user.pin),p_day:day})
        .range(offset,offset+249).abortSignal(signal);
      if(error || !Array.isArray(data)) throw Error('consultations');
      list.push(...data);
      if(data.length<250) return list;
    }
  }
  function apply(list,token) {
    state.data.consultations=list;snapshot=token;
    const user=actor();
    if(user?.role==='consultant') {
      try {
        const key=startKey(user.id),pending=localStorage.getItem(key);
        if(pending && list.some(r=>r.id===pending))localStorage.removeItem(key);
      } catch { /* The downloaded records remain available. */ }
    }
  }
  function startKey(id) {return 'uniya.consult.start.'+(IS_SUPABASE?SUPABASE_URL:'demo')+'.'+id;}
  function records(id,day=date()) {
    return rows().filter(r=>r.employee_id===id && dayFmt.format(new Date(r.started_at))===day);
  }
  function stats(list) {
    let sales=0,none=0,cents=0;
    for(const r of list){
      if(r.outcome==='sale'){sales++;cents+=Math.round(Number(r.amount)*100);}
      if(r.outcome==='no_sale')none++;
    }
    return {total:list.length,sales,none,amount:cents/100,open:list.length-sales-none};
  }
  function hourTotals(id,slot) {
    if(!ready()) return null;
    const hour=Number(slot.split(':')[0]);
    const list=records(id,today()).filter(r=>Number(hourFmt.format(new Date(r.started_at)))===hour);
    return list.length?stats(list):null;
  }
  function totals(id) {
    if(!ready())return '<p>Загружаем консультации…</p>';
    const s=stats(records(id));
    return `<p>Всего <b>${s.total}</b> · С продажей <b>${s.sales}</b> · Без продажи <b>${s.none}</b>${s.open?' · В работе <b>'+s.open+'</b>':''}</p><p>Сумма чеков <b>${rub.format(s.amount)}</b></p>`;
  }
  function card(user) {
    const r=live(user.id);
    let controls='';
    if(ready()) {
      if(!r)controls='<button class="ug-btn" onclick="Consult.action(\'start\')">Начать консультацию</button>';
      else if(saleId===r.id)controls=`<form data-sale-form onsubmit="event.preventDefault();Consult.action('sale')"><label>Сумма чека, ₽ <input class="border rounded-lg px-2 py-2 w-32" name="amount" inputmode="decimal" required maxlength="16" value="${esc(draft)}" oninput="Consult.amount(this.value)"></label> <button class="ug-btn">Сохранить продажу</button> <button type="button" onclick="Consult.sale(false)">Назад</button></form>`;
      else controls=`<p>Консультация идёт с ${new Date(r.started_at).toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit',timeZone:zone})}</p><button class="ug-btn" onclick="Consult.sale(true)">Продажа</button> <button class="ug-btn" onclick="Consult.action('no_sale')">Нет продажи</button>`;
    }
    return `<section class="card-soft rounded-3xl p-4 space-y-2 text-sm"><h2 class="font-extrabold">Консультации сегодня</h2>${totals(user.id)}${controls}</section>`;
  }
  function sale(on){
    const r=live(actor()?.id);if(!r)return;
    saleId=on?r.id:'';draft='';renderApp();
    document.querySelector('[data-sale-form] input')?.focus();
  }
  function amount(value){draft=value;}
  function parseAmount(s) {
    const v=s.trim().replace(/\s/g,'').replace(',','.');
    if(!/^\d{1,12}(\.\d{1,2})?$/.test(v) || Number(v)<=0)return null;
    return Number(v);
  }
  async function action(kind) {
    const user=actor();
    if(!user || user.role!=='consultant' || busy || !ready())return;
    const active=live(user.id);
    if((kind==='start')===Boolean(active))return;
    const sum=kind==='sale'?parseAmount(draft):0;
    if(sum===null){showToast('Введите сумму больше нуля, до двух знаков после запятой.','warning');return;}
    busy=true;
    const k=startKey(user.id);
    try {
      let id=active?.id;
      if(!id){id=localStorage.getItem(k)||crypto.randomUUID();localStorage.setItem(k,id);}
      let row;
      if(IS_SUPABASE){
        const {data,error}=await sb.rpc('uni_consult_action',{p_employee:user.id,p_pin:String(user.pin),p_id:id,p_action:kind,p_amount:sum});
        if(error || !data?.id)throw Error('unconfirmed');
        row=data;
      } else {
        const now=new Date().toISOString();
        row=active?{...active,ended_at:now,outcome:kind,amount:sum}:{id,employee_id:user.id,started_at:now,ended_at:null,outcome:null,amount:0};
      }
      localStorage.removeItem(k);
      sync.revision++;
      if(user.id===state.sessionUserId || !IS_SUPABASE) {
        state.data.consultations=[row,...rows().filter(r=>r.id!==row.id)];
        persistLocal();
      }
      if(user.id===state.sessionUserId){
        saleId='';draft='';
        showToast(kind==='start' && !row.ended_at?'Консультация начата':'Консультация сохранена');renderApp();
      }
    } catch {
      if(user.id===state.sessionUserId) showToast('Не удалось подтвердить действие. Проверьте статус перед повтором.','warning');
      if(IS_SUPABASE)await refreshData();
    } finally {busy=false;}
  }
  async function changeDate(value) {
    if(!value || actor()?.role!=='admin')return;
    selectedDay=value;renderApp();await refreshData();
  }
  function picker(){
    return `<div class="card-soft rounded-3xl p-4"><label class="font-bold">Консультации по сотрудникам <input type="date" aria-label="Дата консультаций" value="${esc(date())}" onchange="Consult.changeDate(this.value)" class="p-2 rounded-xl bg-slate-100"></label><p class="text-xs mt-2">По дате начала консультации, время Тюмени.</p></div>`;
  }
  return {actor,date,context,read,apply,card,sale,amount,action,totals,picker,changeDate,hourTotals,reset};
})();
