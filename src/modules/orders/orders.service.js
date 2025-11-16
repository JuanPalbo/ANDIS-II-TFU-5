const Order = require('./orders.model');
const customersService = require('../customers/customers.service');
const productsService = require('../products/products.service');

async function createOrder({ customerId, items }) {
  const customer = await customersService.getCustomerById(customerId);
  if (!customer) {
    const error = new Error('Customer not found');
    error.statusCode = 404;
    throw error;
  }

  let total = 0;
  const enrichedItems = [];

  for (const item of items) {
    const product = await productsService.getProductById(item.productId);
    if (!product) {
      const error = new Error('Product not found');
      error.statusCode = 404;
      throw error;
    }

    const price = product.price || 0;
    total += price * item.quantity;

    enrichedItems.push({
      productId: item.productId,
      quantity: item.quantity,
      price,
    });
  }

  const order = new Order({ customerId, items: enrichedItems, total });
  await order.save();
  return order;
}

async function getOrders() {
  return Order.find();
}

module.exports = {
  createOrder,
  getOrders,
};
