/* ==========================================================================
   فُرصة — منطق التطبيق
   ========================================================================== */
(function () {
  'use strict';

  const KEY = 'forsa.v2';
  const FREE_LIMIT = 5;
  const ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

  const $ = function (s, r) { return (r || document).querySelector(s); };
  const $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  const today = function () { return new Date().toISOString().slice(0, 10); };
  const addDays = function (iso, n) {
    const d = new Date(iso + 'T00:00:00'); d.setDate(d.getDate() + n);
    return d.toISOString().slice(0, 10);
  };
  const esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  };
  const uid = function () { return 'a' + Math.random().toString(36).slice(2, 9); };

  /* ------------------------------ الحالة ------------------------------ */

  const blank = function () {
    return {
      profile: {
        nameAr: '', nameEn: '', email: '', phone: '', city: '', country: 'مصر',
        title: '', years: '', salary: '', linkedin: '', github: '', portfolio: '',
        cv: '', skills: [], tone: 'formal', availability: 'فورًا', strengths: ''
      },
      apps: [],
      trial: { used: 0 },
      counters: { letter: 0 },
      license: { key: '', unlocked: false },
      ui: { lang: 'en' }
    };
  };

  let S = blank();

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const d = JSON.parse(raw);
        S = Object.assign(blank(), d);
        S.profile = Object.assign(blank().profile, d.profile || {});
        S.trial = Object.assign({ used: 0 }, d.trial || {});
        S.counters = Object.assign({ letter: 0 }, d.counters || {});
        S.license = Object.assign({ key: '', unlocked: false }, d.license || {});
        S.ui = Object.assign({ lang: 'en' }, d.ui || {});
      }
    } catch (e) { console.warn('load failed', e); }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); }
    catch (e) { toast('المتصفح مش قادر يحفظ البيانات'); }
  }

  /* ------------------------------ أدوات واجهة ------------------------------ */

  let toastTimer = null;
  function toast(msg) {
    const t = $('#toast'); $('span', t).textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2200);
  }

  function modal(title, bodyHtml, opts) {
    opts = opts || {};
    $('#modalTitle').textContent = title;
    $('#modalBody').innerHTML = bodyHtml;
    $('#modal').hidden = false;
    const ok = $('#modalOk');
    ok.classList.toggle('hide', !opts.ok);
    if (opts.ok) { ok.textContent = opts.ok; ok.onclick = opts.onOk || closeModal; }
    $('#modalClose').onclick = closeModal;
    if (opts.onMount) opts.onMount();
  }
  function closeModal() { $('#modal').hidden = true; }

  function copyText(text, label) {
    const done = function () { toast((label || 'اتنسخ') + ' ✓'); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, fallback);
    } else fallback();
    function fallback() {
      const ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (e) { toast('النسخ مش متاح — انسخ يدوي'); }
      document.body.removeChild(ta);
    }
  }

  function download(name, text, type) {
    const blob = new Blob([text], { type: type || 'text/plain;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 400);
  }

  /* ------------------------------ التراخيص ------------------------------ */

  function keyIndex(ch) { return ALPHABET.indexOf(ch); }
  function validKey(raw) {
    const k = (raw || '').toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^FORSA/, '');
    if (k.length !== 8) return false;
    for (let i = 0; i < 8; i++) if (keyIndex(k[i]) < 0) return false;
    let v = 0;
    for (let i = 0; i < 7; i++) v = (v * 33 + keyIndex(k[i])) % 1024;
    return ALPHABET[v % 32] === k[7];
  }
  function unlocked() { return !!window.FORSA_PRO || !!S.license.unlocked; }
  function canGenerate() { return unlocked() || S.trial.used < FREE_LIMIT; }
  function consume() { if (!unlocked()) { S.trial.used += 1; save(); } }

  function unlockModal() {
    modal('النسخة الكاملة',
      '<p style="margin-bottom:12px">جرّبت الأداة ' + S.trial.used + ' مرات من أصل ' + FREE_LIMIT +
      ' في النسخة التجريبية. النسخة الكاملة بتفتح الخطابات والتقديمات بلا حد.</p>' +
      '<p style="margin-bottom:10px;font-size:13.5px;color:var(--muted)">لو معاك كود التفعيل اكتبه هنا. لو لسه، ابعت على ' +
      '<a href="mailto:abdelalimw211@gmail.com">abdelalimw211@gmail.com</a> وهنبعتلك الكود.</p>' +
      '<div class="field"><label for="licKey">كود التفعيل</label>' +
      '<input type="text" id="licKey" dir="ltr" placeholder="FORSA-XXXXXXXX" style="text-transform:uppercase"></div>' +
      '<p class="small-note" id="licMsg"></p>',
      {
        ok: 'تفعيل', onOk: function () {
          const v = $('#licKey').value;
          if (validKey(v)) {
            S.license = { key: v.trim().toUpperCase(), unlocked: true }; save(); closeModal();
            toast('اتفتحت النسخة الكاملة ✓'); renderAll();
          } else {
            $('#licMsg').textContent = 'الكود مش صحيح. راجع الحروف أو ابعت على الإيميل.';
            $('#licMsg').style.color = 'var(--bad)';
          }
        }
      });
  }

  /* ------------------------------ التنقل ------------------------------ */

  let screen = 'profile';
  function go(name) {
    screen = name;
    ['profile', 'job', 'tracker'].forEach(function (n) {
      $('#screen-' + n).classList.toggle('hide', n !== name);
    });
    $$('.tabs button, .bottomnav button').forEach(function (b) {
      b.setAttribute('aria-selected', b.dataset.go === name ? 'true' : 'false');
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (name === 'tracker') renderTracker();
  }

  /* ------------------------------ الملف ------------------------------ */

  function fillProfileForm() {
    const p = S.profile;
    $('#pNameAr').value = p.nameAr; $('#pNameEn').value = p.nameEn;
    $('#pEmail').value = p.email; $('#pPhone').value = p.phone;
    $('#pCity').value = p.city; $('#pCountry').value = p.country;
    $('#pTitle').value = p.title; $('#pYears').value = p.years; $('#pSalary').value = p.salary;
    $('#pLinkedin').value = p.linkedin; $('#pGithub').value = p.github; $('#pPortfolio').value = p.portfolio;
    $('#pCv').value = p.cv; $('#pStrengths').value = p.strengths;
    $('#pAvailability').value = p.availability;
    $$('#toneSeg button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.tone === p.tone ? 'true' : 'false'); });
    renderSkills(); updateProfileState();
  }

  function readProfileForm() {
    const p = S.profile;
    p.nameAr = $('#pNameAr').value.trim(); p.nameEn = $('#pNameEn').value.trim();
    p.email = $('#pEmail').value.trim(); p.phone = $('#pPhone').value.trim();
    p.city = $('#pCity').value.trim(); p.country = $('#pCountry').value.trim();
    p.title = $('#pTitle').value.trim(); p.years = $('#pYears').value.trim(); p.salary = $('#pSalary').value.trim();
    p.linkedin = $('#pLinkedin').value.trim(); p.github = $('#pGithub').value.trim(); p.portfolio = $('#pPortfolio').value.trim();
    p.cv = $('#pCv').value; p.strengths = $('#pStrengths').value.trim();
    p.availability = $('#pAvailability').value.trim() || 'فورًا';
    save();
  }

  function updateProfileState() {
    const p = S.profile;
    const filled = [p.nameEn || p.nameAr, p.email, p.cv].filter(Boolean).length;
    const tag = $('#profileState');
    if (filled === 3) { tag.textContent = 'الملف جاهز'; tag.style.color = 'var(--teal)'; tag.style.borderColor = 'var(--teal-line)'; tag.style.background = 'var(--teal-soft)'; }
    else { tag.textContent = 'ناقص ' + (3 - filled) + ' من 3'; tag.style.color = ''; tag.style.borderColor = ''; tag.style.background = ''; }
    const cv = p.cv || '';
    $('#cvHint').textContent = cv
      ? cv.split(/\s+/).filter(Boolean).length + ' كلمة · ' + (Forsa.extractSkills(cv).length) + ' مهارة اتعرّفت'
      : 'لسه مفيش نص. سطر واحد لكل نقطة في السيرة بيسهّل الاستخراج.';
  }

  function renderSkills() {
    const box = $('#skillChips');
    const list = S.profile.skills;
    if (!list.length) {
      box.innerHTML = '<span class="chip neutral">لسه مفيش مهارات — بتتضاف لوحدها لما تلزق السيرة</span>';
      return;
    }
    box.innerHTML = list.map(function (s, i) {
      return '<span class="chip">' + esc(s) + '<button type="button" data-skill="' + i + '" aria-label="حذف">×</button></span>';
    }).join('');
    $$('#skillChips button').forEach(function (b) {
      b.onclick = function () {
        S.profile.skills.splice(Number(b.dataset.skill), 1); save(); renderSkills(); updateProfileState();
      };
    });
  }

  function syncSkillsFromCv() {
    const found = Forsa.extractSkills($('#pCv').value);
    const have = S.profile.skills.map(function (s) { return s.toLowerCase(); });
    const added = found.filter(function (s) { return have.indexOf(s.toLowerCase()) === -1; });
    if (added.length) { S.profile.skills = S.profile.skills.concat(added); save(); renderSkills(); }
  }

  /* ------------------------------ الوظيفة ------------------------------ */

  let current = null;   // { job, analysis, letter, msg, answers, variant, lang }

  function readJobForm() {
    return {
      role: $('#jRole').value.trim(),
      company: $('#jCompany').value.trim(),
      source: $('#jSource').value,
      url: $('#jUrl').value.trim(),
      jd: $('#jJd').value.trim(),
      why: $('#jWhy').value.trim()
    };
  }

  function generate(variant) {
    readProfileForm();
    const job = readJobForm();
    if (!S.profile.cv && !S.profile.skills.length) {
      modal('محتاج سيرتك الأول', '<p>روح على تبويب «ملفي» والصق نص سيرتك أو ضيف مهاراتك، وبعدها ارجع للوظيفة.</p>');
      return;
    }
    if (!job.jd && !job.role) {
      modal('محتاج نص الإعلان', '<p>الصق وصف الوظيفة أو على الأقل اكتب المسمى الوظيفي.</p>');
      return;
    }
    if (!canGenerate()) { unlockModal(); return; }

    const analysis = Forsa.analyze(S.profile, job);
    const v = variant || 0;
    if (variant === undefined) { S.counters.letter = (S.counters.letter || 0) + 1; }
    const seq = S.counters.letter || 0;
    current = {
      job: job, analysis: analysis, variant: v, seq: seq, lang: S.ui.lang || 'en',
      letter: Forsa.buildLetter(S.profile, job, analysis, { variant: v, lang: S.ui.lang || 'en', seq: seq }),
      msg: Forsa.buildMessage(S.profile, job, analysis, { variant: v, seq: seq }),
      answers: Forsa.buildAnswers(S.profile, job, analysis)
    };
    if (variant === undefined) consume();
    renderOutput();
    $('#jobOut').classList.remove('hide');
    $('#jobOut').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function renderOutput() {
    const a = current.analysis;

    // النسبة
    const ring = $('#ring');
    ring.style.setProperty('--p', a.score);
    ring.style.setProperty('--c', a.score >= 60 ? '#14a89a' : a.score >= 35 ? '#c98a24' : '#c2534e');
    $('#ringNum').innerHTML = a.score + '<small>%</small>';

    let verdict, note;
    if (a.score >= 60) { verdict = 'تطابق قوي'; note = 'سيرتك بتغطي أغلب اللي الإعلان بيطلبه. ابدأ بالخطاب ده زي ما هو.'; }
    else if (a.score >= 35) { verdict = 'تطابق متوسط'; note = 'في حاجات مشتركة كويسة، بس الإعلان بيطلب حاجات تانية. راجع الكلمات الناقصة قبل ما تبعت.'; }
    else { verdict = 'تطابق ضعيف'; note = 'الإعلان بعيد عن سيرتك. ممكن تبعت لو عندك سبب قوي، بس متوقعش رد عالي.'; }
    $('#verdict').textContent = verdict;
    $('#verdictNote').textContent = note;
    const tag = $('#verdictTag');
    tag.textContent = a.score + '% تطابق';

    $('#matchedChips').innerHTML = a.matched.length
      ? a.matched.slice(0, 12).map(function (s) { return '<span class="chip">' + esc(s) + '</span>'; }).join('')
      : '<span class="chip neutral">مفيش مهارات مشتركة اتعرّفت</span>';
    $('#missingChips').innerHTML = a.missing.length
      ? a.missing.slice(0, 10).map(function (s) { return '<span class="chip warn">' + esc(s) + '</span>'; }).join('')
      : '<span class="chip neutral">مفيش — كل اللي الإعلان طلبه موجود</span>';

    // الخطاب
    const out = $('#letterOut');
    out.textContent = current.letter;
    out.setAttribute('dir', current.lang === 'ar' ? 'rtl' : 'ltr');

    const warn = $('#letterWarn');
    if (current.lang === 'en') {
      const ar = [];
      if (Forsa.isArabic(S.profile.strengths)) ar.push('جملة «عن نفسك»');
      if (Forsa.isArabic(current.job.why)) ar.push('سطر «ليه الشركة دي»');
      if (ar.length) {
        warn.style.display = '';
        warn.textContent = ar.join(' و ') + ' مكتوب بالعربي، فمستخدمناهوش في الخطاب الإنجليزي. اكتبه بالإنجليزي لو عايزه يظهر — أو بدّل لنسخة عربي.';
      } else { warn.style.display = 'none'; }
    } else { warn.style.display = 'none'; }
    $$('#langSeg button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.lang === current.lang ? 'true' : 'false'); });

    $('#msgOut').textContent = current.msg;

    $('#answersOut').innerHTML = current.answers.map(function (x) {
      return '<div style="border:1px solid var(--line);border-radius:12px;padding:12px 14px;background:var(--surface-2)">' +
        '<div style="font-size:13px;font-weight:700;color:var(--muted)">' + esc(x.q) + '</div>' +
        '<div style="font-size:14.5px;margin-top:4px;line-height:1.8">' + esc(x.a) + '</div></div>';
    }).join('');
  }

  /* ------------------------------ التقديمات ------------------------------ */

  const STATUS = {
    draft: { t: 'جاهز', c: '' },
    sent: { t: 'مُقدَّم', c: 's-sent' },
    reply: { t: 'فيه رد', c: 's-reply' },
    interview: { t: 'مقابلة', c: 's-interview' },
    offer: { t: 'عرض', c: 's-offer' },
    reject: { t: 'مرفوض', c: 's-reject' }
  };

  function isDue(app) {
    return app.status === 'sent' && app.followUpAt && app.followUpAt <= today();
  }

  function dueCount() { return S.apps.filter(isDue).length; }

  function renderTracker() {
    const apps = S.apps.slice().sort(function (a, b) {
      return (b.appliedAt || b.createdAt || '').localeCompare(a.appliedAt || a.createdAt || '');
    });
    const due = apps.filter(isDue);
    const replied = apps.filter(function (a) { return a.status === 'reply' || a.status === 'interview' || a.status === 'offer'; }).length;
    const offers = apps.filter(function (a) { return a.status === 'offer'; }).length;

    $('#stats').innerHTML =
      stat(S.apps.length, 'إجمالي التقديمات') +
      stat(due.length, 'محتاج متابعة', 'hot') +
      stat(replied, 'فيه رد / مقابلة', 'good') +
      stat(offers, 'عرض شغل', 'good');

    // بانر المتابعة
    const b = $('#dueBanner');
    const ICO_CLOCK = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>';
    const ICO_OK = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
    if (due.length) {
      const head = due.length === 1
        ? 'تقديم واحد عدّى عليه 7 أيام من غير رد'
        : due.length + ' تقديمات عدّى عليها 7 أيام من غير رد';
      b.innerHTML = '<div class="banner"><span class="ico">' + ICO_CLOCK + '</span><div>' +
        '<h3>' + head + '</h3>' +
        '<p>ابعت إيميل متابعة قصير — ده بيرفع فرص الرد بشكل واضح. اضغط «إيميل متابعة» في أي صف تحت.</p>' +
        '</div></div>';
    } else if (S.apps.length) {
      b.innerHTML = '<div class="banner ok"><span class="ico">' + ICO_OK + '</span><div><h3>مفيش متابعات متأخرة</h3>' +
        '<p>كل تقديم إما مستني دوره أو خلص. الأداة هتنبهك أول ما يعدّي 7 أيام على أي تقديم.</p></div></div>';
    } else { b.innerHTML = ''; }

    const filter = $('#filterStatus').value;
    let shown = apps;
    if (filter === 'due') shown = apps.filter(isDue);
    else if (filter !== 'all') shown = apps.filter(function (a) { return a.status === filter; });

    const list = $('#appList');
    if (!shown.length) {
      const ICO_DOC = '<svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="#9aa7b4" stroke-width="1.5"><path d="M6 3.5h7l5 5v12H6z"/><path d="M13 3.5v5h5"/><path d="M9 13h6M9 16.5h4"/></svg>';
      list.innerHTML = '<div class="empty"><div class="big">' + ICO_DOC + '</div><h3>' +
        (S.apps.length ? 'مفيش نتايج للفلتر ده' : 'لسه مفيش تقديمات') + '</h3>' +
        '<p>' + (S.apps.length ? 'جرّب فلتر تاني.' : 'روح على «وظيفة جديدة»، الصق إعلان، وضيف أول تقديم.') + '</p>' +
        (S.apps.length ? '' : '<button class="btn btn-primary btn-sm" type="button" onclick="document.querySelector(\'[data-go=job]\').click()">وظيفة جديدة</button>') +
        '</div>';
      return;
    }

    list.innerHTML = shown.map(function (a) {
      const st = STATUS[a.status] || STATUS.sent;
      const due = isDue(a);
      return '<div class="approw' + (due ? ' due' : '') + '" data-id="' + a.id + '">' +
        '<div class="approw-top">' +
          '<div><h3>' + esc(a.role || 'وظيفة') + '</h3><div class="co">' + esc(a.company || '—') +
            (a.source ? ' · ' + esc(a.source) : '') + '</div></div>' +
          '<div class="when">' + (a.appliedAt ? 'تقديم: ' + a.appliedAt : 'لسه متقدمتش') + '</div>' +
        '</div>' +
        '<div class="meta">' +
          (due ? '<span class="tag due">محتاج متابعة</span>' : '') +
          (a.score ? '<span class="tag">تطابق ' + a.score + '%</span>' : '') +
          '<select class="status-select st-' + a.status + '" data-act="status" aria-label="الحالة">' +
            Object.keys(STATUS).map(function (k) {
              return '<option value="' + k + '"' + (a.status === k ? ' selected' : '') + '>' + STATUS[k].t + '</option>';
            }).join('') +
          '</select>' +
          '<span class="when">متابعة: ' + (a.followUpAt || '—') + '</span>' +
        '</div>' +
        '<div class="actions">' +
          '<button class="btn btn-soft btn-sm" data-act="followup" type="button">إيميل متابعة</button>' +
          '<button class="btn btn-ghost btn-sm" data-act="letter" type="button">الخطاب</button>' +
          '<button class="btn btn-ghost btn-sm" data-act="applied" type="button">' + (a.appliedAt ? 'غيّر تاريخ التقديم' : 'علّم كـ مُقدَّم') + '</button>' +
          '<button class="btn btn-ghost btn-sm" data-act="del" type="button" style="color:var(--bad)">حذف</button>' +
        '</div>' +
      '</div>';
    }).join('');

    $$('#appList [data-act]').forEach(function (el) {
      const row = el.closest('.approw'); const id = row.dataset.id;
      const app = S.apps.find(function (x) { return x.id === id; });
      if (!app) return;
      el.onchange = el.onclick = function () { handleAction(el.dataset.act, app, el); };
    });
  }

  function stat(n, label, cls) {
    return '<div class="stat ' + (cls || '') + '"><b>' + n + '</b><span>' + label + '</span></div>';
  }

  function handleAction(act, app, el) {
    if (act === 'status') {
      app.status = el.value;
      if (app.status === 'sent' && !app.appliedAt) { app.appliedAt = today(); app.followUpAt = addDays(today(), 7); }
      if (app.status === 'reply' || app.status === 'interview' || app.status === 'offer') app.followUpAt = '';
      save(); renderTracker(); return;
    }
    if (act === 'followup') {
      const txt = Forsa.buildFollowUp(S.profile, app, {});
      modal('إيميل متابعة — ' + (app.company || ''), '<div class="letter" dir="ltr" style="font-family:var(--font);font-size:14px;line-height:1.8;max-height:44vh;overflow:auto">' + esc(txt) + '</div>',
        {
          ok: 'انسخ الإيميل', onOk: function () {
            copyText(txt, 'إيميل المتابعة');
            app.followUpAt = addDays(today(), 7); save(); closeModal(); renderTracker();
          }
        });
      return;
    }
    if (act === 'letter') {
      const txt = app.letter || (app.jd ? Forsa.buildLetter(S.profile, app, Forsa.analyze(S.profile, app), { lang: 'en' }) : '');
      if (!txt) { toast('مفيش خطاب محفوظ للتقديم ده'); return; }
      modal('خطاب — ' + (app.role || ''), '<div class="letter" dir="ltr" style="max-height:44vh;overflow:auto">' + esc(txt) + '</div>',
        { ok: 'انسخ', onOk: function () { copyText(txt, 'الخطاب'); closeModal(); } });
      return;
    }
    if (act === 'applied') {
      app.appliedAt = today(); app.status = app.status === 'draft' ? 'sent' : app.status;
      app.followUpAt = addDays(today(), 7);
      save(); renderTracker(); toast('اتسجل — هفكرك تكلمهم بعد 7 أيام'); return;
    }
    if (act === 'del') {
      modal('حذف التقديم؟', '<p>هيتشال من القائمة نهائي. الخطاب المحفوظ معاه هيتشال كمان.</p>', {
        ok: 'احذف', onOk: function () {
          S.apps = S.apps.filter(function (x) { return x.id !== app.id; });
          save(); closeModal(); renderTracker(); toast('اتحذف');
        }
      });
    }
  }

  function addCurrentApp() {
    if (!current) return;
    const a = {
      id: uid(),
      role: current.job.role, company: current.job.company, source: current.job.source,
      url: current.job.url, jd: current.job.jd, why: current.job.why,
      score: current.analysis.score, letter: current.letter, msg: current.msg,
      createdAt: today(), appliedAt: '', followUpAt: '', status: 'draft', notes: ''
    };
    S.apps.unshift(a); save();
    toast('اتضاف للتقديمات — علّمه كمُقدَّم بعد ما تبعت');
    go('tracker');
  }

  /* ------------------------------ تصدير ------------------------------ */

  function exportCsv() {
    if (!S.apps.length) { toast('مفيش تقديمات للتصدير'); return; }
    const head = ['الوظيفة', 'الشركة', 'المصدر', 'الحالة', 'تاريخ التقديم', 'تاريخ المتابعة', 'التطابق', 'اللينك', 'ملاحظات'];
    const rows = S.apps.map(function (a) {
      return [a.role, a.company, a.source, (STATUS[a.status] || {}).t || a.status, a.appliedAt, a.followUpAt, a.score ? a.score + '%' : '', a.url, a.notes]
        .map(function (v) { return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"'; }).join(',');
    });
    download('forsa-applications-' + today() + '.csv', '\ufeff' + [head.join(','), rows.join('\n')].join('\n'), 'text/csv;charset=utf-8');
  }

  function backup() {
    download('forsa-backup-' + today() + '.json', JSON.stringify(S, null, 2), 'application/json');
  }

  function restore(file) {
    const fr = new FileReader();
    fr.onload = function () {
      try {
        const d = JSON.parse(fr.result);
        if (!d || !d.profile) throw new Error('bad');
        S = Object.assign(blank(), d);
        S.profile = Object.assign(blank().profile, d.profile || {});
        S.trial = Object.assign({ used: 0 }, d.trial || {});
        S.counters = Object.assign({ letter: 0 }, d.counters || {});
        S.license = Object.assign({ key: '', unlocked: false }, d.license || {});
        save(); renderAll(); toast('اتسترجع ✓');
      } catch (e) { toast('الملف مش نسخة صالحة'); }
    };
    fr.readAsText(file);
  }

  /* ------------------------------ بيانات مثال ------------------------------ */

  const DEMO_CV = `Abdel-Alim Wagih — Data Analyst
Cairo, Egypt · abdelalim@example.com

Summary
Data analyst with 2 years of experience turning operational data into reports and dashboards used by sales and operations teams. Strong in SQL, Excel and Power BI, with Python for automation and analysis.

Experience
Junior Data Analyst — Retail Group, Cairo (2024 - present)
- Built 14 Power BI dashboards covering sales, stock and returns, cutting the weekly reporting time from 9 hours to under 1 hour.
- Automated a daily sales report with Python and SQL, replacing a manual Excel process that broke twice a month.
- Cleaned and deduplicated a 400k-row customer table, raising match accuracy in marketing lists from 71% to 94%.

Data Intern — Logistics Company, Giza (2023 - 2024)
- Wrote SQL queries for daily shipment tracking and flagged 30+ late deliveries a week before they became complaints.
- Created an Excel model that forecast monthly fuel cost within 6% of actuals.

Projects
Retail Sales Data Warehouse — SQL Server, SSIS, Power BI
- Designed a star schema for 3 years of sales data and built an ETL pipeline that loads 1.2M rows nightly.
- Published a dashboard used by 5 branch managers for daily targets.

Skills
SQL, Python, Excel (advanced), Power BI, Power Query, DAX, Statistics, Data Cleaning, Data Visualization, Git, English (professional)

Education
Bachelor of Commerce, Fayoum University (2020 - 2024)`;

  const DEMO_JD = `Data Analyst — Gulf Retail Holding (Riyadh, Saudi Arabia)

We are looking for a Data Analyst to join our commercial team. You will own the reporting layer for sales and inventory, work with large datasets, and turn them into dashboards and recommendations the leadership team can act on.

Responsibilities
- Build and maintain dashboards in Power BI for sales, stock and promotions.
- Write complex SQL queries against our data warehouse and validate data quality.
- Work with marketing and supply chain teams to define KPIs and track them weekly.
- Automate recurring reports using Python or Power Query.
- Present findings to non-technical stakeholders in clear, simple terms.

Requirements
- 2+ years of experience in a data analyst role.
- Strong SQL and Excel skills; Power BI is required.
- Experience with Python for data analysis and automation.
- Understanding of statistics and A/B testing.
- Familiarity with data modeling and ETL concepts.
- Excellent communication skills in English and Arabic.
- Bachelor's degree in a quantitative field.`;

  function loadDemo() {
    S.profile = Object.assign(blank().profile, {
      nameAr: 'عبد العليم وجيه', nameEn: 'Abdel-Alim Wagih',
      email: 'abdelalim@example.com', phone: '', city: 'القاهرة', country: 'مصر',
      title: 'Data Analyst', years: 'سنتين', salary: '١٥٠٠٠ جنيه / ٩٠٠٠ ريال',
      linkedin: 'linkedin.com/in/abdelalim', github: 'github.com/abdelalim', portfolio: '',
      cv: DEMO_CV, skills: Forsa.extractSkills(DEMO_CV), tone: 'confident',
      availability: 'فورًا', strengths: 'بحوّل بيانات فوضوية لتقارير الناس بتاخد بيها قرارات فعلًا.'
    });
    save(); fillProfileForm();
    $('#jRole').value = 'Data Analyst';
    $('#jCompany').value = 'Gulf Retail Holding';
    $('#jSource').value = 'LinkedIn';
    $('#jJd').value = DEMO_JD;
    $('#jWhy').value = 'بتبني تقارير لسلاسل تجزئة كبيرة، وده أقرب حاجة للي عملته في آخر سنتين.';
    toast('المثال جاهز — اضغط «حلّل واكتب الخطاب»');
    go('job');
  }

  /* ------------------------------ ربط الأحداث ------------------------------ */

  function renderAll() {
    fillProfileForm(); renderTracker();
    const d = dueCount();
    ['#tabDue', '#dotDue'].forEach(function (s) {
      const el = $(s); if (!el) return;
      el.textContent = d; el.classList.toggle('hide', !d);
    });
  }

  function bind() {
    $$('[data-go]').forEach(function (b) { b.onclick = function () { go(b.dataset.go); }; });
    $('#btnGoJob').onclick = function () { go('job'); };
    $('#btnHelp').onclick = function () {
      modal('إزاي تستخدم فُرصة',
        '<p><b>١. ملفك:</b> بياناتك وسيرتك مرة واحدة. كل حاجة بتتحفظ على جهازك انت.</p>' +
        '<p><b>٢. وظيفة جديدة:</b> الصق الإعلان، وهتلاقي نسبة التطابق والكلمات الناقصة وخطاب مخصّص بالعربي والإنجليزي.</p>' +
        '<p><b>٣. التقديمات:</b> علّم كل تقديم بحالته، والأداة تفكرك تكلم اللي مردوش بعد ٧ أيام.</p>' +
        '<p style="margin-top:10px">الأداة مبتخترعش خبرة: كل سطر في الخطاب جاي من سيرتك انت.</p>' +
        '<p style="margin-top:10px;font-size:13px">النسخة: ' + (unlocked() ? 'كاملة ✓' : 'تجريبية (' + S.trial.used + '/' + FREE_LIMIT + ')') +
        (unlocked() ? '' : ' · <a href="#" id="helpUnlock">فكّ القفل</a>') + '</p>',
        {
          onMount: function () {
            const u = $('#helpUnlock'); if (u) u.onclick = function (e) { e.preventDefault(); unlockModal(); };
          }
        });
    };
    $('#btnSaveProfile').onclick = function () { readProfileForm(); renderAll(); toast('اتحفظ ✓'); };
    $('#btnDemo').onclick = loadDemo;

    $('#pCv').addEventListener('input', function () { updateProfileState(); });
    $('#pCv').addEventListener('blur', function () { syncSkillsFromCv(); updateProfileState(); });
    $('#cvFile').addEventListener('change', function (e) {
      const f = e.target.files[0]; if (!f) return;
      const fr = new FileReader();
      fr.onload = function () { $('#pCv').value = fr.result; syncSkillsFromCv(); updateProfileState(); readProfileForm(); toast('اتقرأ الملف ✓'); };
      fr.readAsText(f);
    });
    $('#btnAddSkill').onclick = addSkill;
    $('#skillInput').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); addSkill(); } });
    function addSkill() {
      const v = $('#skillInput').value.trim();
      if (!v) return;
      if (S.profile.skills.map(function (s) { return s.toLowerCase(); }).indexOf(v.toLowerCase()) === -1) {
        S.profile.skills.push(v); save(); renderSkills(); updateProfileState();
      }
      $('#skillInput').value = '';
    }
    $$('#toneSeg button').forEach(function (b) {
      b.onclick = function () {
        S.profile.tone = b.dataset.tone; save();
        $$('#toneSeg button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      };
    });

    $('#btnGenerate').onclick = function () { generate(); };
    $('#btnClearJob').onclick = function () {
      ['#jRole', '#jCompany', '#jUrl', '#jJd', '#jWhy'].forEach(function (s) { $(s).value = ''; });
      $('#jobOut').classList.add('hide'); current = null;
    };
    $('#btnRegen').onclick = function () {
      if (!current) return;
      const v = (current.variant || 0) + 1;
      current.variant = v;
      current.letter = Forsa.buildLetter(S.profile, current.job, current.analysis, { variant: v, lang: current.lang, seq: (current.seq || 0) + v });
      current.msg = Forsa.buildMessage(S.profile, current.job, current.analysis, { variant: v });
      renderOutput(); toast('صياغة جديدة ✓');
    };
    $$('#langSeg button').forEach(function (b) {
      b.onclick = function () {
        if (!current) return;
        current.lang = b.dataset.lang; S.ui.lang = current.lang; save();
        current.letter = Forsa.buildLetter(S.profile, current.job, current.analysis, { variant: current.variant, lang: current.lang, seq: (current.seq || 0) + (current.variant || 0) });
        renderOutput();
      };
    });
    $$('[data-copy]').forEach(function (b) {
      b.onclick = function () {
        if (!current) return;
        const k = b.dataset.copy;
        if (k === 'letter') copyText(current.letter, 'الخطاب');
        if (k === 'msg') copyText(current.msg, 'الرسالة');
        if (k === 'answers') copyText(current.answers.map(function (x) { return x.q + '\n' + x.a; }).join('\n\n'), 'الإجابات');
      };
    });
    $$('[data-dl]').forEach(function (b) {
      b.onclick = function () {
        if (!current) return;
        const nm = (current.job.company || 'cover-letter').replace(/[^\w\u0600-\u06FF-]+/g, '-');
        download('cover-letter-' + nm + '.txt', current.letter);
      };
    });
    $$('[data-print]').forEach(function (b) { b.onclick = function () { window.print(); }; });
    $('#btnAddApp').onclick = addCurrentApp;

    $('#filterStatus').onchange = renderTracker;
    $('#btnExport').onclick = exportCsv;
    $('#btnBackup').onclick = backup;
    $('#importFile').addEventListener('change', function (e) { if (e.target.files[0]) restore(e.target.files[0]); });
    $('#btnReset').onclick = function () {
      modal('مسح كل البيانات؟', '<p>هيتشال ملفك وكل التقديمات من المتصفح. خد نسخة احتياطية الأول لو محتاج.</p>', {
        ok: 'امسح', onOk: function () {
          localStorage.removeItem(KEY); S = blank(); closeModal(); renderAll(); go('profile'); toast('اتمسح');
        }
      });
    };

    $('#modal').addEventListener('click', function (e) { if (e.target.id === 'modal') closeModal(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModal(); });
  }

  /* ------------------------------ التشغيل ------------------------------ */

  load(); bind(); renderAll();
  if (!S.profile.cv && !S.profile.nameEn && !S.profile.nameAr) go('profile');
  window.ForsaApp = { state: S, go: go, generate: generate };
})();
