const $ = selector => document.querySelector(selector)
const menu = $('.menu'), nav = $('nav'), header = $('header')
function toggle(open) {
  menu.setAttribute('aria-expanded', String(open))
  nav.classList.toggle('open', open)
}
menu.onclick = () => toggle(!nav.classList.contains('open'))
document.addEventListener('click', e => { if (!menu.contains(e.target)) toggle(false) })
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) { toggle(false); menu.focus() }
})
for (const a of nav.children) if (a.href === location.href) a.setAttribute('aria-current','page')
function scrollHeader(){ header.classList.toggle('scrolled',scrollY > 8) }
addEventListener('scroll', scrollHeader, {passive:true})
scrollHeader()
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
if ('IntersectionObserver' in window && !reduced.matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      entry.target.classList.remove('waiting')
      observer.unobserve(entry.target)
    }
  }, {rootMargin:'80px'})
  document.querySelectorAll('.reveal').forEach(el => {
    el.classList.add('waiting')
    observer.observe(el)
  })
}
const rail = $('.rail')
if (rail) {
  const [prev,next] = $('.controls').children
  function update(){
    prev.disabled = rail.scrollLeft < 2
    next.disabled = rail.scrollWidth - rail.clientWidth - rail.scrollLeft < 2
  }
  function move(dir){
    rail.scrollBy({left:dir*(rail.children[1].offsetLeft-rail.children[0].offsetLeft),behavior:reduced.matches?'instant':'smooth'})
  }
  prev.onclick = () => move(-1)
  next.onclick = () => move(1)
  rail.addEventListener('scroll',update)
  addEventListener('resize',update)
  update()
}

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
  const progress = () => {
    const ratio = (rail.scrollLeft+rail.clientWidth)/rail.scrollWidth
    $('.track i').style.transform = 'scaleX('+ratio+')'
  }
  rail.addEventListener('scroll',progress)
  addEventListener('resize',progress)
  progress()
  if ('IntersectionObserver' in window && !reduced.matches) {
    const counter = new IntersectionObserver(entries => {
      if (!entries[0].isIntersecting) return
      counter.disconnect()
      for (const number of document.querySelectorAll('.stats strong')) {
        const total = Number(number.textContent), start = performance.now()
        function frame(now) {
          const t = Math.min(1,Math.max(0,(now-start)/850))
          number.textContent = Math.round(total*(1-(1-t)**3))
          if (t < 1) requestAnimationFrame(frame)
        }
        requestAnimationFrame(frame)
      }
    })
    counter.observe($('.stats'))
  }
}
