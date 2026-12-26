const crypto = require("node:crypto");
const products = require("./products.json");
const byName = new Map(products.map((product) => [product.name, product]));

if (
  byName.size !== products.length ||
  products.some(
    (product) =>
      !product.name ||
      !product.image ||
      !Number.isSafeInteger(product.price) ||
      product.price < 1 ||
      !["coins", "idols", "big", "small", "cones"].includes(product.category),
  )
)
  throw new Error("Invalid or duplicate catalog entry");

function quote(cart) {
  if (!Array.isArray(cart) || !cart.length) return null;
  const seen = new Set();
  const items = [];
  let amount = 0;
  for (const line of cart) {
    const product = byName.get(line?.name);
    if (
      !product ||
      seen.has(line.name) ||
      !Number.isSafeInteger(line.qty) ||
      line.qty < 1
    )
      return null;
    seen.add(line.name);
    items.push({ name: product.name, price: product.price, qty: line.qty });
    amount += product.price * line.qty * 100;
  }
  if (!Number.isSafeInteger(amount)) return null;
  const digest = crypto
    .createHash("sha256")
    .update(JSON.stringify(items))
    .digest("hex");
  return { items, amount, digest };
}
module.exports = { products, quote };
