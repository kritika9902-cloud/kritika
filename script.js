(function () {
  'use strict';

  const nav = document.getElementById('nav');
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');
  const sections = document.querySelectorAll('section[id]');
  const navAnchors = document.querySelectorAll('.nav__links a');
  const CONTACT_EMAIL = 'kritysap1122@gmail.com';
  const FORM_ENDPOINT = `https://formsubmit.co/ajax/${CONTACT_EMAIL}`;

  function handleScroll() {
    nav.classList.toggle('nav--scrolled', window.scrollY > 24);
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  navToggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    navToggle.classList.toggle('active', isOpen);
    navToggle.setAttribute('aria-expanded', String(isOpen));
  });

  navLinks.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      navToggle.classList.remove('active');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });

  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.getAttribute('id');
        navAnchors.forEach((link) => {
          link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
        });
      });
    },
    { root: null, rootMargin: '-40% 0px -55% 0px', threshold: 0 }
  );

  sections.forEach((section) => sectionObserver.observe(section));

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
  );

  document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

  /* Hero portrait fallback */
  const heroPortrait = document.getElementById('heroPortrait');
  const heroPortraitFallback = document.getElementById('heroPortraitFallback');

  if (heroPortrait && heroPortraitFallback) {
    heroPortrait.addEventListener('error', () => {
      heroPortrait.hidden = true;
      heroPortraitFallback.hidden = false;
    });

    if (heroPortrait.complete && heroPortrait.naturalWidth === 0) {
      heroPortrait.hidden = true;
      heroPortraitFallback.hidden = false;
    }
  }

  /* Upwork link — set data-upwork-url on #upworkLink to show */
  const upworkLink = document.getElementById('upworkLink');
  const upworkItem = document.getElementById('upworkItem');
  if (upworkLink && upworkItem) {
    const url = upworkLink.getAttribute('data-upwork-url')?.trim();
    if (url) {
      upworkLink.href = url;
      upworkItem.hidden = false;
    }
  }

  /* Contact form → Email (via FormSubmit) */
  const contactForm = document.getElementById('contactForm');
  const contactSubmit = document.getElementById('contactSubmit');
  const formStatus = document.getElementById('formStatus');

  function showFormStatus(type, message, mailtoUrl) {
    if (!formStatus) return;
    formStatus.className = `form-status form-status--${type}`;
    formStatus.textContent = message;

    if (mailtoUrl) {
      formStatus.appendChild(document.createTextNode(' '));
      const link = document.createElement('a');
      link.href = mailtoUrl;
      link.textContent = `Email ${CONTACT_EMAIL} directly`;
      formStatus.appendChild(link);
      formStatus.appendChild(document.createTextNode('.'));
    }

    formStatus.hidden = false;
  }

  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const name = contactForm.name.value.trim();
      const email = contactForm.email.value.trim();
      const message = contactForm.message.value.trim();
      const honey = contactForm._honey ? contactForm._honey.value : '';

      if (!name || !email || !message || !contactForm.email.checkValidity()) {
        contactForm.reportValidity();
        return;
      }

      if (honey) {
        contactForm.reset();
        return;
      }

      const subject = `New inquiry from ${name}`;
      const bodyText = [
        'Hello Kritika,',
        '',
        `Name: ${name}`,
        `Email: ${email}`,
        '',
        'Message:',
        message,
      ].join('\n');
      const mailtoUrl = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;

      const defaultBtnText = contactSubmit ? contactSubmit.textContent : 'Send inquiry';
      if (contactSubmit) {
        contactSubmit.disabled = true;
        contactSubmit.textContent = 'Sending…';
      }
      if (formStatus) {
        formStatus.hidden = true;
      }

      try {
        const response = await fetch(FORM_ENDPOINT, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            name,
            email,
            message,
            _replyto: email,
            _subject: subject,
            _template: 'table',
            _captcha: 'false',
            _honey: honey,
          }),
        });

        const data = await response.json().catch(() => ({}));
        const ok = response.ok && (data.success === true || data.success === 'true');

        if (ok) {
          showFormStatus('success', 'Thanks! Your inquiry has been sent. I will reply personally soon.');
          contactForm.reset();
        } else {
          showFormStatus(
            'error',
            data.message || 'Could not send right now.',
            mailtoUrl
          );
        }
      } catch (err) {
        showFormStatus(
          'error',
          'Could not send automatically right now.',
          mailtoUrl
        );
      } finally {
        if (contactSubmit) {
          contactSubmit.disabled = false;
          contactSubmit.textContent = defaultBtnText;
        }
      }
    });
  }

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId === '#') return;

      const target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth' });
    });
  });
})();
