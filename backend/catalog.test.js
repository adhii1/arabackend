const test = require("node:test");
const assert = require("node:assert/strict");
const { quote, products } = require("./catalog");
test("mixed orders use catalog prices in paise", () => {
  const cart = [
    { name: "Lakshmi Coin", qty: 2, price: 1 },
    { name: "Rose (Dhoop)", qty: 1 },
  ];
  assert.equal(quote(cart).amount, 78700);
  assert.notEqual(
    quote(cart).digest,
    quote([{ name: "Shiva Coin", qty: 2 }, cart[1]]).digest,
  );
  for (const product of products)
    assert.equal(
      quote([{ name: product.name, qty: 1 }]).amount,
      product.price * 100,
    );
});
test("rejects empty, duplicate, unknown and invalid lines", () => {
  const line = { name: products[0].name, qty: 1 };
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
