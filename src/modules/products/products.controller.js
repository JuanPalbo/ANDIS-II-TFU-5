const productsService = require('./products.service');

async function createProduct(req, res) {
  try {
    const product = await productsService.createProduct(req.body);
    res.json(product);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function getProducts(req, res) {
  const products = await productsService.getProducts();
  res.json(products);
}

async function getProduct(req, res) {
  const product = await productsService.getProductById(req.params.id);
  if (!product) {
    return res.status(404).json({ error: 'Not found' });
  }
  res.json(product);
}

module.exports = {
  createProduct,
  getProducts,
  getProduct,
};
