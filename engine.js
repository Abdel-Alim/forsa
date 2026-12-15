/* ==========================================================================
   فُرصة — محرّك التحليل والصياغة
   كل الحسابات في المتصفح. مفيش أي إرسال لأي سيرفر.
   ========================================================================== */
(function (global) {
  'use strict';

  /* ------------------------------ قواميس ------------------------------ */

  const STOP = new Set(('a an the and or of to in for on with at by from as is are was were be been being ' +
    'this that these those it its we you your our their they he she his her i me my mine ' +
    'will would can could should may might must do does did done have has had not no yes ' +
    'job role position work working works team teams company companies candidate candidates ' +
    'applicant applicants apply application applications responsibilities responsibility ' +
    'requirements required require requires qualification qualifications skills skill ' +
    'experience experiences years year month months day days time full part new ' +
    'good strong excellent ability able knowledge understanding familiarity plus preferred ' +
    'minimum maximum etc also more most other others within across per including include includes ' +
    'well able looking seeking join joining offer offers benefits salary package ' +
    'about into over under between during through each any all both some such own same ' +
    'who whom which what when where why how than then there here very much many few ' +
    'you\'ll we\'re it\'s don\'t can\'t ' +
    'و في من على إلى عن مع أن إن او أو ثم قد كان كانت هذا هذه ذلك تلك التي الذي الذين ما لا ' +
    'هو هي هم نحن انا أنا انت أنت كل بعض غير بين خلال بعد قبل حيث كما لكن حتى إذا اذا ' +
    'وظيفة وظائف عمل شغل شركة شركات فريق فرق مطلوب مطلوبين خبرة خبره سنوات سنة شهور شهر يوم أيام ' +
    'مهارات مهارة معرفة فهم قدرة جيد جيدة ممتاز ممتازه يفضل يفضل иметь لديه لديها يكون تكون ' +
    'الراتب راتب مزايا تأمين شامل كامل دوام إضافي').split(/\s+/).filter(Boolean));

  /* مهارات معروفة: مفتاح إنجليزي + مرادفات عربي/إنجليزي */
  const SKILLS = [
    ['SQL', ['sql', 'استعلامات', 'قواعد بيانات', 'database queries']],
    ['Python', ['python', 'بايثون']],
    ['Excel', ['excel', 'اكسل', 'إكسل', 'spreadsheets', 'pivot tables', 'vlookup', 'pivot']],
    ['Power BI', ['power bi', 'powerbi', 'باور بي آي']],
    ['Tableau', ['tableau', 'تابلو']],
    ['Looker Studio', ['looker', 'data studio']],
    ['Google Sheets', ['google sheets', 'جوجل شيتس']],
    ['Data Cleaning', ['data cleaning', 'clean data', 'تنظيف البيانات', 'تنضيف البيانات', 'data quality']],
    ['Data Visualization', ['visualization', 'visualisation', 'dashboards', 'dashboard', 'لوحات معلومات', 'تقارير تفاعلية']],
    ['Statistics', ['statistics', 'statistical', 'statistical analysis', 'إحصاء', 'احصاء']],
    ['A/B Testing', ['a/b test', 'ab testing', 'experimentation']],
    ['ETL', ['etl', 'data pipeline', 'pipelines', 'خطوط البيانات']],
    ['Data Modeling', ['data modeling', 'data modelling', 'star schema', 'نموذج بيانات']],
    ['Machine Learning', ['machine learning', 'ml models', 'تعلم الآلة', 'تعلم الالة']],
    ['Deep Learning', ['deep learning', 'neural networks', 'شبكات عصبية']],
    ['NLP', ['nlp', 'natural language processing', 'معالجة اللغة']],
    ['TensorFlow', ['tensorflow']],
    ['PyTorch', ['pytorch']],
    ['scikit-learn', ['scikit', 'sklearn']],
    ['Pandas', ['pandas', 'numpy']],
    ['R', ['r programming', ' r studio', 'rstats']],
    ['Power Query', ['power query']],
    ['DAX', ['dax']],
    ['VBA', ['vba', 'macros', 'ماكرو']],
    ['BigQuery', ['bigquery']],
    ['Snowflake', ['snowflake']],
    ['PostgreSQL', ['postgres', 'postgresql']],
    ['MySQL', ['mysql']],
    ['MongoDB', ['mongodb', 'nosql']],
    ['Git', ['git', 'github', 'version control']],
    ['Docker', ['docker', 'containers']],
    ['Cloud (AWS/GCP/Azure)', ['aws', 'gcp', 'azure', 'cloud']],
    ['JavaScript', ['javascript', 'js ', 'typescript']],
    ['Java', ['java ']],
    ['C#', ['c#', 'csharp']],
    ['HTML/CSS', ['html', 'css']],
    ['React', ['react', 'next.js', 'nextjs']],
    ['Node.js', ['node.js', 'nodejs', 'express']],
    ['APIs', ['api', 'apis', 'rest api', 'web services']],
    ['Automation', ['automation', 'automate', 'أتمتة', 'اتمتة']],
    ['Reporting', ['reporting', 'reports', 'تقارير', 'report writing']],
    ['KPI Tracking', ['kpi', 'kpis', 'مؤشرات الأداء']],
    ['Forecasting', ['forecast', 'forecasting', 'تنبؤ', 'توقعات']],
    ['Budgeting', ['budget', 'budgeting', 'موازنة', 'ميزانية']],
    ['Accounting', ['accounting', 'محاسبة', 'bookkeeping', 'قيود']],
    ['Financial Analysis', ['financial analysis', 'تحليل مالي', 'p&l', 'cash flow']],
    ['Auditing', ['audit', 'auditing', 'مراجعة']],
    ['Salesforce', ['salesforce']],
    ['CRM', ['crm', 'customer relationship']],
    ['SEO', ['seo', 'search engine optimization']],
    ['Content Marketing', ['content marketing', 'محتوى تسويقي']],
    ['Social Media', ['social media', 'سوشيال ميديا', 'انستجرام', 'instagram', 'tiktok']],
    ['Google Analytics', ['google analytics', 'ga4']],
    ['Meta Ads', ['meta ads', 'facebook ads', 'إعلانات فيسبوك']],
    ['Copywriting', ['copywriting', 'كتابة إعلانية']],
    ['Project Management', ['project management', 'إدارة مشاريع', 'agile', 'scrum', 'jira']],
    ['Stakeholder Management', ['stakeholders', 'أصحاب المصلحة', 'cross-functional']],
    ['Communication', ['communication', 'تواصل', 'presentations', 'عروض تقديمية']],
    ['Problem Solving', ['problem solving', 'حل المشكلات', 'analytical thinking', 'تفكير تحليلي']],
    ['Attention to Detail', ['attention to detail', 'دقة', 'detail-oriented']],
    ['English', ['english', 'إنجليزي', 'انجليزي']],
    ['Arabic', ['arabic', 'عربي', 'العربية']],
    ['Customer Service', ['customer service', 'خدمة العملاء', 'support']],
    ['Sales', ['sales', 'مبيعات', 'business development']],
    ['HR', ['human resources', 'hr ', 'recruitment', 'توظيف', 'موارد بشرية']],
    ['Supply Chain', ['supply chain', 'logistics', 'لوجستيات', 'مخازن', 'inventory']],
    ['Quality Control', ['quality control', 'qa', 'جودة']],
    ['Teaching', ['teaching', 'تدريس', 'instructor', 'تدريب']],
    ['UI/UX', ['ui/ux', 'ux design', 'figma', 'تصميم واجهات']],
    ['Photoshop', ['photoshop', 'illustrator', 'canva']]
  ];

  const FAMILIES = [
    { id: 'data', match: /(data analy|data entry|business analyst|bi analyst|bi developer|mis |reporting analyst|data specialist|data scientist|data engineer|تحليل بيانات|محلل بيانات)/i },
    { id: 'ai', match: /(machine learning|ai engineer|ml engineer|data scientist|artificial intelligence|deep learning|ذكاء اصطناعي)/i },
    { id: 'software', match: /(software engineer|developer|programmer|backend|frontend|full.?stack|مطور|مبرمج)/i },
    { id: 'finance', match: /(accountant|accounting|finance|auditor|bookkeep|محاسب|مالية|مراجع)/i },
    { id: 'marketing', match: /(marketing|seo|content|social media|growth|تسويق|محتوى)/i },
    { id: 'sales', match: /(sales|business development|account manager|مبيعات|تطوير أعمال)/i },
    { id: 'hr', match: /(human resources|recruit|talent|hr specialist|موارد بشرية|توظيف)/i },
    { id: 'support', match: /(customer service|customer support|call center|خدمة العملاء|دعم فني)/i },
    { id: 'ops', match: /(operations|supply chain|logistics|procurement|مشتريات|لوجست|عمليات)/i }
  ];

  const HOOKS = {
    data: [
      'I work with data end to end: cleaning it, modelling it, and turning it into reports and dashboards that people actually use to make decisions.',
      'My day-to-day is turning messy operational data into numbers a team can act on, then explaining those numbers in a way non-technical people can follow.',
      'Most of what I do is the unglamorous half of analytics: reconciling sources, fixing the definitions, and only then building the view someone asked for.'
    ],
    ai: [
      'I build and evaluate machine-learning models, and I care as much about how they behave on real data as about how they score in a notebook.',
      'I work across the modelling side and the practical side of machine learning: preparing the data, training, and checking that what comes out is actually usable.',
      'My interest is in models that survive contact with production: clean inputs, honest evaluation, and a clear answer to what happens when the data shifts.'
    ],
    software: [
      'I build software with a bias toward code that is readable, tested, and easy for the next person to pick up.',
      'I ship features end to end, and I spend as much time on the unglamorous parts, edge cases and error handling, as on the happy path.',
      'I like problems where the requirements are fuzzy at first: I read the code, ask the awkward questions, then write the smallest thing that actually holds.'
    ],
    finance: [
      'I keep books that reconcile, close periods on time, and produce numbers a manager can make decisions with.',
      'My work sits between accurate records and clear reporting: the entries have to be right, and the summary has to be readable.',
      'I am careful with the details that decide whether a month closes cleanly, and I document what I did so the next person can follow it.'
    ],
    marketing: [
      'I run marketing work from the brief to the number: what we publish, who it reaches, and what it actually brought in.',
      'I care about the part of marketing that can be measured, and I build the habit of checking the number before calling something a win.',
      'I write, publish, and then read the report afterwards, because the second part is where most of the learning is.'
    ],
    sales: [
      'I work the full cycle, from first contact to closed deal, and I keep a clean pipeline I can explain to anyone.',
      'I build relationships that last past the first invoice, and I track every deal so nothing quietly dies in the follow-up.',
      'I would rather have an honest conversation early than a hopeful one that drags for months.'
    ],
    hr: [
      'I handle the people side of the business with discretion: hiring, onboarding, records, and the questions employees are afraid to ask.',
      'I keep recruiting organised and humane, from the first screening call to the first week on the job.',
      'I think the candidate experience is part of the product, and I treat it that way.'
    ],
    support: [
      'I handle customer conversations with patience and precision, and I write things down so the same problem does not come back twice.',
      'I take ownership of a customer issue until it is actually closed, not just until the ticket is marked resolved.',
      'I would rather spend ten extra minutes understanding the real problem than send a fast reply that misses it.'
    ],
    ops: [
      'I keep operations moving: the schedule, the suppliers, the exceptions, and the small fixes that stop the big failures.',
      'I look for the bottleneck before it becomes a crisis, and I write down the process so the next person does not have to guess.',
      'I am comfortable being the person who notices that something is off before the report says so.'
    ],
    generic: [
      'I do the unglamorous parts of the work properly, and I make the result easy for the next person to use.',
      'I am at my best in a role where the work is concrete, the feedback is direct, and the results can be measured.',
      'I learn fast, I ask when I do not know, and I do not hand over work I would not sign my name to.'
    ]
  };

  const FIRST90 = {
    data: [
      'get the reporting you already have into a state I trust, then build the two or three views the team asks for most often',
      'read the existing definitions and queries before writing anything new, then fix the one report everyone complains about',
      'sit with the people who use the numbers, find where the current dashboard misleads them, and correct that first'
    ],
    ai: [
      'understand the data you already have, then take one model from a rough experiment to something the team can rely on',
      'audit how the current model is evaluated, because a metric that flatters the model is worse than no metric',
      'start with the simplest baseline that beats guessing, and only then add complexity'
    ],
    software: [
      'read the codebase properly, ship a small fix in the first couple of weeks, then take on a feature end to end',
      'get the test and deploy path working for me before touching features, then move in small steps',
      'find the part of the system that everyone avoids, learn it, and make it less scary for the team'
    ],
    finance: [
      'learn the chart of accounts and the closing routine, then take a recurring report off someone else\u2019s desk',
      'reconcile the last closed month myself, so I know where the numbers come from before I report on them',
      'map the current closing steps and remove the one that exists only because nobody questioned it'
    ],
    marketing: [
      'audit what is already running, find where the spend is not earning, and fix that first',
      'look at the last three months of numbers before proposing anything new',
      'take one channel end to end and make it measurable, rather than touching five at once'
    ],
    generic: [
      'learn how the team works, take the recurring work off someone\u2019s desk, and then improve how it is done',
      'find the one process everyone complains about and quietly fix it',
      'understand what is measured and why, before adding anything to it'
    ]
  };

  const OPENER = {
    formal: [
      'I am writing to apply for the {role} position at {company}.',
      'Please accept this application for the {role} role at {company}.',
      'I would like to put my name forward for the {role} position at {company}.'
    ],
    confident: [
      'I would like to apply for the {role} role at {company}, and I think the fit is a strong one.',
      'The {role} opening at {company} is close to the work I have been doing, and I would like to apply for it.',
      'I am applying for the {role} position at {company}, and I will keep this short because the fit should be clear from the work below.'
    ],
    warm: [
      'I saw the {role} opening at {company} and wanted to write to you directly about it.',
      'When I saw that {company} was hiring a {role}, I stopped scrolling and started writing.',
      'The {role} opening at {company} caught my attention straight away, so I wanted to introduce myself properly.'
    ]
  };

  const SOURCE_LINE = [
    'I found the posting on {source}.',
    'I came across the role on {source}.',
    'The listing came up on {source}.'
  ];

  const MATCH_LINE = [
    'The role asks for {list}, and that is where most of my recent work sits.',
    '{list} are the tools I use day to day, and the posting names all three.',
    'Your listing puts {list} at the centre, which is the work I have been doing most recently.',
    'The posting leans on {list}, and those are the parts of the work I am strongest in.'
  ];

  const PRACTICE_LINE = [
    'I have built those things on real projects of my own, with the numbers and the tests to show for it, not just read about them.',
    'Every one of those I have had to do myself, on real datasets, including the parts that did not work the first time.',
    'I have done that work myself, end to end, and I can walk you through any of it line by line.'
  ];

  const BULLET_INTRO = [
    'A couple of things from my work that are closest to what you need:',
    'Two pieces of my own work that map onto this role:',
    'The closest examples I have, from my own projects:',
    'Two things I have actually shipped that sit close to this posting:'
  ];

  const VALUE = {
    formal: [
      'I would welcome the chance to discuss how my experience fits what you are building.',
      'I would be glad to talk through any part of this in an interview.',
      'I would welcome a conversation about where I could be most useful to the team.'
    ],
    confident: [
      'I am confident I can add value here quickly, and I would welcome the chance to show you how.',
      'I think I can be useful from the first month, and I would be glad to prove that in an interview.',
      'Give me the problem and I will come back with something you can use, not a slide about it.'
    ],
    warm: [
      'I would genuinely like to be part of this, and I would be glad to talk it through.',
      'I would enjoy working on this, and I would be happy to answer anything before you decide.',
      'I would love the chance to talk about it, even briefly.'
    ]
  };

  const THANKS = [
    'Thank you for your time and consideration.',
    'Thank you for reading; I am happy to send anything else that helps.',
    'Thanks for your time, and I would be glad to answer any questions.'
  ];

  /* ------------------------------ أدوات نصية ------------------------------ */

  function norm(s) {
    return (s || '').toLowerCase()
      .replace(/[\u064B-\u0652\u0670\u0640]/g, '')   // تشكيل وتطويل
      .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
      .replace(/\s+/g, ' ');
  }

  function words(text) {
    return norm(text).split(/[^a-z0-9\u0600-\u06FF+#./-]+/).filter(Boolean);
  }

  function titleCase(s) {
    return (s || '').replace(/\w\S*/g, function (t) { return t.charAt(0).toUpperCase() + t.slice(1); });
  }

  function listJoin(items) {
    const a = items.filter(Boolean);
    if (a.length <= 1) return a.join('');
    if (a.length === 2) return a[0] + ' and ' + a[1];
    return a.slice(0, -1).join(', ') + ', and ' + a[a.length - 1];
  }

  function hash(s) {
    let h = 0;
    for (let i = 0; i < s.length; i++) { h = (h * 31 + s.charCodeAt(i)) | 0; }
    return Math.abs(h);
  }

  function pick(arr, seed) { return arr[seed % arr.length]; }

  /* ---------- تحويل الحقول العربية لصيغة تنفع في خطاب إنجليزي ---------- */

  const AR_RE = /[\u0600-\u06FF]/;
  function isArabic(s) { return AR_RE.test(s || ''); }

  function enDigits(s) {
    return String(s || '').replace(/[\u0660-\u0669]/g, function (d) {
      return String(d.charCodeAt(0) - 0x0660);
    }).replace(/[\u06F0-\u06F9]/g, function (d) {
      return String(d.charCodeAt(0) - 0x06F0);
    });
  }

  function enYears(v) {
    if (!v) return '';
    if (!isArabic(v)) return v;
    const s = enDigits(v);
    const num = (s.match(/\d+/) || [])[0];
    if (num) return num + ' years';
    if (/سنتين|سنتان/.test(v)) return '2 years';
    if (/ثلاث|تلات|٣/.test(v)) return '3 years';
    if (/أربع|اربع/.test(v)) return '4 years';
    if (/خمس/.test(v)) return '5 years';
    if (/سنة|سنه/.test(v)) return '1 year';
    return '';
  }

  function enAvailability(v) {
    if (!v) return 'immediately';
    if (!isArabic(v)) return v;
    const s = enDigits(v);
    if (/فور/.test(v)) return 'immediately';
    const num = (s.match(/\d+/) || [])[0];
    if (/أسبوع|اسبوع/.test(v)) return num ? 'in ' + num + ' weeks' : 'in one week';
    if (/شهر/.test(v)) return num ? 'in ' + num + ' months' : 'in one month';
    if (/يوم/.test(v)) return num ? 'in ' + num + ' days' : 'in a few days';
    return 'as soon as possible';
  }

  /* ------------------------------ التحليل ------------------------------ */

  function detectFamily(text) {
    for (const f of FAMILIES) if (f.match.test(text)) return f.id;
    return 'generic';
  }

  function extractSkills(text) {
    const n = norm(text);
    const found = [];
    for (const [name, aliases] of SKILLS) {
      for (const a of aliases) {
        if (n.indexOf(norm(a)) !== -1) { found.push(name); break; }
      }
    }
    return found;
  }

  function extractKeywords(text, limit) {
    const counts = Object.create(null);
    const tokens = words(text);
    for (let i = 0; i < tokens.length; i++) {
      const w = tokens[i];
      if (w.length < 3 || STOP.has(w) || /^\d+$/.test(w)) continue;
      counts[w] = (counts[w] || 0) + 1;
    }
    return Object.keys(counts)
      .sort(function (a, b) { return counts[b] - counts[a] || b.length - a.length; })
      .slice(0, limit || 18);
  }

  function extractRequirements(jd) {
    const lines = (jd || '').split(/\n+/).map(function (l) { return l.replace(/^[\s•\-*·\u2022]+/, '').trim(); })
      .filter(function (l) { return l.length > 18 && l.length < 260; });
    const scored = lines.map(function (l) {
      const n = norm(l);
      let s = 0;
      if (/(experience|خبره|خبرة|سنوات|years)/.test(n)) s += 3;
      if (/(proficien|knowledge|familiar|understanding|ملم|معرفه|معرفة)/.test(n)) s += 2;
      if (/(responsib|duties|مهام|مسؤوليات)/.test(n)) s += 1;
      if (/(degree|bachelor|بكالوريوس|شهاده|شهادة)/.test(n)) s += 1;
      return { l: l, s: s };
    }).filter(function (x) { return x.s > 0; }).sort(function (a, b) { return b.s - a.s; });
    return scored.slice(0, 6).map(function (x) { return x.l; });
  }

  function analyze(profile, job) {
    const jd = [job.role, job.company, job.jd].join('\n');
    const cv = [profile.cv, (profile.skills || []).join(' '), profile.strengths, profile.title].join('\n');
    const jdSkills = extractSkills(jd);
    const cvSkills = extractSkills(cv);
    const cvSet = new Set(cvSkills.map(function (s) { return s.toLowerCase(); }));

    const matched = jdSkills.filter(function (s) { return cvSet.has(s.toLowerCase()); });
    const missing = jdSkills.filter(function (s) { return !cvSet.has(s.toLowerCase()); });

    // تطابق الكلمات المفتاحية
    const jdKeys = extractKeywords(jd, 40);
    const cvNorm = norm(cv);
    const keyHits = jdKeys.filter(function (k) { return cvNorm.indexOf(k) !== -1; });

    const skillScore = jdSkills.length ? (matched.length / jdSkills.length) : 0;
    const keyScore = jdKeys.length ? (keyHits.length / jdKeys.length) : 0;
    let score = Math.round((skillScore * 0.68 + keyScore * 0.32) * 100);
    if (jdSkills.length === 0 && keyHits.length) score = Math.round(keyScore * 70);
    if (!profile.cv) score = Math.min(score, 35);
    score = Math.max(0, Math.min(96, score));

    return {
      score: score,
      family: detectFamily([job.role, job.jd].join(' ')),
      matched: matched,
      missing: missing,
      keys: keyHits.slice(0, 12),
      requirements: extractRequirements(job.jd)
    };
  }

  /* أقوى سطور السيرة المرتبطة بالإعلان */
  const SKIP_SECTION = /^(skills|technical skills|core skills|tools|education|languages|certificates|certifications|courses|interests|references|المهارات|مهارات|التعليم|اللغات|الشهادات|الدورات|الاهتمامات)\s*:?\s*$/i;
  const ANY_SECTION = /^(summary|profile|objective|about me|experience|work experience|professional experience|projects|personal projects|volunteering|skills|technical skills|core skills|tools|education|languages|certificates|certifications|courses|interests|references|الملخص|نبذة|الهدف|الخبرات|الخبرة|المشاريع|المهارات|مهارات|التعليم|اللغات|الشهادات|الدورات)\s*:?\s*$/i;

  function logicalLines(cv) {
    // السيرة من PDF بتتكسر على أسطر؛ بنلزق السطر الناقص باللي بعده
    const raw = (cv || '').split(/\n/);
    const out = [];
    let buf = '';
    const flush = function () { if (buf) { out.push(buf); buf = ''; } };
    for (let i = 0; i < raw.length; i++) {
      const lineRaw = raw[i].replace(/\s+/g, ' ').trim();
      if (!lineRaw) { flush(); continue; }
      if (/^[\u2022\-*\u00b7]/.test(lineRaw)) flush();          // بداية نقطة جديدة
      if (ANY_SECTION.test(lineRaw) && lineRaw.length < 60) { flush(); out.push(lineRaw); continue; }
      buf = buf ? buf + ' ' + lineRaw : lineRaw;
      if (/[.!؟:;)]$/.test(lineRaw) || buf.length > 300) flush();
    }
    flush();
    return out;
  }

  const DANGLING = /\b(in|with|and|of|to|for|the|a|an|on|by|at|from|as|that|which|is|are|was|were)\s*$/i;

  function pickHighlights(profile, analysis, seed) {
    const raw = logicalLines(profile.cv);
    let section = '';
    const lines = [];
    raw.forEach(function (line) {
      const t = line.replace(/^[\s•\-*·\u2022]+/, '').replace(/\s+/g, ' ').trim();
      if (!t) return;
      if (t.length < 45 && ANY_SECTION.test(t)) { section = t.toLowerCase(); return; }
      if (SKIP_SECTION.test(section)) return;                       // سكشن مهارات/تعليم/لغات
      if (t.length < 35 || t.length > 230) return;
      const commas = (t.match(/,/g) || []).length;
      if (commas >= 4) return;                                       // سطر قايمة مش إنجاز
      const strong = /\d/.test(t) ||
        /\b(built|designed|reduced|improved|automated|delivered|created|led|increased|saved|launched|wrote|developed|managed|analyzed|analysed|maintained|migrated|optimized|optimised|implemented|deployed|trained|presented|forecast|cleaned|published|owned|ran|cut|raised)\b/i.test(t) ||
        /(بنيت|طورت|خفضت|حسنت|انجز|أنجز|أتمتت|أدرت|ادارت|صممت|حللت|رفعت|قللت)/.test(t);
      if (!strong) return;                                           // عنوان مش إنجاز
      if (DANGLING.test(t)) return;                                   // سطر مقطوع
      if (/\s[—–-]\s/.test(t) && !/\b(built|designed|reduced|improved|automated|delivered|created|led|wrote|developed|managed|analyzed|analysed)\b/i.test(t)) return;
      lines.push(t.replace(/\s*(https?:\/\/\S+|github\.com\/\S+|linkedin\.com\/\S+|\S+\.github\.io\/\S+)\s*$/i, '').trim());
    });
    if (!lines.length) return [];

    const targets = analysis.matched.concat(analysis.keys);
    const scored = lines.map(function (l, i) {
      const n = norm(l);
      let s = 0;
      targets.forEach(function (t) { if (n.indexOf(norm(t)) !== -1) s += 3; });
      if (/\d/.test(l)) s += 2;                       // أرقام = إنجاز قابل للقياس
      if (/(built|designed|reduced|improved|automated|delivered|created|led|increased|saved|launched|انجز|طورت|خفضت|حسنت|بنيت)/i.test(l)) s += 2;
      return { l: l, s: s, i: i };
    }).sort(function (a, b) { return b.s - a.s || a.i - b.i; });

    const out = [];
    for (const x of scored) {
      if (out.length >= 2) break;
      if (out.some(function (o) { return norm(o).slice(0, 30) === norm(x.l).slice(0, 30); })) continue;
      if (x.s > 0 || out.length === 0) out.push(x.l);
    }
    return out;
  }

  /* ------------------------------ الصياغة ------------------------------ */

  function buildLetter(profile, job, analysis, opts) {
    opts = opts || {};
    const lang = opts.lang || 'en';
    const tone = profile.tone || 'formal';
    const seed = hash((job.company || '') + (job.role || '') + (opts.variant || 0));
    const fam = analysis.family;
    const company = job.company || 'your company';
    const role = job.role || 'the advertised role';
    const name = profile.nameEn || profile.nameAr || '';
    const seq = (opts.seq || 0);
    const at = function (list, off) { return list[(seq + off) % list.length]; };
    const hooks = HOOKS[fam] || HOOKS.generic;
    const hook = at(hooks, 1);
    const highlights = pickHighlights(profile, analysis, seed);
    const top = analysis.matched.slice(0, 3);
    const strengthLine = isArabic(profile.strengths) ? '' : (profile.strengths || '').trim();
    const openers = OPENER[tone] || OPENER.formal;
    const yrs = enYears(profile.years);
    const start = enAvailability(profile.availability);

    if (lang === 'ar') return letterAr(profile, job, analysis, { tone: tone, company: company, role: role, highlights: highlights, top: top });

    const L = [];
    L.push('Dear ' + (job.hiringManager ? job.hiringManager + ',' : 'Hiring Team,'));
    L.push('');

    // فقرة افتتاحية
    let p1 = at(openers, 0).replace('{role}', role).replace('{company}', company);
    if (job.source && job.source !== 'أخرى') p1 += ' ' + at(SOURCE_LINE, 2).replace('{source}', job.source);
    p1 += ' ' + (strengthLine ? strengthLine.replace(/\.$/, '') + '.' : hook);
    L.push(p1);

    // فقرة التطابق
    if (top.length) {
      L.push(at(MATCH_LINE, 0).replace('{list}', listJoin(top.slice(0, 3))) + ' ' +
        (yrs
          ? 'In my current role as ' + (profile.title || 'a ' + role) + ' (' + yrs + ' of experience), I have had to make those things work in practice, not just talk about them.'
          : at(PRACTICE_LINE, 3)));
    } else {
      L.push('What I can offer is ' + (yrs ? yrs + ' of practical experience' : 'practical experience') +
        ' as ' + (profile.title || 'a practitioner') + ', and the habit of checking my own work before anyone else has to.');
    }

    // سطور من السيرة
    if (highlights.length) {
      L.push(highlights.length === 1
        ? 'One thing from my work that sits closest to this posting:'
        : at(BULLET_INTRO, 1));
      highlights.forEach(function (h) { L.push('- ' + h); });
    }

    // الشركة / أول ٩٠ يوم
    if (job.why && !isArabic(job.why)) {
      L.push('What pulled me toward ' + company + ': ' + job.why.replace(/\.$/, '') + '.');
    }
    L.push('If I joined, my first priority would be to ' + at(FIRST90[fam] || FIRST90.generic, 2) + '.');

    // خاتمة
    L.push(at(VALUE[tone] || VALUE.formal, 1) + (start ? ' I can start ' + start + '.' : ''));
    L.push('');

    const contact = [profile.email, profile.phone].filter(Boolean).join(' · ');
    L.push(at(THANKS, 3));
    L.push('');
    L.push(name);
    if (profile.title) L.push(profile.title);
    if (contact) L.push(contact);
    const links = [profile.portfolio, profile.linkedin, profile.github].filter(Boolean);
    if (links.length) L.push(links.join(' · '));

    return L.join('\n');
  }

  function letterAr(profile, job, analysis, o) {
    const L = [];
    const company = o.company, role = o.role;
    L.push('السادة فريق التوظيف في ' + company + '،');
    L.push('السلام عليكم ورحمة الله،');
    L.push('');
    L.push('أتقدم لكم بطلب التقديم على وظيفة ' + role + '. أنا ' + (profile.title || role) +
      (profile.years ? ' بخبرة ' + profile.years : '') +
      (profile.city ? '، مقيم في ' + profile.city : '') + '.');
    if (o.top.length) {
      L.push('الإعلان بيطلب ' + o.top.slice(0, 3).join(' و') + '، وده بالظبط مجال شغلي اليومي. من أهم اللي عملته:');
    } else {
      L.push('من أهم اللي عملته:');
    }
    o.highlights.forEach(function (h) { L.push('- ' + h); });
    if (job.why) L.push('اللي شدّني للشركة: ' + job.why.replace(/\.$/, '') + '.');
    L.push('لو انضميت، أول حاجة هعملها إني أفهم الشغل الحالي وأظبط الأساسيات، وبعدها أطلّع نتايج ملموسة بسرعة.');
    L.push('أنا متاح للبدء ' + (profile.availability || 'فورًا') + '، وممكن نتواصل في أي وقت.');
    L.push('');
    L.push('شكرًا لوقتكم،');
    L.push(profile.nameAr || profile.nameEn || '');
    if (profile.title) L.push(profile.title);
    const contact = [profile.email, profile.phone].filter(Boolean).join(' · ');
    if (contact) L.push(contact);
    const links = [profile.portfolio, profile.linkedin, profile.github].filter(Boolean);
    if (links.length) L.push(links.join(' · '));
    return L.join('\n');
  }

  function buildMessage(profile, job, analysis, opts) {
    opts = opts || {};
    const seed = (opts.seq || 0) + (opts.variant || 0);
    const role = job.role || 'the role';
    const company = job.company || 'your company';
    const top = analysis.matched.slice(0, 3);
    const variants = [
      'Hi,\n\nI have just applied for the ' + role + ' role at ' + company + '. Short version: ' +
        (profile.years ? profile.years + ' of experience' : 'hands-on experience') +
        (profile.title ? ' as a ' + profile.title : '') +
        (top.length ? ', strongest in ' + listJoin(top) : '') + '.\n\n' +
        'My CV is attached. Happy to send more detail or do a short task if that helps.\n\n' +
        (profile.nameEn || profile.nameAr || '') + (profile.email ? '\n' + profile.email : ''),
      'Hello,\n\nQuick note to go with my application for the ' + role + ' position at ' + company + '.\n\n' +
        'I work mainly with ' + (top.length ? listJoin(top) : (profile.title || 'the same tools you listed')) +
        ', and I am looking for a role where that work actually gets used.\n\n' +
        'CV attached, and I am easy to reach at ' + (profile.email || 'this address') + '.\n\n' +
        (profile.nameEn || profile.nameAr || '')
    ];
    return pick(variants, seed);
  }

  function buildAnswers(profile, job, analysis) {
    const role = job.role || 'الوظيفة';
    const company = job.company || 'الشركة';
    const top = analysis.matched.slice(0, 3).join(' و ');
    return [
      {
        q: 'ليه مهتم بالوظيفة دي؟',
        a: 'لأن الإعلان بيطلب ' + (top || 'نفس مجالي') + '، وده اللي بشتغل فيه فعليًا. ' +
          (profile.years ? 'عندي ' + profile.years + ' خبرة ' : '') +
          'في ' + (profile.title || 'المجال') + '، وشايف إن ' + company + ' مكان أقدر أطلّع فيه نتيجة ملموسة بسرعة مش مجرد وظيفة.'
      },
      {
        q: 'توقعاتك المالية؟',
        a: (profile.salary ? profile.salary + ' — قابل للنقاش حسب المهام والمزايا.' : 'مفتوح للنقاش حسب المهام والمزايا، وعندي مرونة لو الحزمة كويسة.')
      },
      {
        q: 'إمتى تقدر تبدأ؟',
        a: (profile.availability || 'فورًا') + '.'
      },
      {
        q: 'ليه سايب شغلك الحالي / ليه بتدوّر؟',
        a: 'بدوّر على دور أقرب للتخصص اللي اشتغلت فيه فعليًا، وفيه مساحة أكبر للنمو. مش بادور على أي شغل — بادور على الشغل ده.'
      },
      {
        q: 'أقوى حاجة بتقدمها للفريق؟',
        a: (top ? 'إني بشتغل على ' + top + ' من غير ما أحتاج متابعة يومية، وبسلّم شغل جاهز مش مسودة محتاجة مراجعة.' : 'إني بسلّم شغل جاهز مش مسودة محتاجة مراجعة.')
      },
      {
        q: 'محتاج sponsorship / تصريح عمل؟ (لو الشركة برّه مصر)',
        a: 'أنا مقيم في ' + (profile.country || 'مصر') + ' ومحتاج sponsorship للعمل برّه بلدي. جاهز للانتقال لو الشركة بتوفر التصريح.'
      }
    ];
  }

  function buildFollowUp(profile, app, opts) {
    opts = opts || {};
    const role = app.role || 'the role';
    const company = app.company || 'your team';
    const date = app.appliedAt ? fmtDate(app.appliedAt) : 'recently';
    const seed = hash((app.id || '') + (opts.variant || 0));
    const variants = [
      'Subject: Following up on my ' + role + ' application\n\n' +
        'Dear ' + company + ' hiring team,\n\n' +
        'I applied for the ' + role + ' position on ' + date + ' and wanted to follow up briefly.\n\n' +
        'I am still very interested, and I would be glad to send anything else that helps your decision, a short task, references, or more detail on the work I mentioned.\n\n' +
        'Thank you for your time.\n\n' + (profile.nameEn || profile.nameAr || '') + (profile.email ? '\n' + profile.email : ''),
      'Subject: ' + role + ' application — quick check-in\n\n' +
        'Hello,\n\n' +
        'A short note about my application for the ' + role + ' role, sent on ' + date + '. Is the position still open, and is there anything you need from me to move it forward?\n\n' +
        'Either way, thank you for considering it.\n\n' + (profile.nameEn || profile.nameAr || '')
    ];
    return pick(variants, seed);
  }

  function fmtDate(iso) {
    try {
      const d = new Date(iso + 'T00:00:00');
      return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    } catch (e) { return iso; }
  }

  global.Forsa = {
    analyze: analyze,
    buildLetter: buildLetter,
    buildMessage: buildMessage,
    buildAnswers: buildAnswers,
    buildFollowUp: buildFollowUp,
    pickHighlights: pickHighlights,
    extractSkills: extractSkills,
    isArabic: isArabic,
    enYears: enYears,
    enAvailability: enAvailability,
    titleCase: titleCase,
    fmtDate: fmtDate,
    SKILLS: SKILLS
  };
})(window);
