const products = [
  { id: 1, name: "Notebook", price: 120, category: "Paper", image: "📓" },
  { id: 2, name: "Pen pack", price: 80, category: "Writing", image: "🖊️" },
  { id: 3, name: "Washi tape", price: 110, category: "Art", image: "🎀" },
  { id: 4, name: "Pencil pouch", price: 249, category: "Organisers", image: "👝" },
  { id: 5, name: "Ruler set", price: 60, category: "Tools", image: "📏" },
  { id: 6, name: "Crayons", price: 150, category: "Art", image: "🖍️" },
  { id: 7, name: "Scissors", price: 90, category: "Tools", image: "✂️" },
  { id: 8, name: "Sticky notes", price: 70, category: "Paper", image: "🗒️" }
  ,{ id: 9, name: "Watercolour set", price: 399, category: "Art", image: "🎨" },
  { id: 10, name: "Daily planner", price: 299, category: "Paper", image: "📔" }
];
const FREE_DELIVERY_FROM = 500;
const DELIVERY_FEE = 40;

const $ = (id) => document.getElementById(id);
const money = (n) => n.toLocaleString("en-IN", { style: "currency", currency: "INR" });
const find = (id) => products.find((p) => p.id === Number(id));

// Cart state: { productId: quantity }
let cart = {};
try {
  const saved = JSON.parse(localStorage.getItem("cart")) || {};
  for (const [id, qty] of Object.entries(saved)) {
    if (find(id) && Number.isInteger(qty) && qty > 0) cart[id] = qty;
  }
} catch {}

function addToCart(id) { changeQuantity(id, 1); }
function changeQuantity(id, delta) {
  cart[id] = (cart[id] || 0) + delta;
  if (cart[id] <= 0) delete cart[id];
  save();
}
function removeItem(id) { delete cart[id]; save(); }

function totals() {
  const entries = Object.entries(cart);
  const count = entries.reduce((sum, [, qty]) => sum + qty, 0);
  const subtotal = entries.reduce((sum, [id, qty]) => sum + find(id).price * qty, 0);
  const delivery = subtotal > 0 && subtotal < FREE_DELIVERY_FROM ? DELIVERY_FEE : 0;
  return { count, subtotal, delivery, total: subtotal + delivery };
}

function save() {
  try { localStorage.setItem("cart", JSON.stringify(cart)); } catch {}
  renderCart();
}

// Product data is written by us above, so it is safe to use in templates
$("products").innerHTML = products.map((p) => `
  <article class="card">
    <div class="image" role="img" aria-label="${p.name}">${p.image}</div>
    <h3>${p.name}</h3>
    <small>${p.category}</small>
    <p><strong>${money(p.price)}</strong></p>
    <button data-action="add" data-id="${p.id}">Add to cart</button>
  </article>`).join("");

function renderCart() {
  const t = totals();
  const rows = Object.entries(cart).map(([id, qty]) => {
    const p = find(id);
    const btn = (action, label, name) =>
      `<button data-action="${action}" data-id="${id}" aria-label="${name} ${p.name}">${label}</button>`;
    return `<tr><td>${p.name}</td>
      <td>${btn("minus", "−", "Decrease")} ${qty} ${btn("plus", "+", "Increase")}</td>
      <td>${money(p.price * qty)}</td>
      <td>${btn("remove", "Remove", "Remove")}</td></tr>`;
  }).join("");

  $("items").innerHTML = rows
    ? `<table><thead><tr><th>Item</th><th>Quantity</th><th>Line total</th><th></th></tr></thead><tbody>${rows}</tbody></table>`
    : "<p>Your cart is empty. Add something from the shop.</p>";

  $("summary").innerHTML = t.count
    ? `<p>Subtotal: ${money(t.subtotal)}<br>Delivery: ${t.delivery ? money(t.delivery) : "Free"}<br>
       <strong>Total: ${money(t.total)}</strong></p>`
    : "";
  $("count").textContent = t.count;
  $("checkout").disabled = !t.count;
}

let category = "All";
const categories = ["All", ...new Set(products.map((p) => p.category))];
$("filters").innerHTML = categories
  .map((c) => `<button data-category="${c}" aria-pressed="${c === "All"}">${c}</button>`).join("");

// Show only the cards that match both the search text and the category
function filterProducts() {
  const text = $("search").value.trim().toLowerCase();
  let shown = 0;
  document.querySelectorAll(".card").forEach((card, i) => {
    const p = products[i];
    const match = p.name.toLowerCase().includes(text) && (category === "All" || p.category === category);
    card.hidden = !match;
    if (match) shown++;
  });
  $("none").hidden = shown > 0;
}
$("search").addEventListener("input", filterProducts);
$("filters").addEventListener("click", (e) => {
  const chosen = e.target.dataset.category;
  if (!chosen) return;
  category = chosen;
  for (const b of $("filters").children) b.setAttribute("aria-pressed", b.dataset.category === chosen);
  filterProducts();
});

document.addEventListener("click", (e) => {
  const button = e.target.closest("[data-action]");
  if (!button) return;
  const { action, id } = button.dataset;
  if (action === "add") addToCart(id);
  if (action === "plus") changeQuantity(id, 1);
  if (action === "minus") changeQuantity(id, -1);
  if (action === "remove") removeItem(id);
});

$("checkout").addEventListener("click", () => {
  const t = totals();
  $("preview").innerHTML = Object.entries(cart)
    .map(([id, qty]) => `<li>${find(id).name} × ${qty} = ${money(find(id).price * qty)}</li>`).join("");
  $("previewTotal").textContent =
    `${t.count} item(s). Delivery: ${money(t.delivery)}. Total: ${money(t.total)}`;
  $("dialog").showModal();
});

renderCart();
