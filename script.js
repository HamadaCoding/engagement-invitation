/* ============================================================================
   ✏️  غيّر بيانات الدعوة من هذا الصندوق فقط
   كل ما تحتاج تعديله (الأسماء، التاريخ، الوقت، المكان، الرسالة) هنا في مكان واحد.
   لا تحتاج تعديل أي سطر تحت هذا الصندوق.
   ============================================================================ */

const INVITE = {
  // اسم العريس
  groom: "يوسف",

  // اسم العروسة
  bride: "سلمى",

  // تاريخ الحفل — بصيغة السنة-الشهر-اليوم (مثال: 2027-01-21)
  date: "2027-01-21",

  // وقت الحفل بنظام 24 ساعة (مثال: 19:00 يعني ٧ مساءً)
  time: "19:00",

  // اسم القاعة
  hall: "قاعة سندريلا",

  // اسم المكان أو النادي
  venue: "نادي التجاريين",

  // المدينة
  city: "الإسكندرية",

  // الرسالة الصغيرة تحت الأسماء
  message: "بكل الحب والسرور نتشرف بدعوتكم لمشاركتنا فرحة خطوبة"
};

/* ======================= نهاية البيانات — لا تعدّل تحت هذا السطر ======================= */

(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- أدوات مساعدة ---------- */

  // موعد الحفل كوقت حقيقي في المتصفح
  function eventDate() {
    return new Date(INVITE.date + "T" + INVITE.time + ":00");
  }

  // تحويل الأرقام إلى أرقام عربية (٠١٢٣...)
  function arabicDigits(value) {
    const digits = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
    return String(value).replace(/\d/g, function (d) {
      return digits[Number(d)];
    });
  }

  // التاريخ مكتوبًا بالعربي: الجمعة ١٢ فبراير ٢٠٢٧
  function dateText() {
    try {
      return new Intl.DateTimeFormat("ar-EG", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
      }).format(eventDate()).replace(/،/g, "");
    } catch (e) {
      return INVITE.date;
    }
  }

  // الوقت مكتوبًا بالعربي: ٧:٠٠ م
  function timeText() {
    try {
      return new Intl.DateTimeFormat("ar-EG", {
        hour: "numeric",
        minute: "2-digit"
      }).format(eventDate());
    } catch (e) {
      return INVITE.time;
    }
  }

  function setText(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  }

  /* ---------- كتابة بيانات الدعوة في الصفحة ---------- */

  function fillInvitation() {
    const date = dateText();
    const time = timeText();
    const place = INVITE.hall + " — " + INVITE.venue + "، " + INVITE.city;

    setText("groom", INVITE.groom);
    setText("bride", INVITE.bride);
    setText("message", INVITE.message);
    setText("dateText", date);
    setText("timeText", time);
    setText("placeText", place);
    setText("cardDate", date);
    setText("cardTime", time);
    setText("cardPlace", place);
    setText("closingNames", INVITE.groom + " و" + INVITE.bride);

    // رابط الخريطة: يفتح المكان في خرائط جوجل
    const mapUrl =
      "https://www.google.com/maps/search/?api=1&query=" +
      encodeURIComponent(INVITE.venue + " " + INVITE.hall + " " + INVITE.city);
    ["mapBtn", "cardMapBtn"].forEach(function (id) {
      const link = document.getElementById(id);
      if (link) link.href = mapUrl;
    });
  }

  /* ---------- العد التنازلي ---------- */

  const secondsEl = function () {
    return document.getElementById("cdSeconds");
  };

  let lastSecond = null;

  function updateCountdown() {
    const left = Math.max(0, eventDate().getTime() - Date.now());
    const total = Math.floor(left / 1000);

    setText("cdDays", arabicDigits(String(Math.floor(total / 86400)).padStart(2, "0")));
    setText("cdHours", arabicDigits(String(Math.floor((total % 86400) / 3600)).padStart(2, "0")));
    setText("cdMinutes", arabicDigits(String(Math.floor((total % 3600) / 60)).padStart(2, "0")));

    const sec = secondsEl();
    if (sec) {
      sec.textContent = arabicDigits(String(total % 60).padStart(2, "0"));
      if (!reduceMotion && lastSecond !== null && lastSecond !== total % 60) {
        sec.classList.add("tick");
        setTimeout(function () {
          sec.classList.remove("tick");
        }, 320);
      }
    }
    lastSecond = total % 60;
  }

  // أرقام عربية -> أرقام عادية
  function toLatin(value) {
    return String(value).replace(/[\u0660-\u0669]/g, function (d) {
      return String("\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669".indexOf(d));
    });
  }

  // عدّ تصاعدي سريع للأرقام أول ما الدعوة تظهر
  function countUp(el, value, duration, done) {
    if (!el) return;
    const target = Number(toLatin(value).replace(/[^\d]/g, "")) || 0;
    const start = performance.now();

    function step(now) {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = arabicDigits(String(Math.round(target * eased)).padStart(2, "0"));
      if (p < 1) {
        requestAnimationFrame(step);
      } else if (done) {
        done();
      }
    }
    requestAnimationFrame(step);
  }

  // العد التنازلي يبدأ بصعود سريع للأرقام ثم يعدّ كل ثانية
  function startCountdown() {
    updateCountdown();
    const ids = ["cdDays", "cdHours", "cdMinutes", "cdSeconds"];
    const cells = ids.map(function (id) {
      return document.getElementById(id);
    });

    if (reduceMotion) {
      setInterval(updateCountdown, 1000);
      return;
    }

    const finals = cells.map(function (el) {
      return el ? el.textContent : "\u0660\u0660";
    });
    cells.forEach(function (el) {
      if (el) el.textContent = "\u0660\u0660";
    });

    let finished = 0;
    cells.forEach(function (el, i) {
      setTimeout(function () {
        countUp(el, finals[i], 760, function () {
          finished++;
          if (finished === cells.length) setInterval(updateCountdown, 1000);
        });
      }, i * 90);
    });
  }

  /* ---------- ملف التقويم ---------- */

  function downloadCalendarFile() {
    const start = eventDate();
    const end = new Date(start.getTime() + 4 * 60 * 60 * 1000); // مدة الحفل: ٤ ساعات

    function stamp(d) {
      return d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
    }

    const lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Engagement Invitation//AR",
      "CALSCALE:GREGORIAN",
      "BEGIN:VEVENT",
      "UID:" + start.getTime() + "@engagement",
      "DTSTAMP:" + stamp(new Date()),
      "DTSTART:" + stamp(start),
      "DTEND:" + stamp(end),
      "SUMMARY:" + "خطوبة " + INVITE.groom + " و" + INVITE.bride,
      "LOCATION:" + INVITE.hall + " - " + INVITE.venue + ", " + INVITE.city,
      "DESCRIPTION:" + INVITE.message,
      "END:VEVENT",
      "END:VCALENDAR"
    ];

    const blob = new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "engagement-invitation.ics";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1000);
  }

  /* ---------- توزيع التأخير على عناصر كل مشهد ---------- */

  function stagger(root, step, base) {
    const items = root.querySelectorAll(".anim, .mask");
    for (let i = 0; i < items.length; i++) {
      items[i].style.setProperty("--d", (base + i * step).toFixed(3) + "s");
    }
  }

  /* ---------- ظهور المشاهد عند التمرير ---------- */

  function setupScenes() {
    const scenes = document.querySelectorAll(".scene");

    scenes.forEach(function (scene) {
      stagger(scene, 0.06, 0.02);
    });

    if (reduceMotion || !("IntersectionObserver" in window)) {
      scenes.forEach(function (scene) {
        scene.classList.add("in");
      });
      return;
    }

    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.18 }
    );

    scenes.forEach(function (scene) {
      observer.observe(scene);
    });
  }

  /* ---------- الافتتاحية ---------- */

  function playIntro() {
    const intro = document.getElementById("intro");
    const body = document.body;

    function reveal() {
      body.classList.add("is-ready");
      setTimeout(startCountdown, 360);
    }

    function close() {
      if (intro) intro.classList.add("is-done");
      setTimeout(function () {
        if (intro && intro.parentNode) intro.parentNode.removeChild(intro);
      }, 800);
    }

    if (reduceMotion || !intro || window.location.hash) {
      if (intro && intro.parentNode) intro.parentNode.removeChild(intro);
      reveal();
      return;
    }

    // أي تفاعل من الزائر يقطع الافتتاحية فورًا
    let skipped = false;
    function skip() {
      if (skipped) return;
      skipped = true;
      window.removeEventListener("wheel", skip);
      window.removeEventListener("touchstart", skip);
      window.removeEventListener("keydown", skip);
      window.removeEventListener("pointerdown", skip);
      reveal();
      close();
    }
    window.addEventListener("wheel", skip, { passive: true });
    window.addEventListener("touchstart", skip, { passive: true });
    window.addEventListener("keydown", skip);
    window.addEventListener("pointerdown", skip);

    setTimeout(function () {
      if (!skipped) {
        reveal();
        close();
      }
    }, 700);
  }

  /* ---------- غبار ذهبي يتفاعل مع التمرير ---------- */

  const dust = {
    canvas: null,
    ctx: null,
    dots: [],
    w: 0,
    h: 0,
    tick: 0,
    lastY: 0,
    velocity: 0,
    lastShift: 999,
    lastCardY: 999,
    lastCardP: -1,
    lastBarP: -1,
    frame: null
  };

  function buildDust() {
    const canvas = dust.canvas;
    // دقة ١: الغبار خفيف ومش محتاج بكسلات إضافية، وتقليل البكسلات أرخص مكسب في الأداء
    const w = (dust.w = window.innerWidth);
    const h = (dust.h = window.innerHeight);
    canvas.width = w;
    canvas.height = h;
    dust.ctx.setTransform(1, 0, 0, 1, 0, 0);

    const count = w < 500 ? 14 : 26;
    dust.dots.length = 0;
    for (let i = 0; i < count; i++) {
      dust.dots.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.1 + 0.6,
        speed: Math.random() * 0.16 + 0.05,
        drift: (Math.random() - 0.5) * 0.12,
        depth: Math.random() * 0.9 + 0.3,
        alpha: Math.random() * 0.4 + 0.14,
        phase: Math.random() * Math.PI * 2
      });
    }
  }

  function drawDust() {
    const ctx = dust.ctx;
    const w = dust.w;
    const h = dust.h;
    const push = dust.velocity;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "rgb(242, 214, 146)";

    for (let i = 0; i < dust.dots.length; i++) {
      const d = dust.dots[i];
      d.y -= d.speed + push * d.depth * 0.5;
      d.x += d.drift;
      d.phase += 0.02;

      if (d.y < -12) {
        d.y = h + 12;
        d.x = Math.random() * w;
      } else if (d.y > h + 12) {
        d.y = -12;
      }
      if (d.x < -12) d.x = w + 12;
      else if (d.x > w + 12) d.x = -12;

      ctx.globalAlpha = d.alpha * (0.65 + 0.35 * Math.sin(d.phase));
      ctx.beginPath();
      if (push > 2) {
        ctx.ellipse(d.x, d.y, d.r, d.r + Math.min(push * 0.3, 4), 0, 0, 6.2832);
      } else {
        ctx.arc(d.x, d.y, d.r, 0, 6.2832);
      }
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function startDust() {
    dust.canvas = document.getElementById("dust");
    if (!dust.canvas || !dust.canvas.getContext) return;
    dust.ctx = dust.canvas.getContext("2d");
    buildDust();

    const heroCard = document.getElementById("heroCard");
    const bar = document.getElementById("progressBar");
    const photo = document.querySelector(".bg-photo");
    let maxScroll = 0;

    function measure() {
      maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    }
    measure();
    setTimeout(measure, 2200);

    let resizeTimer = null;
    window.addEventListener(
      "resize",
      function () {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(function () {
          buildDust();
          measure();
          dust.lastShift = 999;
          dust.lastBarP = -1;
        }, 200);
      },
      { passive: true }
    );

    function frame() {
      const y = window.scrollY;
      const vh = window.innerHeight;
      const delta = y - dust.lastY;
      const moved = Math.abs(delta) > 0.5;
      dust.tick++;

      // الغبار بيتحرك مع سرعة التمرير، وبيترسم ٣٠ مرة/ثانية وقت التمرير وأقل وقت السكون
      dust.velocity = dust.velocity * 0.88 + delta * 0.12;
      if (dust.velocity > 24) dust.velocity = 24;
      else if (dust.velocity < -24) dust.velocity = -24;

      if (!document.hidden && dust.tick % (moved ? 2 : 6) === 0) drawDust();
      dust.lastY = y;

      // بارالاكس واحد بس: صورة الخلفية
      if (photo) {
        const limit = vh * 0.05;
        const shift = Math.max(-limit, Math.min(limit, y * 0.06));
        if (Math.abs(shift - dust.lastShift) > 0.3) {
          photo.style.transform = "translate3d(0," + shift.toFixed(1) + "px,0) scale(1.12)";
          dust.lastShift = shift;
        }
      }

      // خروج بطاقة الأسماء: تحريك وشفافية بس، من غير تصغير عشان الخط يفضل حاد
      if (heroCard) {
        const p = Math.min(y / (vh * 0.95), 1);
        const ty = y * 0.16;
        if (Math.abs(ty - dust.lastCardY) > 0.3 || Math.abs(p - dust.lastCardP) > 0.004) {
          heroCard.style.transform = "translate3d(0," + ty.toFixed(1) + "px,0)";
          heroCard.style.opacity = String(Math.max(0, 1 - p * 1.15));
          dust.lastCardY = ty;
          dust.lastCardP = p;
        }
      }

      // شريط التقدم: scaleX بدل تغيير العرض، فمفيش إعادة تخطيط
      if (bar) {
        const p = maxScroll > 0 ? Math.min(1, Math.max(0, y / maxScroll)) : 0;
        if (Math.abs(p - dust.lastBarP) > 0.002) {
          bar.style.transform = "scaleX(" + p.toFixed(3) + ")";
          dust.lastBarP = p;
        }
      }

      dust.frame = requestAnimationFrame(frame);
    }

    dust.frame = requestAnimationFrame(frame);

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        cancelAnimationFrame(dust.frame);
      } else {
        dust.lastY = window.scrollY;
        dust.frame = requestAnimationFrame(frame);
      }
    });
  }

  /* ---------- التشغيل ---------- */

  fillInvitation();
  setupScenes();
  stagger(document.querySelector(".hero"), 0.045, 0.05);
  playIntro();

  if (!reduceMotion) {
    startDust();
  }

  document.getElementById("calendarBtn").addEventListener("click", downloadCalendarFile);
})();
