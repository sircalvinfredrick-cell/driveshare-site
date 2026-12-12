/* ==========================================================
   SETTINGS: change these before you go live.
   ========================================================== */
// WhatsApp number in international format, digits only.
// Uganda example: 0772 123456 becomes 256772123456
var WHATSAPP_NUMBER = "256700000000";

// Optional: a Formspree (or similar) URL. Leave empty to send
// sign-ups through WhatsApp instead.
var FORM_ENDPOINT = "";

/* ---------- Header shadow on scroll ---------- */
(function () {
  var header = document.getElementById("siteHeader");
  if(!header) return;
  function onScroll() { header.classList.toggle("scrolled", window.scrollY > 8); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
})();

/* ---------- Reveal on scroll ---------- */
(function () {
  var items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    items.forEach(function (el) { el.classList.add("in"); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("in");
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
  items.forEach(function (el) { io.observe(el); });
})();

/* ---------- Footer WhatsApp link ---------- */
var footWa = document.getElementById("footWa");
if(footWa) footWa.href = "https://wa.me/" + WHATSAPP_NUMBER;

/* ---------- Waitlist form ---------- */
(function () {
  var form = document.getElementById("waitlist");
  if(!form) return; 

  var role = "owner";
  var btnOwner = document.getElementById("btnOwner");
  var btnHirer = document.getElementById("btnHirer");
  var ownerFields = document.getElementById("ownerFields");
  var hirerFields = document.getElementById("hirerFields");
  var err = document.getElementById("err");

  function setRole(next) {
    role = next;
    var isOwner = next === "owner";
    btnOwner.setAttribute("aria-pressed", String(isOwner));
    btnHirer.setAttribute("aria-pressed", String(!isOwner));
    ownerFields.hidden = !isOwner;
    hirerFields.hidden = isOwner;
    err.hidden = true;
  }
  if (btnOwner && btnHirer) {
    btnOwner.addEventListener("click", function () { setRole("owner"); });
    btnHirer.addEventListener("click", function () { setRole("hirer"); });
  }

  function val(id) { return document.getElementById(id).value.trim(); }

  // Accepts 0772123456, 0772 123 456, +256772123456, 256772123456
  function normalisePhone(raw) {
    var d = raw.replace(/[^\d+]/g, "");
    if (d.indexOf("+") === 0) d = d.slice(1);
    if (d.indexOf("0") === 0) d = "256" + d.slice(1);
    return d;
  }

  function showError(text) {
    err.textContent = text;
    err.hidden = false;
    err.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function showDone(text) {
    document.getElementById("doneMsg").textContent = text;
    document.getElementById("formView").hidden = true;
    document.getElementById("doneView").hidden = false;
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = val("name");
    var phone = normalisePhone(val("phone"));
    var city = val("city");

    if (!document.getElementById("ageOk").checked) {
      return showError("You must be 18 or older to join.");
    }
    if (!document.getElementById("consent").checked) {
      return showError("Please agree to be contacted on WhatsApp so we can reach you.");
    }
    if (!name || !city) return showError("Please add your name and choose your city.");
    if (!/^256\d{9}$/.test(phone)) return showError("Enter a valid Ugandan number, for example 0772 123 456.");
    if (role === "owner" && !val("make")) return showError("Tell us which car you would list.");

    var lines;
    if (role === "owner") {
      lines = [
        "Hello DriveShare, I want to list my car.",
        "Name: " + name,
        "WhatsApp: +" + phone,
        "City: " + city,
        "Car: " + val("make") + (val("ctype") ? " (" + val("ctype") + ")" : ""),
        "Driver allowed: " + val("driverOk")
      ];
    } else {
      lines = [
        "Hello DriveShare, I want to hire a car.",
        "Name: " + name,
        "WhatsApp: +" + phone,
        "City: " + city,
        "Driving: " + val("mode"),
        "Car type: " + val("need"),
        "Needed: " + val("when")
      ];
    }
    var message = lines.join("\n");
    err.hidden = true;

    if (FORM_ENDPOINT) {
      fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify({ role: role, name: name, phone: "+" + phone, city: city, details: message })
      }).then(function (r) {
        if (!r.ok) throw new Error("bad response");
        showDone("Thank you, " + name + ". We will message you on WhatsApp as we get closer to launch.");
      }).catch(function () {
        showError("We could not send that right now. Check your connection and try again.");
      });
    } else {
      window.open("https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(message), "_blank", "noopener");
      showDone("WhatsApp should have opened with your details. Press send there to finish joining the waitlist.");
    }
  });
})();
