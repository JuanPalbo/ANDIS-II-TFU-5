const express = require('express');
const customersController = require('./customers.controller');

const router = express.Router();

router.post('/', customersController.createCustomer);
router.get('/', customersController.getCustomers);
router.get('/:id', customersController.getCustomer);

module.exports = router;
