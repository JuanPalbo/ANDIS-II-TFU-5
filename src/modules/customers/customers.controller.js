const customersService = require('./customers.service');

async function createCustomer(req, res) {
  try {
    const customer = await customersService.createCustomer(req.body);
    res.json(customer);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function getCustomers(req, res) {
  const customers = await customersService.getCustomers();
  res.json(customers);
}

async function getCustomer(req, res) {
  const customer = await customersService.getCustomerById(req.params.id);
  if (!customer) {
    return res.status(404).json({ error: 'Customer not found' });
  }
  res.json(customer);
}

module.exports = {
  createCustomer,
  getCustomers,
  getCustomer,
};
