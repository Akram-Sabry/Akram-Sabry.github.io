/* Site assistant for akram-sabry.github.io
 * Static, no server, no API, no tracking. Reads kb.json once, matches the
 * visitor's question against the site's own pages and FAQ text, and sends
 * every path to WhatsApp or email with the topic prefilled.
 */
(function () {
  'use strict';
  if (window.__siteAssistantLoaded) return;
  window.__siteAssistantLoaded = true;

  var scriptEl = document.currentScript;
  var ASSET_BASE = scriptEl && scriptEl.src ? scriptEl.src.replace(/assistant\.js.*$/, '') : '/assets/assistant/';
  var KB_URL = ASSET_BASE + 'kb.json';

  var PHONE_DISPLAY = '+20 115 578 0461';
  var WA_NUMBER = '201155780461';
  var EMAIL = 'akramsabry257@gmail.com';

  var T = {
    ar: {
      launcher: 'مساعد الموقع',
      title: 'مساعد الموقع',
      subtitle: 'إجابات من صفحات م. أكرم صبري',
      close: 'إغلاق',
      teaser: 'أقدر أساعدك إزاي؟',
      greeting: 'أهلًا بيك. أنا مساعد الموقع. أوصلك بسرعة للصفحة اللي فيها إجابتك، أو بالمهندس أكرم على واتساب.',
      question: 'إيه اللي بتدور عليه؟',
      placeholder: 'اكتب سؤالك…',
      send: 'إرسال',
      openPage: 'افتح الصفحة',
      openInArabic: 'متاحة بالعربي',
      fromPage: 'من صفحة: ',
      found: 'لقيت إجابة قريبة من سؤالك:',
      notFound: 'مفيش عندي إجابة جاهزة للسؤال ده في صفحات الموقع. أحسن حاجة تسأل المهندس أكرم مباشرة، وتقدر تكتب تفاصيل سؤالك في الرسالة.',
      ctaTitle: 'تحب تكمل مع المهندس أكرم؟',
      whatsapp: 'كلّم المهندس أكرم على واتساب',
      email: 'أو ابعت إيميل',
      restart: 'ابدأ من الأول',
      arabicOnly: 'مفيش صفحة إنجليزي للسؤال ده، والصفحة اللي عندي عربي:',
      loading: 'بيدوّر…',
      waIntro: 'السلام عليكم يا بشمهندس أكرم، جاي من الموقع. الموضوع: ',
      waIntroPlain: 'السلام عليكم يا بشمهندس أكرم، جاي من الموقع وعندي سؤال.',
      mailSubject: 'سؤال من الموقع: ',
      mailGeneric: 'سؤال من الموقع',
      topics: {
        consult: 'استشارة لمنشأتي',
        train: 'تدريب أو كورس',
        cert: 'شهادة أو تصدير',
        std: 'سؤال عن نظام أو معيار',
        verify: 'تحقق من شهادة'
      },
      flows: {
        consult: {
          say: 'المهندس أكرم بيشتغل مع المصانع والمطاعم والمخازن على تأهيل الأنظمة والاستعداد للتفتيش. اختار اللي أقرب لحالتك:',
          options: [
            ['القائمة البيضاء (NFSA)', 'p:nfsa-whitelist-guide.html'],
            ['الاستعداد لتفتيش NFSA', 'p:nfsa-inspection-readiness.html'],
            ['ISO 22000 / FSSC / BRCGS', 'p:iso-22000-vs-fssc-22000-vs-brcgs.html'],
            ['HACCP لمصنع صغير', 'p:haccp-small-factory.html'],
            ['مراجعة نظام أو تفتيش داخلي', 'p:internal-inspection-checklist.html'],
            ['الخدمات وسابقة الأعمال', 'p:services.html']
          ]
        },
        train: {
          say: 'التدريب على مستويين: كورسات لمصانع وشركات، وكورسات فردية أونلاين. إيه اللي يهمك؟',
          options: [
            ['الكورسات الأونلاين', 'p:courses/online.html'],
            ['كورس HACCP', 'p:courses/haccp.html'],
            ['كورس ISO 22000', 'p:courses/iso-22000.html'],
            ['المراجع الداخلي ISO 19011', 'p:courses/iso-19011-internal-auditor.html'],
            ['كورس PRPs', 'p:courses/prps.html'],
            ['كل الكورسات والمواعيد', 'p:courses/index.html']
          ]
        },
        cert: {
          say: 'أسئلة الشهادات والتصدير بتختلف حسب المنشأة والسوق. دي الصفحات اللي عندي، ولو سؤالك مش هنا ابعتلي وأنا أوصلك بالمهندس أكرم:',
          options: [
            ['أنواع شهادات سلامة الغذاء', 'p:food-safety-certificates.html'],
            ['الاستعداد لتدقيق BRCGS', 'p:brcgs-readiness.html'],
            ['الفرق بين المعايير', 'p:iso-22000-vs-fssc-22000-vs-brcgs.html'],
            ['التصدير وشهادة الصلاحية', 'e:m:11'],
            ['شهادة الحلال', 'e:m:13'],
            ['التحقق من جهة الشهادة', 'e:m:14']
          ]
        },
        std: {
          say: 'اكتب اسم النظام أو سؤالك وأنا أدوّر في صفحات الموقع. أو اختار من دول:',
          options: [
            ['HACCP', 'p:what-is-haccp.html'],
            ['ISO 22000', 'p:iso-22000.html'],
            ['NFSA', 'p:nfsa-inspection-readiness.html'],
            ['PRPs', 'p:prps.html'],
            ['أدلة المعايير التفاعلية', 'p:standards/index.html'],
            ['أدوات الجودة المجانية', 'p:tools.html']
          ]
        }
      }
    },
    en: {
      launcher: 'Site assistant',
      title: 'Site assistant',
      subtitle: 'Answers from Eng. Akram Sabry\u2019s pages',
      close: 'Close',
      teaser: 'How can I help?',
      greeting: 'Hi. I\u2019m the site assistant. I can take you straight to the page that answers your question, or pass you to Eng. Akram on WhatsApp.',
      question: 'What are you looking for?',
      placeholder: 'Type your question…',
      send: 'Send',
      openPage: 'Open the page',
      openInArabic: 'available in Arabic',
      fromPage: 'From the page: ',
      found: 'I found the closest answer to your question:',
      notFound: 'I don\u2019t have a ready answer to that in the site pages. The best next step is to ask Eng. Akram directly; you can add the details in the message.',
      ctaTitle: 'Want to take it to Eng. Akram?',
      whatsapp: 'Talk to Eng. Akram on WhatsApp',
      email: 'Or send an email',
      restart: 'Start again',
      arabicOnly: 'There is no English page for this yet. The Arabic page says:',
      loading: 'Looking…',
      waIntro: 'Hello Eng. Akram, I came from your website. Topic: ',
      waIntroPlain: 'Hello Eng. Akram, I came from your website and I have a question.',
      mailSubject: 'Question from the website: ',
      mailGeneric: 'Question from the site',
      topics: {
        consult: 'Consulting for my facility',
        train: 'Training or a course',
        cert: 'Certification or export',
        std: 'A question about a standard',
        verify: 'Verify a certificate'
      },
      flows: {
        consult: {
          say: 'Eng. Akram works with factories, restaurants and warehouses on system readiness and inspection preparation. Pick what is closest to your case:',
          options: [
            ['NFSA white list', 'p:nfsa-whitelist-guide.html'],
            ['NFSA inspection readiness', 'p:nfsa-inspection-readiness.html'],
            ['ISO 22000, FSSC and BRCGS', 'p:iso-22000-vs-fssc-22000-vs-brcgs.html'],
            ['HACCP for a small factory', 'p:haccp-small-factory.html'],
            ['System review or internal audit', 'p:internal-inspection-checklist.html'],
            ['Services and portfolio', 'p:services.html']
          ]
        },
        train: {
          say: 'Training runs on two levels: courses for factories and companies, and individual online courses. What do you need?',
          options: [
            ['Online courses', 'p:courses/online.html'],
            ['HACCP course', 'p:courses/haccp.html'],
            ['ISO 22000 course', 'p:courses/iso-22000.html'],
            ['ISO 19011 internal auditor', 'p:courses/iso-19011-internal-auditor.html'],
            ['PRPs course', 'p:courses/prps.html'],
            ['All courses and dates', 'p:courses/index.html']
          ]
        },
        cert: {
          say: 'Certification and export questions depend on the facility and the market. These are the pages I have, and if your question is not here I can pass it to Eng. Akram:',
          options: [
            ['Types of food safety certificates', 'p:food-safety-certificates.html'],
            ['BRCGS audit readiness', 'p:brcgs-readiness.html'],
            ['Difference between the standards', 'p:iso-22000-vs-fssc-22000-vs-brcgs.html'],
            ['Export and health certificate', 'e:m:11'],
            ['Halal certificate', 'e:m:13'],
            ['Checking a certification body', 'e:m:14']
          ]
        },
        std: {
          say: 'Type the name of the system or your question and I will search the site pages. Or pick one of these:',
          options: [
            ['HACCP', 'p:what-is-haccp.html'],
            ['ISO 22000', 'p:iso-22000.html'],
            ['NFSA', 'p:nfsa-inspection-readiness.html'],
            ['PRPs', 'p:prps.html'],
            ['Interactive standards guides', 'p:standards/index.html'],
            ['Free quality tools', 'p:tools.html']
          ]
        }
      }
    }
  };

  var CSS = ''
    + '.sa-btn{position:fixed;inset-inline-end:20px;inset-block-end:calc(20px + var(--sa-lift,0px));z-index:2147483000;display:inline-flex;align-items:center;gap:9px;'
    + 'padding:12px 18px;border-radius:999px;border:1px solid rgba(201,154,69,.55);background:#0b0f11;color:#f4f1ea;'
    + 'font:600 14px/1 "IBM Plex Sans Arabic",system-ui,-apple-system,"Segoe UI",sans-serif;cursor:pointer;'
    + 'box-shadow:0 14px 34px rgba(0,0,0,.45)}'
    + '.sa-btn:hover{border-color:#c99a45;background:#11171a}'
    + '.sa-btn svg{width:18px;height:18px;flex:0 0 auto}'
    + '.sa-btn .sa-dot{width:8px;height:8px;border-radius:50%;background:#c99a45;flex:0 0 auto}'
    + '.sa-panel{position:fixed;inset-inline-end:20px;inset-block-end:calc(84px + var(--sa-lift,0px));z-index:2147483001;width:370px;max-width:calc(100vw - 24px);'
    + 'max-height:min(640px,calc(100vh - 120px));display:none;flex-direction:column;overflow:hidden;border-radius:18px;'
    + 'background:#0b0f11;border:1px solid rgba(244,241,234,.16);box-shadow:0 30px 70px rgba(0,0,0,.62);'
    + 'font:400 14.5px/1.65 "IBM Plex Sans Arabic",system-ui,-apple-system,"Segoe UI",sans-serif;color:#f4f1ea}'
    + '.sa-panel.sa-open{display:flex}'
    + '.sa-head{display:flex;align-items:center;gap:10px;padding:14px 16px;border-bottom:1px solid rgba(244,241,234,.12);background:#0e1417}'
    + '.sa-head .sa-t{font-weight:700;font-size:14.5px;line-height:1.3}'
    + '.sa-head .sa-s{font-size:11.5px;color:#b6b0a5;line-height:1.3}'
    + '.sa-x{margin-inline-start:auto;all:unset;cursor:pointer;width:30px;height:30px;border-radius:50%;border:1px solid rgba(244,241,234,.22);'
    + 'display:grid;place-items:center;color:#f4f1ea;font-size:16px;line-height:1}'
    + '.sa-x:hover{border-color:rgba(244,241,234,.5)}'
    + '.sa-body{padding:14px 14px 4px;overflow-y:auto;display:flex;flex-direction:column;gap:10px;flex:1 1 auto;overscroll-behavior:contain}'
    + '.sa-msg{max-width:92%;padding:11px 13px;border-radius:14px;background:#12181b;border:1px solid rgba(244,241,234,.1);'
    + 'white-space:pre-wrap;word-wrap:break-word}'
    + '.sa-msg.sa-me{align-self:flex-end;background:rgba(201,154,69,.16);border-color:rgba(201,154,69,.38);color:#f8f2e6}'
    + '.sa-msg.sa-sys{background:none;border:0;color:#b6b0a5;font-size:12.5px;padding:2px 4px}'
    + '.sa-chips{display:flex;flex-wrap:wrap;gap:8px;margin:2px 0 8px}'
    + '.sa-chip{all:unset;cursor:pointer;padding:8px 13px;border-radius:999px;border:1px solid rgba(244,241,234,.28);'
    + 'font-size:13px;line-height:1.4;color:#f4f1ea;background:rgba(244,241,234,.03)}'
    + '.sa-chip:hover,.sa-chip:focus-visible{border-color:#c99a45;color:#e8c48a}'
    + '.sa-link{display:inline-flex;align-items:center;gap:7px;margin:2px 0 4px;padding:9px 14px;border-radius:10px;'
    + 'background:#c99a45;color:#0b0f11;font-weight:700;font-size:13.5px;text-decoration:none;align-self:flex-start}'
    + '.sa-link:hover{background:#d9ab5a}'
    + '.sa-link .sa-ar{font-weight:400;opacity:.75}'
    + '.sa-wa{display:flex;align-items:center;justify-content:center;gap:8px;margin:2px 0;padding:11px 14px;border-radius:10px;'
    + 'background:#1f9d55;color:#fff;font-weight:700;font-size:13.5px;text-decoration:none}'
    + '.sa-wa:hover{background:#23b061}'
    + '.sa-mail{display:block;text-align:center;margin:0 0 6px;padding:9px 12px;border-radius:10px;border:1px solid rgba(244,241,234,.28);'
    + 'color:#f4f1ea;font-size:13px;text-decoration:none}'
    + '.sa-mail:hover{border-color:rgba(244,241,234,.55)}'
    + '.sa-foot{display:flex;gap:8px;padding:11px 12px;border-top:1px solid rgba(244,241,234,.12);background:#0e1417}'
    + '.sa-in{flex:1 1 auto;min-width:0;padding:10px 12px;border-radius:10px;border:1px solid rgba(244,241,234,.22);'
    + 'background:#0b0f11;color:#f4f1ea;font:inherit;font-size:13.5px}'
    + '.sa-in:focus{outline:none;border-color:#c99a45}'
    + '.sa-send{all:unset;cursor:pointer;padding:10px 14px;border-radius:10px;background:rgba(201,154,69,.2);'
    + 'border:1px solid rgba(201,154,69,.55);color:#e8c48a;font-weight:700;font-size:13px}'
    + '.sa-send:hover{background:rgba(201,154,69,.3)}'
    + '.sa-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}'
    + '.sa-btn.sa-hide{display:none}'
    + '.sa-teaser{position:fixed;inset-inline-end:20px;inset-block-end:calc(84px + var(--sa-lift,0px));z-index:2147482999;display:none;align-items:flex-start;gap:6px;'
    + 'max-width:min(250px,calc(100vw - 40px));padding:10px 8px 10px 12px;border-radius:14px 14px 3px 14px;background:#0e1417;'
    + 'border:1px solid rgba(201,154,69,.55);box-shadow:0 18px 40px rgba(0,0,0,.5);color:#f4f1ea;'
    + 'font:600 13.5px/1.45 "IBM Plex Sans Arabic",system-ui,-apple-system,"Segoe UI",sans-serif}'
    + '.sa-teaser.sa-show{display:flex}'
    + '.sa-teaser .sa-tx{all:unset;cursor:pointer;flex:1 1 auto;padding:2px}'
    + '.sa-teaser .sa-tx:hover,.sa-teaser .sa-tx:focus-visible{color:#e8c48a}'
    + '.sa-teaser .sa-close{all:unset;cursor:pointer;width:22px;height:22px;flex:0 0 auto;border-radius:50%;display:grid;place-items:center;'
    + 'color:#8f8a80;font-size:15px;line-height:1}'
    + '.sa-teaser .sa-close:hover,.sa-teaser .sa-close:focus-visible{color:#f4f1ea}'
    + '@media (max-width:560px){'
    + '.sa-panel{inset-inline:0;inset-block-start:auto;inset-block-end:var(--sa-lift,0px);width:auto;max-width:none;height:88vh;max-height:88vh;'
    + 'border-radius:18px 18px 0 0;border-bottom:0;border-inline:0}'
    + '.sa-btn{inset-inline-end:14px;inset-block-end:calc(14px + var(--sa-lift,0px));padding:0;width:52px;height:52px;justify-content:center}'
    + '.sa-btn span{display:none}'
    + '.sa-teaser{inset-inline-end:14px;inset-block-end:calc(14px + var(--sa-lift,0px));max-width:min(240px,calc(100vw - 28px));border-radius:999px;padding:10px 10px 10px 16px;align-items:center}'
    + '}'
    + '@media (prefers-reduced-motion:no-preference){'
    + '.sa-panel.sa-open{animation:saIn .16s ease-out}'
    + '.sa-teaser.sa-show{animation:saIn .18s ease-out}'
    + '@keyframes saIn{from{transform:translateY(6px)}to{transform:none}}'
    + '}';

  var STOPS = {
    ar: ['من', 'في', 'على', 'عن', 'ايه', 'إيه', 'هو', 'هي', 'ما', 'هل', 'ازاي', 'إزاي', 'كيف', 'ليه', 'ممكن', 'عايز', 'عاوز', 'اريد', 'أريد', 'انا', 'أنا', 'مع', 'او', 'أو', 'و', 'الى', 'إلى', 'ده', 'دي', 'اللي', 'لو', 'كان', 'بس', 'كام', 'قد', 'اكون', 'أكون', 'عندي', 'عندك', 'محتاج', 'محتاجة', 'فيه', 'هنا', 'دا',
      'اعرف', 'أعرف', 'بتاع', 'بتاعة', 'حاجة', 'حاجه', 'الحاجة', 'كده', 'يعني', 'عشان', 'علشان', 'اكتر', 'أكتر', 'اقل', 'أقل', 'فين', 'امتى', 'إمتى', 'نفس', 'كمان', 'برضو', 'بقي', 'بس', 'دلوقتي', 'ممكن', 'قولي', 'قولى', 'عايزة'],
    en: ['the', 'a', 'an', 'to', 'of', 'for', 'is', 'are', 'do', 'does', 'i', 'my', 'in', 'on', 'and', 'or', 'what', 'how', 'can', 'you', 'me', 'with', 'about', 'it', 'that', 'this', 'be', 'need', 'want', 'have', 'has']
  };

  // Words that should match each other. The first item is the canonical token.
  var SYN = [
    ['iso', 'ايزو', 'أيزو', '22000'],
    ['haccp', 'هاسب', 'haccap'],
    ['cost', 'سعر', 'تكلفة', 'تكلفه', 'رسوم', 'فلوس', 'مصاريف', 'price', 'cost', 'fee'],
    ['cert', 'شهاده', 'شهادة', 'شهادات', 'certificate', 'certification'],
    ['training', 'كورس', 'كورسات', 'دورة', 'دورات', 'تدريب', 'course', 'courses', 'training'],
    ['export', 'تصدير', 'تصدر', 'export', 'exporting'],
    ['halal', 'حلال', 'halal'],
    ['nfsa', 'الهيئة', 'هيئة', 'nfsa'],
    ['trace', 'تتبع', 'استدعاء', 'traceability', 'recall'],
    ['allergen', 'حساسية', 'مسببات', 'allergen', 'allergens'],
    ['clean', 'تنظيف', 'تطهير', 'cleaning', 'sanitising', 'sanitizing'],
    ['verify', 'تحقق', 'verify', 'verification'],
    ['consult', 'استشارة', 'استشارات', 'consulting', 'consultant', 'مستشار']
  ];

  function norm(text) {
    return String(text || '')
      .toLowerCase()
      .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/ؤ/g, 'و')
      .replace(/ئ/g, 'ي')
      .replace(/[^\w\u0600-\u06FF ]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  var SYNMAP = {};
  SYN.forEach(function (group) {
    group.forEach(function (word) {
      SYNMAP[norm(word)] = group[0];
    });
  });

  function stripAffixes(word) {
    // Light Arabic stemming: drop the article and the common one-letter prefixes
    // so "للتصدير" and "بالتصدير" reach the same token as "تصدير".
    if (word.length < 5) return word;
    if (word.indexOf('لل') === 0 || word.indexOf('ال') === 0) return word.slice(2);
    if (word.indexOf('بال') === 0 || word.indexOf('كال') === 0 || word.indexOf('فال') === 0) return word.slice(3);
    if ('وفبلك'.indexOf(word.charAt(0)) !== -1 && word.length > 4) return word.slice(1);
    return word;
  }

  function tokens(text, lang) {
    var stop = STOPS[lang] || [];
    return norm(text).split(' ').filter(function (word) {
      if (!word || word.length < 2) return false;
      if (stop.indexOf(word) !== -1) return false;
      return true;
    }).map(function (word) {
      var stem = stripAffixes(word);
      return SYNMAP[word] || SYNMAP[stem] || stem;
    });
  }

  var state = {
    lang: 'ar',
    open: false,
    kb: null,
    index: null,
    byId: {},
    busy: false
  };

  function pageLang() {
    var htmlLang = (document.documentElement.getAttribute('lang') || '').slice(0, 2).toLowerCase();
    if (htmlLang === 'en' || htmlLang === 'ar') return htmlLang;
    return /^\/en(\/|$)/.test(location.pathname) ? 'en' : 'ar';
  }

  function t() { return T[state.lang]; }

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  function build() {
    var style = document.createElement('style');
    style.textContent = CSS;
    document.head.appendChild(style);

    var btn = el('button', 'sa-btn');
    btn.type = 'button';
    btn.setAttribute('aria-label', t().launcher);
    btn.setAttribute('aria-haspopup', 'dialog');
    btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M20 11.5a7.5 7.5 0 0 1-10.9 6.7L4 19.5l1.4-4.1A7.5 7.5 0 1 1 20 11.5Z" stroke="#c99a45" stroke-width="1.7" stroke-linejoin="round"/><circle cx="9" cy="11.5" r="1" fill="#c99a45"/><circle cx="12.5" cy="11.5" r="1" fill="#c99a45"/><circle cx="16" cy="11.5" r="1" fill="#c99a45"/></svg>';
    btn.appendChild(el('span', null, t().launcher));

    var panel = el('div', 'sa-panel');
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'false');
    panel.setAttribute('aria-label', t().title);

    var head = el('div', 'sa-head');
    var headText = el('div');
    headText.appendChild(el('div', 'sa-t', t().title));
    headText.appendChild(el('div', 'sa-s', t().subtitle));
    var close = el('button', 'sa-x', '×');
    close.type = 'button';
    close.setAttribute('aria-label', t().close);
    head.appendChild(headText);
    head.appendChild(close);

    var body = el('div', 'sa-body');
    body.setAttribute('aria-live', 'polite');
    body.setAttribute('aria-relevant', 'additions');

    var foot = el('form', 'sa-foot');
    var input = el('input', 'sa-in');
    input.type = 'text';
    input.setAttribute('placeholder', t().placeholder);
    input.setAttribute('aria-label', t().placeholder);
    input.setAttribute('autocomplete', 'off');
    var send = el('button', 'sa-send', t().send);
    send.type = 'submit';
    foot.appendChild(input);
    foot.appendChild(send);

    panel.appendChild(head);
    panel.appendChild(body);
    panel.appendChild(foot);

    var teaser = el('div', 'sa-teaser');
    teaser.setAttribute('role', 'group');
    teaser.setAttribute('aria-label', t().teaser);
    var teaserText = el('button', 'sa-tx', t().teaser);
    teaserText.type = 'button';
    var teaserClose = el('button', 'sa-close', '×');
    teaserClose.type = 'button';
    teaserClose.setAttribute('aria-label', t().close);
    teaser.appendChild(teaserText);
    teaser.appendChild(teaserClose);

    document.body.appendChild(btn);
    document.body.appendChild(panel);
    document.body.appendChild(teaser);

    state.nodes = { btn: btn, panel: panel, body: body, input: input, head: head, teaser: teaser };

    teaserText.addEventListener('click', function () {
      hideTeaser();
      openPanel();
    });
    teaserClose.addEventListener('click', function () { hideTeaser(); });

    btn.addEventListener('click', function () {
      if (state.open) closePanel(); else openPanel();
    });
    close.addEventListener('click', closePanel);
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && state.open) closePanel();
    });
    foot.addEventListener('submit', function (event) {
      event.preventDefault();
      var text = input.value.trim();
      if (!text) return;
      input.value = '';
      ask(text);
    });
  }

  var TEASER_KEY = 'sa-teaser-v1';

  function teaserSeen() {
    try { return sessionStorage.getItem(TEASER_KEY) === '1'; } catch (error) { return false; }
  }

  function markTeaserSeen() {
    try { sessionStorage.setItem(TEASER_KEY, '1'); } catch (error) { /* storage blocked */ }
  }

  function hideTeaser() {
    if (!state.nodes || !state.nodes.teaser) return;
    state.nodes.teaser.classList.remove('sa-show');
    state.nodes.btn.classList.remove('sa-hide');
  }

  function isNarrow() {
    return window.matchMedia && window.matchMedia('(max-width:560px)').matches;
  }

  // The teaser shows once per visit, a few seconds after landing, and takes
  // itself away if nobody touches it. It never opens the panel by itself.
  function maybeTeaser() {
    if (teaserSeen()) return;
    setTimeout(function () {
      if (state.open || teaserSeen()) return;
      markTeaserSeen();
      // On a phone the bubble takes the launcher's own corner instead of
      // floating a second box over the page.
      if (isNarrow()) state.nodes.btn.classList.add('sa-hide');
      state.nodes.teaser.classList.add('sa-show');
      setTimeout(hideTeaser, 15000);
    }, 3200);
  }

  function openPanel() {
    if (state.open) return;
    state.open = true;
    hideTeaser();
    state.nodes.panel.classList.add('sa-open');
    if (!state.nodes.body.childElementCount) start();
    setTimeout(function () { state.nodes.input.focus(); }, 60);
  }

  function closePanel() {
    state.open = false;
    state.nodes.panel.classList.remove('sa-open');
    state.nodes.btn.focus();
  }

  function scrollDown() {
    var body = state.nodes.body;
    body.scrollTop = body.scrollHeight;
  }

  function bot(text) {
    var node = el('div', 'sa-msg', text);
    state.nodes.body.appendChild(node);
    scrollDown();
    return node;
  }

  function me(text) {
    var node = el('div', 'sa-msg sa-me', text);
    state.nodes.body.appendChild(node);
    scrollDown();
    return node;
  }

  function chips(options, handler) {
    var wrap = el('div', 'sa-chips');
    options.forEach(function (option) {
      var label = Array.isArray(option) ? option[0] : option.label;
      var value = Array.isArray(option) ? option[1] : option.value;
      var chip = el('button', 'sa-chip', label);
      chip.type = 'button';
      chip.addEventListener('click', function () {
        wrap.remove();
        handler(value, label);
      });
      wrap.appendChild(chip);
    });
    state.nodes.body.appendChild(wrap);
    scrollDown();
    return wrap;
  }

  function waLink(topic) {
    var text = topic ? (t().waIntro + topic + '.') : t().waIntroPlain;
    return 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(text);
  }

  function mailLink(topic) {
    var subject = topic ? (t().mailSubject + topic) : t().mailGeneric;
    var body = topic ? (t().waIntro + topic + '.') : t().waIntroPlain;
    return 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  }

  function cta(topic) {
    var wrap = el('div', 'sa-cta');
    wrap.appendChild(el('div', 'sa-msg', t().ctaTitle));
    var wa = el('a', 'sa-wa');
    wa.href = waLink(topic);
    wa.target = '_blank';
    wa.rel = 'noopener';
    wa.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15L2 22l5.2-1.4A10 10 0 1 0 12 2Zm0 18a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 20Zm4.5-5.7c-.2-.1-1.4-.7-1.6-.8-.2-.1-.4-.1-.6.1l-.6.7c-.1.1-.2.2-.4.1a6.5 6.5 0 0 1-3.2-2.8c-.1-.2 0-.3.1-.4l.5-.6c.1-.2.1-.3 0-.5l-.7-1.6c-.1-.3-.3-.3-.5-.3h-.5c-.2 0-.5.1-.7.4-.3.3-.9.9-.9 2s.9 2.3 1 2.5c.1.2 1.7 2.7 4.2 3.6 1.5.5 2.1.6 2.8.5.5-.1 1.4-.6 1.6-1.2.2-.6.2-1.1.1-1.2 0-.1-.2-.2-.4-.3Z"/></svg>';
    wa.appendChild(el('span', null, t().whatsapp + ' · 01155780461'));
    wrap.appendChild(wa);
    var waAlt = el('a', 'sa-wa', t().whatsapp + ' · 01039941221');
    waAlt.href = 'https://wa.me/201039941221';
    waAlt.target = '_blank';
    waAlt.rel = 'noopener';
    wrap.appendChild(waAlt);
    var mail = el('a', 'sa-mail', t().email);
    mail.href = mailLink(topic);
    wrap.appendChild(mail);
    var restart = el('button', 'sa-chip', t().restart);
    restart.type = 'button';
    restart.addEventListener('click', function () {
      restart.parentNode.remove();
      start(true);
    });
    wrap.appendChild(restart);
    state.nodes.body.appendChild(wrap);
    scrollDown();
  }

  function pageLink(url, lang) {
    var link = el('a', 'sa-link');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener';
    link.appendChild(el('span', null, t().openPage + ' ↗'));
    if (lang && lang !== state.lang) link.appendChild(el('span', 'sa-ar', '(' + t().openInArabic + ')'));
    state.nodes.body.appendChild(link);
    scrollDown();
  }

  function start(fresh) {
    var body = state.nodes.body;
    if (fresh) body.innerHTML = '';
    bot(t().greeting);
    bot(t().question);
    var order = ['consult', 'train', 'cert', 'std', 'verify'];
    chips(order.map(function (id) {
      return [t().topics[id], 'topic:' + id];
    }), function (value) {
      var id = String(value).replace('topic:', '');
      me(t().topics[id]);
      if (id === 'verify') return verifyFlow();
      var flow = t().flows[id];
      bot(flow.say);
      chips(flow.options, function (optionValue, label) {
        var picked = String(optionValue);
        if (picked.indexOf('e:') === 0) return showEntryById(picked.slice(2));
        me(label);
        showEntry(picked.replace('p:', ''), label);
      });
    });
  }

  function verifyFlow() {
    var entry = state.byId['p:certificate-verification/index.html'];
    bot('شهادات خطوة التدريبية بتتحقق من صفحة التحقق برقم الشهادة. الصفحة إنجليزي.');
    if (entry) pageLink(entry.url, entry.lang);
    cta(state.lang === 'ar' ? 'التحقق من شهادة' : 'verifying a certificate');
  }

  function entryCard(entry, topicLabel) {
    if (entry.lang !== state.lang) bot(t().arabicOnly);
    else if (entry.url) bot(t().fromPage + entry.title);
    bot(entry.a);
    if (entry.url) pageLink(entry.url, entry.lang);
    cta(topicLabel || entry.q || entry.title);
  }

  function showEntry(path, topicLabel) {
    var entry = state.byId['p:' + path];
    if (!entry) return ask(topicLabel);
    entryCard(entry, topicLabel);
  }

  function showEntryById(id) {
    var entry = state.byId[id];
    if (!entry) return ask(id);
    entryCard(entry, entry.q);
  }

  function loadKb() {
    if (state.kb) return Promise.resolve(state.kb);
    var cached = null;
    try { cached = sessionStorage.getItem('sa-kb-v1'); } catch (error) { cached = null; }
    if (cached) {
      try {
        state.kb = JSON.parse(cached);
        buildIndex();
        return Promise.resolve(state.kb);
      } catch (error) { /* fall through to fetch */ }
    }
    return fetch(KB_URL, { credentials: 'omit' }).then(function (response) {
      if (!response.ok) throw new Error('kb ' + response.status);
      return response.json();
    }).then(function (data) {
      state.kb = data;
      buildIndex();
      try { sessionStorage.setItem('sa-kb-v1', JSON.stringify(data)); } catch (error) { /* quota */ }
      return data;
    });
  }

  function buildIndex() {
    var entries = state.kb.entries || [];
    var df = {};
    state.byId = {};
    entries.forEach(function (entry) {
      entry._tokens = tokens([entry.q, entry.title, (entry.kw || []).join(' '), entry.a].join(' '), entry.lang);
      entry._set = {};
      entry._tokens.forEach(function (token) { entry._set[token] = true; });
      entry._q = {};
      tokens(entry.q, entry.lang).forEach(function (token) { entry._q[token] = true; });
      Object.keys(entry._set).forEach(function (token) { df[token] = (df[token] || 0) + 1; });
      state.byId[entry.id] = entry;
    });
    var total = entries.length || 1;
    Object.keys(df).forEach(function (token) { df[token] = Math.log(1 + total / df[token]); });
    state.index = { df: df, total: total };
  }

  function search(query) {
    var lang = state.lang;
    var words = tokens(query, lang);
    if (!words.length) return null;
    var best = null;
    var runner = 0;
    var bestPageByUrl = {};
    (state.kb.entries || []).forEach(function (entry) {
      var score = 0;
      var hits = 0;
      words.forEach(function (word) {
        if (!entry._set[word]) return;
        hits += 1;
        var weight = (state.index.df[word] || 1);
        score += weight;
        if (entry._q[word]) score += weight * 0.8;
      });
      if (!hits) return;
      if (entry.lang !== lang) score *= 0.72;
      if (entry.kind === 'page') score *= 1.12;
      if (entry.kind === 'faq') score *= 1.04;
      if (entry.kind === 'page' && entry.url) {
        if (!bestPageByUrl[entry.url] || bestPageByUrl[entry.url].score < score) {
          bestPageByUrl[entry.url] = { entry: entry, score: score };
        }
      }
      if (!best || score > best.score) {
        if (best) runner = Math.max(runner, best.score);
        best = { entry: entry, score: score, hits: hits };
      } else if (score > runner) {
        runner = score;
      }
    });
    if (!best) return null;
    // A market question that the site already answers should hand over to the
    // page that answers it, which carries the fuller answer.
    if (best.entry.kind === 'market' && best.entry.url) {
      var twin = bestPageByUrl[best.entry.url];
      if (twin && twin.score >= best.score * 0.65) best = { entry: twin.entry, score: twin.score, hits: best.hits };
    }
    var needed = words.length === 1 ? 2.0 : Math.max(2.4, words.length * 0.8);
    if (best.hits < 1 || best.score < needed) return null;
    if (words.length > 1 && best.hits === 1 && best.score < 2.6) return null;
    if (words.length > 1 && best.score < runner * 1.10 && best.hits < 2) return null;
    return best.entry;
  }

  function ask(text) {
    me(text);
    var thinking = bot(t().loading);
    loadKb().then(function () {
      thinking.remove();
      var entry = search(text);
      if (!entry) {
        bot(t().notFound);
        return cta(null);
      }
      entryCard(entry, null);
    }).catch(function () {
      thinking.remove();
      bot(t().notFound);
      cta(null);
    });
  }


  // Some pages carry their own floating WhatsApp button in the same corner.
  // Lift the launcher, teaser and panel above it instead of covering it.
  function cornerLift() {
    var lift = 0;
    try {
      var nodes = document.querySelectorAll('.floating-whatsapp, a[href*="wa.me"]');
      for (var i = 0; i < nodes.length; i++) {
        var n = nodes[i];
        if (n.closest && n.closest('.sa-panel, .sa-teaser, .sa-btn')) continue;
        if (getComputedStyle(n).position !== 'fixed') continue;
        var r = n.getBoundingClientRect();
        if (!r.width || !r.height) continue;
        if (r.bottom < window.innerHeight - 160) continue;
        lift = Math.max(lift, Math.round(window.innerHeight - r.top) + 10);
      }
    } catch (e) {}
    // Pages can mark a block in the bottom corner with data-sa-lift (the home
    // hero's button row). On a phone the launcher and the teaser take that
    // corner, so lift both of them clear of it instead of sitting on the buttons.
    try {
      if (window.matchMedia && window.matchMedia('(max-width:560px)').matches) {
        var marked = document.querySelectorAll('[data-sa-lift]');
        for (var j = 0; j < marked.length; j++) {
          var m = marked[j];
          if (m.closest && m.closest('.sa-panel, .sa-teaser, .sa-btn')) continue;
          var mr = m.getBoundingClientRect();
          if (!mr.width || !mr.height) continue;
          if (mr.top < 0 || mr.bottom > window.innerHeight) continue;
          if (mr.bottom < window.innerHeight - 200) continue;
          lift = Math.max(lift, Math.round(mr.height) + 12);
        }
      }
    } catch (e) {}
    document.documentElement.style.setProperty('--sa-lift', lift + 'px');
  }

  function init() {
    state.lang = pageLang();
    build();
    document.documentElement.setAttribute('data-sa-lang', state.lang);
    cornerLift();
    window.addEventListener('resize', cornerLift);
    maybeTeaser();
    // Warm the knowledge base in the background so the first answer is instant.
    if ('requestIdleCallback' in window) {
      window.requestIdleCallback(function () { loadKb().catch(function () {}); });
    } else {
      setTimeout(function () { loadKb().catch(function () {}); }, 1200);
    }
  }

  window.SiteAssistant = {
    open: openPanel,
    close: closePanel,
    ask: function (text) { openPanel(); ask(text); },
    choose: function (id) { openPanel(); start(); },
    lang: function () { return state.lang; },
    // Exposed for the site owner to check what the matcher does with a question.
    match: function (text) {
      var found = state.kb ? search(text) : null;
      return found ? { id: found.id, q: found.q, url: found.url, kind: found.kind, lang: found.lang } : null;
    },
    ready: function () { return loadKb(); }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

/* visitor measurement: counter.dev, no cookies */
try{if(!document.querySelector('script[data-counter]')){var _c=document.createElement('script');_c.src='https://cdn.counter.dev/script.js';_c.async=true;_c.setAttribute('data-counter','1');_c.setAttribute('data-id','1782c809-aca2-46c3-b290-da460298846b');_c.setAttribute('data-utcoffset','2');document.head.appendChild(_c);}}catch(e){}

