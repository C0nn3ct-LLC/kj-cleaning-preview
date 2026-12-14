const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)e.target.classList.add('in')}),{threshold:.12});
document.querySelectorAll('.reveal').forEach(el=>io.observe(el));
// 3D tilt
document.querySelectorAll('.tilt,.room').forEach(el=>{
 el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;el.style.transform=`rotateY(${x*14}deg) rotateX(${-y*12}deg) translateY(-4px)`});
 el.addEventListener('pointerleave',()=>el.style.transform='');
});
// parallax chips on scroll
addEventListener('scroll',()=>{const y=scrollY;document.querySelectorAll('.chip').forEach((c,i)=>c.style.translate=`0 ${y*(0.04+i*0.03)}px`)},{passive:true});
// before/after
const range=document.getElementById('baRange'),after=document.querySelector('.after');
const setBA=()=>after.style.clipPath=`inset(0 0 0 ${range.value}%)`;range.addEventListener('input',setBA);setBA();
// form -> call prompt (preview, no backend)
document.getElementById('bookForm').addEventListener('submit',e=>{e.preventDefault();
 document.getElementById('formNote').textContent='Thanks! For the fastest booking, call or text 843-810-1845 and mention your request.';});
