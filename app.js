import {criarNuvem} from './nuvem.js';
const $=id=>document.getElementById(id);
let songs=[],cur=null,shift=0,size=15,speed=3,timer=null,trava=null;
try{songs=JSON.parse(localStorage.getItem('cifras'))||[]}catch(e){}
try{const p=JSON.parse(localStorage.getItem('cifras-ajustes'));if(p){size=p.size||size;speed=p.speed||speed}}catch(e){}
const ajustes=()=>{try{localStorage.setItem('cifras-ajustes',JSON.stringify({size,speed}))}catch(e){}};
// Cifras antigas não tinham id: o id sai do conteúdo, para a mesma cifra não duplicar entre aparelhos.
const hash=s=>{let a=2166136261,b=5381;for(let i=0;i<s.length;i++){a=Math.imul(a^s.charCodeAt(i),16777619);b=Math.imul(b,33)^s.charCodeAt(i)}return 'c'+(a>>>0).toString(36)+(b>>>0).toString(36)};
const novoId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
for(const s of songs)s.id||=hash(s.t+'\n'+s.c);
const persist=()=>{try{localStorage.setItem('cifras',JSON.stringify(songs))}catch(e){alert('Não foi possível salvar neste navegador')}};
const show=v=>{['nada','edit','view'].forEach(i=>$(i).hidden=i!==v);document.body.classList.toggle('em-home',v==='nada');stop();scrollTo(0,0);list()};
const partes=t=>{const i=t.indexOf(' - ');return i<0?[t,'']:[t.slice(0,i),t.slice(i+3)]};
const limpo=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function list(){
  const q=limpo($('q').value.trim());
  const v=songs.filter(s=>limpo(s.t).includes(q)).sort((a,b)=>a.t.localeCompare(b.t));
  $('quantas').textContent=q?`Salvas com esse nome (${v.length})`:`Salvas (${songs.length})`;
  $('list').replaceChildren(...v.map(s=>{
    const li=document.createElement('li'),b=document.createElement('button'),[t,a]=partes(s.t);
    b.append(Object.assign(document.createElement('strong'),{textContent:t}),Object.assign(document.createElement('span'),{textContent:a}));
    if(cur&&s.id===cur.id)b.setAttribute('aria-current','true');
    b.onclick=()=>{cur=s;shift=s.tom||0;render();show('view')};li.append(b);return li}));
  if(!v.length)$('list').append(Object.assign(document.createElement('li'),{className:'vazio',textContent:q?'Não está salva. Procure na internet, copie a cifra e toque em “Colar cifra copiada”.':'Nenhuma cifra ainda.'}));
}
const N=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'],flat={Db:'C#',Eb:'D#',Gb:'F#',Ab:'G#',Bb:'A#'};
const chord=/^\(?[A-G][#b]?(?:maj|min|dim|aug|sus|add|m|M|º|°|\+|-|#|b|\d|\(|\)|,|\/(?=[\d#b+\-(]))*(?:\/[A-G][#b]?)?\)*$/;
const tr=w=>w.replace(/[A-G][#b]?/g,n=>N[(N.indexOf(flat[n]||n)+shift+120)%12]||n);
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
function render(){const [t,a]=partes(cur.t);$('title').textContent=t;$('artist').textContent=a;$('out').style.fontSize=size+'px';
$('tom').textContent=shift?`Tom ${shift>0?'+':'−'}${Math.abs(shift)}`:'Tom';
$('out').innerHTML=cur.c.split('\n').map(line=>{
const words=line.replace(/\[.*?\]|^\s*[A-Za-zÀ-ú ]{3,20}:/g,'').trim().split(/\s+/).filter(w=>w&&!/^(?:[|\-.:\/%*()]+|\(?\d+x\)?|\(?x\d+\)?)$/i.test(w));
const isC=words.length&&words.every(w=>chord.test(w));
return isC?esc(line).split(/(\s+)/).map(w=>chord.test(w)?'<b>'+tr(w)+'</b>':w).join(''):esc(line)}).join('\n')}

// Rolagem automática: 5 velocidades, com a tela acesa enquanto rola.
function stop(){cancelAnimationFrame(timer);timer=null;$('roll').textContent='Rolar';trava?.release().catch(()=>{});trava=null}
function rolar(){
  let antes=performance.now(),resto=0;
  const passo=agora=>{resto+=(agora-antes)/1000*[6,10,16,25,40][speed-1];antes=agora;
    const px=Math.floor(resto);if(px){scrollBy(0,px);resto-=px}
    if(innerHeight+scrollY>=document.documentElement.scrollHeight-1)return stop();
    timer=requestAnimationFrame(passo)};
  $('roll').textContent=`Parar (${speed})`;
  navigator.wakeLock?.request('screen').then(t=>{if(timer)trava=t;else t.release()}).catch(()=>{});
  timer=requestAnimationFrame(passo);
}
const velocidade=d=>{speed=Math.min(5,Math.max(1,speed+d));ajustes();if(timer)$('roll').textContent=`Parar (${speed})`;else{$('roll').textContent=`Vel. ${speed}`;setTimeout(()=>{if(!timer)$('roll').textContent='Rolar'},900)}};

const search=base=>{const q=$('q').value.trim();if(!q){$('q').placeholder='Digite a música primeiro';return $('q').focus()}window.open(base+encodeURIComponent(q),'_blank','noopener')};
$('s1').onclick=()=>search('https://www.cifraclub.com.br/?q=');
$('s2').onclick=()=>search('https://www.google.com/search?q=cifra+');
$('q').oninput=list;
$('new').onclick=()=>{cur=null;$('t').value=$('q').value;$('c').value='';show('edit')};
$('paste').onclick=async()=>{$('new').onclick();try{$('c').value=await navigator.clipboard.readText()}catch(e){$('c').placeholder='Não consegui colar sozinho: toque e segure aqui e escolha Colar';$('c').focus()}};
$('ed').onclick=()=>{$('t').value=cur.t;$('c').value=cur.c;show('edit')};
$('save').onclick=()=>{const t=$('t').value.trim(),c=$('c').value;if(!t||!c.trim()){$('t').placeholder='Preencha o título e a cifra';return $('t').focus()}
  if(cur){cur.t=t;cur.c=c}else songs.push(cur={id:novoId(),t,c});persist();nuvem.mudou(cur.id,cur);shift=cur.tom||0;render();show('view')};
$('cancel').onclick=()=>{if(cur){render();show('view')}else show('nada')};
$('back').onclick=()=>{cur=null;show('nada')};
let confirmando;
$('del').onclick=()=>{const b=$('del');if(b.textContent==='Excluir'){b.textContent='Confirmar?';confirmando=setTimeout(()=>b.textContent='Excluir',3000);return}
  clearTimeout(confirmando);b.textContent='Excluir';songs=songs.filter(s=>s!==cur);persist();nuvem.mudou(cur.id,null);cur=null;show('nada')};
// O tom escolhido fica guardado junto com a música.
const mudarTom=d=>{shift=(shift+d)%12;cur.tom=shift;persist();nuvem.mudou(cur.id,cur);render()};
$('up').onclick=()=>mudarTom(1);$('dn').onclick=()=>mudarTom(-1);
$('bg').onclick=()=>{size=Math.min(28,size+2);ajustes();render()};$('sm').onclick=()=>{size=Math.max(11,size-2);ajustes();render()};
$('roll').onclick=()=>timer?stop():rolar();
$('lento').onclick=()=>velocidade(-1);$('rapido').onclick=()=>velocidade(1);
$('exp').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(songs)],{type:'application/json'}));a.download='cifras-backup.json';a.click()};
$('imp').onclick=()=>$('file').click();
$('file').onchange=async()=>{try{const d=JSON.parse(await $('file').files[0].text());for(const x of d)if(typeof x.t==='string'&&typeof x.c==='string'&&!songs.some(s=>s.t===x.t&&s.c===x.c)){
  const nova={id:hash(x.t+'\n'+x.c),t:x.t,c:x.c,tom:Number(x.tom)%12||0};if(songs.some(s=>s.id===nova.id))nova.id=novoId();songs.push(nova);nuvem.mudou(nova.id,nova)}persist();list()}catch(e){alert('Arquivo de backup inválido')}$('file').value=''};
persist();
const nuvem=criarNuvem({app:'cifras',colecao:'cifras',botao:$('conta'),
  locais:()=>songs,
  aplicar:lista=>{songs=lista.filter(s=>s&&s.id&&typeof s.t==='string'&&typeof s.c==='string');persist();
    if(cur&&$('edit').hidden){cur=songs.find(s=>s.id===cur.id)||null;if(cur){shift=cur.tom||0;render()}else if(!$('view').hidden)return show('nada')}
    else if(cur)cur=songs.find(s=>s.id===cur.id)||cur;
    list()}});
list();
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
