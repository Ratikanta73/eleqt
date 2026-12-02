(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  // Sticky nav background + mobile menu
  const nav = $('#nav'), links = $('#navLinks'), menuBtn = $('#menuBtn');
  const onScroll = () => nav.classList.toggle('solid', window.scrollY > 30);
  onScroll(); window.addEventListener('scroll', onScroll, { passive: true });
  menuBtn.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open);
  });
  $$('a', links).forEach(a => a.addEventListener('click', () => {
    links.classList.remove('open'); menuBtn.setAttribute('aria-expanded', false);
  }));

  // Work filters
  $$('.filters button').forEach(btn => btn.addEventListener('click', () => {
    $$('.filters button').forEach(b => b.classList.toggle('on', b === btn));
    const f = btn.dataset.f;
    $$('.tile').forEach(t => t.classList.toggle('hide', f !== 'all' && t.dataset.c !== f));
  }));

  if (!$('#form')) { const y = $('#yr'); if (y) y.textContent = new Date().getFullYear(); return; }

  // Enquiry tabs + form
  const enquiry = $('.enquiry'), select = $('#type'), selLabel = $('#selLabel');
  const config = {
    holidays: {
      to: 'holidays@eleqt.com', label: 'Type of trip',
      options: ['Domestic holiday', 'International holiday', 'Group trip', 'Corporate travel', 'Something else']
    },
    mobility: {
      to: 'mobility@eleqt.com', label: 'Service needed',
      options: ['Fleet & transportation', 'Corporate mobility', 'Airport transfers', 'Employee transport', 'Something else']
    }
  };
  let current = 'holidays';

  function setTab(key) {
    current = key;
    const c = config[key];
    selLabel.textContent = c.label;
    select.innerHTML = c.options.map(o => `<option>${o}</option>`).join('');
    enquiry.classList.toggle('m', key === 'mobility');
    $$('.tabs button').forEach(b => {
      const on = b.dataset.t === key;
      b.classList.toggle('on', on); b.setAttribute('aria-selected', on);
    });
    $('#note').textContent = '';
  }
  $$('.tabs button').forEach(b => b.addEventListener('click', () => setTab(b.dataset.t)));
  $$('[data-pick]').forEach(a => a.addEventListener('click', () => setTab(a.dataset.pick)));
  setTab('holidays');
  const q = new URLSearchParams(location.search).get('enquiry');
  if (config[q]) setTab(q);

  $('#form').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target, note = $('#note');
    const name = f.name.value.trim(), email = f.email.value.trim(), msg = f.message.value.trim();
    [f.name, f.email, f.message].forEach(i => i.classList.remove('err'));
    const bad = [];
    if (!name) bad.push(f.name);
    if (!/^\S+@\S+\.\S+$/.test(email)) bad.push(f.email);
    if (!msg) bad.push(f.message);
    if (bad.length) {
      bad.forEach(i => i.classList.add('err'));
      note.style.color = '#C2412F';
      note.textContent = 'Please fill in your name, a valid email and a message.';
      bad[0].focus(); return;
    }
    const c = config[current];
    const subject = encodeURIComponent(`ELEQT ${current === 'holidays' ? 'Holidays' : 'Mobility'} enquiry: ${f.type.value}`);
    const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\nPhone: ${f.phone.value}\n\n${msg}`);
    // Opens the visitor's email app. Replace with fetch() to your backend or a form service when ready.
    window.location.href = `mailto:${c.to}?subject=${subject}&body=${body}`;
    note.style.color = 'var(--fg)';
    note.textContent = 'Your email app is opening with your enquiry. Send it to finish.';
  });


  // Hero: golden light follows the cursor
  const hero = $('.hero'), heroSpans = $$('.hero .line > span');
  if (hero && matchMedia('(hover:hover)').matches) {
    hero.addEventListener('pointermove', e => {
      heroSpans.forEach(s => {
        const b = s.getBoundingClientRect();
        s.style.setProperty('--mx', e.clientX - b.left + 'px');
        s.style.setProperty('--my', e.clientY - b.top + 'px');
      });
    });
  }

  $('#yr').textContent = new Date().getFullYear();
})();
