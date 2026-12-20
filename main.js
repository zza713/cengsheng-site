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
