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

  // تاريخ الحفل — بصيغة السنة-الشهر-اليوم (مثال: 2027-02-12)
  date: "2027-02-12",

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

  function updateCountdown() {
    const left = Math.max(0, eventDate().getTime() - Date.now());
    const seconds = Math.floor(left / 1000);

    setText("cdDays", arabicDigits(String(Math.floor(seconds / 86400)).padStart(2, "0")));
    setText("cdHours", arabicDigits(String(Math.floor((seconds % 86400) / 3600)).padStart(2, "0")));
    setText("cdMinutes", arabicDigits(String(Math.floor((seconds % 3600) / 60)).padStart(2, "0")));
    setText("cdSeconds", arabicDigits(String(seconds % 60).padStart(2, "0")));
  }

  /* ---------- إضافة الموعد إلى التقويم (ملف .ics) ---------- */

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

  /* ---------- ظهور العناصر عند التمرير ---------- */

  function setupReveal() {
    const items = document.querySelectorAll(".reveal");

    if (!("IntersectionObserver" in window)) {
      items.forEach(function (el) {
        el.classList.add("is-visible");
      });
      return;
    }

    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );

    items.forEach(function (el) {
      observer.observe(el);
    });
  }

  /* ---------- ذرات ذهبية عائمة ---------- */

  function startDust() {
    const canvas = document.getElementById("dust");
    const ctx = canvas.getContext("2d");
    const dots = [];
    let frame = null;

    function size() {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * ratio;
      canvas.height = window.innerHeight * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    }

    function build() {
      size();
      dots.length = 0;
      const count = window.innerWidth < 500 ? 26 : 46;
      for (let i = 0; i < count; i++) {
        dots.push({
          x: Math.random() * window.innerWidth,
          y: Math.random() * window.innerHeight,
          r: Math.random() * 1.5 + 0.5,
          speed: Math.random() * 0.28 + 0.08,
          drift: (Math.random() - 0.5) * 0.18,
          alpha: Math.random() * 0.4 + 0.12,
          phase: Math.random() * Math.PI * 2
        });
      }
    }

    function draw() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        d.y -= d.speed;
        d.x += d.drift;
        d.phase += 0.015;

        if (d.y < -12) {
          d.y = h + 12;
          d.x = Math.random() * w;
        }
        if (d.x < -12) d.x = w + 12;
        if (d.x > w + 12) d.x = -12;

        const glow = d.alpha * (0.6 + 0.4 * Math.sin(d.phase));
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(242, 214, 146, " + glow.toFixed(3) + ")";
        ctx.fill();
      }

      frame = requestAnimationFrame(draw);
    }

    window.addEventListener("resize", function () {
      build();
    });

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        cancelAnimationFrame(frame);
      } else {
        frame = requestAnimationFrame(draw);
      }
    });

    build();
    draw();
  }

  /* ---------- التشغيل ---------- */

  fillInvitation();
  updateCountdown();
  setInterval(updateCountdown, 1000);
  setupReveal();

  document.getElementById("calendarBtn").addEventListener("click", downloadCalendarFile);

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduceMotion) {
    startDust();
  }
})();
