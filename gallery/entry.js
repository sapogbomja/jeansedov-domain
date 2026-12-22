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
