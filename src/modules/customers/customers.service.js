const Customer = require('./customers.model');

async function createCustomer(data) {
  const customer = new Customer(data);
  await customer.save();
  return customer;
}

async function getCustomers() {
  return Customer.find();
}

async function getCustomerById(id) {
  return Customer.findById(id);
}

module.exports = {
  createCustomer,
  getCustomers,
  getCustomerById,
};
