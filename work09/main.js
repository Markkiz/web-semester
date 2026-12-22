// Локальная дата без смещения UTC.
const form = document.querySelector('form');
const today = new Date();
const date = `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`;
for(const el of form.querySelectorAll('[data-date]')) el[el.dataset.date]=date;
const fields=[...form.querySelectorAll('input,select,textarea')];
const result=document.querySelector('#result'), summary=document.querySelector('#summary');
// Проверяем ограничения HTML и дополнительные правила файла и текста.
function check(el){
 const v=el.validity; let msg='';
 if(v.valueMissing || (el.required && ['text','textarea'].includes(el.type) && !el.value.trim())) msg='Заполните поле: '+el.dataset.label+'.';
 else if(v.typeMismatch) msg='Введите корректный адрес электронной почты.';
 else if(v.patternMismatch) msg='Формат телефона: +7 (912) 345-67-89.';
 else if(v.tooShort || (el.minLength>0 && el.value && el.value.trim().length<el.minLength)) msg='Минимум '+el.minLength+' символов.';
 else if(v.tooLong) msg='Слишком длинный текст.';
 else if(v.rangeUnderflow || v.rangeOverflow) msg='Допустимый диапазон: '+(el.min||'без нижней границы')+' — '+(el.max||'без верхней границы')+'.';
 else if(v.stepMismatch) msg='Введите число с шагом '+el.step+'.';
 else if(v.badInput) msg='Введите корректное значение.';
 else if(el.type==='file' && el.files.length){const f=el.files[0];if(!/\.(jpe?g|png)$/i.test(f.name)||!['image/jpeg','image/png'].includes(f.type)) msg='Допустимы только JPG и PNG.';else if(f.size>3*1024*1024) msg='Размер фото не более 3 МБ.';}
 const target=document.getElementById('err-'+el.name); if(target) target.textContent=msg;
 el.classList.toggle('invalid',!!msg);el.setAttribute('aria-invalid',String(!!msg));return msg;
}
function validate(){const errors=[];const seen=new Set();for(const el of fields){if(el.type==='radio'&&seen.has(el.name))continue;seen.add(el.name);const msg=check(el);if(msg)errors.push([el,msg]);}return errors;}
form.addEventListener('submit',e=>{e.preventDefault();const errors=validate();result.hidden=true;summary.replaceChildren();if(errors.length){if(form.dataset.complex){const h=document.createElement('strong');h.textContent='Исправьте ошибки:';summary.append(h);const ul=document.createElement('ul');for(const [,msg] of errors){const li=document.createElement('li');li.textContent=msg;ul.append(li);}summary.append(ul);}errors[0][0].focus();return;}const lines=[];for(const el of fields){if(['radio','checkbox'].includes(el.type)&&!el.checked)continue;if(el.value)lines.push(el.dataset.label+': '+(el.type==='file'?el.files[0].name:el.value));}result.textContent='Данные успешно проверены (учебная форма).\n'+lines.join('\n');result.hidden=false;});
form.addEventListener('input',e=>{result.hidden=true;if(e.target.matches('[maxlength]'))document.querySelector('#count').textContent=e.target.value.length+' / '+e.target.maxLength; if(e.target.getAttribute('aria-invalid')==='true')check(e.target);});
