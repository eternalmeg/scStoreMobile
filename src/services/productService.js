import { request } from './requestHelper';

export async function getCatalog({ page = 1, search = '', category = 'All', sort = 'default' } = {}) {
    let path = `/devices/catalog?page=${page}&search=${encodeURIComponent(search)}&sort=${encodeURIComponent(sort)}`;
    if (category !== 'All') {
        path += `&category=${encodeURIComponent(category)}`;
    }
    const result = await request(path);
    if (!result || !Array.isArray(result.items) || !Array.isArray(result.categories) ||
        result.categories.some(category => typeof category !== 'string') ||
        !Number.isInteger(result.page) || result.page < 1 || typeof result.hasMore !== 'boolean') {
        throw new Error('Unexpected product list. Please try again.');
    }
    if (result.items.some(product =>
        !product || typeof product._id !== 'string' ||
        typeof product.brand !== 'string' || typeof product.model !== 'string' ||
        typeof product.price !== 'number'
    )) {
        throw new Error('Unexpected product data. Please try again.');
    }
    return result;
}

export async function getAll() {
    const products = await request('/devices');
    if (!Array.isArray(products)) {
        throw new Error('Unexpected product list. Please try again.');
    }
    if (products.some(product =>
        !product || typeof product._id !== 'string' ||
        typeof product.brand !== 'string' || typeof product.model !== 'string' ||
        typeof product.price !== 'number'
    )) {
        throw new Error('Unexpected product data. Please try again.');
    }
    return products;
}

export async function getOne(productId) {
    const product = await request(`/devices/${productId}`);
    if (!product || typeof product._id !== 'string' ||
        typeof product.brand !== 'string' || typeof product.model !== 'string' ||
        typeof product.price !== 'number') {
        throw new Error('Unexpected product data. Please try again.');
    }
    return product;
}
