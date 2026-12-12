'use strict';
const byId=id=>document.getElementById(id);
const form=byId('address-form'), phoneForm=byId('phone-form'), result=byId('result'), chosen=byId('chosen'), draft=byId('draft'), cards=byId('cards');
const sets={
 flat:[{name:'Skymaxi',speed:60,price:819},{name:'Skymega',speed:80,price:1008}],
 house:[{name:'Skymini-2',speed:20,price:645},{name:'Skyultra',speed:100,price:1165}]
};
const housing=['Квартира','Частный дом'];
let kind='flat', plan='', address='';
const checked=(name,value)=>{document.querySelectorAll('input[name="'+name+'"]').forEach(r=>r.checked=r.value===value);};
const show=stage=>{form.hidden=stage!==0;phoneForm.hidden=stage!==1;result.hidden=stage!==2;};
const scrollForm=()=>{byId('address').scrollIntoView({block:'start'});};
function setPlan(value){
 plan=value;
 chosen.hidden=!plan;
 byId('chosen-text').textContent=plan?'Тариф: '+plan:'';
}
function render(){
 cards.replaceChildren();
 const isHouse=kind==='house';
 const place=isHouse?'Частный сектор Туапсе':'г. Туапсе';
 byId('tariff-scope').textContent=isHouse?'Эти тарифы указаны только для частного сектора города Туапсе.':'Городские тарифы Туапсе. Условия для конкретного дома нужно уточнить.';
 sets[kind].forEach(({name,speed,price},i)=>{
  const card=document.createElement('article');
  card.className='card'+(i===1?' featured':'');
  card.innerHTML='<p class="tariff-place"></p><h3></h3><p class="speed"><strong></strong><span>Мбит/с</span></p><p class="price"><strong></strong> <span>₽ / месяц</span></p><dl><div><dt>Интернет</dt><dd>Без лимита трафика</dd></div><div><dt>ТВ</dt><dd>25 каналов бесплатно</dd></div><div><dt>Подключение</dt><dd>Уточняется по адресу</dd></div></dl><button type="button" class="btn">Выбрать тариф</button>';
  card.querySelector('.tariff-place').textContent=place;
  card.querySelector('h3').textContent=name;
  card.querySelector('.speed strong').textContent=speed;
  card.querySelector('.price strong').textContent=new Intl.NumberFormat('ru-RU').format(price);
  const btn=card.querySelector('button');btn.setAttribute('aria-label','Выбрать тариф: '+name);
  btn.addEventListener('click',()=>{setPlan(name);show(0);scrollForm();byId('city').focus({preventScroll:true});});
  cards.append(card);
 });
}
function setKind(value){
 if(kind===value)return;
 kind=value;setPlan('');checked('housing',kind);checked('tariff-kind',kind);render();show(0);
}
document.querySelectorAll('.type input').forEach(r=>r.addEventListener('change',()=>setKind(r.value)));
byId('remove-plan').addEventListener('click',()=>{setPlan('');byId('city').focus();});
const trim=id=>byId(id).value.trim();
const addressFields=['city','street','house'].map(byId);
function validateAddress(){
 addressFields.forEach(input=>input.setCustomValidity(!input.value.trim()&&input.value?'Заполните поле.':''));
}
addressFields.forEach(input=>input.addEventListener('input',validateAddress));
form.addEventListener('submit',e=>{
 e.preventDefault();validateAddress();if(!form.reportValidity())return;
 address=[trim('city'),trim('street'),'д. '+trim('house')].join(', ');
 const box=byId('address-summary');box.replaceChildren();
 const first=document.createElement('strong');first.textContent=address;box.append(first);
 const second=document.createElement('span');second.textContent=housing[kind==='house'?1:0]+(plan?' · Тариф: '+plan:'');box.append(second);
 show(1);scrollForm();byId('phone').focus({preventScroll:true});
});
const phone=byId('phone');
function validatePhone(){
 const digits=phone.value.replace(/\D/g,'');
 phone.setCustomValidity(/^[+0-9\s()\-]+$/.test(phone.value)&&/^([78]\d{10}|\d{10})$/.test(digits)?'':'Укажите 10 цифр или номер с +7 / 8.');
}
phone.addEventListener('input',validatePhone);
phoneForm.addEventListener('submit',e=>{
 e.preventDefault();validatePhone();if(!phoneForm.reportValidity())return;
 draft.value=['Здравствуйте! Подскажите, можно ли подключить интернет по этому адресу.','Адрес: '+address,'Тип жилья: '+housing[kind==='house'?1:0],plan?'Интересует тариф: '+plan:'','Телефон: '+trim('phone'),'Уточните, пожалуйста, доступные тарифы и стоимость подключения.'].filter(Boolean).join('\n');
 byId('feedback').textContent='Ничего не отправлено. Это демонстрационный черновик.';
 show(2);scrollForm();byId('result-title').focus({preventScroll:true});
});
byId('back').addEventListener('click',()=>{show(0);byId('city').focus();});
byId('edit').addEventListener('click',()=>{show(1);phone.focus();});
byId('copy').addEventListener('click',async()=>{
 const status=byId('feedback');
 try{await navigator.clipboard.writeText(draft.value);status.textContent='Скопировано. Заявка не отправлена.';}
 catch{draft.focus();draft.select();status.textContent='Текст выделен. Скопируйте его вручную.';}
});
render();byId('address-next').disabled=false;
