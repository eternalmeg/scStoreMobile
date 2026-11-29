import { request } from './requestHelper';

export async function createOrder(items, delivery, token, requestId) {
    let order;
    try {
        order = await request('/cart/checkout', 'POST', {
            items: items.map(item => ({ productId: item.id, quantity: item.quantity })),
            delivery,
            paymentMethod: 'cash',
            requestId,
        }, token, 30000);
    } catch (error) {
        if (error.status === 401 || error.status === 403) {
            throw new Error('Please log in again to place your order.');
        }
        throw error;
    }
    if (!order || typeof order._id !== 'string' || !/^[a-f\d]{24}$/i.test(order._id) ||
        typeof order.user !== 'string' || !Array.isArray(order.items) || order.items.length === 0 ||
        !Number.isFinite(order.totalPrice) || order.totalPrice < 0 || order.requestId !== requestId) {
        throw new Error('Could not confirm your order. Please try again.');
    }
    const sameItems = order.items.length === items.length && items.every(item =>
        order.items.some(saved => saved.device === item.id && saved.quantity === item.quantity)
    );
    const sameDelivery = order.delivery && Object.keys(delivery).every(field => order.delivery[field] === delivery[field]);
    if (!sameItems || !sameDelivery || order.paymentMethod !== 'cash') {
        throw new Error('Could not confirm your order. Please try again.');
    }
    return order;
}
