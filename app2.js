function vMine(a){
  if(!need(a))return;
  a.append(el('h2','','ประกาศของฉัน'));
  const mine=listings.filter(l=>l.sellerId===uid);
  if(!mine.length)a.append(el('p','mut','ยังไม่มีประกาศ'));
  mine.forEach(l=>{
    const b=el('div','box');b.append(el('b','',l.title+' — '+baht(l.price)));
    b.append(el('div','st-'+l.status,'สถานะ: '+ST[l.status]));if(l.reason)b.append(el('div','mut','เหตุผล: '+l.reason));
    const r=el('div','row');r.style.marginTop='8px';
    const v=el('button','s','ดู');v.onclick=()=>location.hash='item-'+l.id;
    const e=el('button','s','แก้ไข');e.onclick=()=>{editId=l.id;location.hash='sell'};
    const d=el('button','r','ลบ');two(d,'ลบ',async()=>{try{await del(l.id)}catch(x){toast('ลบไม่สำเร็จ')}});
    r.append(v,e,d);b.append(r);a.append(b);
  });
}
function vAdmin(a){
  if(!admin){a.append(el('p','mut','เฉพาะผู้ดูแลระบบ'));return}
  a.append(el('h2','','จัดการประกาศ (เฉพาะแอดมิน)'));
  const cnt=k=>listings.filter(l=>k==='all'||l.status===k).length;
  const tabs=el('div','ab');
  [['pending','รอตรวจสอบ'],['approved','เผยแพร่แล้ว'],['rejected','ไม่ผ่าน'],['all','ทั้งหมด']].forEach(([k,t])=>{const c=el('span','chip'+(af===k?' on':''),t+' ('+cnt(k)+')');if(af===k)c.style.background='#8b5cf6';c.onclick=()=>{af=k;render()};tabs.append(c)});
  a.append(tabs);
  const list=listings.filter(l=>af==='all'||l.status===af).sort((x,y)=>(y.createdAt||0)-(x.createdAt||0));
  if(!list.length)a.append(el('p','mut','ไม่มีรายการ'));
  list.forEach(l=>{
    const b=el('div','box'),w=el('div','adm'),p=el('div','ph');
    if(l.img){const i=new Image();i.src=l.img;p.append(i)}else{p.style.background='linear-gradient(135deg,'+col(l.game)+'cc,#1a1a3a)';p.textContent=(l.map||l.game).charAt(0)}
    const x=el('div','x');
    x.append(el('b','',l.title),tagEl(l),el('div','pr',baht(l.price)+'  (ค่าบริการ '+baht(fee(l.price))+')'),
      el('div','mut','ผู้ขาย: '+(l.sellerName||'-')+' · '+(l.createdAt?new Date(l.createdAt).toLocaleString('th-TH'):'')+' · ดู '+(l.views||0)),
      el('div','st-'+l.status,ST[l.status]));
    w.append(p,x);b.append(w,el('p','',l.desc||''));
    const why=Object.assign(el('input'),{placeholder:'เหตุผล (กรณีปฏิเสธ)',maxLength:120,value:l.reason||''});
    const r=el('div','row');r.style.marginTop='8px';
    const up=(d)=>upd(l.id,d).catch(()=>toast('ทำรายการไม่สำเร็จ'));
    if(l.status!=='approved'){const ok=el('button','','อนุมัติ');ok.onclick=()=>up({status:'approved',reason:''});r.append(ok)}
    if(l.status!=='rejected'){const no=el('button','r','ปฏิเสธ');no.onclick=()=>up({status:'rejected',reason:why.value.trim()});r.append(no)}
    if(l.status==='approved'){const t=el('button','s','ถอดลง (รอตรวจสอบใหม่)');t.onclick=()=>up({status:'pending'});r.append(t)}
    const v=el('button','s','ดูหน้าสินค้า');v.onclick=()=>location.hash='item-'+l.id;
    const d=el('button','r','ลบ');two(d,'ลบ',()=>del(l.id).catch(()=>toast('ลบไม่สำเร็จ')));
    r.append(v,d);
    if(l.status!=='rejected')why.style.display='';
    b.append(why,r);a.append(b);
  });
}
function need(a){
  if(!session){const b=el('div','box');b.append(el('p','','ต้องสมัครสมาชิกหรือเข้าสู่ระบบก่อนใช้งานส่วนนี้'));const g=el('button','','เข้าสู่ระบบ / สมัครสมาชิก');g.onclick=()=>location.hash='auth';b.append(g);a.append(b);return false}
  if(!session.user.email_confirmed_at){a.append(el('div','box','กรุณายืนยันอีเมลก่อนใช้งานฟังก์ชันซื้อขาย (ตรวจกล่องจดหมายของคุณ แล้วเข้าสู่ระบบใหม่)'));return false}
  return true}
function vAuth(a){
  if(session){location.hash='account';return}
  const b=el('div','box'),su=authMode==='signup',f={};
  b.append(el('h2','',su?'สมัครสมาชิก':'เข้าสู่ระบบ'));
  const add=(k,l,at)=>{b.append(el('label','',l));f[k]=Object.assign(el('input'),at);b.append(f[k])};
  if(su)add('u','ชื่อผู้ใช้',{maxLength:30,autocomplete:'username'});
  add('e','อีเมล',{type:'email',autocomplete:'email'});
  add('p','รหัสผ่าน (อย่างน้อย 8 ตัว)',{type:'password',autocomplete:su?'new-password':'current-password'});
  const go=el('button','',su?'สมัครสมาชิก':'เข้าสู่ระบบ');go.style.cssText='margin-top:14px;width:100%';
  go.onclick=async()=>{
    const email=f.e.value.trim(),password=f.p.value;
    if(!email||password.length<8)return toast('กรอกอีเมลและรหัสผ่านอย่างน้อย 8 ตัว');
    go.disabled=true;
    if(su){
      const u=f.u.value.trim();if(u.length<3){go.disabled=false;return toast('ชื่อผู้ใช้อย่างน้อย 3 ตัวอักษร')}
      const {error}=await sb.auth.signUp({email,password,options:{data:{username:u}}});
      go.disabled=false;if(error)return toast(error.message.includes('Database')?'ชื่อผู้ใช้นี้ถูกใช้แล้ว':error.message);
      b.textContent='';b.append(el('h2','','ตรวจอีเมลของคุณ'),el('p','','ส่งลิงก์ยืนยันไปที่ '+email+' แล้ว กดลิงก์ในอีเมล จากนั้นกลับมาเข้าสู่ระบบ'));
    }else{
      const {error}=await sb.auth.signInWithPassword({email,password});go.disabled=false;
      if(error)return toast('อีเมลหรือรหัสผ่านไม่ถูกต้อง หรือยังไม่ได้ยืนยันอีเมล');
      location.hash='home';
    }
  };
  const sw=el('button','s',su?'มีบัญชีแล้ว? เข้าสู่ระบบ':'ยังไม่มีบัญชี? สมัครสมาชิก');sw.style.cssText='margin-top:8px;width:100%';sw.onclick=()=>{authMode=su?'login':'signup';render()};
  b.append(go,sw,el('p','mut','ไม่เก็บเลขบัตรประชาชนหรือข้อมูลบัตรธนาคาร'));a.append(b);
}
function vAccount(a){
  if(!session){location.hash='auth';return}
  const b=el('div','box');
  b.append(el('h2','','บัญชีของฉัน'),el('p','mut',session.user.email+(session.user.email_confirmed_at?' · ยืนยันอีเมลแล้ว':' · ยังไม่ได้ยืนยันอีเมล')));
  b.append(el('label','','ชื่อผู้ใช้'));const u=Object.assign(el('input'),{maxLength:30,value:profile&&profile.username||''});b.append(u);
  const su=el('button','','บันทึกชื่อผู้ใช้');su.style.marginTop='10px';
  su.onclick=async()=>{const n=u.value.trim();if(n.length<3)return toast('ชื่อผู้ใช้อย่างน้อย 3 ตัวอักษร');const {error}=await sb.from('profiles').update({username:n}).eq('id',uid);if(error)return toast('บันทึกไม่สำเร็จ (ชื่ออาจซ้ำ)');if(profile)profile.username=n;toast('บันทึกแล้ว')};
  b.append(su,el('label','','รหัสผ่านใหม่'));const p=Object.assign(el('input'),{type:'password',autocomplete:'new-password'});b.append(p);
  const sp=el('button','s','เปลี่ยนรหัสผ่าน');sp.style.marginTop='10px';
  sp.onclick=async()=>{if(p.value.length<8)return toast('รหัสผ่านอย่างน้อย 8 ตัว');const {error}=await sb.auth.updateUser({password:p.value});toast(error?error.message:'เปลี่ยนรหัสผ่านแล้ว');p.value=''};
  const lo=el('button','r','ออกจากระบบ');lo.style.cssText='margin-top:18px;width:100%';lo.onclick=async()=>{await sb.auth.signOut();location.hash='home'};
  b.append(sp,lo);a.append(b);
}
function render(){
  nav();const a=$('#app');a.textContent='';
  const h=(location.hash||'#home').slice(1);
  if(!loaded){a.append(el('p','mut','กำลังโหลด…'));return}
  if(h.startsWith('item-'))vItem(a,h.slice(5));
  else({home:vHome,sell:vSell,mine:vMine,admin:vAdmin,auth:vAuth,account:vAccount}[h]||vHome)(a);
}
init();
