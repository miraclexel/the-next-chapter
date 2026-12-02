// Progressive enhancement only. Supabase persistence will be added in the next phase.
const menuButton=document.querySelector('.menu-toggle');
const navigation=document.querySelector('.nav-links');
if(menuButton&&navigation){menuButton.addEventListener('click',()=>{const open=navigation.classList.toggle('open');menuButton.setAttribute('aria-expanded',String(open));});}
const message=document.querySelector('#message');
const counter=document.querySelector('#char-count');
if(message&&counter){const update=()=>counter.textContent=message.value.length+' / 500';message.addEventListener('input',update);update();}
const form=document.querySelector('#contribution-form');
if(form){form.addEventListener('submit',event=>{event.preventDefault();const feedback=document.querySelector('#form-feedback');if(!message.value.trim()){feedback.textContent='Add a few words before previewing your contribution.';message.focus();return;}const category=new FormData(form).get('category');feedback.textContent=category+' preview ready. This prototype does not save or share your entry yet.';});}