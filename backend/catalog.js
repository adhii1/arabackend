const crypto = require("node:crypto");
const products = require("./products.json");
const byName = new Map(products.map((product) => [product.name, product]));

if (
  byName.size !== products.length ||
  products.some(
    (product) =>
      !product.name ||
      !product.image ||
      (product.price !== null &&
        (!Number.isSafeInteger(product.price) || product.price < 1)) ||
      (product.category === "idols" &&
        (!Array.isArray(product.sizes) ||
          !product.sizes.length ||
          product.sizes.some(
            (size) => !Number.isSafeInteger(size) || size < 1,
          ) ||
          new Set(product.sizes).size !== product.sizes.length)) ||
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
      product.price === null ||
      (product.category === "idols"
        ? !product.sizes.includes(line.size)
        : line.size !== undefined) ||
      !Number.isSafeInteger(line.qty) ||
      line.qty < 1
    )
      return null;
    const key = JSON.stringify([product.name, line.size]);
    if (seen.has(key)) return null;
    seen.add(key);
    const item = { name: product.name, price: product.price, qty: line.qty };
    if (line.size !== undefined) item.size = line.size;
    items.push(item);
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
