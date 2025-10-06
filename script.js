(function(){
  const startBtn = document.getElementById('startBtn');
  const enterMuteBtn = document.getElementById('enterMuteBtn');
  const overlay = document.getElementById('celebration-overlay');
  const bgAudio = document.getElementById('bgAudio');
  const muteToggle = document.getElementById('muteToggle');
  const confettiBtn = document.getElementById('confettiBtn');
  const wishHeart = document.getElementById('wishHeart');
  const fireworksCanvas = document.getElementById('fireworksCanvas');
  const ctx = fireworksCanvas.getContext && fireworksCanvas.getContext('2d');

  // ensure canvas size
  function resizeCanvas(){
    fireworksCanvas.width = fireworksCanvas.clientWidth;
    fireworksCanvas.height = fireworksCanvas.clientHeight;
  }
  window.addEventListener('resize', resizeCanvas, {passive:true});
  resizeCanvas();

  // autoplay attempt: start muted at low volume, then unmute on interaction
  bgAudio.volume = 0.18;
  bgAudio.muted = true;
  bgAudio.play().catch(()=>{});

  function beginCelebration(unmute){
    overlay.style.display = 'none';
    bgAudio.play().catch(()=>{});
    if(unmute){ bgAudio.muted = false; bgAudio.volume = 0.24 }
    launchConfetti(120);
    startFireworks();
  }

  startBtn.addEventListener('click', ()=>beginCelebration(true));
  enterMuteBtn.addEventListener('click', ()=>beginCelebration(false));

  muteToggle.addEventListener('click', ()=>{
    if(bgAudio.muted){
      bgAudio.muted=false;
      muteToggle.textContent='🔊 Unmuted'
    } else {
      bgAudio.muted=true;
      muteToggle.textContent='🔈 Muted'
    }
  });

  // --- CONFETTI BUTTON ---
  confettiBtn.addEventListener('click', ()=>{
    launchConfetti(80);
    confettiBtn.classList.add('ripple');
    setTimeout(()=>confettiBtn.classList.remove('ripple'), 600);
  });

  // --- SEND LOVE BUTTON ---
  wishHeart.addEventListener('click', ()=>{
    wishHeart.classList.add('active', 'shimmer');
    wishHeart.textContent = '💌 Love Sent!';

    // Floating gold hearts
    for(let i=0; i<6; i++){
      const heart = document.createElement('div');
      heart.className = 'love-particle';
      heart.textContent = '💛';
      heart.style.setProperty('--dir', Math.random() > 0.5 ? 1 : -1);
      heart.style.left = (45 + Math.random()*10) + '%';
      heart.style.fontSize = (14 + Math.random()*10) + 'px';
      heart.style.animationDelay = (Math.random()*0.4)+'s';
      wishHeart.appendChild(heart);
      setTimeout(()=>heart.remove(), 2800);
    }

    // Tiny confetti burst
    launchConfetti(40);

    // Reset
    setTimeout(()=>{
      wishHeart.classList.remove('active', 'shimmer');
      wishHeart.textContent = '❤ Send Love';
    }, 3200);
  });

  // Simple confetti using DOM
  function launchConfetti(amount){
    for(let i=0;i<amount;i++){
      const el = document.createElement('div');
      el.className='confetti';
      document.body.appendChild(el);
      const size = Math.random()*10+6;
      el.style.left = (Math.random()*100)+'%';
      el.style.width = size+'px'; el.style.height = size*0.6+'px';
      el.style.background = `linear-gradient(180deg, ${randomGold()}, ${randomDeep()})`;
      el.style.opacity = (0.6+Math.random()*0.4).toFixed(2);
      el.style.transform = `translateY(-10vh) rotate(${Math.random()*360}deg)`;
      el.style.transition = `transform ${2+Math.random()*1.6}s cubic-bezier(.2,.8,.2,1), opacity 1.2s ease-out`;
      requestAnimationFrame(()=>{
        el.style.transform = `translateY(${100+Math.random()*80}vh) rotate(${Math.random()*1080}deg)`;
        el.style.opacity = '0';
      });
      setTimeout(()=>el.remove(), 4200);
    }
  }
  function randomGold(){
    const list = ['#d4af37','#f0d77a','#c89f2a']; return list[Math.floor(Math.random()*list.length)];
  }
  function randomDeep(){
    const list = ['#0b2545','#11386a','#07213b']; return list[Math.floor(Math.random()*list.length)];
  }

  // Fireworks: lightweight particle system
  let fireworks = [];
  function startFireworks(){
    if(!ctx) return;
    let last = performance.now();
    function tick(t){
      const dt = t-last; last=t;
      ctx.clearRect(0,0,fireworksCanvas.width,fireworksCanvas.height);
      if(Math.random()<0.06) createFirework();
      for(let i=fireworks.length-1;i>=0;i--){
        const f = fireworks[i];
        f.update(dt/16);
        f.draw(ctx);
        if(f.dead){fireworks.splice(i,1)}
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  function createFirework(){
    const x = Math.random()*fireworksCanvas.width;
    const y = Math.random()*fireworksCanvas.height*0.6 + 40;
    const colors = ['#ffd27a','#ffb26b','#89e6ff','#fff8d8'];
    const color = colors[Math.floor(Math.random()*colors.length)];
    fireworks.push(new Firework(x,y,color));
  }
  function Firework(x,y,color){
    this.particles = [];
    const count = 18+Math.floor(Math.random()*20);
    for(let i=0;i<count;i++){
      const angle = Math.random()*Math.PI*2;
      const speed = 1.6 + Math.random()*3.2;
      this.particles.push({x, y, vx:Math.cos(angle)*speed, vy:Math.sin(angle)*speed, life:60+Math.random()*60});
    }
    this.color=color; this.dead=false;
    this.update=function(scale){
      for(const p of this.particles){ p.x += p.vx*scale; p.y += p.vy*scale; p.vy += 0.06*scale; p.life-=1*scale }
      if(this.particles.length && this.particles.every(p=>p.life<=0)) this.dead=true;
    }
    this.draw=function(c){
      for(const p of this.particles){
        const alpha = Math.max(0, p.life/100);
        c.beginPath(); c.fillStyle = `rgba(255,230,160,${alpha})`; c.arc(p.x,p.y, Math.max(0.8, (p.life/80)*3),0,Math.PI*2); c.fill();
      }
    }
  }

  window.addEventListener('keydown', (e)=>{ if(e.key==='Enter'){ beginCelebration(true) } });
})();

// Starfield Animation for Constellation of Wishes
(function() {
  const canvas = document.getElementById('starsCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  function resize() {
    canvas.width = canvas.clientWidth;
    canvas.height = canvas.clientHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  const stars = Array.from({length: 140}).map(() => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: Math.random() * 1.4 + 0.2,
    speed: Math.random() * 0.15 + 0.02,
    alpha: Math.random()
  }));

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const s of stars) {
      s.alpha += s.speed * (Math.random() < 0.5 ? -1 : 1);
      if (s.alpha < 0.2) s.alpha = 0.2;
      if (s.alpha > 1) s.alpha = 1;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 230, 180, ${s.alpha})`;
      ctx.fill();
    }
    requestAnimationFrame(animate);
  }
  animate();
})();

// --- Gallery Lightbox Functionality ---
const galleryItems = document.querySelectorAll('.gallery-item img');
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightbox-img');
const closeBtn = document.querySelector('.close');

galleryItems.forEach(item => {
  item.addEventListener('click', () => {
    lightbox.style.display = 'block';
    lightboxImg.src = item.src;
  });
});

closeBtn.addEventListener('click', () => {
  lightbox.style.display = 'none';
});

lightbox.addEventListener('click', (e) => {
  if (e.target !== lightboxImg) {
    lightbox.style.display = 'none';
  }
});

// --- Animate Memory Cards on Scroll ---
const memoryCards = document.querySelectorAll('.memory-card');

const revealMemories = () => {
  const triggerBottom = window.innerHeight * 0.8;

  memoryCards.forEach(card => {
    const top = card.getBoundingClientRect().top;

    if (top < triggerBottom) {
      card.classList.add('show');
    } else {
      card.classList.remove('show');
    }
  });
};

window.addEventListener('scroll', revealMemories);
revealMemories();

document.addEventListener("DOMContentLoaded", () => {
  const typedText = `In every dawn, may your spirit rise brighter than the sun. 
  May your courage outshine the storms, your kindness ripple across hearts, 
  and your dreams take form like constellations painting the night sky. 
  Happy Birthday, Elias Osala — the universe celebrates you tonight.`;

  const typedWish = document.getElementById("typedWish");
  let i = 0;

  function typeEffect() {
    if (i < typedText.length) {
      typedWish.innerHTML = typedText.substring(0, i + 1);
      i++;
      const delay = (typedText[i - 1] === "." || typedText[i - 1] === ",") ? 120 : 45;
      setTimeout(typeEffect, delay);
    } else {
      typedWish.classList.add("glow-final");
    }
  }

  setTimeout(typeEffect, 800); // small delay for dramatic entry
});

