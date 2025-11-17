const Order = require('../orders/orders.model');
const Customer = require('../customers/customers.model');
const Product = require('../products/products.model');

class SoapOrderService {
  
  async createOrder(args) {
    try {
      console.log('SOAP - Creating order with args:', args);
      
      const { customerId } = args;
      let { items } = args;
      
      // Validar que el cliente existe
      const customer = await Customer.findById(customerId);
      if (!customer) {
        throw new Error('CLIENT_NOT_FOUND: Customer not found');
      }

      let total = 0;
      const enrichedItems = [];

      // Validar que hay items
      if (!items || !items.item) {
        throw new Error('NO_ITEMS: At least one item is required');
      }

      // Asegurar que items.item sea un array
      const rawItems = Array.isArray(items.item) ? items.item : [items.item];

      // Validar productos y calcular total
      for (const item of rawItems) {
        const productId = item.productId;
        const quantity = Number(item.quantity);
        const product = await Product.findById(productId);
        if (!product) {
          throw new Error(`PRODUCT_NOT_FOUND: Product ${productId} not found`);
        }

        if (Number.isNaN(quantity) || quantity <= 0) {
          throw new Error('INVALID_QUANTITY: Quantity must be a positive number');
        }

        if (product.stock < quantity) {
          throw new Error(`INSUFFICIENT_STOCK: Not enough stock for product ${product.name}`);
        }

        const price = product.price;
        total += price * quantity;

        enrichedItems.push({
          productId: productId,
          quantity: quantity,
          price: price,
          productName: product.name
        });

        // Actualizar stock
        product.stock -= quantity;
        await product.save();
      }

      // Crear la orden
      const order = new Order({
        customerId,
        items: enrichedItems,
        total
      });

      await order.save();

      return {
        success: true,
        orderId: order._id.toString(),
        customerName: customer.name,
        total: total,
        items: {
          item: enrichedItems
        },
        createdAt: order._id.getTimestamp().toISOString()
      };

    } catch (error) {
      console.error('SOAP - Error creating order:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  async getOrder(args) {
    try {
      const { orderId } = args;
      const order = await Order.findById(orderId);
      
      if (!order) {
        throw new Error('ORDER_NOT_FOUND');
      }

      const customer = await Customer.findById(order.customerId);

      return {
        success: true,
        order: {
          orderId: order._id.toString(),
          customerId: order.customerId,
          customerName: customer ? customer.name : 'Unknown',
          total: order.total,
          items: {
            item: order.items
          },
          createdAt: order._id.getTimestamp().toISOString()
        }
      };

    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  async getOrdersByCustomer(args) {
    try {
      const { customerId } = args;
      const orders = await Order.find({ customerId });
      const customer = await Customer.findById(customerId);

      if (!customer) {
        throw new Error('CLIENT_NOT_FOUND');
      }

      return {
        success: true,
        customer: {
          id: customer._id.toString(),
          name: customer.name,
          email: customer.email
        },
        orders: {
          order: orders.map(order => ({
            orderId: order._id.toString(),
            total: order.total,
            itemCount: order.items.length,
            createdAt: order._id.getTimestamp().toISOString()
          }))
        }
      };

    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  async listOrders() {
    try {
      const orders = await Order.find().limit(10); // Limitar para no sobrecargar
      const enrichedOrders = [];

      for (const order of orders) {
        const customer = await Customer.findById(order.customerId);
        enrichedOrders.push({
          orderId: order._id.toString(),
          customerId: order.customerId,
          customerName: customer ? customer.name : 'Unknown',
          total: order.total,
          itemCount: order.items.length,
          createdAt: order._id.getTimestamp().toISOString()
        });
      }

      return {
        success: true,
        orders: {
          order: enrichedOrders
        }
      };

    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }
}

module.exports = new SoapOrderService();