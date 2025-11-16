const express = require('express');
const productsController = require('./products.controller');

const router = express.Router();

router.post('/', productsController.createProduct);
router.get('/', productsController.getProducts);
router.get('/:id', productsController.getProduct);

module.exports = router;
