import { useCallback, useEffect, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CartContext } from './CartContext';
import { useAuth } from './useAuth';
import * as orderService from '../services/orderService';

function readCart(value) {
    let items = [];
    if (value !== null) items = JSON.parse(value);
    if (!Array.isArray(items)) throw new Error('Invalid saved cart.');
    const ids = new Set();
    return items.map(item => {
        if (!item || typeof item.id !== 'string' || !/^[a-f\d]{24}$/i.test(item.id)) {
            throw new Error('Invalid saved product.');
        }
        if (typeof item.name !== 'string' || !item.name.trim() || !Number.isFinite(item.price) || item.price < 0) {
            throw new Error('Invalid saved product.');
        }
        if (!Number.isSafeInteger(item.quantity) || item.quantity < 1 || ids.has(item.id)) {
            throw new Error('Invalid saved quantity.');
        }
        ids.add(item.id);
        let image = '';
        if (typeof item.image === 'string') image = item.image;
        return { id: item.id, name: item.name, price: item.price, quantity: item.quantity, image };
    });
}

export function CartProvider({ children }) {
    const { user, token } = useAuth();
    let storageKey = null;
    if (user) storageKey = `scstore.cart.${user._id}`;
    const [cartItems, setCartItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [ready, setReady] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const working = useRef(false);
    const operationId = useRef(0);
    const itemsRef = useRef([]);
    const checkoutRequest = useRef(null);
    const confirmedRef = useRef(null);
    const [confirmedOrder, setConfirmedOrder] = useState(null);
    const [cleanupPending, setCleanupPending] = useState(false);

    const reload = useCallback(async () => {
        if (working.current || confirmedRef.current) return;
        const id = operationId.current;
        working.current = true;
        setLoading(true);
        setError('');
        try {
            let items = [];
            if (storageKey) {
                const value = await AsyncStorage.getItem(storageKey);
                items = readCart(value);
            }
            if (id !== operationId.current) return;
            itemsRef.current = items;
            setCartItems(items);
            setReady(Boolean(storageKey));
        } catch {
            if (id === operationId.current) {
                setReady(false);
                setError('Could not load your saved cart. Please try again.');
            }
        } finally {
            if (id === operationId.current) {
                working.current = false;
                setLoading(false);
            }
        }
    }, [storageKey]);

    useEffect(() => {
        working.current = false;
        const id = operationId.current;
        void Promise.resolve().then(() => {
            if (id === operationId.current) return reload();
        });
        return () => { operationId.current += 1; };
    }, [reload]);

    async function changeCart(update) {
        if (working.current || !storageKey || !ready || confirmedRef.current) return false;
        const id = operationId.current;
        working.current = true;
        setBusy(true);
        setError('');
        try {
            const items = update(itemsRef.current);
            await AsyncStorage.setItem(storageKey, JSON.stringify(items));
            if (id !== operationId.current) return false;
            itemsRef.current = items;
            setCartItems(items);
            checkoutRequest.current = null;
            setConfirmedOrder(null);
            return true;
        } catch {
            if (id === operationId.current) {
                setError('Could not save your cart on this device. Please try again.');
            }
            return false;
        } finally {
            if (id === operationId.current) {
                working.current = false;
                setBusy(false);
            }
        }
    }

    function addToCart(product) {
        if (!product || typeof product._id !== 'string' || !/^[a-f\d]{24}$/i.test(product._id) ||
            typeof product.brand !== 'string' || typeof product.model !== 'string' ||
            !Number.isFinite(product.price) || product.price < 0 || product.quantity === 0) return false;
        let image = '';
        if (Array.isArray(product.images) && typeof product.images[0] === 'string') image = product.images[0];
        return changeCart(items => {
            const existing = items.find(item => item.id === product._id);
            let quantity = 1;
            if (existing) quantity = existing.quantity + 1;
            if (!Number.isSafeInteger(quantity)) throw new Error('Invalid quantity.');
            const item = { id: product._id, name: `${product.brand} ${product.model}`, price: product.price, quantity, image };
            if (existing) return items.map(current => current.id === product._id ? item : current);
            return [...items, item];
        });
    }

    function changeQuantity(productId, delta) {
        const item = itemsRef.current.find(item => item.id === productId);
        if (!item) return;
        const quantity = item.quantity + delta;
        if (!Number.isSafeInteger(quantity) || quantity < 1) return;
        return changeCart(items => items.map(item => item.id === productId ? { ...item, quantity } : item));
    }

    function removeItem(productId) {
        return changeCart(items => items.filter(item => item.id !== productId));
    }

    async function removeOrderedItems(order) {
        const saved = readCart(await AsyncStorage.getItem(storageKey));
        const remaining = saved.map(item => {
            const ordered = order.items.find(ordered => ordered.device === item.id);
            if (!ordered) return item;
            return { ...item, quantity: Math.max(0, item.quantity - ordered.quantity) };
        }).filter(item => item.quantity > 0);
        await AsyncStorage.setItem(storageKey, JSON.stringify(remaining));
        return remaining;
    }

    async function finishCheckout() {
        if (working.current || !confirmedRef.current) return;
        const id = operationId.current;
        working.current = true;
        setBusy(true);
        try {
            const remaining = await removeOrderedItems(confirmedRef.current);
            if (id !== operationId.current) return;
            itemsRef.current = remaining;
            setCartItems(remaining);
            confirmedRef.current = null;
            checkoutRequest.current = null;
            setCleanupPending(false);
            setError('');
        } catch {
            if (id === operationId.current) setError('Your order was placed. Could not clear the saved cart. Please try again.');
        } finally {
            if (id === operationId.current) {
                working.current = false;
                setBusy(false);
            }
        }
    }

    async function checkout(delivery) {
        if (working.current || !storageKey || !token || !ready || itemsRef.current.length === 0) return null;
        if (confirmedRef.current) return confirmedRef.current;
        const id = operationId.current;
        const items = itemsRef.current;
        const signature = JSON.stringify({ items, delivery });
        if (!checkoutRequest.current || checkoutRequest.current.signature !== signature) {
            const requestId = `${Date.now()}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
            checkoutRequest.current = { signature, requestId };
        }
        working.current = true;
        setBusy(true);
        setError('');
        try {
            const order = await orderService.createOrder(items, delivery, token, checkoutRequest.current.requestId);
            if (order.user !== user._id) throw new Error('Could not confirm your order. Please try again.');
            if (id === operationId.current) {
                confirmedRef.current = order;
                setConfirmedOrder(order);
            }
            try {
                const remaining = await removeOrderedItems(order);
                if (id === operationId.current) {
                    itemsRef.current = remaining;
                    setCartItems(remaining);
                    confirmedRef.current = null;
                    checkoutRequest.current = null;
                    setCleanupPending(false);
                }
            } catch {
                if (id === operationId.current) {
                    setCleanupPending(true);
                    setError('Your order was placed. Could not clear the saved cart. Please try again.');
                }
            }
            return order;
        } catch (err) {
            if (id === operationId.current) setError(err.message || 'Could not place your order. Please try again.');
            return null;
        } finally {
            if (id === operationId.current) {
                working.current = false;
                setBusy(false);
            }
        }
    }

    const total = cartItems.reduce((sum, item) => sum + Math.round(item.price * 100) * item.quantity, 0) / 100;

    return (
        <CartContext.Provider value={{ cartItems, total, loading, ready, busy, error, reload, addToCart, changeQuantity, removeItem, checkout, confirmedOrder, cleanupPending, finishCheckout }}>
            {children}
        </CartContext.Provider>
    );
}
