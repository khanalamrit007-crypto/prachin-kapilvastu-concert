const TYPES={General:{price:1000,seats:Infinity}};
let sold=[];
try{sold=(JSON.parse(localStorage.getItem('tickets'))||[]).filter(s=>TYPES[s.type])}catch(e){}
const $=id=>document.getElementById(id);
const save=()=>{try{localStorage.setItem('tickets',JSON.stringify(sold))}catch(e){}};
const left=t=>TYPES[t].seats-sold.filter(s=>s.type===t).length;
const rupees=n=>'NPR '+n.toLocaleString('en-IN');
const make=(tag,text)=>{const e=document.createElement(tag);e.textContent=text;return e};

function refresh(){
  const chosen=$('type').value;
  $('type').replaceChildren(...Object.keys(TYPES).map(t=>{
    const o=make('option',`${t}, ${rupees(TYPES[t].price)}`);o.value=t;return o}));
  if(chosen)$('type').value=chosen;
  total();
  $('summary').textContent=`${sold.length} tickets sold, ${rupees(sold.reduce((a,s)=>a+TYPES[s.type].price,0))} collected (simulated).`;
  const rows=[['Code','Name','Phone','Type','Entered'],...sold.map(s=>[s.code,s.name,s.phone,s.type,s.used?'Yes':'No'])];
  $('list').replaceChildren(...rows.map((r,i)=>{const tr=document.createElement('tr');tr.append(...r.map(c=>make(i?'td':'th',c)));return tr}));
}
function total(){$('total').textContent='Total: '+rupees(TYPES[$('type').value].price*(+$('qty').value||0))}
function show(t){
  const d=make('div','');d.className='stub';
  const q=make('div','');q.className='qr';
  d.append(make('h2',t.type+' ticket'),make('p',`${t.name}. Code ${t.code}`),q);
  $('tickets').append(d);
  if(window.QRCode)new QRCode(q,{text:t.code,width:160,height:160});
}
$('pay').onclick=()=>{
  const type=$('type').value,n=+$('qty').value,name=$('name').value.trim(),phone=$('phone').value.trim();
  const had=sold.filter(s=>s.phone===phone).length;
  let err='';
  if(!name||!/^\d{10}$/.test(phone)||!$('email').value||!$('email').checkValidity())err='Enter your name, a 10-digit phone number and a valid email.';
  else if(!Number.isInteger(n)||n<1||had+n>6)err=`Choose 1 or more. This number can buy ${Math.max(0,6-had)} more.`;
  else if(n>left(type))err=`Only ${left(type)} ${type} seats are left.`;
  if(err){$('msg').textContent=err;return}
  $('tickets').replaceChildren();
  for(let i=0;i<n;i++){
    const code=Array.from(crypto.getRandomValues(new Uint8Array(5)),b=>b.toString(16).padStart(2,'0')).join('').toUpperCase();
    const t={code,type,name,phone,used:false};sold.push(t);show(t);
  }
  save();refresh();
  $('msg').textContent='Booked. Your tickets are below.';
};
$('check').onclick=()=>{
  const t=sold.find(s=>s.code===$('code').value.trim().toUpperCase());
  $('result').textContent=!t?'Not a valid ticket':t.used?'Already used. Do not admit.':`Admit ${t.name} (${t.type})`;
  if(t){t.used=true;save();refresh()}
};
function view(v){
  document.querySelectorAll('section').forEach(s=>s.hidden=s.id!==v);
  document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v));
}
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>view(b.dataset.v));
$('type').onchange=$('qty').oninput=total;
document.body.style.setProperty('--poster',`url("${$('poster').src}")`);
view('buy');refresh();
