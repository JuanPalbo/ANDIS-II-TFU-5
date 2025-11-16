const express = require('express');

const customersRoutes = require('../modules/customers/customers.routes');
const productsRoutes = require('../modules/products/products.routes');
const ordersRoutes = require('../modules/orders/orders.routes');

const router = express.Router();

router.use('/customers', customersRoutes);
router.use('/products', productsRoutes);
router.use('/orders', ordersRoutes);

module.exports = router;
