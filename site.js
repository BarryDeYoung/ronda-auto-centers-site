const $ = (selector) => document.querySelector(selector);
const all = (selector) => document.querySelectorAll(selector);
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const header = $("header");
const menu = $(".menu");
const calls = $(".calls");
const nav = $("nav");

function toggleMenu(open) {
  nav.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", open);
  updateScroll();
}

document.addEventListener("click", (event) => {
  if (!calls.contains(event.target)) calls.open = false;
  toggleMenu(menu.contains(event.target) && !nav.classList.contains("open"));
});
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if (calls.open) {
    calls.open = false;
    calls.querySelector("summary").focus();
  }
  if (nav.classList.contains("open")) {
    toggleMenu(false);
    menu.focus();
  }
});

function repeatPart(id, count) {
  const group = $("#" + id + "s");
  for (let i = 0; i < count; i++) {
    const part = document.createElementNS("http://www.w3.org/2000/svg", "use");
    part.setAttribute("href", "#" + id);
    part.setAttribute("transform", "rotate(" + (i * 360) / count + ")");
    group.append(part);
  }
}
repeatPart("vent", 30);
repeatPart("spoke", 5);

const progress = $(".progress");
const story = $(".story");
const wheel = $(".wheel");
function updateScroll() {
  const bounds = story.getBoundingClientRect();
  const height = document.documentElement.scrollHeight - innerHeight;
  header.classList.toggle("solid", scrollY > 24 || nav.classList.contains("open"));
  progress.style.transform = "scaleX(" + scrollY / Math.max(height, 1) + ")";
  if (reduced.matches) {
    wheel.style.transform = "";
  } else if (bounds.top < innerHeight && bounds.bottom > 0) {
    const fraction = (innerHeight - bounds.top) / (bounds.height + innerHeight);
    wheel.style.transform =
      "translateY(" + (12 - fraction * 24) + "px) rotate(" + fraction * 110 + "deg)";
  }
}
addEventListener("scroll", updateScroll, { passive: true });
addEventListener("resize", updateScroll);
reduced.addEventListener("change", updateScroll);
updateScroll();

if ("IntersectionObserver" in window && !reduced.matches) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.remove("pending");
        observer.unobserve(entry.target);
      }
    }
  });
  all(".reveal").forEach((section) => {
    section.classList.add("pending");
    observer.observe(section);
  });
}
if (matchMedia("(hover:hover) and (pointer:fine)").matches) {
  all(".btn").forEach((button) => {
    button.onpointermove = (event) => {
      if (reduced.matches) return;
      const rect = button.getBoundingClientRect();
      button.style.setProperty("--x", (event.clientX - rect.left - rect.width / 2) * 0.045 + "px");
      button.style.setProperty("--y", (event.clientY - rect.top - rect.height / 2) * 0.1 + "px");
    };
    button.onpointerleave = () => {
      button.style.removeProperty("--x");
      button.style.removeProperty("--y");
    };
  });
}

const output = $("output");
function selectShop(index) {
  all(".shop").forEach((shop, i) => (shop.hidden = i !== index));
  all(".switch button").forEach((button, i) => button.setAttribute("aria-pressed", i === index));
  $("#shop").selectedIndex = index;
  output.value = "";
}
all("[data-shop]").forEach((link) => (link.onclick = () => selectShop(Number(link.dataset.shop))));
$("#shop").onchange = (event) => selectShop(event.target.selectedIndex);
all("[data-type]").forEach(
  (link) =>
    (link.onclick = () => {
      $("#type").value = link.dataset.type;
      output.value = "";
    }),
);

const form = $("form");
const fields = [...form.querySelectorAll("[required]")];
function validate(field) {
  const valid = field.value.trim() !== "" && field.validity.valid;
  field.setAttribute("aria-invalid", !valid);
  field.nextElementSibling.textContent = valid
    ? ""
    : field.type === "email"
      ? "Enter a valid email address."
      : "Please complete this field.";
  return valid;
}
fields.forEach((field) => {
  const error = document.createElement("small");
  error.id = field.id + "-error";
  error.setAttribute("aria-live", "polite");
  field.after(error);
  field.setAttribute("aria-describedby", error.id);
  field.onblur = () => validate(field);
  field.oninput = () => {
    if (field.hasAttribute("aria-invalid")) validate(field);
  };
});
form.oninput = () => (output.value = "");
form.onsubmit = (event) => {
  event.preventDefault();
  const invalid = fields.filter((field) => !validate(field));
  if (invalid.length) return invalid[0].focus();
  output.value = [
    $("#type").value + " request for " + $("#shop").value,
    $("#name").value + " (" + $("#email").value + ")",
    $("#message").value,
    "Preview only. Nothing was sent or booked.",
  ].join("\n");
  output.scrollIntoView({ block: "nearest" });
};
form.querySelector("button").disabled = false;
