const snow=document.createElement('div');snow.id='snow';snow.setAttribute('aria-hidden','true');document.body.append(snow);
for(let i=0;i<Math.min(40,innerWidth/42);i++){
 const arms=Array.from({length:6},(_,j)=>'<path transform="rotate('+j*60+' 12 12)" d="M12 12V1M9 4l3 3 3-3M8 10l4-2 4 2"/>').join('');
 snow.insertAdjacentHTML('beforeend','<svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.65" stroke-linecap="round" style="left:'+Math.random()*99+'%;width:'+(8+Math.random()*10)+'px;opacity:'+(.36+Math.random()*.5)+';animation-duration:'+(14+Math.random()*15)+'s;animation-delay:-'+Math.random()*32+'s">'+arms+'</svg>');
}
document.querySelector('.hero').insertAdjacentHTML('afterbegin','<i class="bauble" aria-hidden="true"></i><i class="bauble gold" aria-hidden="true"></i>');
const form=document.querySelector('#signup');
form.onsubmit=async e=>{
 e.preventDefault();let btn=form.querySelector('button'),status=form.querySelector('[role=status]');
 if(btn.disabled)return;
 btn.disabled=true;status.textContent='Регистрируем вас…';
 try{let r=await fetch(form.action,{method:'POST',body:new URLSearchParams(new FormData(form)),signal:AbortSignal.timeout(20000)});
 if(!r.ok||!(await r.json()).ok)throw Error();
 window.location.assign('thanks.html');
 }catch{status.textContent='Регистрацию подтвердить не удалось. Проверьте адрес и попробуйте ещё раз.'}finally{btn.disabled=false}
}

{
  const gift = document.querySelector('.hero .draw');
  const side = document.querySelector('.hero .side');
  const cta = document.querySelector('.hero .cta');
  const guides = document.querySelector('.hero .promise');
  const copy = cta.parentElement;
  copy.classList.add('hero-copy');
  const desktop = matchMedia('(min-width:861px)');
  function placeGift() {
    if (desktop.matches) side.parentElement.append(gift, guides);
    else cta.after(gift, guides);
  }
  desktop.addEventListener('change', placeGift);
  placeGift();
}

const phoneField=form.elements.phone;
phoneField.addEventListener('input',()=>{
 const value=phoneField.value.trim(),digits=value.replace(/\D/g,'');
 phoneField.setCustomValidity(/^\+?[0-9 ()-]+$/.test(value)&&digits.length>=7&&digits.length<=15?'':'Введите номер телефона от 7 до 15 цифр.');
});
