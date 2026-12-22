'use strict';
const $ = id => document.getElementById(id);
let target = NaN, timer = null;
function parts(ms) {
  let s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s/86400)} д ${Math.floor(s%86400/3600)} ч ${Math.floor(s%3600/60)} мин ${s%60} с`;
}
function tick() {
  const valid = Number.isFinite(target), left = target - Date.now();
  $('check').disabled = !valid || left <= 0;
  $('clock').textContent = valid ? parts(left) : '—';
  $('timerStatus').textContent = !valid ? 'Укажите корректную дату' : left <= 0 ? 'Регистрация закрыта' : 'Регистрация открыта';
  if (!valid || left <= 0) { clearInterval(timer); timer = null; }
  return valid && left > 0;
}
function initTimer() {
  const date = new Date(Date.now()+3600000);
  $('deadline').value = new Date(date.getTime()-date.getTimezoneOffset()*60000).toISOString().slice(0,16);
  function start() {
    clearInterval(timer); timer = null;
    target = new Date($('deadline').value).getTime();
    if (tick()) timer = setInterval(tick, 1000);
  }
  $('start').addEventListener('click', start); start();
}
function invalidate() {
  $('confirmation').value = ''; $('copyStatus').textContent = '';
  $('formStatus').textContent = 'Проверьте данные формы';
}
function initForm() {
  const profiles = {student:{person:'Анна Иванова',email:'anna@example.com'},teacher:{person:'Иван Петров',email:'ivan@example.com'}};
  $('profile').addEventListener('change', () => {
    const p = profiles[$('profile').value];
    if(p) { $('person').value=p.person; $('email').value=p.email; }
    invalidate();
  });
  $('signup').addEventListener('input', invalidate);
  $('signup').addEventListener('reset', () => { $('profile').value=''; invalidate(); });
  $('signup').addEventListener('submit', event => {
    event.preventDefault(); invalidate();
    if(!tick()) { $('formStatus').textContent='Регистрация недоступна'; return; }
    const name=$('person').value.trim(), email=$('email').value.trim();
    if(!name) { $('formStatus').textContent='Введите имя, не только пробелы'; $('person').focus(); return; }
    if(!email || !$('email').validity.valid) { $('formStatus').textContent='Введите корректный email'; $('email').focus(); return; }
    $('formStatus').textContent='Данные успешно проверены';
    makeConfirmation(name,email);
  });
}
function makeConfirmation(name,email) {
  $('confirmation').value=`Регистрация на вебинар «Основы JavaScript» подтверждена.\nУчастник: ${name}\nEmail: ${email}`;
}
function initConfirmation() {
  $('copy').addEventListener('click', async () => {
    const field=$('confirmation');
    if(!field.value) { $('copyStatus').textContent='Сначала успешно проверьте форму'; return; }
    try { await navigator.clipboard.writeText(field.value); $('copyStatus').textContent='Подтверждение скопировано'; }
    catch { field.focus(); field.select(); $('copyStatus').textContent='Скопируйте выделенный текст вручную: Ctrl+C'; }
  });
}
initTimer(); initForm(); initConfirmation();
