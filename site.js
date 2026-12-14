const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
/* mobile menu */
(function(){
  const nav=document.getElementById('nav'),btn=document.getElementById('menuBtn');
  if(!nav||!btn)return;
  const close=()=>{nav.classList.remove('open');btn.setAttribute('aria-expanded','false');btn.setAttribute('aria-label','Open menu')};
  btn.addEventListener('click',()=>{
    const open=nav.classList.toggle('open');
    btn.setAttribute('aria-expanded',String(open));
    btn.setAttribute('aria-label',open?'Close menu':'Open menu');
  });
  nav.querySelectorAll('.nav-links a').forEach(a=>a.addEventListener('click',close));
  addEventListener('keydown',e=>{if(e.key==='Escape')close()});
  document.addEventListener('click',e=>{if(nav.classList.contains('open')&&!nav.contains(e.target))close()});
})();
/* split-text headline (react-bits pattern, home only) */
(function(){
  const h=document.getElementById('headline'); if(!h||reduced)return;
  const walk=node=>{[...node.childNodes].forEach(n=>{
    if(n.nodeType===3){const frag=document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(w=>{if(!w.trim()){frag.append(w);return}
        const s=document.createElement('span');s.className='word';
        const inner=document.createElement('span');inner.textContent=w;s.append(inner);frag.append(s)});
      node.replaceChild(frag,n)}
    else if(n.nodeType===1)walk(n)})};
  walk(h);h.querySelectorAll('.word>span').forEach((s,i)=>s.style.animationDelay=(i*90)+'ms');
})();
/* marquee */
(function(){
  const m=document.getElementById('marquee'); if(!m)return;
  const items=['Whole House Reset','Deep Cleaning','Pet-Friendly','Residential','Commercial','Charleston SC','Before / After Detail'];
  const half=items.map(t=>'<span>'+t+'<b>✦</b></span>').join('');
  m.innerHTML=half+half;
})();
/* nav shadow + parallax */
const navEl=document.getElementById('nav');
const layers=[...document.querySelectorAll('[data-parallax]')];
let ticking=false;
function onScroll(){
  if(navEl)navEl.classList.toggle('scrolled',scrollY>40);
  if(!reduced){
    for(const el of layers){
      const r=el.parentElement.getBoundingClientRect();
      if(r.bottom<0||r.top>innerHeight)continue;
      const p=(r.top+r.height/2-innerHeight/2)*parseFloat(el.dataset.parallax);
      el.style.transform='translate3d(0,'+p.toFixed(1)+'px,0)'+(el.classList.contains('hero-card')?' rotate(3deg)':'');
    }
  }
  ticking=false;
}
addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(onScroll)}},{passive:true});
onScroll();
/* reveal stagger */
const io=new IntersectionObserver(es=>es.forEach(e=>{
  if(e.isIntersecting){
    const sibs=[...e.target.parentElement.querySelectorAll(':scope > .reveal')];
    e.target.style.transitionDelay=(Math.max(0,sibs.indexOf(e.target))*70)+'ms';
    e.target.classList.add('in');io.unobserve(e.target);
  }
}),{threshold:.12});
document.querySelectorAll('.reveal').forEach(el=>io.observe(el));
/* tilt + magnetic (fine pointers) */
if(matchMedia('(hover:hover) and (pointer:fine)').matches && !reduced){
  document.querySelectorAll('.svc,.ba-card').forEach(card=>{
    card.addEventListener('pointermove',e=>{
      const r=card.getBoundingClientRect();
      const x=(e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5;
      card.style.transform='perspective(900px) rotateY('+(x*6)+'deg) rotateX('+(-y*6)+'deg) translateY(-4px)';
    });
    card.addEventListener('pointerleave',()=>card.style.transform='');
  });
  document.querySelectorAll('.magnetic').forEach(b=>{
    b.addEventListener('pointermove',e=>{
      const r=b.getBoundingClientRect();
      b.style.transform='translate('+((e.clientX-r.left-r.width/2)*.18)+'px,'+((e.clientY-r.top-r.height/2)*.28)+'px)';
    });
    b.addEventListener('pointerleave',()=>b.style.transform='');
  });
}
/* drag-the-shine slider */
(function(){
  const s=document.getElementById('slider'); if(!s)return;
  let pos=55,drag=false;
  const set=p=>{pos=Math.min(96,Math.max(4,p));s.style.setProperty('--pos',pos+'%');s.setAttribute('aria-valuenow',Math.round(pos))};
  const fromEvent=e=>{const r=s.getBoundingClientRect();set((e.clientX-r.left)/r.width*100)};
  s.addEventListener('pointerdown',e=>{drag=true;s.setPointerCapture(e.pointerId);fromEvent(e)});
  s.addEventListener('pointermove',e=>{if(drag)fromEvent(e)});
  s.addEventListener('pointerup',()=>drag=false);
  s.addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft'){set(pos-4);e.preventDefault()}
    if(e.key==='ArrowRight'){set(pos+4);e.preventDefault()}
  });
  if(!reduced){
    const io2=new IntersectionObserver(es=>es.forEach(e=>{
      if(e.isIntersecting){io2.disconnect();let t0=performance.now();
        const anim=t=>{const k=Math.min(1,(t-t0)/1400);
          set(55+Math.sin(k*Math.PI*2)*22*(1-k));
          if(k<1&&!drag)requestAnimationFrame(anim);else if(!drag)set(55)};
        requestAnimationFrame(anim)}
    }),{threshold:.4});
    io2.observe(s);
  }
})();
/* booking form: validation + SMS compose */
document.querySelectorAll('form.book-form').forEach(form=>{
  const summary=form.querySelector('.form-summary');
  const ok=form.querySelector('.form-ok');
  const rules={
    name:v=>v.trim().length>=2||'Please add your name.',
    phone:v=>v.replace(/\D/g,'').length>=10||'Please add a phone number we can text back (10+ digits).',
    service:v=>!!v||'Please choose a service.',
    size:v=>!!v||'Please choose your home or property size.',
    date:v=>{if(!v)return true;const d=new Date(v+'T12:00:00');const t=new Date();t.setHours(0,0,0,0);
      return d>=t||'That date has passed. Please pick a future date.'}
  };
  const validateField=input=>{
    const rule=rules[input.name]; if(!rule)return true;
    const res=rule(input.value);
    const field=input.closest('.field');
    const err=field?field.querySelector('.err'):null;
    if(res===true){field&&field.classList.remove('invalid');input.removeAttribute('aria-invalid');if(err)err.textContent='';return true}
    field&&field.classList.add('invalid');input.setAttribute('aria-invalid','true');
    if(err)err.textContent=res;
    return false;
  };
  form.querySelectorAll('input,select,textarea').forEach(input=>{
    input.addEventListener('blur',()=>validateField(input));
    input.addEventListener('input',()=>{if(input.closest('.field')?.classList.contains('invalid'))validateField(input)});
  });
  form.addEventListener('submit',e=>{
    e.preventDefault();
    const inputs=[...form.querySelectorAll('input,select')];
    const bad=inputs.filter(i=>!validateField(i));
    if(bad.length){
      if(summary){summary.textContent='Almost there — please fix '+bad.length+' highlighted field'+(bad.length>1?'s':'')+' and try again.';summary.classList.add('show')}
      if(ok)ok.classList.remove('show');
      bad[0].focus();return;
    }
    if(summary)summary.classList.remove('show');
    const f=new FormData(form);
    const lines=[
      "Hi KJ'S Cleaning! I'm "+f.get('name')+".",
      'Service: '+f.get('service'),
      'Property size: '+f.get('size'),
      f.get('date')?'Preferred date: '+f.get('date'):'',
      f.get('notes')?'Notes: '+f.get('notes'):'',
      'My number: '+f.get('phone')
    ].filter(Boolean);
    if(ok){ok.textContent='Opening your messaging app with your booking request filled in. Just press send.';ok.classList.add('show')}
    location.href='sms:+18438101845?&body='+encodeURIComponent(lines.join('\n'));
  });
});
