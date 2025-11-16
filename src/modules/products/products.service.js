const Product = require('./products.model');

async function createProduct(data) {
  const product = new Product(data);
  await product.save();
  return product;
}

async function getProducts() {
  return Product.find();
}

async function getProductById(id) {
  return Product.findById(id);
}

module.exports = {
  createProduct,
  getProducts,
  getProductById,
};
