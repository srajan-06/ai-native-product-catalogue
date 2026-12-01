import express from 'express';
import cors from 'cors';
import { FakeStoreProductSource } from './products/fake-store-product-source.js';
import { ProductService } from './products/product-service.js';
import { ConsoleEmailSender } from './enquiries/console-email-sender.js';
import { EnquiryService } from './enquiries/enquiry-service.js';

const app = express();
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

const enquiryService = new EnquiryService(new ConsoleEmailSender());
const productService = new ProductService(new FakeStoreProductSource());

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok' });
});

app.post('/api/enquiries', async (request, response, next) => {
    try {
      const { productId, name, email, phone, message } = request.body ?? {};
  
      if (
        !Number.isInteger(productId) ||
        productId < 1 ||
        typeof name !== 'string' ||
        name.trim().length < 2 ||
        typeof email !== 'string' ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
        (phone !== undefined && typeof phone !== 'string') ||
        (message !== undefined && typeof message !== 'string')
      ) {
        response.status(400).json({ error: 'Please provide valid enquiry details' });
        return;
      }
  
      await enquiryService.submit({
        productId,
        name: name.trim(),
        email: email.trim(),
        phone: typeof phone === 'string' ? phone.trim() : undefined,
        message: typeof message === 'string' ? message.trim() : undefined
      });
  
      response.status(201).json({
        message: 'Thank you. Your enquiry has been received.'
      });
    } catch (error) {
      next(error);
    }
  });

app.get('/api/products/featured', async (_request, response, next) => {
  try {
    response.json(await productService.getFeatured());
  } catch (error) {
    next(error);
  }
});

app.get('/api/categories', async (_request, response, next) => {
  try {
    response.json(await productService.getCategories());
  } catch (error) {
    next(error);
  }
});

app.get('/api/categories/:category/products', async (request, response, next) => {
  try {
    const products = await productService.getAll({
      category: request.params.category
    });
    response.json(products);
  } catch (error) {
    next(error);
  }
});

app.get('/api/products', async (request, response, next) => {
  try {
    const search =
      typeof request.query.q === 'string' ? request.query.q : undefined;
    response.json(await productService.getAll({ search }));
  } catch (error) {
    next(error);
  }
});

app.get('/api/products/:id', async (request, response, next) => {
  try {
    const id = Number(request.params.id);

    if (!Number.isInteger(id) || id < 1) {
      response.status(400).json({ error: 'Product id must be a positive integer' });
      return;
    }

    const product = await productService.getById(id);

    if (!product) {
      response.status(404).json({ error: 'Product not found' });
      return;
    }

    response.json(product);
  } catch (error) {
    next(error);
  }
});

app.use(
  (
    error: unknown,
    _request: express.Request,
    response: express.Response,
    _next: express.NextFunction
  ) => {
    console.error(error);
    response.status(502).json({ error: 'Unable to load catalogue data' });
  }
);

const port = Number(process.env.PORT ?? 3000);
app.listen(port, () => {
  console.log(`Catalogue API listening on http://localhost:${port}`);
});