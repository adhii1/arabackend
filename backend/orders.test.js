const { test } = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");

test("checkout binds the catalog quote to the gateway order", async (t) => {
  process.env.RAZORPAY_KEY_ID = "test";
  process.env.RAZORPAY_KEY_SECRET = "fake";
  process.env.GOOGLE_SHEETS_ID = "";
  process.env.EMAIL_USER = "";
  let order;
  const gateway = require.resolve("razorpay");
  require("razorpay");
  require.cache[gateway].exports = class {
    orders = {
      create: async (options) => (order = { ...options, id: "order_1" }),
      fetch: async () => order,
    };
  };
  const server = require("./server").listen(0, "127.0.0.1");
  t.after(() => server.close());
  await require("node:events").once(server, "listening");
  const api = "http://127.0.0.1:" + server.address().port + "/api/";
  const post = (path, body) =>
    fetch(api + path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  const products = await (await fetch(api + "products")).json();
  assert.equal(new Set(products.map((p) => p.category)).size, 5);
  const cart = [
    { name: "Rose (Big Box)", qty: 2, price: 1 },
    { name: "Rose (Small Box)", qty: 1 },
  ];
  const result = await (await post("create-order", { cart })).json();
  assert.equal(result.amount, 68900);
  const payment = {
    razorpay_order_id: result.orderId,
    razorpay_payment_id: "pay_1",
    razorpay_signature: crypto
      .createHmac("sha256", "fake")
      .update("order_1|pay_1")
      .digest("hex"),
    amount: result.amount,
    cart,
    customer: {},
  };
  const verify = (changes) =>
    post("verify-payment", { ...payment, ...changes });
  assert.equal((await verify({ amount: 1 })).status, 400);
  assert.equal(
    (await verify({ cart: [{ name: "Lavender (Big Box)", qty: 2 }, cart[1]] }))
      .status,
    400,
  );
  assert.equal((await verify({})).status, 200);
});
