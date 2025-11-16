const ordersService = require('./orders.service');

async function createOrder(req, res) {
  try {
    const order = await ordersService.createOrder(req.body);
    res.json(order);
  } catch (err) {
    const status = err.statusCode || 500;
    res.status(status).json({ error: err.message });
  }
}

async function getOrders(req, res) {
  const orders = await ordersService.getOrders();
  res.json(orders);
}

module.exports = {
  createOrder,
  getOrders,
};
