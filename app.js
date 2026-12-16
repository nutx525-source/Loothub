const SUPABASE_URL="https://dtxaouylxdselmjjbwuw.supabase.co",SUPABASE_KEY="sb_publishable_9pnQPReOZBDhri57Et3Qbw_ZqO5u0J0";
const ROBLOX=['Brookhaven RP','Blox Fruits','Steal a Brainrot','Adopt Me!','Grow a Garden','Murder Mystery 2','Escape Tsunami For Brainrots','Fish It!','Rivals','Jujutsu Shenanigans','Your Bizarre Adventure','Anime Fighters Simulator','99 Nights in the Forest','Greenville','แมพอื่นๆ'];
const GCOL={'Roblox':'#f43f5e','ROV':'#f59e0b','Free Fire':'#fb923c','PUBG':'#eab308','Minecraft':'#4ade80'};
const col=g=>GCOL[g]||'#a78bfa';
function tagEl(l){const t=el('span','tag',l.game+(l.map?' · '+l.map:''));t.style.cssText='background:'+col(l.game)+'2e;color:'+col(l.game)+';padding:1px 8px;border-radius:99px';return t}
function toast(m){const t=el('div','toast',m);document.body.append(t);setTimeout(()=>t.remove(),2800)}
function two(b,label,fn){b.onclick=()=>{if(b.dataset.s){fn()}else{b.dataset.s=1;b.textContent='กดอีกครั้งเพื่อยืนยัน';setTimeout(()=>{delete b.dataset.s;b.textContent=label},3000)}}}
let af='pending';
let fm='';
const GAMES=['Roblox','ROV','Free Fire','PUBG','Minecraft'];
const $=s=>document.querySelector(s);
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
let db=null,user=null,uid=null,admin=false,profile=null,listings=[],q='',fg='',fp='',editId=null,loaded=false;
const fee=p=>p<100?0:Math.round(p*3)/100;
const baht=n=>'฿'+Number(n).toLocaleString('th-TH');
const ST={pending:'รอตรวจสอบ',approved:'เผยแพร่แล้ว',rejected:'ไม่ผ่าน'};

let sb,session=null,authMode='login';
const mapRow=r=>({id:r.id,title:r.title,game:r.game,map:r.map||'',desc:r.description||'',price:Number(r.price),img:r.img||'',sellerId:r.seller_id,sellerName:r.seller_name,status:r.status,reason:r.reason||'',views:r.views||0,createdAt:Date.parse(r.created_at)});
async function load(){const {data,error}=await sb.from('listings').select('*').order('created_at',{ascending:false});if(!error)listings=data.map(mapRow);loaded=true;render()}
async function setSession(s){session=s;uid=s?s.user.id:null;profile=null;admin=false;if(uid){const {data}=await sb.from('profiles').select('username,role').eq('id',uid).maybeSingle();profile=data;admin=!!data&&data.role==='admin'}}
async function upd(id,d){const {error}=await sb.from('listings').update(d).eq('id',id);if(error)throw error;await load()}
async function del(id){const {error}=await sb.from('listings').delete().eq('id',id);if(error)throw error;await load()}
async function init(){
  if(SUPABASE_URL.includes('YOUR-')){$('#app').textContent='ยังไม่ได้ตั้งค่า SUPABASE_URL และ SUPABASE_KEY ที่ต้นไฟล์ index.html';return}
  sb=supabase.createClient(SUPABASE_URL,SUPABASE_KEY);
  sb.auth.onAuthStateChange((_e,s)=>{setTimeout(async()=>{await setSession(s);await load()},0)});
  setTimeout(()=>{if(!loaded){loaded=true;render()}},8000);
}
addEventListener('hashchange',()=>render());

function nav(){
  const items=[['home','หน้าหลัก'],['sell','ลงขาย'],['mine','ของฉัน'],[session?'account':'auth',session?'บัญชี':'เข้าสู่ระบบ']];
  if(admin)items.push(['admin','แอดมิน']);
  const cur=(location.hash||'#home').slice(1);
  ['top','bot'].forEach(id=>{const w=$('#'+id);w.textContent='';items.forEach(([k,t])=>{const a=el('a',cur===k?'on':'',t);a.href='#'+k;w.append(a)})});
}
function card(l){
  const c=el('div','it');c.onclick=()=>location.hash='item-'+l.id;
  const p=el('div','ph');
  if(l.img){const i=new Image();i.src=l.img;p.append(i)}else{p.style.background='linear-gradient(135deg,'+col(l.game)+'cc,#1a1a3a)';p.textContent=(l.map||l.game).charAt(0)}
  const n=el('div','in');n.append(el('b','',l.title),tagEl(l),el('div','pr',baht(l.price)),el('div','mut','โดย '+(l.sellerName||'ผู้ขาย')));
  c.append(p,n);return c;
}
function gridOf(arr,empty){const g=el('div','grid');if(!arr.length)return el('p','mut',empty||'ยังไม่มีสินค้า');arr.forEach(l=>g.append(card(l)));return g}
function sel(opts,val,ph,fn){const s=el('select');s.add(new Option(ph,''));opts.forEach(o=>s.add(new Option(o,o)));s.value=val;s.onchange=()=>fn(s.value);return s}

function vHome(a){
  const ok=listings.filter(l=>l.status==='approved');
  if(!(q||fg||fp||fm)){const h=el('div','hero');h.append(el('h1','','ตลาดซื้อขายไอเทมเกม'),el('p','','ซื้อขายง่าย ปลอดภัย ผ่านตัวกลาง'));const st=el('div','stats');[[ok.length,'สินค้าที่กำลังขาย'],[GAMES.length,'หมวดเกม'],['3%','ค่าบริการ']].forEach(x=>{const d=el('div','',x[1]);d.prepend(el('b','',String(x[0])));st.append(d)});h.append(st);a.append(h)}
  const bar=el('div','bar');
  const si=el('input');si.placeholder='ค้นหาสินค้า';si.value=q;si.oninput=()=>{q=si.value;clearTimeout(vHome.t);vHome.t=setTimeout(()=>{render();const x=$('.bar input');x.focus();x.setSelectionRange(q.length,q.length)},300)};
  const pr=sel(['ไม่เกิน 100','ไม่เกิน 500','ไม่เกิน 1000','เกิน 1000'],fp,'ทุกราคา',v=>{fp=v;render()});
  bar.append(si);if(fg==='Roblox')bar.append(sel(ROBLOX,fm,'ทุกแมพ',v=>{fm=v;render()}));bar.append(pr);a.append(bar);
  const ch=el('div','chips');['',...GAMES].forEach(g=>{const c=el('span','chip'+(fg===g?' on':''),g||'ทั้งหมด');if(fg===g)c.style.background=g?col(g):'#8b5cf6';c.onclick=()=>{fg=g;fm='';render()};ch.append(c)});a.append(ch);
  let f=ok.filter(l=>(!q||(l.title+l.desc).toLowerCase().includes(q.toLowerCase()))&&(!fg||l.game===fg)&&(!fm||l.map===fm));
  f=f.filter(l=>fp===''||(fp==='ไม่เกิน 100'?l.price<=100:fp==='ไม่เกิน 500'?l.price<=500:fp==='ไม่เกิน 1000'?l.price<=1000:l.price>1000));
  if(q||fg||fp||fm){a.append(el('h2','','ผลการค้นหา ('+f.length+')'),gridOf(f,'ไม่พบสินค้า'));return}
  a.append(el('div','sec','สินค้ายอดนิยม'),gridOf([...ok].sort((x,y)=>(y.views||0)-(x.views||0)).slice(0,6),'ยังไม่มีสินค้า'));
  a.append(el('div','sec','สินค้ามาใหม่'),gridOf([...ok].sort((x,y)=>(y.createdAt||0)-(x.createdAt||0)).slice(0,6),'ยังไม่มีสินค้า'));
  a.append(el('div','sec','กำลังขายทั้งหมด'),gridOf(ok,'ยังไม่มีสินค้า — เป็นคนแรกที่ลงขาย'));
}
function vItem(a,id){
  const l=listings.find(x=>x.id===id);
  if(!l||(l.status!=='approved'&&l.sellerId!==uid&&!admin)){a.append(el('p','mut','ไม่พบสินค้า'));return}
  if(l.status==='approved'&&l.sellerId!==uid&&!vItem.seen?.[id]){(vItem.seen=vItem.seen||{})[id]=1;sb.rpc('bump_views',{lid:id}).then(()=>{},()=>{})}
  const b=el('div','box'),p=el('div','ph');if(l.img){const i=new Image();i.src=l.img;p.append(i)}else p.textContent='';
  b.append(p,el('h2','',l.title),tagEl(l),el('p','',l.desc||''),el('p','mut','ผู้ขาย: '+(l.sellerName||'-')));
  const t=el('table');
  [['ราคาสินค้า',baht(l.price)],['ค่าบริการ'+(l.price<100?' (ต่ำกว่า 100 บาท ไม่คิด)':' 3%'),baht(fee(l.price))],['ยอดสุทธิที่ผู้ขายได้รับ',baht(l.price-fee(l.price))]].forEach(r=>{const tr=el('tr');tr.append(el('td','',r[0]),el('td','pr',r[1]));t.append(tr)});
  b.append(t);
  const buy=el('button','',session?'ซื้อสินค้า (เปิดใช้ในเฟสถัดไป)':'เข้าสู่ระบบเพื่อซื้อ');if(session)buy.disabled=true;else buy.onclick=()=>location.hash='auth';buy.style.marginTop='12px';buy.style.width='100%';
  b.append(buy,el('p','mut','ระบบคำสั่งซื้อผ่านตัวกลางและการชำระเงินจริงจะพัฒนาในเฟสถัดไป'));
  a.append(b);
}
function vSell(a){
  if(!need(a))return;
  const old=editId?listings.find(x=>x.id===editId):null;
  const b=el('div','box');b.append(el('h2','',old?'แก้ไขประกาศ':'ลงขายสินค้า'));
  const f={};
  const add=(k,lab,node)=>{b.append(el('label','',lab));f[k]=node;b.append(node)};
  add('title','ชื่อสินค้า',Object.assign(el('input'),{maxLength:80,value:old?.title||''}));
  const g=el('select');GAMES.forEach(x=>g.add(new Option(x,x)));g.value=old?.game||GAMES[0];add('game','ประเภทเกม',g);
  const ml=el('label','','แมพ / เกมใน Roblox'),mp=el('select');ROBLOX.forEach(x=>mp.add(new Option(x,x)));mp.value=old?.map||ROBLOX[0];
  const tg=()=>{ml.style.display=mp.style.display=g.value==='Roblox'?'':'none'};g.onchange=tg;b.append(ml,mp);tg();
  add('desc','รายละเอียด',Object.assign(el('textarea'),{maxLength:1000,value:old?.desc||''}));
  add('price','ราคา (บาท)',Object.assign(el('input'),{type:'number',min:1,max:1000000,inputMode:'numeric',value:old?.price||''}));
  add('file','รูปสินค้า',Object.assign(el('input'),{type:'file',accept:'image/*'}));
  let img=old?.img||'';
  f.file.onchange=()=>{const fl=f.file.files[0];if(!fl)return;const im=new Image();im.onload=()=>{const s=Math.min(1,480/im.width),c=document.createElement('canvas');c.width=im.width*s;c.height=im.height*s;c.getContext('2d').drawImage(im,0,0,c.width,c.height);img=c.toDataURL('image/jpeg',.6)};im.src=URL.createObjectURL(fl)};
  const note=el('p','mut','ประกาศใหม่จะอยู่สถานะ "รอตรวจสอบ" จนกว่าแอดมินอนุมัติ');
  const save=el('button','','ส่งประกาศ');save.style.cssText='margin-top:12px;width:100%';
  save.onclick=async()=>{
    const price=Math.round(Number(f.price.value));const title=f.title.value.trim();
    if(!title||!(price>0))return toast('กรอกชื่อสินค้าและราคาให้ครบ');
    save.disabled=true;
    const row={title,game:f.game.value,map:f.game.value==='Roblox'?mp.value:'',description:f.desc.value.trim(),price,img,status:'pending'};
    try{
      if(old){const {error}=await sb.from('listings').update(row).eq('id',old.id);if(error)throw error}
      else{const {error}=await sb.from('listings').insert({...row,seller_id:uid,seller_name:profile?profile.username:'ผู้ขาย'});if(error)throw error}
      await load();editId=null;location.hash='mine';
    }catch(e){toast('บันทึกไม่สำเร็จ');save.disabled=false}
  };
  b.append(note,save);
  if(old){const c=el('button','s','ยกเลิก');c.style.cssText='margin-top:8px;width:100%';c.onclick=()=>{editId=null;location.hash='mine'};b.append(c)}
  a.append(b);
    }
                          
