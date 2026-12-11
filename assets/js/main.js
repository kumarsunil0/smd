/* ==========================================================================
   SMD Power IT Solutions - Interactive Frontend Logic
   ========================================================================== */

(function () {
  'use strict';

  const WHATSAPP_NUMBER = '917830000167';

  /* ------------------------------------------------------------------------
     1. Mobile Navigation Drawer & Dropdowns
     ------------------------------------------------------------------------ */
  const navToggle = document.getElementById('navToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');

  if (navToggle && mobileDrawer) {
    navToggle.addEventListener('click', () => {
      const isOpen = mobileDrawer.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    // Mobile submenu accordions
    mobileDrawer.querySelectorAll('[data-mobile-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetId = btn.getAttribute('data-mobile-toggle');
        const sublist = document.getElementById(targetId);
        if (sublist) {
          const open = sublist.classList.toggle('open');
          btn.setAttribute('aria-expanded', String(open));
        }
      });
    });
  }

  // Desktop keyboard/click dropdown toggle support
  document.querySelectorAll('.nav-item > button.nav-link').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const parent = btn.closest('.nav-item');
      const wasOpen = parent.classList.contains('open');
      document.querySelectorAll('.nav-item.open').forEach((el) => el.classList.remove('open'));
      if (!wasOpen) parent.classList.add('open');
    });
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.nav-item')) {
      document.querySelectorAll('.nav-item.open').forEach((el) => el.classList.remove('open'));
    }
  });

  /* ------------------------------------------------------------------------
     2. PM Surya Ghar Subsidy & ROI Calculator (index.html & subsidy page)
     ------------------------------------------------------------------------ */
  const calcContainer = document.getElementById('solarCalculator');

  if (calcContainer) {
    const modeButtons = calcContainer.querySelectorAll('[data-calc-mode]');
    const billBlock = calcContainer.querySelector('#billInputBlock');
    const kwBlock = calcContainer.querySelector('#kwInputBlock');
    const billRange = calcContainer.querySelector('#billRange');
    const billDisplay = calcContainer.querySelector('#billDisplay');
    const kwRange = calcContainer.querySelector('#kwRange');
    const kwDisplay = calcContainer.querySelector('#kwDisplay');
    const kwPills = calcContainer.querySelectorAll('.kw-pill');

    const outKw = calcContainer.querySelector('#calcOutKw');
    const outArea = calcContainer.querySelector('#calcOutArea');
    const outCentral = calcContainer.querySelector('#calcOutCentral');
    const outState = calcContainer.querySelector('#calcOutState');
    const outTotal = calcContainer.querySelector('#calcOutTotal');
    const outMonthly = calcContainer.querySelector('#calcOutMonthly');
    const outAnnual = calcContainer.querySelector('#calcOutAnnual');
    const outUnits = calcContainer.querySelector('#calcOutUnits');
    const whatsappBtn = calcContainer.querySelector('#calcWhatsAppBtn');

    let activeMode = 'bill';

    function formatINR(num) {
      return '₹' + Number(num).toLocaleString('en-IN');
    }

    function getSubsidyBreakdown(kw) {
      // Exact PM Surya Ghar Muft Bijli Yojana + UP State Subsidy logic
      let central = 0;
      let state = 0;
      if (kw === 1) {
        central = 30000;
        state = 15000;
      } else if (kw === 2) {
        central = 60000;
        state = 30000;
      } else if (kw >= 3) {
        central = 78000;
        state = 30000;
      }
      return {
        central,
        state,
        total: central + state
      };
    }

    function recommendKwFromBill(monthlyBill) {
      // Avg. UP domestic solar yield: 1 kW generates ~120 units/month (~₹900/month bill savings at ~₹7.50/unit)
      // Step-aligned at ₹1,000/kW so Est. Monthly Savings (₹900/kW) never exceeds bill & round-trips with step=250
      const raw = Math.floor(monthlyBill / 1000);
      return Math.max(1, Math.min(10, raw));
    }

    function currentLang() {
      return document.documentElement.lang === 'hi' ? 'hi' : 'en';
    }

    function updateCalculator() {
      let kw = 3;
      let billVal = Number(billRange.value);
      const isHi = currentLang() === 'hi';

      if (activeMode === 'bill') {
        billDisplay.textContent = formatINR(billVal) + (isHi ? ' / माह' : ' / mo');
        kw = recommendKwFromBill(billVal);
        kwRange.value = String(kw);
        kwDisplay.textContent = kw + ' kW';
      } else {
        kw = Number(kwRange.value);
        kwDisplay.textContent = kw + ' kW';
        billVal = kw * 1000;
        billRange.value = String(Math.min(25000, Math.max(1000, billVal)));
        billDisplay.textContent = formatINR(billRange.value) + (isHi ? ' / माह' : ' / mo');
      }

      kwPills.forEach((pill) => {
        pill.classList.toggle('active', Number(pill.dataset.kw) === kw);
      });

      const subsidy = getSubsidyBreakdown(kw);
      const roofArea = kw * 100; // ~100 sq. ft. per kW shadow-free
      const monthlyUnits = kw * 120; // ~4 units/day/kW = 120 units/month
      const monthlySavings = kw * 900; // realistic ₹7.50/unit avg UP tariff savings
      const annualSavings = monthlySavings * 12;

      outKw.textContent = kw + ' kW';
      outArea.textContent = roofArea.toLocaleString('en-IN') + (isHi ? ' वर्ग फुट' : ' sq. ft.');
      outCentral.textContent = formatINR(subsidy.central);
      outState.textContent = formatINR(subsidy.state);
      outTotal.textContent = formatINR(subsidy.total);
      outMonthly.textContent = formatINR(monthlySavings);
      if (outAnnual) outAnnual.textContent = formatINR(annualSavings);
      if (outUnits) outUnits.textContent = '~' + monthlyUnits.toLocaleString('en-IN') + (isHi ? ' यूनिट/माह' : ' Units/mo');

      const plainMsg =
        `Hello SMD Power IT Solutions,\n` +
        `I calculated my solar estimate on your website:\n` +
        `• Recommended System: ${kw} kW Rooftop Solar\n` +
        `• Roof Area Needed: ~${roofArea.toLocaleString('en-IN')} sq. ft.\n` +
        `• PM Surya Ghar Total Subsidy: ${formatINR(subsidy.total)} (Central ${formatINR(subsidy.central)} + UP State ${formatINR(subsidy.state)})\n` +
        `• Est. Monthly Savings: ${formatINR(monthlySavings)}/month\n` +
        `Please share quotation and free site survey details.`;

      if (whatsappBtn) {
        whatsappBtn.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(plainMsg)}`;
      }
    }

    modeButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeMode = btn.getAttribute('data-calc-mode');
        modeButtons.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');

        if (activeMode === 'bill') {
          billBlock.classList.remove('hidden');
          kwBlock.classList.add('hidden');
        } else {
          billBlock.classList.add('hidden');
          kwBlock.classList.remove('hidden');
        }
        updateCalculator();
      });
    });

    billRange.addEventListener('input', updateCalculator);
    kwRange.addEventListener('input', updateCalculator);

    kwPills.forEach((pill) => {
      pill.addEventListener('click', () => {
        activeMode = 'kw';
        modeButtons.forEach((b) => {
          b.classList.toggle('active', b.getAttribute('data-calc-mode') === 'kw');
        });
        billBlock.classList.add('hidden');
        kwBlock.classList.remove('hidden');
        kwRange.value = pill.dataset.kw;
        updateCalculator();
      });
    });

    updateCalculator();
    window.addEventListener('smdLangChange', updateCalculator);
  }

  /* ------------------------------------------------------------------------
     3. Global Bilingual English / Hindi Switcher (with localStorage sync)
     ------------------------------------------------------------------------ */
  function applyLanguage(lang) {
    const safeLang = lang === 'hi' ? 'hi' : 'en';
    document.documentElement.lang = safeLang;

    document.querySelectorAll('[data-en][data-hi]').forEach((el) => {
      const text = el.getAttribute(safeLang === 'hi' ? 'data-hi' : 'data-en');
      if (text !== null) el.textContent = text;
    });

    document.querySelectorAll('[data-en-placeholder][data-hi-placeholder]').forEach((el) => {
      const ph = el.getAttribute(safeLang === 'hi' ? 'data-hi-placeholder' : 'data-en-placeholder');
      if (ph !== null) el.setAttribute('placeholder', ph);
    });

    document.querySelectorAll('[data-site-lang]').forEach((btn) => {
      const btnLang = btn.getAttribute('data-site-lang');
      btn.classList.toggle('active', btnLang === safeLang);
    });

    window.dispatchEvent(new CustomEvent('smdLangChange', { detail: { lang: safeLang } }));

    try {
      localStorage.setItem('smd_lang', safeLang);
    } catch (e) {
      // Ignore storage restrictions
    }
  }

  document.querySelectorAll('[data-site-lang]').forEach((btn) => {
    btn.addEventListener('click', () => {
      applyLanguage(btn.getAttribute('data-site-lang'));
    });
  });

  try {
    const savedLang = localStorage.getItem('smd_lang');
    if (savedLang === 'hi') {
      applyLanguage('hi');
    }
  } catch (e) {
    // Ignore storage restrictions
  }

  /* ------------------------------------------------------------------------
     4. Instant WhatsApp Quote & Site Survey Form Handler
     ------------------------------------------------------------------------ */
  document.querySelectorAll('form[data-whatsapp-form]').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const formData = new FormData(form);
      const name = (formData.get('name') || '').toString().trim();
      const phone = (formData.get('phone') || '').toString().trim();
      const city = (formData.get('city') || 'Agra / UP').toString().trim();
      const requirement = (formData.get('requirement') || 'Rooftop Solar').toString().trim();
      const bill = (formData.get('bill') || 'Not specified').toString().trim();
      const notes = (formData.get('notes') || '').toString().trim();

      if (!name || !phone) return;

      const msg =
        `Hello SMD Power IT Solutions,%0A` +
        `Free Site Survey / Quote Request:%0A` +
        `• Name: ${encodeURIComponent(name)}%0A` +
        `• Phone: ${encodeURIComponent(phone)}%0A` +
        `• City / District: ${encodeURIComponent(city)}%0A` +
        `• Requirement: ${encodeURIComponent(requirement)}%0A` +
        `• Monthly Bill / Capacity: ${encodeURIComponent(bill)}` +
        (notes ? `%0A• Notes: ${encodeURIComponent(notes)}` : '');

      const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`;

      const feedback = form.querySelector('.form-feedback');
      if (feedback) {
        feedback.innerHTML =
          `Thank you, <strong>${name.replace(/</g, '&lt;')}</strong>! Your request is ready. ` +
          `<a href="${waUrl}" target="_blank" rel="noopener" style="text-decoration:underline;color:#065F46;">Click here if WhatsApp did not open automatically</a>.`;
        feedback.classList.add('show');
      }

      window.open(waUrl, '_blank', 'noopener');
    });
  });

  /* ------------------------------------------------------------------------
     5. FAQ Accordion
     ------------------------------------------------------------------------ */
  document.querySelectorAll('.faq-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const isOpen = item.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(isOpen));
    });
  });
})();
