/* ============================================================================
   ✏️  بيانات الدعوة — عدّل من هنا فقط
   كل اللي تحتاج تغيّره في مكان واحد. مفيش حاجة تحت الصندوق محتاجة تعديل.
   ============================================================================ */

const INVITE = {
  // حرف العريس اللي بيظهر كبير فوق
  groomInitial: "M",

  // حرف العروسة اللي بيظهر كبير فوق
  brideInitial: "W",

  // الاسم الكامل للعريس (بيظهر صغير في آخر الصفحة)
  groom: "يوسف",

  // الاسم الكامل للعروسة (بيظهر صغير في آخر الصفحة)
  bride: "سلمى",

  // تاريخ الحفل — سنة-شهر-يوم (مثال: 2027-01-21)
  date: "2027-01-21",

  // وقت الحفل بنظام ٢٤ ساعة (19:00 يعني ٧ مساءً)
  time: "19:00",

  // اسم القاعة
  hall: "قاعة سندريلا",

  // اسم المكان أو النادي
  venue: "نادي التجاريين",

  // المدينة
  city: "الإسكندرية",

  // الرسالة اللي في آخر الصفحة
  message: "حضوركم هو أجمل هدية، وبكم تكتمل فرحتنا"
};

/* ======================= نهاية البيانات — لا تعدّل تحت هذا السطر ======================= */

(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- أدوات ---------- */

  function eventDate() {
    return new Date(INVITE.date + "T" + INVITE.time + ":00");
  }

  function arabicDigits(value) {
    const digits = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
    return String(value).replace(/\d/g, function (d) {
      return digits[Number(d)];
    });
  }

  function dateText() {
    try {
      return new Intl.DateTimeFormat("ar-EG", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
      })
        .format(eventDate())
        .replace(/،/g, "");
    } catch (e) {
      return INVITE.date;
    }
  }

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

  /* ---------- كتابة البيانات ---------- */

  function fill() {
    const date = dateText();
    const time = timeText();
    const place = INVITE.hall + " — " + INVITE.venue + "، " + INVITE.city;
    const names = INVITE.groom + " و" + INVITE.bride;

    setText("groomInitial", INVITE.groomInitial);
    setText("brideInitial", INVITE.brideInitial);
    setText("dateText", date);
    setText("timeText", time);
    setText("placeText", place);
    setText("cardDate", date);
    setText("cardTime", time);
    setText("cardPlace", place);
    setText("message", INVITE.message);
    setText("closingNames", names);

    // وصف صوتي للحرفين لأجهزة القراءة
    const mono = document.getElementById("monogram");
    if (mono) mono.setAttribute("aria-label", names);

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
    const total = Math.floor(left / 1000);

    setText("cdDays", arabicDigits(String(Math.floor(total / 86400)).padStart(2, "0")));
    setText("cdHours", arabicDigits(String(Math.floor((total % 86400) / 3600)).padStart(2, "0")));
    setText("cdMinutes", arabicDigits(String(Math.floor((total % 3600) / 60)).padStart(2, "0")));
    setText("cdSeconds", arabicDigits(String(total % 60).padStart(2, "0")));
  }

  /* ---------- ملف التقويم ---------- */

  function downloadCalendar() {
    const start = eventDate();
    const end = new Date(start.getTime() + 4 * 60 * 60 * 1000);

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

  /* ---------- ظهور هادي ----------
     كل المحتوى ظاهر من أول لحظة. اللي بيحصل إن العناصر بتزحف
     مسافة صغيرة لمكانها، وده مش بيخفي حاجة لو حد نزل بسرعة. */

  function revealOnLoad() {
    const hero = document.querySelector(".hero");
    if (hero) hero.classList.add("is-in");

    const blocks = Array.prototype.slice.call(document.querySelectorAll("[data-reveal]"));
    if (reduceMotion || !("IntersectionObserver" in window)) {
      blocks.forEach(function (b) {
        b.classList.add("is-in");
      });
      return;
    }

    const io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      },
      // بيفتح قبل ما القسم يدخل الشاشة بمسافة، مش لحظة وصوله
      { rootMargin: "0px 0px 22% 0px", threshold: 0 }
    );

    blocks.forEach(function (b) {
      io.observe(b);
    });

    // شبكة أمان: أي حاجة جوه أول شاشتين تظهر فورًا
    setTimeout(function () {
      blocks.forEach(function (b) {
        if (b.getBoundingClientRect().top < window.innerHeight * 2) b.classList.add("is-in");
      });
    }, 400);
  }

  /* ---------- بارالاكس خفيف + شريط التقدم ---------- */

  function startScroll() {
    const bg = document.querySelector(".bg");
    const bar = document.getElementById("bar");
    let lastShift = 999;
    let lastBar = -1;
    let maxScroll = 0;

    function measure() {
      maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    }
    measure();
    window.addEventListener("resize", measure, { passive: true });
    setTimeout(measure, 800);

    function frame() {
      const y = window.scrollY;

      if (bg) {
        const shift = Math.max(-26, Math.min(26, y * 0.05));
        if (Math.abs(shift - lastShift) > 0.3) {
          bg.style.transform = "translate3d(0," + shift.toFixed(1) + "px,0) scale(1.08)";
          lastShift = shift;
        }
      }

      if (bar) {
        const p = maxScroll > 0 ? Math.min(1, Math.max(0, y / maxScroll)) : 0;
        if (Math.abs(p - lastBar) > 0.002) {
          bar.style.transform = "scaleX(" + p.toFixed(3) + ")";
          lastBar = p;
        }
      }

      requestAnimationFrame(frame);
    }

    if (!reduceMotion) requestAnimationFrame(frame);
  }

  /* ---------- التشغيل ---------- */

  fill();
  updateCountdown();
  setInterval(updateCountdown, 1000);
  revealOnLoad();
  startScroll();

  document.getElementById("calendarBtn").addEventListener("click", downloadCalendar);
})();
