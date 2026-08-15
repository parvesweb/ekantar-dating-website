// ============================================================
// EKANTAR — shared site behavior
// ============================================================
document.addEventListener('DOMContentLoaded', () => {

  /* ---------- header scroll state ---------- */
  const header = document.getElementById('siteHeader');
  if (header) {
    const isLight = header.dataset.variant === 'light';
    window.addEventListener('scroll', () => {
      header.classList.toggle('scrolled', window.scrollY > 40 && !isLight);
    });
  }

  /* ---------- mobile nav toggle ---------- */
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.querySelector('.nav-links');
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const open = navLinks.style.display === 'flex';
      navLinks.style.display = open ? 'none' : 'flex';
      navLinks.style.cssText += open ? '' : `
        position:fixed; top:70px; left:20px; right:20px; background:var(--midnight);
        flex-direction:column; padding:24px; border-radius:16px; gap:20px; z-index:99;
        box-shadow:0 20px 50px rgba(0,0,0,0.4);
      `;
    });
  }

  /* ---------- trust marquee strip ---------- */
  const track = document.getElementById('stripTrack');
  if (track) {
    const stripItems = [
      'Verified by government ID', 'Members in 63+ countries', 'Dedicated safety team',
      'Encrypted messaging', 'No fake profile tolerance', 'Diaspora-friendly matching'
    ];
    const checkIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M5 12l4 4 10-10"/></svg>';
    const build = () => stripItems.map(t => `<span>${checkIcon}${t}</span>`).join('');
    track.innerHTML = build() + build();
  }

  /* ---------- scroll reveal ---------- */
  const revealTargets = document.querySelectorAll('.step-card, .feature-cell, .story-card, .price-card, .match-card, .value-card');
  if ('IntersectionObserver' in window && revealTargets.length) {
    revealTargets.forEach(el => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(18px)';
      el.style.transition = 'opacity .6s ease, transform .6s ease';
    });
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealTargets.forEach(el => io.observe(el));
  }

  /* ---------- toast helper ---------- */
  window.showToast = function (msg) {
    let toast = document.querySelector('.toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'toast';
      toast.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M5 12l4 4 10-10"/></svg><span></span>`;
      document.body.appendChild(toast);
    }
    toast.querySelector('span').textContent = msg;
    toast.classList.add('show');
    clearTimeout(window.__toastTimer);
    window.__toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
  };

  /* ============================================================
     DISCOVER PAGE — like buttons + filters
     ============================================================ */
  document.querySelectorAll('.like-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      btn.classList.toggle('liked');
      const name = btn.closest('.match-card')?.querySelector('.match-name')?.textContent || 'them';
      if (btn.classList.contains('liked')) showToast(`You liked ${name}`);
    });
  });

  const ageRange = document.getElementById('ageRange');
  const ageOut = document.getElementById('ageOut');
  if (ageRange && ageOut) {
    ageRange.addEventListener('input', () => { ageOut.textContent = ageRange.value + ' yrs+'; });
  }

  const distRange = document.getElementById('distRange');
  const distOut = document.getElementById('distOut');
  if (distRange && distOut) {
    distRange.addEventListener('input', () => { distOut.textContent = distRange.value + ' km'; });
  }

  document.querySelectorAll('.chip').forEach(chip => {
    chip.addEventListener('click', () => chip.classList.toggle('active'));
  });

  const countrySelect = document.getElementById('countryFilter');
  const matchGrid = document.getElementById('matchGrid');
  const resultCount = document.getElementById('resultCount');
  if (countrySelect && matchGrid) {
    countrySelect.addEventListener('change', () => {
      const val = countrySelect.value;
      let visible = 0;
      matchGrid.querySelectorAll('.match-card').forEach(card => {
        const show = val === 'all' || card.dataset.country === val;
        card.style.display = show ? '' : 'none';
        if (show) visible++;
      });
      if (resultCount) resultCount.textContent = `${visible} member${visible === 1 ? '' : 's'} match your filters`;
    });
  }

  const verifiedOnly = document.getElementById('verifiedOnly');
  if (verifiedOnly && matchGrid) {
    verifiedOnly.addEventListener('change', () => {
      matchGrid.querySelectorAll('.match-card').forEach(card => {
        if (verifiedOnly.checked && card.dataset.verified !== 'true') {
          card.style.display = 'none';
        } else if (countrySelect && countrySelect.value !== 'all') {
          card.style.display = card.dataset.country === countrySelect.value ? '' : 'none';
        } else {
          card.style.display = '';
        }
      });
    });
  }

  /* ============================================================
     PROFILE PAGE — tabs + compat ring
     ============================================================ */
  document.querySelectorAll('.profile-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.profile-tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById(tab.dataset.tab)?.classList.add('active');
    });
  });

  const compatCircle = document.getElementById('compatCircle');
  if (compatCircle) {
    const pct = parseInt(compatCircle.dataset.pct || '92', 10);
    const r = 60, c = 2 * Math.PI * r;
    compatCircle.setAttribute('stroke-dasharray', c);
    compatCircle.setAttribute('stroke-dashoffset', c - (c * pct) / 100);
  }

  document.querySelectorAll('.profile-like, .profile-message').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      showToast(btn.classList.contains('profile-like') ? 'Like sent' : 'Opening conversation…');
    });
  });

  /* ============================================================
     MESSAGES PAGE — conversation switching + send
     ============================================================ */
  const convItems = document.querySelectorAll('.conv-item');
  const chatHeadName = document.getElementById('chatHeadName');
  const chatHeadAvatar = document.getElementById('chatHeadAvatar');
  const chatBody = document.getElementById('chatBody');

  const sampleThreads = {
    priya: [
      { who: 'them', text: "Hi! I saw we both love hiking — any favourite trail?" },
      { who: 'me', text: "Yes! Sandakphu is my go-to. You?" },
      { who: 'them', text: "Never been, adding it to my list right now 😊" }
    ],
    rohan: [
      { who: 'them', text: 'Your profile mentioned Dhaka — small world, I have family there.' },
      { who: 'me', text: "No way! Which area?" }
    ],
    nadia: [
      { who: 'them', text: "Loved your photo from Cox's Bazar." },
      { who: 'me', text: 'Thank you! Best sunset I have seen this year.' },
      { who: 'them', text: 'Adding that to my travel list ✈️' }
    ],
    karim: [
      { who: 'them', text: 'Verified call whenever you are free this week?' },
      { who: 'me', text: 'Thursday evening works well for me.' }
    ]
  };

  function loadThread(key, name) {
    if (!chatBody) return;
    chatBody.innerHTML = '';
    (sampleThreads[key] || []).forEach(m => {
      const div = document.createElement('div');
      div.className = 'msg ' + (m.who === 'me' ? 'me' : 'them');
      div.textContent = m.text;
      chatBody.appendChild(div);
    });
    chatBody.scrollTop = chatBody.scrollHeight;
    if (chatHeadName) chatHeadName.textContent = name;
  }

  convItems.forEach(item => {
    item.addEventListener('click', () => {
      convItems.forEach(i => i.classList.remove('active'));
      item.classList.add('active');
      item.querySelector('.conv-unread')?.remove();
      const key = item.dataset.thread;
      const name = item.querySelector('.conv-name')?.textContent || 'Conversation';
      const avatarClass = item.querySelector('.conv-avatar')?.className.match(/g\d/)?.[0];
      if (chatHeadAvatar && avatarClass) {
        chatHeadAvatar.className = 'conv-avatar ' + avatarClass;
        chatHeadAvatar.textContent = item.querySelector('.conv-avatar').textContent;
      }
      loadThread(key, name);
    });
  });

  const chatForm = document.getElementById('chatInputRow');
  const chatInput = document.getElementById('chatInput');
  if (chatForm && chatInput && chatBody) {
    chatForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = chatInput.value.trim();
      if (!val) return;
      const div = document.createElement('div');
      div.className = 'msg me';
      div.textContent = val;
      chatBody.appendChild(div);
      chatBody.scrollTop = chatBody.scrollHeight;
      chatInput.value = '';
    });
  }

  /* ============================================================
     SIGNUP PAGE — multi-step form + password strength
     ============================================================ */
  const steps = document.querySelectorAll('.signup-step');
  const stepDots = document.querySelectorAll('.step-dot');
  const stepLabel = document.getElementById('stepLabel');
  let currentStep = 0;
  const stepNames = ['Basic info', 'Preferences', 'Verify identity'];

  function renderStep() {
    steps.forEach((s, i) => s.classList.toggle('active', i === currentStep));
    stepDots.forEach((d, i) => {
      d.classList.toggle('done', i < currentStep);
      d.classList.toggle('current', i === currentStep);
    });
    if (stepLabel) stepLabel.textContent = `Step ${currentStep + 1} of ${steps.length} · ${stepNames[currentStep]}`;
  }

  document.querySelectorAll('.step-next').forEach(btn => {
    btn.addEventListener('click', () => {
      const activePanel = steps[currentStep];
      const required = activePanel.querySelectorAll('[required]');
      let valid = true;
      required.forEach(inp => {
        const field = inp.closest('.field');
        if (!inp.value.trim()) { valid = false; field?.classList.add('invalid'); }
        else { field?.classList.remove('invalid'); }
      });
      if (!valid) { showToast('Please fill in the required fields'); return; }
      if (currentStep < steps.length - 1) { currentStep++; renderStep(); }
      else { showToast('Profile created — welcome to Ekantar!'); }
    });
  });
  document.querySelectorAll('.step-back').forEach(btn => {
    btn.addEventListener('click', () => { if (currentStep > 0) { currentStep--; renderStep(); } });
  });
  if (steps.length) renderStep();

  const pwInput = document.getElementById('signupPassword');
  const pwFill = document.getElementById('pwStrengthFill');
  if (pwInput && pwFill) {
    pwInput.addEventListener('input', () => {
      const v = pwInput.value;
      let score = 0;
      if (v.length >= 8) score++;
      if (/[A-Z]/.test(v)) score++;
      if (/[0-9]/.test(v)) score++;
      if (/[^A-Za-z0-9]/.test(v)) score++;
      const pct = (score / 4) * 100;
      pwFill.style.width = pct + '%';
      pwFill.style.background = score <= 1 ? '#C43F5E' : score <= 2 ? '#C9A15E' : '#4CB871';
    });
  }

  /* ---------- login form ---------- */
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      showToast('Signed in — redirecting to Discover…');
      setTimeout(() => { window.location.href = 'discover.html'; }, 900);
    });
  }

  /* ---------- contact / generic forms ---------- */
  document.querySelectorAll('form[data-toast]').forEach(f => {
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      showToast(f.dataset.toast);
      f.reset();
    });
  });

});


document.querySelectorAll('.mate-search-widget .msw-field').forEach(function(field){
  const trigger = field.querySelector('.msw-trigger');
  const menu = field.querySelector('.msw-menu');
  const hiddenInput = field.querySelector('input[type="hidden"]');
  const options = field.querySelectorAll('.msw-option');

  trigger.addEventListener('click', function(e){
    e.stopPropagation();
    document.querySelectorAll('.mate-search-widget .msw-field.open').forEach(function(f){
      if(f !== field) f.classList.remove('open');
    });
    field.classList.toggle('open');
  });

  options.forEach(function(opt){
    opt.addEventListener('click', function(e){
      e.stopPropagation();
      options.forEach(function(o){ o.classList.remove('selected'); });
      opt.classList.add('selected');
      trigger.childNodes[0].textContent = opt.textContent.trim() + ' ';
      hiddenInput.value = opt.dataset.value;
      field.classList.remove('open');
    });
  });
});

document.addEventListener('click', function(){
  document.querySelectorAll('.mate-search-widget .msw-field.open').forEach(function(f){
    f.classList.remove('open');
  });
});

// Stories slider (auto-play)
(function(){
  const track = document.getElementById('storyTrack');
  const dotsWrap = document.getElementById('storyDots');
  const prevBtn = document.getElementById('storyPrev');
  const nextBtn = document.getElementById('storyNext');
  if(!track) return;

  const slides = track.querySelectorAll('.story-slide');
  let perView = window.innerWidth <= 640 ? 1 : window.innerWidth <= 980 ? 2 : 3;
  let index = 0;
  let autoTimer = null;
  const AUTO_DELAY = 4000;

  function maxIndex(){ return Math.max(0, slides.length - perView); }

  function buildDots(){
    dotsWrap.innerHTML = '';
    const dotCount = maxIndex() + 1;
    for(let i=0; i<dotCount; i++){
      const d = document.createElement('button');
      d.className = 'story-dot' + (i === index ? ' active' : '');
      d.addEventListener('click', () => { index = i; update(); restartAuto(); });
      dotsWrap.appendChild(d);
    }
  }

  function update(){
    const slideWidth = track.children[0].getBoundingClientRect().width;
    track.style.transform = `translateX(-${index * slideWidth}px)`;
    [...dotsWrap.children].forEach((d,i) => d.classList.toggle('active', i === index));
  }

  function goNext(){
    index = index >= maxIndex() ? 0 : index + 1;
    update();
  }
  function goPrev(){
    index = index <= 0 ? maxIndex() : index - 1;
    update();
  }

  function startAuto(){
    stopAuto();
    autoTimer = setInterval(goNext, AUTO_DELAY);
  }
  function stopAuto(){
    if(autoTimer) clearInterval(autoTimer);
  }
  function restartAuto(){ startAuto(); }

  prevBtn?.addEventListener('click', () => { goPrev(); restartAuto(); });
  nextBtn?.addEventListener('click', () => { goNext(); restartAuto(); });

  const slider = document.querySelector('.story-slider');
  slider?.addEventListener('mouseenter', stopAuto);
  slider?.addEventListener('mouseleave', startAuto);

  window.addEventListener('resize', () => {
    perView = window.innerWidth <= 640 ? 1 : window.innerWidth <= 980 ? 2 : 3;
    index = Math.min(index, maxIndex());
    buildDots();
    update();
  });

  buildDots();
  update();
  startAuto();
})();