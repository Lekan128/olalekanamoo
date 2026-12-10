// Tree mode: fruit hang from real points on the SVG branches; pluck one to read it.
(() => {
  const stage = document.getElementById('stage');
  if (!stage) return;
  const svg = stage.querySelector('svg');
  const layout = document.getElementById('tree');
  const panel = document.getElementById('panel');
  const scroller = panel.querySelector('.panel-scroll');
  const sheetMode = matchMedia('(max-width: 900px)');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const GROUND = 884; // y of the soil line in SVG units
  // On phones, crop the drawing to the canopy + soil so everything is ~25% bigger.
  const narrow = matchMedia('(max-width: 600px)');
  let VB = [0, 0, 1000, 1000];

  const CONTACT = './#contact';
  const items = [
    {
      id: 'flexisaf', kind: 'role', branch: 'b2', t: 0.62, len: 60, mLen: 105, size: 74,
      label: 'Flexisaf · now',
      title: 'Associate Full-Stack Engineer', org: 'Flexisaf Edusoft Limited', when: 'Jan 2025 – Present',
      summary: 'An education platform serving 100K+ students and 300+ tenants. I help build it, keep it fast and keep it running.',
      points: [
        'Cut average API response time 43% (959.5ms → 545ms) by refining Java database queries and backend logic.',
        'Helped stop a stream of 500 errors on a new service by tracing them to HikariCP pool exhaustion, adding indexes, trimming over-fetching and releasing DB connections during external API calls.',
        'Led a zero-downtime Docker and platform upgrade on AWS Elastic Beanstalk; scripted the cutover of 300+ DNS records with Python/boto3 around TTL expiry and connection draining.',
        'Provide ongoing production support for containerised services on AWS ECS across the team\u2019s core products.',
        'Moved two tenants onto the new shared multi-tenant PostgreSQL platform, including a client\u2019s legacy MySQL database mapped with AI-assisted scripts.',
        'Designed a batch pipeline that handles 2,000+ external student payments in a single upload with no memory overflows.',
        'Built an annotation-driven change-logging framework: 40 lines down to 1 per component.',
        'Architected a partner API layer with multi-tenant API keys, rate limiting and annotation-based auth.',
        'Connected login to the company\u2019s central identity provider over OAuth 2.0/OIDC for Google SSO; added Cloudflare Turnstile and tightened access control.',
        'Stopped duplicate background jobs across ECS containers by saving each job\u2019s state with every field that makes it unique.',
        'Designed a configurable Result Policy Engine (draft, approve and active stages) and multi-stage approval chains for results and graduation.',
        'Made result and CGPA recalculation incremental: only the students and sessions a change affects.',
        'Mentored 6 junior engineers on TDD and ran internal sessions on AWS and AI-assisted development.',
      ],
      tags: ['Java', 'Spring Boot', 'AWS ECS', 'Elastic Beanstalk', 'CloudFront', 'PostgreSQL', 'Python'],
      links: [],
    },
    {
      id: 'lellall', kind: 'role', branch: 'b1', t: 0.45, len: 50, size: 68,
      label: 'Lellall',
      title: 'Backend Developer', org: 'Lellall Technologies Ltd', when: 'Sep 2023 – Jan 2025',
      summary: 'Backend for a grocery e-commerce platform that delivered from local markets.',
      points: [
        'Owned backend features end to end, designing the Java services behind local market deliveries.',
        'Built sign-in with OAuth 2.0 and OpenID Connect (including Sign in with Apple) plus encrypted email/password.',
        'Watched DigitalOcean Droplet logs to catch and fix production issues before they grew.',
      ],
      tags: ['Java', 'OAuth 2.0', 'OpenID Connect', 'DigitalOcean'],
      links: [],
    },
    {
      id: 'intern', kind: 'role', branch: 'b3', t: 0.8, len: 40, size: 60,
      label: 'Intern · 2022',
      title: 'Intern Backend Developer', org: 'Flexisaf Edusoft Limited', when: 'Oct 2022 – Aug 2023',
      summary: 'Where it started: shipping production Java alongside senior engineers.',
      points: [
        'Designed and built scalable backend components for institutional clients with the senior team.',
        'Switched between Spring Boot, Quarkus and GWT to ship high-priority features for education management systems.',
      ],
      tags: ['Spring Boot', 'Quarkus', 'GWT'],
      links: [],
    },
    {
      id: 'aiagent', kind: 'project', branch: 'b4', t: 0.7, len: 40, size: 58,
      label: 'AI Agent',
      title: 'AI Agent', org: 'Open-source Java library', when: 'Side project',
      summary: 'An open-source Java library on Maven Central that lets LLMs call methods you allow-list as tools.',
      points: ['Plans and runs multi-step tool chains, where one call\u2019s output feeds the next.', 'Typed responses and the model of your choice.', 'Clean abstraction layer between the model and your code.', 'Maven-based dependency injection so it drops into existing projects.'],
      tags: ['Java', 'Maven', 'LLM tooling'],
      links: [['Read the code on GitHub', 'https://github.com/Lekan128/AiAgent']],
    },
    {
      id: 'stockup', kind: 'project', branch: 't1', t: 0.97, len: 36, mLen: 66, size: 56,
      label: 'StockUp',
      title: 'StockUp', org: 'AI-powered inventory manager', when: 'Side project',
      summary: 'Inventory management with an AI assist, fully deployed on AWS.',
      points: ['React + TypeScript front end, Spring Boot API.', 'Runs on EC2 inside a VPC with RDS, S3 and Route 53, behind Nginx.', 'Application-level caching to keep it quick.'],
      tags: ['React', 'TypeScript', 'Spring Boot', 'AWS', 'Nginx'],
      links: [['Read the code on GitHub', 'https://github.com/Lekan128/stock-up-api']],
    },
    {
      id: 'digital', kind: 'project', branch: 't2', t: 0.97, len: 36, mLen: 34, size: 54,
      label: 'Digital Alertness',
      title: 'Digital Alertness', org: 'Android wellness app', when: 'Side project',
      summary: 'A gentle nudge after you’ve been scrolling social media for too long.',
      points: ['Tracks continuous social media use and alerts you after extended sessions.'],
      tags: ['Kotlin', 'Android'],
      links: [['Read the code on GitHub', 'https://github.com/Lekan128/Digital-Wellness']],
    },
    {
      id: 'aws', kind: 'cert', branch: 'b5', t: 0.93, len: 22, size: 52,
      label: 'AWS',
      title: 'AWS Certified Solutions Architect – Associate', org: 'Amazon Web Services', when: 'Certification',
      summary: 'Designing secure, resilient and cost-aware systems on AWS. I use it daily on ECS, Elastic Beanstalk, RDS, S3 and CloudFront.',
      points: [], tags: ['EC2', 'ECS', 'S3', 'Lambda', 'RDS', 'VPC', 'SQS', 'CloudFront'],
      links: [['Verify on Credly', 'https://www.credly.com/badges/2bd7260d-1446-4e87-a885-1500d7deb14e/public_url']],
    },
    {
      id: 'azure', kind: 'cert', branch: 't4', t: 0.97, len: 22, size: 50,
      label: 'Azure',
      title: 'Microsoft Certified: Azure Administrator Associate', org: 'Microsoft', when: 'Certification',
      summary: 'Running and securing workloads on Azure: virtual machines, AKS, Entra ID and Blob Storage.',
      points: [], tags: ['VMs', 'AKS', 'Entra ID', 'Blob Storage'],
      links: [['Verify on Microsoft Learn', 'https://learn.microsoft.com/en-gb/users/olalekanamoo-5400/credentials/3231464c72d9e658']],
    },
  ];
  const KIND = { role: ['Role', 'f-role', '0 0 60 66'], project: ['Project', 'f-project', '0 0 60 66'], cert: ['Certification', 'f-cert', '0 0 60 60'] };

  // ---- decorative leaves around the canopy (seeded so they never jump around) ----
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const leafG = svg.getElementById ? svg.querySelector('#leaves') : null;
  if (leafG) {
    const blobs = [...svg.querySelectorAll('#canopy-back circle')];
    // colours come from the theme (tree.css), so the canopy works in light and dark
    let html = '';
    blobs.forEach(c => {
      const cx = +c.getAttribute('cx'), cy = +c.getAttribute('cy'), r = +c.getAttribute('r');
      for (let i = 0; i < 7; i++) {
        const a = rnd() * Math.PI * 2;
        const d = r * (0.82 + rnd() * 0.22);
        const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d;
        if (y > 610) continue;
        const rot = (a * 180) / Math.PI + 90 + (rnd() * 40 - 20);
        const s = 0.7 + rnd() * 0.6;
        html += `<path d="M0 0c6-9 20-9 26 0-6 8-20 8-26 0z" class="t-leaf-${1 + ((rnd() * 4) | 0)}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(0)}) scale(${s.toFixed(2)})"/>`;
      }
    });
    leafG.innerHTML = html;
  }

  // ---- build fruit ----
  const dotsHtml = items.map(() => '<i></i>').join('');
  document.querySelectorAll('.basket-dots').forEach(d => (d.innerHTML = dotsHtml));

  const els = new Map();
  items.forEach((it, i) => {
    const path = svg.querySelector('#' + it.branch);
    const p = path.getPointAtLength(path.getTotalLength() * it.t);
    it.x = p.x; it.y = p.y;
    const [kindName, sym, vb] = KIND[it.kind];
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'fruit fruit--' + it.kind;
    b.style.setProperty('--dur', (4.2 + (i % 3) * 0.7) + 's');
    b.style.setProperty('--delay', (-i * 0.9) + 's');
    it.name = `${kindName}: ${it.title}${it.org ? ', ' + it.org : ''}`;
    b.setAttribute('aria-label', `${it.name}. Pluck to read more.`);
    b.innerHTML = `<span class="fruit-swing"><span class="string"></span><span class="fruit-body"><svg viewBox="${vb}"><use href="#${sym}"/></svg></span><span class="fruit-label">${it.label}</span></span>`;
    b.addEventListener('click', () => pluck(it));
    stage.appendChild(b);
    els.set(it.id, b);
  });

  function placeFruit() {
    VB = narrow.matches ? [100, 80, 800, 920] : [0, 0, 1000, 1000];
    const [vx, vy, vw, vh] = VB;
    svg.setAttribute('viewBox', VB.join(' '));
    stage.style.aspectRatio = vw + ' / ' + vh;
    items.forEach(it => {
      const b = els.get(it.id);
      b.style.left = ((it.x - vx) / vw) * 100 + '%';
      b.style.top = ((it.y - vy) / vh) * 100 + '%';
      const len = (narrow.matches && it.mLen) || it.len;
      b.style.setProperty('--len', (len / vw) * 100 + 'cqw');
      b.style.setProperty('--size', (it.size / vw) * 100 + 'cqw');
    });
  }
  placeFruit();

  const picked = new Set();   // ever picked: drives the "x of 8" progress and the finale
  const state = new Map();    // id -> 'hanging' | 'fallen' | 'growing'
  items.forEach(it => state.set(it.id, 'hanging'));
  let current = null;

  const LABEL = {
    hanging: 'Pluck to read more.',
    fallen: 'Picked. Open to read again.',
    growing: 'Growing back. Open to read.',
  };
  function setState(it, s) {
    state.set(it.id, s);
    const b = els.get(it.id);
    b.classList.toggle('is-picked', s === 'fallen');
    b.classList.toggle('is-growing', s === 'growing');
    b.setAttribute('aria-label', `${it.name}. ${LABEL[s]}`);
  }

  // Each new pluck moves every earlier pick one stage on:
  // fallen -> growing (an unripe fruit buds on its branch) -> hanging (ripe, ready to pluck again)
  function growOthers() {
    items.forEach(o => {
      const s = state.get(o.id);
      if (s === 'fallen') regrow(o);
      else if (s === 'growing') ripen(o);
    });
  }
  function regrow(it) {
    const b = els.get(it.id);
    const body = b.querySelector('.fruit-body');
    const bud = () => {
      body.getAnimations().forEach(a => a.cancel());
      body.style.transform = '';
      b.querySelector('.fruit-swing').style.transform = '';
      body.style.transition = 'none'; // start small straight away, don't shrink from full size
      setState(it, 'growing');
      body.offsetWidth;
      body.style.transition = '';
      if (!reduce) body.animate([{ transform: 'scale(.1)', transformOrigin: '50% 0', opacity: 0 }, { transform: 'scale(1)', transformOrigin: '50% 0', opacity: 1 }], { duration: 600, easing: 'cubic-bezier(.2, 0, 0, 1)' });
    };
    if (reduce) return bud();
    // the fallen fruit sinks into the soil, then a bud appears on the branch
    const at = body.style.transform;
    body.animate([{ transform: at, opacity: 1 }, { transform: at + ' scale(.6)', opacity: 0 }], { duration: 320, easing: 'cubic-bezier(.4, 0, 1, 1)', fill: 'forwards' })
      .finished.then(bud);
  }
  function ripen(it) {
    setState(it, 'hanging'); // tree.css springs it back to full size and colour
  }

  // where a fallen fruit rests: same x, sitting on the soil, nudged so neighbours don't stack
  function dropDistance(it) {
    const b = els.get(it.id);
    const body = b.querySelector('.fruit-body');
    const stageBox = stage.getBoundingClientRect();
    const bodyBox = body.getBoundingClientRect();
    const groundPx = stageBox.top + ((GROUND - VB[1]) / VB[3]) * stageBox.height;
    return groundPx - bodyBox.bottom + bodyBox.height * 0.18;
  }

  function settle(it, animate) {
    const b = els.get(it.id);
    const body = b.querySelector('.fruit-body');
    body.getAnimations().forEach(a => a.cancel());
    const swing = b.querySelector('.fruit-swing');
    swing.style.transform = 'translateX(-50%)';
    const dy = dropDistance(it);
    const spin = it.x < 500 ? -24 : 24;
    const end = `translateY(${dy}px) rotate(${spin}deg)`;
    // Set the resting position with the CSS transform transition (hover wiggle) switched off,
    // or the browser animates from 0 to here again and the fruit appears to fall twice.
    const rest = () => {
      body.style.transition = 'none';
      body.style.transform = end;
      body.offsetWidth;
      body.style.transition = '';
    };
    if (!animate || reduce) {
      rest();
      return Promise.resolve();
    }
    const anim = body.animate(
      [
        { transform: 'translateY(0) rotate(0deg)', easing: 'cubic-bezier(.55,0,1,.45)' },
        { transform: `translateY(${dy}px) rotate(${spin * 0.8}deg)`, offset: 0.78, easing: 'ease-out' },
        { transform: `translateY(${dy - 12}px) rotate(${spin * 0.95}deg)`, offset: 0.89, easing: 'ease-in' },
        { transform: end },
      ],
      { duration: 780 }
    );
    return anim.finished.then(() => { rest(); anim.cancel(); });
  }

  function pluck(it) {
    if (state.get(it.id) !== 'hanging') return show(it); // fallen or still growing: just read it
    growOthers();
    picked.add(it.id);
    setState(it, 'fallen');
    settle(it, true).then(() => show(it));
    updateCount();
  }

  function show(it) {
    current && els.get(current).classList.remove('is-current');
    current = it.id;
    els.get(it.id).classList.add('is-current');
    const q = s => panel.querySelector(s);
    q('[data-kind]').textContent = KIND[it.kind][0];
    q('[data-title]').textContent = it.title;
    q('[data-org]').textContent = it.org;
    q('[data-when]').textContent = it.when;
    q('[data-summary]').textContent = it.summary;
    const pts = q('[data-points]');
    pts.innerHTML = '';
    it.points.forEach(t => { const li = document.createElement('li'); li.textContent = t; pts.appendChild(li); });
    pts.hidden = !it.points.length;
    const tags = q('[data-tags]');
    tags.innerHTML = '';
    it.tags.forEach(t => { const li = document.createElement('li'); li.textContent = t; tags.appendChild(li); });
    const act = q('[data-actions]');
    const talk = it.kind === 'role' ? 'Ask me about this role' : it.kind === 'project' ? 'Want something like this?' : 'Let’s talk';
    act.innerHTML = `<a class="btn btn--sm" href="${CONTACT}">${talk} <svg aria-hidden="true"><use href="#i-arrow"/></svg></a>` +
      it.links.map(([t, u]) => `<a class="link-arrow" href="${u}" target="_blank" rel="noopener">${t} <svg aria-hidden="true"><use href="#i-external"/></svg></a>`).join('');
    const finale = q('[data-finale]');
    const done = picked.size === items.length;
    finale.hidden = !done;
    // milestone (Clearleaf celebration tier): a few leaves fall from the canopy, once per visitor
    if (done) window.Clearleaf?.leaf.moment(svg.querySelector('#canopy-back'), 'whole-tree', { count: 3 });
    layout.classList.add('has-pick');
    document.body.classList.add('sheet-open');
    scroller.scrollTop = 0;
    panel.focus({ preventScroll: true });
  }

  function close() {
    document.body.classList.remove('sheet-open');
    if (!sheetMode.matches) layout.classList.remove('has-pick');
    current && els.get(current).classList.remove('is-current');
    current && els.get(current).focus({ preventScroll: true });
    current = null;
  }

  function updateCount() {
    const n = picked.size;
    document.querySelectorAll('[data-count]').forEach(c => (c.textContent = `${n} of ${items.length} picked`));
    document.querySelectorAll('.basket-dots').forEach(d => [...d.children].forEach((dot, i) => dot.classList.toggle('on', i < n)));
  }

  panel.querySelector('.panel-close').addEventListener('click', close);
  // desktop: clicking the bare tree (not a fruit) closes the panel
  stage.addEventListener('click', e => {
    if (document.body.classList.contains('sheet-open') && !e.target.closest('.fruit, .roots-link')) close();
  });
  // phones: the sheet is modal, so tapping the scrim behind it closes it
  const scrim = document.querySelector('.sheet-scrim');
  scrim.addEventListener('click', close);

  // ---- phones: swipe the sheet down to dismiss it, the way native sheets work ----
  // Pulling down on the handle strip always drags the sheet. Pulling down on the
  // content drags the sheet only once the content is scrolled to the top, so a
  // long read scrolls first and the next pull down takes the sheet away.
  let drag = null;
  panel.addEventListener('touchstart', e => {
    if (!sheetMode.matches || e.touches.length > 1 || e.target.closest('.panel-close')) return;
    const y = e.touches[0].clientY;
    drag = { y0: y, last: y, t: e.timeStamp, v: 0, active: false, moved: false, onHandle: !scroller.contains(e.target) };
  }, { passive: true });
  panel.addEventListener('touchmove', e => {
    if (!drag) return;
    const y = e.touches[0].clientY;
    if (Math.abs(y - drag.y0) > 6) drag.moved = true;
    if (!drag.active) {
      // only take over before the browser has started scrolling the content
      if (y > drag.last && e.cancelable && (drag.onHandle || scroller.scrollTop <= 0)) {
        drag.active = true;
        drag.y0 = drag.last;
        panel.style.transition = scrim.style.transition = 'none';
      } else {
        drag.last = y;
        return;
      }
    }
    e.preventDefault();
    const dy = Math.max(0, y - drag.y0);
    drag.v = (y - drag.last) / Math.max(1, e.timeStamp - drag.t);
    drag.last = y;
    drag.t = e.timeStamp;
    panel.style.transform = `translateY(${dy}px)`;
    scrim.style.opacity = String(1 - dy / panel.offsetHeight);
  }, { passive: false });
  function endDrag(cancelled) {
    const d = drag;
    drag = null;
    if (!d) return;
    if (!d.active) {
      if (!cancelled && d.onHandle && !d.moved) close(); // tapping the handle closes too
      return;
    }
    const dy = d.last - d.y0;
    panel.style.transition = panel.style.transform = scrim.style.transition = scrim.style.opacity = '';
    // far enough or flicked: let it go; otherwise it springs back
    if (!cancelled && (dy > panel.offsetHeight * 0.25 || d.v > 0.5)) close();
  }
  panel.addEventListener('touchend', () => endDrag(false));
  panel.addEventListener('touchcancel', () => endDrag(true));
  addEventListener('keydown', e => { if (e.key === 'Escape' && current) close(); });
  panel.querySelector('[data-reset]').addEventListener('click', () => {
    items.forEach(it => {
      const b = els.get(it.id);
      const body = b.querySelector('.fruit-body');
      body.getAnimations().forEach(a => a.cancel());
      body.style.transform = '';
      b.querySelector('.fruit-swing').style.transform = '';
      b.classList.remove('is-current');
      setState(it, 'hanging');
    });
    picked.clear();
    updateCount();
    current = null;
    document.body.classList.remove('sheet-open');
    layout.classList.remove('has-pick');
  });

  // keep fallen fruit on the ground when the window size changes
  let rt;
  addEventListener('resize', () => {
    clearTimeout(rt);
    rt = setTimeout(() => {
      placeFruit();
      items.filter(it => state.get(it.id) === 'fallen').forEach(it => {
        els.get(it.id).querySelector('.fruit-body').style.transform = '';
        settle(it, false);
      });
    }, 120);
  });
})();
