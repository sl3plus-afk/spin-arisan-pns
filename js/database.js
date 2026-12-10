/* Prototipe lokal: penyimpanan browser. Bukan pengamanan server/anti-manipulasi. */
(function(){
 const KEY='spinArisanPNS_v2';
 function fresh(){return {periodId:'PERIODE-1',locked:false,allNames:[],participants:[],winners:[],audit:[]};}
 function read(){try{return JSON.parse(localStorage.getItem(KEY))||fresh();}catch(e){return fresh();}}
 function write(s){localStorage.setItem(KEY,JSON.stringify(s));}
 function log(s,action,detail){s.audit.push({action,detail,time:new Date().toISOString()});}
 window.SpinDB={
  read,
  saveNames(names){const s=read();if(s.locked)throw Error('Daftar sudah dikunci');s.allNames=[...names];s.participants=[...names];log(s,'SIMPAN_DAFTAR',`${names.length} peserta`);write(s);},
  lock(){const s=read();if(s.locked)throw Error('Sudah dikunci');if(!s.allNames.length)throw Error('Daftar kosong');s.locked=true;log(s,'KUNCI_PESERTA',`${s.allNames.length} peserta`);write(s);},
  pickIndex(length){if(!Number.isInteger(length)||length<1)throw Error('Tidak ada peserta');if(window.crypto&&crypto.getRandomValues){const max=Math.floor(0x100000000/length)*length;let x;do{x=crypto.getRandomValues(new Uint32Array(1))[0];}while(x>=max);return x%length;}return Math.floor(Math.random()*length);},
  commitWinner(index){const s=read();if(!s.locked||index<0||index>=s.participants.length)return null;const name=s.participants.splice(index,1)[0];const item={name,time:new Date().toISOString(),round:s.winners.length+1};s.winners.push(item);log(s,'PEMENANG_DITETAPKAN',name);write(s);return item;},
  newPeriod(){const old=read(),s=fresh();s.periodId='PERIODE-'+(Number((old.periodId||'PERIODE-0').split('-')[1])||0+1);s.periodId='PERIODE-BARU-'+new Date().toISOString();log(s,'PERIODE_BARU','Periode baru dibuat');write(s);},
 };
})();