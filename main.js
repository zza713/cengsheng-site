const $ = selector => document.querySelector(selector)
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const nav = $('nav'), menu = $('.menu'), expand = $('.expand'), mega = $('#mega')
function categories(open) {
  mega.hidden = !open
  expand.setAttribute('aria-expanded',open)
}
function toggle(open) {
  nav.classList.toggle('open',open)
  menu.setAttribute('aria-expanded',open)
  categories(false)
  if(open) nav.querySelector('a').focus()
}
menu.onclick = () => toggle(!nav.classList.contains('open'))
expand.onclick = () => categories(mega.hidden)
document.addEventListener('click', e => {
  if(!menu.contains(e.target) && !expand.contains(e.target)) toggle(false)
})
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    if(!mega.hidden){ categories(false); expand.focus() }
    else if(nav.classList.contains('open')){ toggle(false); menu.focus() }
  }
})
$('header').addEventListener('focusout',e=>{
  if(e.relatedTarget && !$('header').contains(e.relatedTarget)) toggle(false)
})
const desktop=matchMedia('(min-width:1150px)'), toc=$('.toc')
if(toc){
  const layout=()=>toc.open=desktop.matches
  layout()
  desktop.addEventListener('change',layout)
  toc.onclick=e=>{if(!desktop.matches && e.target.closest('a')) toc.open=false}
}
const rail=$('.rail')
if(rail){
  const [prev,next]=$('.controls').querySelectorAll('button'), dots=$('.dots')
  function step(){return rail.children[1].offsetLeft-rail.children[0].offsetLeft}
  function update(){
    const end=rail.scrollWidth-rail.clientWidth
    prev.disabled=rail.scrollLeft<2
    next.disabled=end-rail.scrollLeft<2
    const last=Math.ceil(end/step())
    if(dots.childElementCount!==last+1) dots.innerHTML='<i></i>'.repeat(last+1)
    const index=next.disabled?last:Math.round(rail.scrollLeft/step())
    Array.from(dots.children).forEach((el,i)=>el.classList.toggle('active',i===index))
  }
  function move(dir){
    const index=next.disabled?Math.ceil((rail.scrollWidth-rail.clientWidth)/step()):Math.round(rail.scrollLeft/step())
    rail.scrollTo({left:(index+dir)*step(),behavior:reduced.matches?'instant':'smooth'})
  }
  prev.onclick=()=>move(-1)
  next.onclick=()=>move(1)
  rail.addEventListener('scroll',update)
  addEventListener('resize',update)
  update()
  rail.onpointermove=e=>{
    const card=e.target.closest('.tile')
    if(!card || reduced.matches || e.pointerType!=='mouse') return
    const rect=card.getBoundingClientRect()
    card.style.setProperty('--x',e.clientX-rect.left+'px')
    card.style.setProperty('--y',e.clientY-rect.top+'px')
  }
  rail.querySelectorAll('.tile').forEach(card=>card.onpointerleave=()=>card.removeAttribute('style'))
}
const blocks=Array.from(document.querySelectorAll('.reveal'))
const tabs=Array.from(document.querySelectorAll('.tabs a'))
const scene=$('.scene'), night=$('.night'), bar=$('header')
const limit=x=>Math.min(1,Math.max(0,x))
let y=scrollY,running=false
function draw(){
  const h=innerHeight,still=reduced.matches
  y=still?scrollY:y+(scrollY-y)*.18
  if(Math.abs(y-scrollY)<.4)y=scrollY
  bar.classList.toggle('scrolled',scrollY>8)
  $('#progress').style.transform='scaleX('+limit(y/Math.max(1,document.documentElement.scrollHeight-h))+')'
  if(scene){
    scene.style.setProperty('--shift',Math.min(y*.055,40)+'px')
    const delta=scrollY-y
    const tops=blocks.map(b=>b.getBoundingClientRect().top+delta)
    const distance=night.getBoundingClientRect().top+delta
    night.style.setProperty('--tone',.94+.06*limit(2-distance/h*2))
    blocks.forEach((b,i)=>{
      const t=still?0:limit((tops[i]/h-.58)*2.4)
      b.style.translate='0 '+t*20+'px'
      b.style.scale=1-t*.02
      b.style.clipPath=t?'inset('+t*6+'% 0 0 round 18px)':'none'
    })
  }
  if(tabs.length){
    let active=0
    tabs.forEach((a,i)=>{if($(a.hash).getBoundingClientRect().top<170)active=i})
    tabs.forEach((a,i)=>i===active?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'))
  }
  running=y!==scrollY
  if(running)requestAnimationFrame(draw)
}
function refresh(){if(!running){running=true;requestAnimationFrame(draw)}}
addEventListener('scroll',refresh,{passive:true})
addEventListener('resize',refresh)
reduced.addEventListener('change',refresh)
refresh()

const lab = $('#demo')
if (lab) {
  const buttons = lab.querySelectorAll('.switch button')
  const play = $('.play')
  function pause(stop) {
    lab.classList.toggle('paused', stop)
    play.textContent = stop ? '▶' : 'Ⅱ'
    play.setAttribute('aria-label',stop ? '播放动画' : '暂停动画')
  }
  pause(reduced.matches)
  play.onclick = () => pause(!lab.classList.contains('paused'))
  reduced.addEventListener('change', () => pause(reduced.matches))
  buttons.forEach((button,i) => button.onclick = () => {
    lab.classList.toggle('gas',i === 1)
    buttons.forEach((b,j) => {
      b.setAttribute('aria-pressed',String(i === j))
      $('.script').children[j].hidden = i !== j
    })
  })
  if ('IntersectionObserver' in window && !reduced.matches) {
    const counter = new IntersectionObserver(entries => {
      if (!entries[0].isIntersecting) return
      counter.disconnect()
      for (const number of document.querySelectorAll('.stats strong')) {
        const total = Number(number.textContent), start = performance.now()
        function frame(now) {
          const t = Math.min(1,Math.max(0,(now-start)/850))
          number.textContent = Math.round(total*(1-(1-t)**3))
          if (reduced.matches) number.textContent = total
          else if (t < 1) requestAnimationFrame(frame)
        }
        requestAnimationFrame(frame)
      }
    })
    counter.observe($('.stats'))
  }
}

const demo=document.querySelector('#demo')
if(demo){
 const cards=[...demo.querySelectorAll('.script>div')]
 const buttons=demo.querySelectorAll('.steps button')
 const output=demo.querySelector('.steps output')
 let current=0
 function show(index){
  current=(index+cards.length)%cards.length
  cards.forEach((card,i)=>card.hidden=i!==current)
  const gas=current===1
  demo.classList.toggle('gas',gas)
  demo.querySelectorAll('.switch button').forEach((button,i)=>button.setAttribute('aria-pressed',String(i===Number(gas))))
  output.textContent=(current+1)+' / '+cards.length
 }
 buttons[0].onclick=()=>show(current-1)
 buttons[1].onclick=()=>show(current+1)
}
