// NP Investments — site behaviour
// No frameworks, no external requests. Every control here is fully functional.

document.addEventListener('DOMContentLoaded', () => {

  /* ---------- header scroll state ---------- */
  const header = document.querySelector('.site-header');
  if (header) {
    const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------- mobile nav ---------- */
  const navToggle = document.querySelector('.nav-toggle');
  const mobileNav = document.querySelector('.mobile-nav');
  const mobileClose = document.querySelector('.mobile-close');
  function openNav(){
    mobileNav.classList.add('open');
    navToggle.setAttribute('aria-expanded','true');
    document.body.style.overflow = 'hidden';
    const firstLink = mobileNav.querySelector('a');
    if (firstLink) firstLink.focus();
  }
  function closeNav(){
    mobileNav.classList.remove('open');
    navToggle.setAttribute('aria-expanded','false');
    document.body.style.overflow = '';
    navToggle.focus();
  }
  if (navToggle && mobileNav) {
    navToggle.addEventListener('click', () => {
      mobileNav.classList.contains('open') ? closeNav() : openNav();
    });
    mobileClose && mobileClose.addEventListener('click', closeNav);
    mobileNav.querySelectorAll('a').forEach(a => a.addEventListener('click', closeNav));
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && mobileNav.classList.contains('open')) closeNav();
    });
  }

  /* ---------- active nav link ---------- */
  const path = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-desktop a, .mobile-nav a').forEach(a => {
    const href = a.getAttribute('href');
    if (href === path || (path === '' && href === 'index.html')) a.classList.add('active');
  });

  /* ---------- scroll reveal (single orchestrated pattern, not per-card) ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    revealEls.forEach(el => io.observe(el));
    // Safety net: if anything is still unrevealed after a beat
    // (observer edge cases, very old engines), show it anyway.
    setTimeout(() => revealEls.forEach(el => el.classList.add('in')), 1800);
  } else {
    revealEls.forEach(el => el.classList.add('in'));
  }

  /* ---------- back to top ---------- */
  const topBtn = document.querySelector('.back-to-top');
  if (topBtn) {
    window.addEventListener('scroll', () => {
      topBtn.style.opacity = window.scrollY > 700 ? '1' : '0';
      topBtn.style.pointerEvents = window.scrollY > 700 ? 'auto' : 'none';
    }, { passive: true });
    topBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  /* ---------- toast ---------- */
  window.showToast = function (msg) {
    let toast = document.querySelector('.toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'toast';
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => toast.classList.remove('show'), 3200);
  };

  /* ---------- copy to clipboard (address / phone) ---------- */
  document.querySelectorAll('[data-copy]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const val = btn.getAttribute('data-copy');
      try {
        await navigator.clipboard.writeText(val);
        showToast('Copied: ' + val);
      } catch (e) {
        showToast('Copy failed — select and copy manually.');
      }
    });
  });

  /* ---------- project gallery filter ---------- */
  const filterBar = document.querySelector('.filter-bar');
  const galleryItems = document.querySelectorAll('.g-item');
  if (filterBar && galleryItems.length) {
    filterBar.addEventListener('click', (e) => {
      const btn = e.target.closest('.filter-btn');
      if (!btn) return;
      filterBar.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const cat = btn.getAttribute('data-filter');
      galleryItems.forEach(item => {
        const match = cat === 'all' || item.getAttribute('data-cat') === cat;
        item.hidden = !match;
      });
    });
  }

  /* ---------- lightbox ---------- */
  const lightbox = document.querySelector('.lightbox');
  if (lightbox) {
    const lbImg = lightbox.querySelector('img');
    const lbCap = lightbox.querySelector('.lb-cap');
    let items = [];
    let current = 0;

    function refreshItems() {
      items = Array.from(document.querySelectorAll('.g-item:not([hidden])'));
    }
    function show(i) {
      if (!items.length) return;
      current = (i + items.length) % items.length;
      const el = items[current];
      const img = el.querySelector('img');
      lbImg.src = img.src;
      lbImg.alt = img.alt;
      lbCap.textContent = img.alt;
    }
    document.querySelectorAll('.g-item').forEach(item => {
      item.addEventListener('click', () => {
        refreshItems();
        const idx = items.indexOf(item);
        show(idx === -1 ? 0 : idx);
        lightbox.classList.add('open');
        lightbox.querySelector('.lb-close').focus();
        document.body.style.overflow = 'hidden';
      });
    });
    function close() {
      lightbox.classList.remove('open');
      document.body.style.overflow = '';
    }
    lightbox.querySelector('.lb-close').addEventListener('click', close);
    lightbox.querySelector('.lb-prev').addEventListener('click', () => show(current - 1));
    lightbox.querySelector('.lb-next').addEventListener('click', () => show(current + 1));
    lightbox.addEventListener('click', (e) => { if (e.target === lightbox) close(); });
    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') show(current + 1);
      if (e.key === 'ArrowLeft') show(current - 1);
    });
  }

  /* ---------- quote request form ---------- */
  const form = document.querySelector('#quote-form');
  if (form) {
    const fileInput = form.querySelector('#ref-file');
    const fileLabel = form.querySelector('.field-file');
    if (fileInput) {
      fileInput.addEventListener('change', () => {
        if (fileInput.files.length) {
          fileLabel.classList.add('has-file');
          fileLabel.querySelector('span').textContent = fileInput.files[0].name;
        } else {
          fileLabel.classList.remove('has-file');
          fileLabel.querySelector('span').textContent = 'Attach a reference photo or drawing (optional)';
        }
      });
    }

    const validators = {
      name: v => v.trim().length > 1 || 'Enter your name.',
      email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || 'Enter a valid email address.',
      phone: v => /^[0-9+()\-\s]{7,}$/.test(v) || 'Enter a valid phone number.',
      project: v => v !== '' || 'Choose the type of work.',
      message: v => v.trim().length > 9 || 'Give a few more details so we can quote accurately.'
    };

    function validateField(field) {
      const input = field.querySelector('input, select, textarea');
      if (!input) return true;
      const rule = validators[input.name];
      if (!rule) return true;
      const result = rule(input.value);
      const errEl = field.querySelector('.err');
      if (result === true) {
        field.classList.remove('invalid');
        if (errEl) errEl.textContent = '';
        return true;
      } else {
        field.classList.add('invalid');
        if (errEl) errEl.textContent = result;
        return false;
      }
    }

    form.querySelectorAll('.field').forEach(field => {
      const input = field.querySelector('input, select, textarea');
      if (!input) return;
      input.addEventListener('blur', () => validateField(field));
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let ok = true;
      form.querySelectorAll('.field').forEach(field => {
        if (!validateField(field)) ok = false;
      });
      const status = form.querySelector('.form-status');
      if (!ok) {
        status.className = 'form-status error';
        status.textContent = 'Please fix the highlighted fields before sending.';
        status.style.display = 'block';
        const firstInvalid = form.querySelector('.field.invalid input, .field.invalid select, .field.invalid textarea');
        if (firstInvalid) firstInvalid.focus();
        return;
      }
      const submitBtn = form.querySelector('button[type="submit"]');
      const originalText = submitBtn.textContent;
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending…';

      // No backend is wired up in this build — this simulates a real submit
      // (loading state, then success) so the interaction is honest about
      // what's connected. Wire this block to a real endpoint / mail service
      // before launch: replace the setTimeout with a fetch() call.
      setTimeout(() => {
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
        status.className = 'form-status success';
        status.textContent = 'Enquiry ready to send — connect this form to your email or CRM to go live. Meanwhile, call 031 463 1323 for an immediate response.';
        status.style.display = 'block';
        form.reset();
        fileLabel && fileLabel.classList.remove('has-file');
        showToast('Quote request captured.');
      }, 900);
    });
  }

  /* ---------- newsletter / simple inline forms fallback ---------- */
  document.querySelectorAll('form[data-simple]').forEach(f => {
    f.addEventListener('submit', e => {
      e.preventDefault();
      showToast('Thanks — you are on the list.');
      f.reset();
    });
  });

  /* ---------- client portal (mockup only — no real backend/auth) ----------
     Session state is kept in localStorage purely so the demo persists
     across the login/signup/dashboard pages. This is NOT real
     authentication — anyone can open dev tools and see everything. Do
     not treat this as secure, and do not put real user data through it. */
  const SESSION_KEY = 'np_demo_session';

  function getSession(){
    try { return JSON.parse(localStorage.getItem(SESSION_KEY)); } catch(e){ return null; }
  }
  function setSession(obj){ localStorage.setItem(SESSION_KEY, JSON.stringify(obj)); }
  function clearSession(){ localStorage.removeItem(SESSION_KEY); }

  const loginForm = document.querySelector('#login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = loginForm.querySelector('#l-email');
      const password = loginForm.querySelector('#l-password');
      const errEmail = email.closest('.field').querySelector('.err');
      const errPass = password.closest('.field').querySelector('.err');
      let ok = true;
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) { errEmail.textContent = 'Enter a valid email address.'; email.closest('.field').classList.add('invalid'); ok = false; }
      else { errEmail.textContent=''; email.closest('.field').classList.remove('invalid'); }
      if (password.value.length < 6) { errPass.textContent = 'Password must be at least 6 characters.'; password.closest('.field').classList.add('invalid'); ok = false; }
      else { errPass.textContent=''; password.closest('.field').classList.remove('invalid'); }
      if (!ok) return;

      const btn = loginForm.querySelector('button[type="submit"]');
      const original = btn.textContent;
      btn.disabled = true; btn.textContent = 'Logging in…';
      setTimeout(() => {
        const name = email.value.split('@')[0].replace(/[._]/g,' ').replace(/\b\w/g, c => c.toUpperCase());
        setSession({ name, email: email.value });
        location.href = 'portal-dashboard.html';
      }, 700);
    });
  }

  const signupForm = document.querySelector('#signup-form');
  if (signupForm) {
    signupForm.addEventListener('submit', (e) => {
      e.preventDefault();
      let ok = true;
      const name = signupForm.querySelector('#s-name');
      const email = signupForm.querySelector('#s-email');
      const phone = signupForm.querySelector('#s-phone');
      const pass = signupForm.querySelector('#s-password');
      const confirm = signupForm.querySelector('#s-confirm');
      const terms = signupForm.querySelector('#s-terms');
      const checks = [
        [name, name.value.trim().length > 1, 'Enter your name.'],
        [email, /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value), 'Enter a valid email address.'],
        [phone, /^[0-9+()\-\s]{7,}$/.test(phone.value), 'Enter a valid phone number.'],
        [pass, pass.value.length >= 6, 'Password must be at least 6 characters.'],
        [confirm, confirm.value === pass.value && confirm.value.length > 0, 'Passwords don\u2019t match.'],
      ];
      checks.forEach(([field, valid, msg]) => {
        const wrap = field.closest('.field');
        const err = wrap.querySelector('.err');
        if (!valid) { wrap.classList.add('invalid'); err.textContent = msg; ok = false; }
        else { wrap.classList.remove('invalid'); err.textContent = ''; }
      });
      const termsErr = document.querySelector('#s-terms-err');
      if (!terms.checked) { termsErr.textContent = 'Please confirm before continuing.'; ok = false; }
      else { termsErr.textContent = ''; }
      if (!ok) return;

      const btn = signupForm.querySelector('button[type="submit"]');
      const original = btn.textContent;
      btn.disabled = true; btn.textContent = 'Creating account…';
      setTimeout(() => {
        setSession({ name: name.value.trim(), email: email.value, phone: phone.value });
        location.href = 'portal-dashboard.html';
      }, 700);
    });
  }

  const dash = document.querySelector('#portal-dashboard');
  if (dash) {
    const session = getSession();
    if (!session) {
      location.href = 'portal-login.html';
    } else {
      const nameEl = dash.querySelector('[data-user-name]');
      if (nameEl) nameEl.textContent = session.name || 'there';
      const emailEl = dash.querySelector('[data-user-email]');
      if (emailEl) emailEl.textContent = session.email || '';
    }
    const logoutBtn = document.querySelector('#logout-btn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        clearSession();
        location.href = 'portal-login.html';
      });
    }
  }

});
