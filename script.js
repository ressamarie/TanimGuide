const grid=document.getElementById('grid');

const chipsEl=document.getElementById('chips');

const q=document.getElementById('q');

const dlg=document.getElementById('dlg');

let filter='All';

const types=['All',...new Set(PLANTS.map(p=>p.type))];





/* =====================================================

   JS 3. FILTER CHIPS (builds the type buttons)

   ===================================================== */

if(chipsEl) types.forEach(t=>{

 const b=document.createElement('button');

 b.className='chip';

 b.textContent=t;

 b.setAttribute('aria-pressed',t===filter);

 b.onclick=()=>{

  filter=t;

  [...chipsEl.children].forEach(c=>c.setAttribute('aria-pressed',c.textContent===t));

  render();

 };

 chipsEl.appendChild(b);

});





/* =====================================================

   JS 4. PLANT CARDS (filters by chip + search, then draws cards)

   ===================================================== */

function render(){
 if(!grid || !q) return;
 const term=q.value.trim().toLowerCase();

 const list=PLANTS.filter(p=>

  (filter==='All'||p.type===filter) &&

  (p.name+' '+p.type+' '+p.intro).toLowerCase().includes(term)

 );



 grid.innerHTML=list.length?'':'<p class="empty">No plants match that search. Try a different name or choose All.</p>';



 list.forEach(p=>{

  const c=document.createElement('button');

  c.className='plant';

  c.innerHTML=`
   <div class="art">
    <img
      src="${p.image}"
      alt="${p.name}"
      onerror="this.style.display='none'"
      >
   </div>
   <div class="body">
    <h3>${p.name}</h3>
    <div class="kind">${p.type}</div>
    <div class="meta">
      <span>${p.days}</span>
      <span>${p.space} apart</span>
    </div>
  </div>
`;
   
  c.onclick=()=>{ location.href='plant.html?name='+encodeURIComponent(p.name); };

  grid.appendChild(c);

 });

}





/* =====================================================

   JS 5. POPUP GUIDE (fills and opens the dialog)

   ===================================================== */

function openGuide(p){ location.href='plant.html?name='+encodeURIComponent(p.name); }


/* =====================================================

   JS 6. EVENTS & START

   ===================================================== */

if(q) q.addEventListener('input',render);                                   // live search while typing

const closeButton=document.getElementById('close'); if(closeButton && dlg) closeButton.onclick=()=>dlg.close();             // X button closes popup

if(dlg) dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});     // clicking outside closes popup

render();                                                              // draw the cards on page load
