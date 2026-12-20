export function bytes(list,social=false){
 const key=social?'socialByteSize':'byteSize';
 return list.every(p=>Number(p[key])>0)?list.reduce((n,p)=>n+Number(p[key]),0):0
}
export function weight(n,lang){
 if(!n)return '—';
 const i=Math.min(3,Math.floor(Math.log2(Math.max(1,n))/10));
 return (n/1024**i).toLocaleString(lang,{maximumFractionDigits:2})+' '+(lang==='ru'?['Б','КБ','МБ','ГБ']:['B','KB','MB','GB'])[i]
}
