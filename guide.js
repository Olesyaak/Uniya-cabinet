/* UNIYA • Гайд сотрудника и аттестация */
const Guide = (() => {
  'use strict';
  const css = document.createElement('style');
  css.textContent = `
    .ug{display:grid;gap:12px;font-size:14px;line-height:1.55;color:#14151a;overflow-wrap:anywhere}
    .ug-card,.ug-dialog{background:white;border:1px solid #e2e6ee;border-radius:24px;padding:18px}
    .ug-card h2,.ug-dialog h2{font-size:1.2rem;font-weight:800}.ug h3,.ug-dialog h3{font-weight:750;margin:10px 0 4px}
    .ug summary{cursor:pointer;min-height:44px;padding:8px 0;font-weight:750}
    .ug-btn,.ug-choice{border-radius:14px;background:#f7cf46;color:#14151a;padding:10px 14px;min-height:44px;font-size:14px;font-weight:700}
    .ug-choice{display:block;background:#eef3fe;width:100%;text-align:left;margin:6px 0}
    .ug-btn:disabled{opacity:.65}.ug .ug-read{background:#e9f7ef;color:#116944}
    .ug summary small.ug-read{display:inline-block;border-radius:20px;padding:2px 8px;color:#116944;font-size:12px}.ug small{color:#585f6d}.ug progress{width:100%;height:9px;accent-color:#218257;display:block;margin:6px 0 12px}
    .ug table,.ug-dialog table{width:100%;border-collapse:collapse;margin:8px 0 14px}.ug td,.ug-dialog td{padding:8px 4px;border-bottom:1px solid #e6e8ed;vertical-align:top}
    .ug-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,140px),1fr));gap:10px}
    .ug input,.ug select{background:#f4f5f7;padding:9px;border-radius:10px;width:100%;min-height:44px;min-width:0}
    .ug label{font-size:13px;font-weight:650;display:block}.ug output{display:block;background:#fef8e8;border-radius:16px;padding:12px;margin:12px 0}
    .ug-dialog{position:fixed;inset:0;margin:auto;width:min(94vw,540px);max-height:85dvh;overflow:auto;color:#14151a;font-size:14px;line-height:1.55}
    .ug-dialog::backdrop{background:#14151a88}.ug-dialog li,.ug li{margin:5px 0}.ug-dialog ol,.ug ol{list-style:decimal;padding-left:1.4em}
    .ug-head{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}
    .ug-error{background:#fdf0f2;border-radius:12px;padding:10px;margin:8px 0}.ug [hidden]{display:none}
  `;
  document.head.append(css);

  const table = rows => '<table><tbody>' + rows.map(([a,b]) => `<tr><td><strong>${a}</strong></td><td>${b}</td></tr>`).join('') + '</tbody></table>';
  const steps = items => '<ol>' + items.map(s => `<li>${s}</li>`).join('') + '</ol>';
  const cash = steps(['Озвучь стоимость и номинал полученной купюры. Держи её в поле зрения до окончания расчёта.', 'Если гость просит разменять деньги или меняет способ оплаты, остановись. Отдельно пересчитай, сколько денег у тебя и сколько уже передано.', 'Заверши одну операцию, отсчитай сдачу вслух и выдай чек. При расхождении позови старшего до следующей операции.']);
  const returns = table([
    ['Целый товар','Уточни, что купили, когда и по какой причине обращаются. Проверь покупку и условия возврата по памятке у кассы.'],
    ['Брак дешевле 1 000 ₽','Запиши артикул, цену и описание дефекта, сфотографируй товар и действуй по памятке возвратов.'],
    ['Брак от 1 000 ₽','Зафиксируй дефект и пригласи руководителя для согласования дальнейших действий.'],
    ['Оплата картой','Найди исходную оплату и оформи возврат на ту же карту по кассовой памятке.']
  ]);
  const outage = steps(['Скажи гостю: «Касса задерживает оплату. Минуту, я проверю, прошла ли операция».', 'Проверь статус чека и оплаты, чтобы не списать деньги дважды. Контакты поддержки СБИС — в бумажной памятке у кассы. Сообщи старшему.', 'Если платёж ещё не принят, по памятке перейди на Мобильный кассир и выдай чек. При неопределённом статусе дождись ответа поддержки.']);
  const phrases = [
    ['Гость остановился у входной витрины','«Какая фигурка вам понравилась? Могу показать её поближе».'],
    ['«Я просто смотрю»','«Конечно! Я буду рядом. Если захотите рассмотреть что-то из коробки, позовите».'],
    ['Ищут подарок, но не знают какой','«Что любит человек, которому выбираете подарок? И на какую сумму ориентируемся?»'],
    ['Уже выбрали один товар','«К этому стенду есть брелок с тем же героем. Показать рядом?»']
  ];
  const sections = [
    ['money','Деньги и KPI', () => table([
      ['База за 12 часов','Основной сотрудник — 2 500 ₽, стажёр — 2 000 ₽.'],
      ['Личный план','Будни — 20 000 ₽, выходные — 30 000 ₽. За превышение меньше 10 000 ₽ — 3%, с 10 000 ₽ — 6% от всей суммы превышения.'],
      ['Командный план','Будни — 44 000 ₽, выходные — 60 000 ₽. За выполнение — 250 ₽.'],
      ['Позиции в чеке','От 2 позиций, 10 чеков и 10 000 ₽ личной выручки — 100 ₽. От 3,5 позиций, 12 чеков и 15 000 ₽ — 250 ₽. Применяется старший достигнутый порог.'],
      ['Праздник','22–23 февраля, 7–8 марта, 31 декабря и 30 декабря в субботу или воскресенье. База — 3 000 ₽. За общий план — 500 ₽ каждому. 5% от превышения делятся между всеми в смене.']
    ]) + calculator()],
    ['shift','Ритм смены', () => steps(['К 9:40 приди в магазин. Отметь начало смены в кабинете и сообщи об открытии в рабочем чате Max / Telegram.', 'До открытия проверь кассу, входную витрину, ценники и порядок в зале. Недочёты клининга зафиксируй и передай старшему.', 'Каждый час заполни отчёт за свой интервал. В рабочем чате поставь принятую в команде отметку.', 'Проверь назначенную уборку, выполни её и отметь в кабинете. При передаче смены расскажи коллеге о незакрытых задачах.', 'При закрытии сверь кассу по памятке, приведи зал в порядок, отправь итоговую отметку в чат и заверши смену.'])],
    ['floor','Зал и позиции', () => table([['Базовая точка','Встань слева, чтобы видеть вход и зал. Оставляй гостям свободный подход к входным полкам.'],['Anime world','Каждые 2–3 минуты проходи через слепую зону. По пути проверь, кому нужно показать товар.'],['Отдых за кассой','Договорись с коллегой, кто остаётся в зале. Вернись на позицию, когда гостю нужна помощь.']])],
    ['guest','5 шагов с гостем', () => steps(['Поздоровайся и дай гостю осмотреться.', 'У входной витрины обрати внимание на то, чем он заинтересовался.', 'Спроси: «В подарок или для себя?» Подбери пару вариантов под интерес и бюджет.', 'Предложи связанный товар: фигурка и стенд, открытка и упаковка. У полки или на кассе объясни карту: начисляем 10% бонусами, списать можно до 10% покупки.', 'Поблагодари. Если гость уходит без покупки, предложи листовку на выходе.']) + '<h3>Что сказать, если…</h3>' + phrases.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')],
    ['cash','Касса (СБИС), возвраты и брак', () => '<p>Сверь товар, цену и способ оплаты в СБИС. Подтверди оплату, передай сдачу и чек, затем пакет. Порядок кассовых операций и контакты техподдержки — в бумажной памятке у кассы.</p><h3>Купюра 5 000 ₽</h3>'+cash+'<h3>Возвраты</h3>'+returns+'<p>Брак, неликвид и товары с истекающим сроком сфотографируй. Отправь артикул, количество и срок в рабочий Telegram. Отложи повреждённый или просроченный товар отдельно.</p>'],
    ['team','График, быт и красные линии', () => '<p>Обед за 12 часов — 1 час, за 6 часов — 30 минут. Согласуй время с коллегой и отметь уход и возвращение в кабинете. Если нужна подмена, сообщи руководителю и согласуй, кто выходит.</p><p>Выбирай опрятную одежду и обувь на смену. Рукава и аксессуары должны позволять брать мелкие товары и упаковывать их.</p>' + table([['Телефон или наушники мешают слышать гостей','Убери их и вернись в зал. Личные звонки перенеси на перерыв.'],['Уход с позиции без подмены','Предупреди коллегу и восстанови покрытие зала.'],['Расхождение на кассе','Останови операцию и пригласи старшего для сверки.'],['Ошибочные цифры в отчёте','Исправь интервал, сообщи руководителю. Повторные нарушения разбираются с ним лично.']])]
  ];
  function defaultParts(content) {
    const el=document.createElement('div');el.innerHTML=content();
    const widgets=[...el.querySelectorAll('form,details')];
    widgets.forEach(w=>w.remove());
    if(widgets.some(w=>w.tagName==='DETAILS'))el.querySelector('h3:last-child')?.remove();
    for(const cell of el.querySelectorAll('td:first-child'))cell.append(' — ');
    for(const line of el.querySelectorAll('tr,li,p,h3'))line.append('\n');
    return {text:el.textContent.trim(),widgets:widgets.map(w=>w.outerHTML).join('')};
  }
  function sectionBody(key,content){
    const override=shopControls().section_text?.[key];
    if(!override)return content();
    return `<p style="white-space:pre-line">${esc(override)}</p>${defaultParts(content).widgets}`;
  }
  function editor(){
    return `<details class="card-soft rounded-3xl p-4" ontoggle="if(this.open)Guide.fillEditor(this)"><summary class="font-bold">Изменить текст раздела гайда</summary>
      <form onsubmit="Guide.saveText(event)" class="space-y-2"><select aria-label="Раздел гайда" onchange="Guide.fillEditor(this.closest('details'))">${sections.map(([key,title])=>`<option value="${key}">${esc(title)}</option>`).join('')}</select>
      <textarea class="w-full border rounded-xl p-3" rows="8" required aria-label="Текст раздела"></textarea>
      <p class="text-xs">Редактируется памятка раздела. Формулы калькулятора, экстренные шпаргалки и вопросы меняются отдельно.</p>
      <button class="ug-btn">Сохранить текст</button> <button type="button" class="ug-choice" onclick="Guide.restoreText(this.form)">Вернуть исходный текст в редактор</button></form></details>`;
  }
  function fillEditor(el){
    const key=el.querySelector('select').value, section=sections.find(s=>s[0]===key);
    el.querySelector('textarea').value=shopControls().section_text?.[key] ?? defaultParts(section[2]).text;
  }
  function restoreText(form){form.querySelector('textarea').value=defaultParts(sections.find(s=>s[0]===form.querySelector('select').value)[2]).text;}
  async function saveText(event){
    event.preventDefault();const admin=me();if(admin?.role!=='admin')return;
    const form=event.target,key=form.querySelector('select').value,text=form.querySelector('textarea').value.trim();
    const button=form.querySelector('button');if(button.disabled||!text)return;button.disabled=true;
    try{
      const original=defaultParts(sections.find(s=>s[0]===key)[2]).text;
      const value=text===original?'':text;
      let row={id:'shop',...shopControls(),section_text:{...shopControls().section_text,[key]:value}};
      if(!value)delete row.section_text[key];
      if(IS_SUPABASE){
        const {data,error}=await sb.rpc('uni_guide_text',{p_admin:admin.id,p_pin:String(admin.pin),p_key:key,p_text:value});
        if(error || !data)throw Error('unconfirmed');row=Array.isArray(data)?data[0]:data;
      }
      state.data.training_controls=[row];sync.revision++;persistLocal();showToast('Текст раздела сохранён');
    }catch{showToast('Не удалось сохранить текст раздела','error');}finally{button.disabled=false;}
  }
  function dayType(value) {
    const d = new Date(value+'T12:00:00');
    const weekend = [0,6].includes(d.getDay());
    const md = value.slice(5);
    return ['02-22','02-23','03-07','03-08','12-31'].includes(md) || (md === '12-30' && weekend) ? 'holiday' : weekend ? 'weekend' : 'weekday';
  }
  function input(label, name, value = 0, step = 1) {
    return `<label>${label}<input type="number" min="0" step="${step}" name="${name}" value="${value}" inputmode="${step===1?'numeric':'decimal'}"></label>`;
  }
  function calculator() {
    const date = getLocalDateKey();
    const modes = [['weekday','Будни'],['weekend','Выходные'],['holiday','Праздник']];
    return `<form onsubmit="return false" oninput="Guide.updatePay(this,event.target)" onchange="Guide.updatePay(this,event.target)">
      <h3>Калькулятор смены · 12 часов</h3><div class="ug-grid">
      <label>Дата<input type="date" name="date" value="${date}"></label>
      <label>Режим<select name="mode">${modes.map(([id,t])=>`<option value="${id}" ${dayType(date)===id?'selected':''}>${t}</option>`).join('')}</select></label>
      <label>Сотрудник<select name="grade"><option>Основной</option><option>Стажёр</option></select></label>
      ${input('Личная выручка, ₽','personal')}${input('Выручка всей смены, ₽','team')}
      ${input('Позиций в чеке','items',0,0.1)}${input('Личных чеков','checks')}
      <div data-holiday>${input('План всей смены, ₽','target','')}</div>
      <div data-holiday>${input('Сотрудников в смене','staff',2)}</div>
      </div><output aria-live="polite"></output></form>`;
  }
  function updatePay(form, changed) {
    const fields = form.elements;
    if (changed?.name === 'date' && changed.value) fields.mode.value = dayType(changed.value);
    const num = key => Math.max(0,Number(fields[key].value)||0);
    const holiday = fields.mode.value === 'holiday';
    const weekend = fields.mode.value === 'weekend';
    form.querySelectorAll('[data-holiday]').forEach(el=>el.hidden=!holiday);
    for (const name of ['grade','personal','items','checks']) fields[name].closest?.('label')?.toggleAttribute('hidden',holiday);
    const output = form.querySelector('output');
    if (holiday && (!num('target') || !Number.isInteger(num('staff')) || num('staff')<1)) {
      output.textContent = 'База 3 000 ₽. Для расчёта премии введи план смены и количество сотрудников.';
      return;
    }
    const personal = num('personal'), team = num('team');
    const excess = Math.max(0,personal-(weekend?30000:20000));
    const plan = holiday ? num('target') : weekend ? 60000 : 44000;
    const base = holiday ? 3000 : fields.grade.value==='Стажёр' ? 2000 : 2500;
    const planBonus = team>=plan ? (holiday?500:250) : 0;
    const extra = holiday ? Math.max(0,team-plan)*0.05/num('staff') : excess*(excess>=10000?0.06:0.03);
    const items = num('items'), checks = num('checks');
    const basket = holiday ? 0 : items>=3.5 && checks>=12 && personal>=15000 ? 250 : items>=2 && checks>=10 && personal>=10000 ? 100 : 0;
    output.innerHTML = `<strong>За смену ≈ ${formatRub(base+planBonus+extra+basket)}</strong><br>База ${formatRub(base)} · Командный план +${formatRub(planBonus)}<br>${holiday?'Доля от превышения общего плана':'Превышение личного плана'} +${formatRub(extra)} ${holiday?'':' · Позиции +'+formatRub(basket)}`;
  }
  const cases = [
    ['Ритм смены','Открытие','Во сколько прийти на открытие?', ['К 10:00','К 9:40','К первому покупателю'],1,'К 9:40 сотрудник на месте и готовит зал к открытию.'],
    ['Зал','Позиция','Гостей пока нет. Где находиться?', ['У входных полок','За кассой','Слева, с обзором входа и зала'],2,'Базовая позиция слева сохраняет обзор и свободный вход.'],
    ['Зал','Обход','Как часто проверять зону anime world?', ['Каждые 2–3 минуты','Раз в час','Только перед закрытием'],0,'Из базовой позиции часть зоны не видна. Регулярно проходи через неё.'],
    ['Консультация','Подбор','Гость рассматривает разные товары. С чего начать подбор?', ['С самого дорогого','С вопроса «В подарок или для себя?»','С предложения пакета'],1,'Уточни цель, интерес и бюджет, затем предложи подходящую пару товаров.'],
    ['Консультация','Листовка','Гость уходит без покупки. Что сделать?', ['Записать личную продажу','Дать листовку следующему вошедшему','Предложить листовку на выходе'],2,'Листовку предлагаем на выходе гостю, который ушёл без покупки.'],
    ['Карта','Бонусы','Как объяснить карту UNIYA?', ['Начисляем 10%, списать можно до 10% покупки','Всегда скидка 20%','Баллы только за первый чек'],0,'Объясни начисление и списание у полки или на кассе.'],
    ['Касса','Смена способа оплаты','Во время выдачи сдачи гость просит вернуть крупную купюру. Что делать?', ['Сразу отдать купюру','Приостановить операцию и сверить деньги','Выдать вторую сдачу'],1,'Закончи сверку одной операции, прежде чем начинать другую.'],
    ['Касса','СБИС','Касса зависла после приложения карты. Первый шаг?', ['Повторить списание','Выдать ещё один чек','Проверить статус операции'],2,'Сверь статус платежа и чека до перехода на Мобильный кассир.'],
    ['Брак','Фиксация','При выкладке обнаружен дефект. Что делать?', ['Отложить, сфотографировать и отправить данные в Telegram','Вернуть товар на полку','Сразу списать без записи'],0,'Фото, артикул и количество помогут руководителю обработать брак.'],
    ['График','Обед','Сколько времени на обед за шестичасовую смену?', ['60 минут','30 минут','15 минут'],1,'Час за полную 12-часовую смену сокращается пропорционально часам работы.'],
    ['KPI','Позиции','Среднее — 3,5 позиции, 12 чеков и 15 000 ₽ личной выручки в будни. Какой бонус за позиции?', ['100 ₽','350 ₽','250 ₽'],2,'Достигнут верхний порог. Два бонуса за позиции не складываются.'],
    ['Касса','Возврат','Покупка оплачена картой. Как оформить возврат?', ['По исходной операции на ту же карту','На любую карту','Наличными без сверки'],0,'Найди оплату и следуй кассовой памятке.']
  ];
  let quiz = null;
  const me = () => state.data.employees.find(e=>e.id===state.sessionUserId && !e.archived);
  function reset() {
    quiz = null;
    document.getElementById('ug-dialog')?.remove();
  }
  async function active(user) {
    if (!user || user.archived) return false;
    let stored;
    try {
      if (IS_SUPABASE) {
        const {data,error} = await sb.from('employees').select('id,archived').eq('id',user.id).maybeSingle();
        if (error) throw error;
        stored = data;
      } else {
        stored = JSON.parse(localStorage.getItem(STORAGE_KEY))?.employees.find(e=>e.id===user.id);
      }
    } catch {
      showToast('Не удалось проверить доступ. Попробуй ещё раз.', 'error');
      return false;
    }
    if (!stored || stored.archived) {
      user.archived = true;
      if (state.sessionUserId===user.id) logout();
      showToast('Профиль недоступен', 'error');
      return false;
    }
    return true;
  }
  async function allowConsultant() {
    const user = me();
    return user?.role==='consultant' && await active(user) && me()?.id===user.id;
  }
  async function checkOpenGuide() {
    if (document.hidden || state.consultantTab!=='guide' || me()?.role!=='consultant') return;
    const user = me();
    if (!await active(user) && me()?.id===user.id) logout();
  }
  setInterval(checkOpenGuide,30000);
  document.addEventListener('visibilitychange',checkOpenGuide);
  window.addEventListener('storage', e=>{if (e.key===STORAGE_KEY) checkOpenGuide();});

  function studied(id) {
    return new Set(state.data.guide_progress.filter(r=>r.employee_id===id && sections.some(([key])=>key===r.section_id)).map(r=>r.section_id));
  }
  const attempts = id => state.data.test_attempts.filter(a=>a.employee_id===id).sort((a,b)=>Date.parse(b.created_at)-Date.parse(a.created_at));
  function teamRow(emp) {
    const last = attempts(emp.id)[0];
    return `<div data-training-employee="${esc(emp.id)}"><button class="ug-choice" data-employee="${esc(emp.id)}" onclick="Guide.history(this.dataset.employee)">📖 Гайд: ${studied(emp.id).size}/6 · 📝 Тест: ${last?`${last.score_percent}% (${formatDate(last.created_at)}) · ${last.passed?'Сдано':'Не сдан'}`:'Не сдан'}</button></div>`;
  }
  function modal(title,body) {
    document.getElementById('ug-dialog')?.remove();
    const dialog=document.createElement('dialog');
    dialog.id='ug-dialog'; dialog.className='ug-dialog';
    dialog.setAttribute('aria-labelledby','ug-title');
    dialog.innerHTML=`<div class="ug-head"><h2 id="ug-title">${esc(title)}</h2><button class="ug-btn" onclick="this.closest('dialog').close()">Закрыть</button></div>${body}`;
    document.body.append(dialog);
    dialog.addEventListener('close',()=>dialog.remove(),{once:true});
    dialog.showModal();
  }
  function mistakes(a) {
    return (a.wrong_questions||[]).map(w=>`<div class="ug-error"><strong>${esc(w.question)}</strong><p>Ответ: ${esc(w.chosen)}</p><p>Правильно: ${esc(w.correct)}</p><p>${esc(w.thesis)}</p></div>`).join('') || '<p>Все ответы верные.</p>';
  }
  async function history(id) {
    const owner=me()?.id;
    if (!owner || !await refreshData() || me()?.id!==owner || state.adminTab!=='team') return;
    if (me()?.role!=='admin') return;
    const rows = attempts(id);
    modal('Аттестация · '+(state.data.employees.find(e=>e.id===id)?.name||''),rows.map((a,i)=>`<details ${i===0?'open':''}><summary>${formatDate(a.created_at)} · ${formatTime(a.created_at)} · ${a.score_percent}% · ${a.passed?'Сдано':'Нужно повторить'}</summary><p>Верно ${a.correct_count} из ${a.total_count}</p>${mistakes(a)}</details>`).join('') || '<p>Попыток пока нет.</p>');
  }
  function urgent() {
    if (me()?.role==='consultant' && trainingOn(me(),'rules_enabled')) modal('🚨 Срочно','<h3>Купюра 5 000 ₽</h3>'+cash+'<h3>Возвраты</h3>'+returns+'<h3>Завис СБИС</h3>'+outage);
  }
  function signature(user) {
    return JSON.stringify([trainingOn(user,'rules_enabled'),trainingOn(user,'exam_enabled'),assignedRules(user),shopControls().section_text]);
  }
  let renderedSignature='';
  function syncAccess(user) {
    if(user.role!=='consultant') return;
    const allowed=assignedRules(user);
    if(quiz && !quiz.saved && (!trainingOn(user,'exam_enabled') || quiz.questions.some(q=>!allowed.some(r=>r.id===q.id))))quiz=null;
    if(state.activeQuiz && (!trainingOn(user,'rules_enabled') || !allowed.some(r=>r.id===state.activeQuiz.rule.id))){
      state.activeQuiz=null;
      document.getElementById('quiz-modal-body').innerHTML='<p>Правило отключено руководителем.</p><button class="ug-btn" onclick="completeQuiz(false)">Сохранить отчёт</button>';
    }
    if(state.consultantTab==='guide' && renderedSignature!==signature(user)){
      document.getElementById('ug-dialog')?.remove();renderApp();
    }
  }
  function page(user) {
    renderedSignature=signature(user);
    const rulesOn=trainingOn(user,'rules_enabled');
    const examOn=trainingOn(user,'exam_enabled');
    const rules=assignedRules(user);
    const done = studied(user.id);
    const pass = attempts(user.id).find(a=>a.passed);
    return `<div class="ug"><section class="ug-card card-soft"><div class="ug-head"><h2>Гайд сотрудника</h2>${rulesOn?'<button class="ug-btn" onclick="Guide.urgent()">🚨 Срочно</button>':''}</div>
      ${rulesOn?`<p>Изучено ${done.size} из 6 разделов</p><progress value="${done.size}" max="6" aria-label="Изучено разделов"></progress>`:'<p>Правила отключены руководителем.</p>'}<p>Аттестация: ${!examOn?'отключена руководителем':pass?`Пройдена (${pass.score_percent}%)`:'Не пройдена'}</p>
      </section>${examOn?`<section id="ug-test" class="ug-card card-soft">${examPanel()}</section>`:''}
      ${rulesOn && rules.length?`<details class="ug-card card-soft"><summary>Правила магазина</summary>${rules.map(r=>`<h3>${esc(r.category)} · ${esc(r.title)}</h3><p>${esc(r.thesis)}</p>`).join('')}</details>`:''}
      ${(rulesOn?sections:[]).map(([key,title,content],i)=>`<details class="ug-card card-soft" ontoggle="Guide.expand(this)" data-section="${key}"><summary>${i+1}. ${title} ${done.has(key)?'<small class="ug-read">✓ Изучено</small>':''}</summary>${sectionBody(key,content)}<button class="ug-btn ${done.has(key)?'ug-read':''}" ${done.has(key)?'disabled':''} onclick="Guide.mark(this,'${key}')">${done.has(key)?'✓ Изучено':'✓ Понятно'}</button></details>`).join('')}</div>`;
  }
  function expand(el) { if (el.open && el.querySelector('form')) updatePay(el.querySelector('form')); }
  async function mark(button,key) {
    button.disabled=true;
    try {
      if (!await allowConsultant() || !trainingOn(me(),'rules_enabled')) return;
      const employee_id = me().id;
      if (await dbUpsert('guide_progress',{id:employee_id+'_'+key,employee_id,section_id:key,completed_at:new Date().toISOString()})) renderApp();
    } catch { showToast('Не удалось сохранить отметку', 'error'); }
    finally { button.disabled=false; }
  }
  async function seed(button) {
    if (button.disabled || me()?.role!=='admin') return;
    button.disabled=true;
    let added=0;
    try {
      for (const [i,[category,title,question,options,correct_index,thesis]] of cases.entries()) {
        const id='uniya_case_'+(i+1);
        if (state.data.rules.some(r=>r.id===id || r.question.trim()===question)) continue;
        if (!await dbUpsert('rules',{id,category,title,question,options,correct_index,thesis})) return;
        added++;
      }
      showToast(added?'Добавлено вопросов: '+added:'Все кейсы уже загружены');
      renderApp();
    } catch { showToast('Загрузка прервана. Нажми ещё раз, чтобы продолжить.', 'error'); }
    finally { button.disabled=false; }
  }
  function examPanel() {
    if (!quiz || quiz.owner!==me()?.id) return '<h2>Аттестация</h2><p>До 10 вопросов. Для зачёта нужно 80% правильных ответов.</p><button class="ug-btn" onclick="Guide.start(this)">Пройти аттестацию</button>';
    if (quiz.result) {
      const a=quiz.result;
      return `<h2>${a.passed?'Сдано':'Нужно повторить'} · ${a.score_percent}%</h2><p>Верно ${a.correct_count} из ${a.total_count}</p>${mistakes(a)}${quiz.saved?'<button class="ug-btn" onclick="Guide.start(this)">Пройти ещё раз</button>':`<button class="ug-btn" ${quiz.saving?'disabled':''} onclick="Guide.save()">${quiz.saving?'Сохранение…':'Сохранить попытку ещё раз'}</button>`}`;
    }
    const i=quiz.answers.length, q=quiz.questions[i];
    return `<h2>Вопрос ${i+1} из ${quiz.questions.length}</h2><progress max="${quiz.questions.length}" value="${i+1}" aria-label="Ход аттестации"></progress><p><strong>${esc(q.question)}</strong></p><form onsubmit="Guide.answer(event,${i})">${q.options.map((s,k)=>`<label class="ug-choice"><input type="radio" required name="choice" value="${k}" style="width:auto;min-height:0"> ${esc(s)}</label>`).join('')}<button class="ug-btn">${i+1===quiz.questions.length?'Завершить':'Дальше'}</button></form>`;
  }
  function drawExam() { const panel=document.getElementById('ug-test'); if(panel) panel.innerHTML=examPanel(); }
  async function start(button) {
    button.disabled=true;
    try {
      if (!await allowConsultant()) return;
      const owner=me().id;
      if (!await refreshData() || me()?.id!==owner || !trainingOn(me(),'exam_enabled')) return;
      const rules=assignedRules(me());
      const pool=rules.filter(r=>r.question && Array.isArray(r.options) && r.options.length>=2 && Number.isInteger(r.correct_index) && r.correct_index>=0 && r.correct_index<r.options.length);
      if (!pool.length) { showToast('Пока нет вопросов. Попроси руководителя добавить кейсы.','info'); return; }
      for(let i=pool.length-1;i>0;i--) { const j=Math.floor(Math.random()*(i+1)); [pool[i],pool[j]]=[pool[j],pool[i]]; }
      quiz={owner,questions:pool.slice(0,10),answers:[],saved:false};
      drawExam();
    } catch { showToast('Не удалось загрузить вопросы','error'); }
    finally { button.disabled=false; }
  }
  function answer(event,index) {
    event.preventDefault();
    if (!trainingOn(me(),'exam_enabled') || !quiz || quiz.owner!==me()?.id || quiz.result || index!==quiz.answers.length) return;
    const picked=event.target.elements.choice.value;
    if (picked==='') return;
    quiz.answers.push(Number(picked));
    if (quiz.answers.length<quiz.questions.length) { drawExam(); return; }
    const wrong_questions=[];
    quiz.questions.forEach((q,i)=>{
      if (q.correct_index!==quiz.answers[i]) wrong_questions.push({question:q.question,chosen:q.options[quiz.answers[i]],correct:q.options[q.correct_index],thesis:q.thesis});
    });
    const total_count=quiz.questions.length, correct_count=total_count-wrong_questions.length;
    quiz.result={id:'att_'+Date.now()+'_'+crypto.randomUUID(),employee_id:quiz.owner,employee_name:me().name,
      score_percent:Math.round(100*correct_count/total_count),passed:correct_count/total_count>=0.8,correct_count,total_count,wrong_questions,created_at:new Date().toISOString()};
    save();
  }
  async function save() {
    const current=quiz;
    if (!current?.result || current.saved || current.saving || current.owner!==me()?.id) return;
    current.saving=true;
    drawExam();
    try { if (await allowConsultant() && await refreshData() && trainingOn(me(),'exam_enabled') && current===quiz) current.saved=await dbUpsert('test_attempts',current.result); }
    catch { showToast('Попытка пока не сохранена', 'error'); }
    finally { current.saving=false; if (current===quiz) { if(current.saved) renderApp(); else drawExam(); } }
  }
  return {editor,fillEditor,restoreText,saveText,syncAccess,active,allowConsultant,reset,teamRow,history,urgent,page,expand,mark,updatePay,seed,start,answer,save};
})();
