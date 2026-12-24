import { getApp } from "https://www.gstatic.com/firebasejs/10.12.4/firebase-app.js";
import { getAuth, sendEmailVerification } from "https://www.gstatic.com/firebasejs/10.12.4/firebase-auth.js";

const root = document.documentElement;
document.head.insertAdjacentHTML('beforeend', `<style>
html.lock body>:is(main,nav,footer,canvas,.bg,.drawer,.panel,.fab,#pill,#prog,#spot,#intro){display:none!important}
.mrow.me{display:flex;margin:0;padding:0;gap:0;text-align:left}
.line.me{display:block;margin:0;padding:9px 14px;text-align:left}
</style>`);

/* 1. Sign-in: take the page (videos, animations) fully away while a popup is open */
let y = 0;
new MutationObserver(() => {
  const open = root.classList.contains('modal-open'), locked = root.classList.contains('lock');
  if (open && !locked) {
    y = scrollY;
    document.querySelectorAll('video').forEach(v => v.pause());
    document.querySelectorAll('main iframe').forEach(f => { f.src = f.src.replace('autoplay=1', 'autoplay=0'); });
    document.getElementById('intro')?.remove();
    root.classList.add('lock');
  } else if (!open && locked) {
    root.classList.remove('lock');
    scrollTo({ top: y, behavior: 'instant' });
  }
}).observe(root, { attributes: true, attributeFilter: ['class'] });

/* 2. Profile page: two buttons shared the id "vRe", so the popup's Resend did nothing */
const resend = document.querySelector('#authBox #vRe');
if (resend) resend.onclick = async () => {
  const msg = document.getElementById('aMsg');
  try {
    await sendEmailVerification(getAuth(getApp()).currentUser);
    msg.textContent = 'Verification link sent.'; msg.className = 'amsg ok';
  } catch (e) {
    msg.textContent = 'Please wait a moment and try again.'; msg.className = 'amsg err';
  }
};

/* 3. Gallery: people wearing pieces get their own chapter */
const chs = document.getElementById('chs'), glam = document.getElementById('c5');
if (chs && glam) {
  const worn = [...chs.querySelectorAll('.cd')].filter(c => c.querySelector('figcaption b')?.textContent === 'Styled look');
  glam.insertAdjacentHTML('beforebegin', `<section class="cs" id="worn"><div class="wrap"><div class="ch rv"><span>Chapter V</span><i></i><span>${worn.length} frames</span></div><div class="ct rv"><h2>Worn With Love</h2><p>Our pieces, styled on real people.</p></div><div class="mo"></div></div></section>`);
  const grid = document.querySelector('#worn .mo');
  worn.forEach(c => grid.appendChild(c));
  chs.querySelectorAll('.cs:not(#worn)').forEach(s => { s.querySelector('.ch span:last-child').textContent = s.querySelectorAll('.cd').length + ' frames'; });
  glam.querySelector('.ch span').textContent = 'Chapter VI';
  const reels = document.querySelector('#reels .ch span'); if (reels) reels.textContent = 'Chapter VII';
  window.SL?.watch(document.getElementById('worn'));
}
