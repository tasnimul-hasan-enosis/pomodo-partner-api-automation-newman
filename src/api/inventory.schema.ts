/**
 * JSON Schema of GET /api/v1/partners/inventory.
 * Used by the Postman collection generator. Products intentionally allow additional
 * properties because "new optional fields may be added later; nothing is renamed or removed".
 */
const nullableString = { type: ['string', 'null'] };

export const taxSchema = {
  type: 'object',
  required: ['id', 'name', 'type', 'amount'],
  properties: {
    id: { type: 'string' },
    name: { type: 'string' },
    type: { enum: ['percentage', 'flat'] },
    amount: { type: 'number' },
  },
};

export const priceSchema = {
  type: 'object',
  required: ['id', 'price_level_id', 'price_level', 'price'],
  properties: {
    id: { type: 'string' },
    price_level_id: { type: 'integer' },
    price_level: { type: 'string' },
    price: { type: 'number' },
  },
};

export const productSchema = {
  type: 'object',
  required: [
    'id', 'item_code', 'description', 'extended_description', 'package_size', 'size',
    'manufacturer', 'department', 'category', 'taxes', 'prices', 'cost',
    'quantity_on_hand', 'quantity_available', 'active', 'created_at', 'updated_at',
  ],
  properties: {
    id: { type: 'string' },
    item_code: { type: 'string' },
    description: { type: 'string' },
    extended_description: nullableString,
    package_size: nullableString,
    size: nullableString,
    manufacturer: nullableString,
    department: nullableString,
    category: nullableString,
    taxes: { type: 'array', items: taxSchema },
    prices: { type: 'array', items: priceSchema },
    cost: { type: 'number' },
    quantity_on_hand: { type: 'number' },
    quantity_available: { type: 'number' },
    active: { type: 'boolean' },
    created_at: { type: 'string' },
    updated_at: { type: 'string' },
  },
};

export const inventoryResponseSchema = {
  type: 'object',
  required: ['count', 'products'],
  properties: {
    count: { type: 'integer', minimum: 0 },
    products: { type: 'array', items: productSchema },
  },
};

export const errorSchema = {
  type: 'object',
  required: ['error'],
  properties: {
    error: {
      type: 'object',
      required: ['code', 'message'],
      properties: { code: { type: 'string', minLength: 1 }, message: { type: 'string', minLength: 1 } },
    },
  },
};
