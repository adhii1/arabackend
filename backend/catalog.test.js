const test = require("node:test");
const assert = require("node:assert/strict");
const { quote, products } = require("./catalog");
test("mixed orders use catalog prices in paise", () => {
  const cart = [
    { name: "Lavender (Big Box)", qty: 2, price: 1 },
    { name: "Rose (Dhoop)", qty: 1 },
  ];
  assert.equal(quote(cart).amount, 68900);
  assert.notEqual(
    quote(cart).digest,
    quote([{ name: "Rose (Big Box)", qty: 2 }, cart[1]]).digest,
  );
  for (const product of products.filter((p) => p.price !== null && !p.sizes))
    assert.equal(
      quote([{ name: product.name, qty: 1 }]).amount,
      product.price * 100,
    );
});
test("rejects empty, duplicate, unknown and invalid lines", () => {
  const line = { name: "Rose (Big Box)", qty: 1 };
  for (const cart of [
    null,
    [],
    [null],
    [line, line],
    [{ name: "constructor", qty: 2 }],
    ...[0, -1, 1.1, "2", Number.MAX_SAFE_INTEGER].map((qty) => [
      { ...line, qty },
    ]),
  ])
    assert.equal(quote(cart), null);
});

test("pending items cannot be charged, even if a browser submits a price", () => {
  for (const product of products.filter((p) => p.price === null)) {
    assert.equal(
      quote([
        { name: product.name, qty: 1, size: product.sizes?.[0], price: 1 },
      ]),
      null,
    );
  }
});
test("different heights are distinct order lines and are bound to the payment", (t) => {
  const idol = products.find((p) => p.category === "idols");
  const price = idol.price;
  t.after(() => {
    idol.price = price;
  });
  idol.price = 100;
  const line = { name: idol.name, qty: 1, size: 4 };
  assert.equal(quote([line, { ...line, size: 12 }]).amount, 20000);
  assert.notEqual(quote([line]).digest, quote([{ ...line, size: 5 }]).digest);
  assert.equal(quote([line, line]), null);
  for (const size of [undefined, 3, 13, "4"])
    assert.equal(quote([{ ...line, size }]), null);
  assert.equal(quote([{ ...line, name: "Rose (Big Box)" }]), null);
});
