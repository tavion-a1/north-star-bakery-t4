/* North Star Bakery - Touchstone 4
   Feature: "My Pre-Order List" (save items on the products page, carry them to the contact form)
   Validation: custom JavaScript checks on the pre-order form
   Storage: localStorage ("nsb-saved-items" and "nsb-contact") */

/* ---------- Data ---------- */
const PRODUCTS = [
  { id: "signature-loaf", name: "Signature Loaf", category: "Breads", price: "$9" },
  { id: "sourdough", name: "Classic Sourdough", category: "Breads", price: "$8" },
  { id: "whole-wheat", name: "Whole Wheat Loaf", category: "Breads", price: "$7" },
  { id: "multigrain", name: "Seeded Multigrain", category: "Breads", price: "$8" },
  { id: "dinner-rolls", name: "Dinner Rolls (half dozen)", category: "Breads", price: "$8" },
  { id: "croissant", name: "Butter Croissant", category: "Pastries and Cookies", price: "$4" },
  { id: "danish", name: "Fruit Danish", category: "Pastries and Cookies", price: "$5" },
  { id: "scone", name: "Scone", category: "Pastries and Cookies", price: "$4" },
  { id: "cookie-box", name: "Cookie Box (six)", category: "Pastries and Cookies", price: "$20" },
  { id: "cupcakes", name: "Cupcake", category: "Cakes and Special Orders", price: "$4.50" },
  { id: "celebration-cake", name: "Celebration Cake", category: "Cakes and Special Orders", price: "from $45" },
  { id: "party-platter", name: "Party Platter", category: "Cakes and Special Orders", price: "$60" }
];

const STORAGE_KEYS = {
  saved: "nsb-saved-items",
  contact: "nsb-contact"
};

const MESSAGES = {
  nameRequired: "Please enter your full name.",
  nameShort: "Your name must be at least 2 characters.",
  emailRequired: "Please enter your email address.",
  emailFormat: "Enter a valid email address, like name@example.com.",
  phoneFormat: "Use the format 555-555-5555, or leave this blank.",
  typeRequired: "Please choose a request type.",
  dateRequired: "Please choose a pickup date.",
  datePast: "Pickup date cannot be in the past.",
  detailsRequired: "Please tell us what you would like.",
  detailsShort: "Please enter at least 10 characters of item details.",
  detailsLong: "Item details must be 500 characters or fewer."
};

/* ---------- Storage helpers ---------- */
function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (error) {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    /* Storage can be blocked; the site still works without it. */
  }
}

function getSavedIds() {
  const ids = readStorage(STORAGE_KEYS.saved, []);
  return Array.isArray(ids) ? ids : [];
}

function setSavedIds(ids) {
  writeStorage(STORAGE_KEYS.saved, ids);
}

function findProduct(id) {
  return PRODUCTS.find(function (product) { return product.id === id; });
}

function getSavedProducts() {
  return getSavedIds().map(findProduct).filter(Boolean);
}

/* ---------- Feature: My Pre-Order List (products page) ---------- */
function toggleItem(id) {
  const ids = getSavedIds();
  const index = ids.indexOf(id);
  if (index === -1) {
    ids.push(id);
  } else {
    ids.splice(index, 1);
  }
  setSavedIds(ids);
  refreshProductsPage();
}

function updateButtons() {
  const ids = getSavedIds();
  document.querySelectorAll("button[data-item]").forEach(function (button) {
    const saved = ids.indexOf(button.dataset.item) !== -1;
    const product = findProduct(button.dataset.item);
    button.textContent = saved ? "Remove from list" : "Add to pre-order list";
    button.setAttribute("aria-pressed", saved ? "true" : "false");
    if (product) {
      button.setAttribute("aria-label", (saved ? "Remove " : "Add ") + product.name + (saved ? " from" : " to") + " my pre-order list");
    }
  });
}

function renderSavedList() {
  const list = document.getElementById("saved-list");
  const empty = document.getElementById("saved-empty");
  const count = document.getElementById("saved-count");
  const actions = document.getElementById("saved-actions");
  const items = getSavedProducts();

  list.innerHTML = "";
  items.forEach(function (product) {
    const li = document.createElement("li");
    li.textContent = product.name + " (" + product.price + ")";
    list.appendChild(li);
  });

  empty.hidden = items.length > 0;
  actions.hidden = items.length === 0;
  count.textContent = items.length === 1 ? "1 item saved" : items.length + " items saved";
}

function refreshProductsPage() {
  updateButtons();
  renderSavedList();
}

function clearSavedList() {
  setSavedIds([]);
  refreshProductsPage();
}

function initProductsPage() {
  const container = document.querySelector("main");
  container.addEventListener("click", function (event) {
    const button = event.target.closest("button[data-item]");
    if (button) {
      toggleItem(button.dataset.item);
    }
  });
  document.getElementById("clear-list").addEventListener("click", clearSavedList);
  refreshProductsPage();
}

/* ---------- Contact page: prefill, remember, validate ---------- */
function buildItemSummary(products) {
  return products.map(function (product) {
    return "1 x " + product.name + " (" + product.price + ")";
  }).join("\n");
}

function prefillFromSavedList() {
  const details = document.getElementById("item-details");
  const note = document.getElementById("saved-note");
  const products = getSavedProducts();
  if (products.length === 0) {
    note.hidden = true;
    return;
  }
  if (details.value.trim() === "") {
    details.value = buildItemSummary(products);
  }
  note.hidden = false;
  note.textContent = "We added " + (products.length === 1 ? "1 item" : products.length + " items") + " from your pre-order list. You can edit the details below.";
}

function loadRememberedContact() {
  const contact = readStorage(STORAGE_KEYS.contact, {});
  ["name", "email"].forEach(function (field) {
    const input = document.getElementById(field);
    if (contact[field] && input.value === "") {
      input.value = contact[field];
    }
  });
}

function rememberContact() {
  writeStorage(STORAGE_KEYS.contact, {
    name: document.getElementById("name").value.trim(),
    email: document.getElementById("email").value.trim()
  });
}

function todayString() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return now.getFullYear() + "-" + month + "-" + day;
}

/* Each checker returns an error message, or "" when the value is valid. */
const VALIDATORS = {
  name: function (value) {
    if (value.trim() === "") { return MESSAGES.nameRequired; }
    if (value.trim().length < 2) { return MESSAGES.nameShort; }
    return "";
  },
  email: function (value) {
    if (value.trim() === "") { return MESSAGES.emailRequired; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) { return MESSAGES.emailFormat; }
    return "";
  },
  phone: function (value) {
    if (value.trim() !== "" && !/^[0-9]{3}-[0-9]{3}-[0-9]{4}$/.test(value.trim())) { return MESSAGES.phoneFormat; }
    return "";
  },
  "request-type": function (value) {
    return value === "" ? MESSAGES.typeRequired : "";
  },
  "pickup-date": function (value) {
    if (value === "") { return MESSAGES.dateRequired; }
    if (value < todayString()) { return MESSAGES.datePast; }
    return "";
  },
  "item-details": function (value) {
    const length = value.trim().length;
    if (length === 0) { return MESSAGES.detailsRequired; }
    if (length < 10) { return MESSAGES.detailsShort; }
    if (value.length > 500) { return MESSAGES.detailsLong; }
    return "";
  }
};

function showError(fieldId, message) {
  const input = document.getElementById(fieldId);
  const error = document.getElementById(fieldId + "-error");
  error.textContent = message;
  input.setAttribute("aria-invalid", "true");
  input.classList.add("invalid");
}

function clearError(fieldId) {
  const input = document.getElementById(fieldId);
  const error = document.getElementById(fieldId + "-error");
  error.textContent = "";
  input.removeAttribute("aria-invalid");
  input.classList.remove("invalid");
}

function validateField(fieldId) {
  const message = VALIDATORS[fieldId](document.getElementById(fieldId).value);
  if (message) {
    showError(fieldId, message);
    return false;
  }
  clearError(fieldId);
  return true;
}

function validateForm() {
  let firstInvalid = null;
  Object.keys(VALIDATORS).forEach(function (fieldId) {
    if (!validateField(fieldId) && firstInvalid === null) {
      firstInvalid = fieldId;
    }
  });
  if (firstInvalid) {
    document.getElementById(firstInvalid).focus();
    return false;
  }
  return true;
}

function showSuccess(name) {
  const status = document.getElementById("form-status");
  status.className = "success";
  status.textContent = "Thank you, " + name + "! Your request was received. We will email you to confirm your pickup.";
}

function handleSubmit(event) {
  event.preventDefault();
  const status = document.getElementById("form-status");
  if (!validateForm()) {
    status.className = "error-summary";
    status.textContent = "Please fix the highlighted fields and try again.";
    return;
  }
  const name = document.getElementById("name").value.trim();
  rememberContact();
  setSavedIds([]);
  showSuccess(name);
  document.getElementById("saved-note").hidden = true;
  ["request-type", "pickup-date", "item-details", "allergies", "phone"].forEach(function (id) {
    document.getElementById(id).value = "";
  });
}

function initContactPage() {
  const form = document.getElementById("preorder-form");
  document.getElementById("pickup-date").min = todayString();
  loadRememberedContact();
  prefillFromSavedList();

  form.addEventListener("submit", handleSubmit);
  Object.keys(VALIDATORS).forEach(function (fieldId) {
    const input = document.getElementById(fieldId);
    input.addEventListener("blur", function () { validateField(fieldId); });
    input.addEventListener("input", function () {
      if (input.classList.contains("invalid")) { validateField(fieldId); }
    });
  });
}

/* ---------- Start ---------- */
document.addEventListener("DOMContentLoaded", function () {
  if (document.getElementById("saved-list")) { initProductsPage(); }
  if (document.getElementById("preorder-form")) { initContactPage(); }
});
