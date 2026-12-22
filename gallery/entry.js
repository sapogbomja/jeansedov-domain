// The share key stays in the URL fragment. Never guess a missing key or reuse
// one from another gallery. Only pass validated values to the share API.
const key=/^[A-Za-z0-9_-]{43}$/;
function clean(value){
 return value.replace(/[\u200b-\u200f\u2060\ufeff]/g,'').trim()
}
export function parseEntry(input){
 if(!input||input.length>4096)return null;
 let text=clean(input);
 // Links pasted from messengers may be encoded once or twice.
 for(let i=0;i<2&&/%[\da-f]{2}/i.test(text);i++){
  try{text=clean(decodeURIComponent(text))}catch{return null}
 }
 if(/^https?:\/\//i.test(text)||/^(www\.)?jeansedov\.com\//i.test(text)){
  let url;
  try{url=new URL(/^https?:/i.test(text)?text:'https://'+text)}catch{return null}
  if(!['jeansedov.com','www.jeansedov.com'].includes(url.hostname)||!/^\/gallery\/?$/.test(url.pathname))return null;
  text=url.hash||url.search
 }
 text=text.replace(/^[#?]/,'').replace(/&amp;/g,'&').replace(/[.,;!?)\]»”]+$/,'').trim();
 if(key.test(text))return new URLSearchParams({s:text});
 const raw=new URLSearchParams(text);
 const token=clean(raw.get('s')||'').replace(/[.,;!?)\]»”]+$/,'');
 if(raw.getAll('s').length!==1||!key.test(token))return null;
 const params=new URLSearchParams({s:token});
 for(const k of ['folder','p']){
  const value=raw.get(k);
  if(value&&/^[A-Za-z0-9_-]{1,100}$/.test(value))params.set(k,value)
 }
 return params
}
const copy={
 ru:['Ваша галерея','Ссылка открылась не полностью. Скопируйте её целиком из сообщения фотографа и вставьте ниже.','Ссылка или код доступа','Открыть галерею','Не хватает части ссылки. Скопируйте её целиком, включая всё после #.','Эта ссылка не даёт доступа. Вставьте другую ссылку или обратитесь к фотографу.','Не удалось загрузить фотографии. Проверьте интернет и попробуйте снова.','Попробовать снова'],
 es:['Tu galería','El enlace se abrió incompleto. Copia el enlace completo del mensaje del fotógrafo y pégalo aquí.','Enlace o código de acceso','Abrir galería','Copia el enlace completo, incluido todo lo que sigue al signo #.','El enlace no da acceso. Usa otro enlace o contacta al fotógrafo.','No se pudieron cargar las fotos. Revisa tu conexión e inténtalo de nuevo.','Volver a intentar'],
 en:['Your gallery','The link arrived incomplete. Copy the entire link from your photographer’s message and paste it below.','Link or access code','Open gallery','Copy the entire link, including everything after #.','This link does not grant access. Try another link or contact your photographer.','Photos could not load. Check your connection and try again.','Try again'],
 pt:['Sua galeria','O link chegou incompleto. Copie o link inteiro da mensagem do fotógrafo e cole abaixo.','Link ou código de acesso','Abrir galeria','Copie o link inteiro, incluindo tudo depois de #.','Este link não dá acesso. Use outro link ou fale com o fotógrafo.','Não foi possível carregar as fotos. Confira sua conexão e tente novamente.','Tentar novamente']
};
const welcome={
 ru:['Вставьте полную ссылку от фотографа или код доступа, чтобы посмотреть фотографии.','Облачный диск · Вход для фотографа'],
 es:['Pega el enlace completo del fotógrafo o el código de acceso para ver tus fotos.','Disco en la nube · Acceso para el fotógrafo'],
 en:['Paste the full link from your photographer or the access code to see your photos.','Cloud drive · Photographer sign-in'],
 pt:['Cole o link completo do fotógrafo ou o código de acesso para ver as fotos.','Disco na nuvem · Acesso do fotógrafo']
};
export function showEntry(lang,reason,onOpen){
 const panel=document.createElement('section');
 panel.id='entry';
 panel.innerHTML='<div><span>Jean Sedov</span><h1></h1><p></p><form autocomplete="off"><input type="text" inputmode="text" enterkeyhint="go" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="4096" required><button type="submit"></button><p role="alert"></p></form></div>';
 const language=document.querySelector('#language'),form=panel.querySelector('form');
 const input=form.querySelector('input'),error=form.querySelector('[role=alert]');
 const offline=reason==='network';
 const owner=document.createElement('a');
 if(reason==='missing'){
  owner.href='/disk/';
  owner.referrerPolicy='no-referrer';
  form.after(owner)
 }
 if(offline)input.remove();
 function render(){
  const words=copy[language.value]||copy[lang];
  panel.querySelector('h1').textContent=words[0];
  const [intro,label]=welcome[language.value]||welcome[lang];
  owner.textContent=label;
  panel.querySelector('p').textContent=reason==='missing'&&!location.hash?intro:words[offline?6:reason==='denied'?5:1];
  input.placeholder=words[2];input.setAttribute('aria-label',words[2]);
  form.querySelector('button').textContent=words[offline?7:3];
  error.textContent=''
 }
 language.value=lang;
 language.onchange=()=>{
  document.documentElement.lang=language.value;
  try{history.replaceState({...history.state,galleryLanguage:language.value},'')}catch{}
  render()
 };
 panel.prepend(language);
 render();
 form.onsubmit=e=>{
  e.preventDefault();
  if(offline)return location.reload();
  const params=parseEntry(input.value);
  if(!params){
   error.textContent=copy[language.value][4];
   input.focus();input.select();return
  }
  input.value='';
  onOpen(params,language.value)
 };
 input.oninput=()=>error.textContent='';
 document.querySelector('main').replaceChildren(panel)
}
