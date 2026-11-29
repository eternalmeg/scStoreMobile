import { useRef, useState } from 'react';
import { ActivityIndicator, Keyboard, KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Link } from 'expo-router';
import { useAuth } from '../context/useAuth';
import { useCart } from '../context/useCart';

function formatPrice(price) {
    return `${price.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })} €`;
}

export default function CheckoutScreen() {
    const { user } = useAuth();
    const { cartItems, total, loading, ready, busy, error, reload, checkout, confirmedOrder, cleanupPending, finishCheckout } = useCart();
    let profileName = '';
    let profilePhone = '';
    if (user) {
        profileName = `${user.firstName} ${user.lastName}`;
        profilePhone = user.phone;
    }
    const [fullName, setFullName] = useState(profileName);
    const [phone, setPhone] = useState(profilePhone);
    const [city, setCity] = useState('');
    const [address, setAddress] = useState('');
    const [formError, setFormError] = useState('');
    const saving = useRef(false);
    const disabled = loading || busy || !ready || cartItems.length === 0;

    async function handlePlaceOrder() {
        if (saving.current || disabled || confirmedOrder) return;
        Keyboard.dismiss();
        setFormError('');
        const delivery = { fullName: fullName.trim(), phone: phone.trim(), city: city.trim(), address: address.trim() };
        if (delivery.fullName.length < 2 || delivery.fullName.length > 100) {
            setFormError('Full name must be between 2 and 100 characters.');
            return;
        }
        if (delivery.phone.length < 9 || delivery.phone.length > 30) {
            setFormError('Phone must be between 9 and 30 characters.');
            return;
        }
        if (delivery.city.length < 2 || delivery.city.length > 100) {
            setFormError('City must be between 2 and 100 characters.');
            return;
        }
        if (delivery.address.length < 5 || delivery.address.length > 300) {
            setFormError('Delivery address must be between 5 and 300 characters.');
            return;
        }
        saving.current = true;
        try {
            await checkout(delivery);
        } finally {
            saving.current = false;
        }
    }

    return (
        <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
            <KeyboardAvoidingView style={styles.keyboardArea} behavior="padding">
                <ScrollView
                    style={styles.scroll}
                    contentContainerStyle={styles.content}
                    keyboardShouldPersistTaps="handled"
                    keyboardDismissMode="on-drag"
                >
                    <View style={styles.header}>
                        <Link href="/cart" dismissTo asChild>
                            <Pressable disabled={busy} accessibilityRole="button" accessibilityLabel="Back to Cart" hitSlop={12}>
                                <Text style={styles.backArrow}>‹</Text>
                            </Pressable>
                        </Link>
                        <Text style={styles.title} accessibilityRole="header">Checkout</Text>
                    </View>

                    {loading && <ActivityIndicator size="large" color="#946A00" accessibilityLabel="Loading cart" />}
                    {error ? (
                        <View style={styles.section}>
                            <Text style={styles.error} accessibilityRole="alert">{error}</Text>
                            <Pressable onPress={() => { void reload(); }} disabled={loading || busy} accessibilityRole="button">
                                <Text style={styles.paymentText}>Try again</Text>
                            </Pressable>
                        </View>
                    ) : null}
                    {confirmedOrder && (
                        <View style={styles.section}>
                            <Text style={styles.sectionTitle} accessibilityRole="header">Order placed</Text>
                            <Text style={styles.paymentText}>Order #{confirmedOrder._id}</Text>
                            <Text style={styles.paymentText}>Total: {formatPrice(confirmedOrder.totalPrice)}</Text>
                            <Text style={styles.paymentText}>{confirmedOrder.delivery.fullName}, {confirmedOrder.delivery.phone}</Text>
                            <Text style={styles.paymentText}>{confirmedOrder.delivery.city}, {confirmedOrder.delivery.address}</Text>
                            <Text style={styles.paymentNotice}>Cash on delivery. No online payment has been taken.</Text>
                            {cleanupPending ? (
                                <Pressable style={styles.placeOrderButton} onPress={() => { void finishCheckout(); }} disabled={busy} accessibilityRole="button">
                                    <Text style={styles.placeOrderText}>Clear purchased items</Text>
                                </Pressable>
                            ) : <Link href="/cart" dismissTo style={styles.paymentText}>Back to Cart</Link>}
                        </View>
                    )}
                    {ready && !loading && cartItems.length === 0 && !confirmedOrder && (
                        <View style={styles.section}>
                            <Text style={styles.paymentNotice}>Your cart is empty.</Text>
                            <Link href="/catalog" style={styles.paymentText}>Continue shopping</Link>
                        </View>
                    )}
                    {cartItems.length > 0 && !confirmedOrder && <>
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle} accessibilityRole="header">Delivery details</Text>
                        <View style={styles.form}>
                            <View>
                                <Text style={styles.label}>Full name</Text>
                                <TextInput
                                    style={styles.input}
                                    value={fullName}
                                    onChangeText={setFullName}
                                    editable={!busy}
                                    placeholder="Enter your full name"
                                    placeholderTextColor="#999999"
                                    autoCapitalize="words"
                                    autoComplete="name"
                                    accessibilityLabel="Full name"
                                />
                            </View>
                            <View>
                                <Text style={styles.label}>Phone</Text>
                                <TextInput
                                    style={styles.input}
                                    value={phone}
                                    onChangeText={setPhone}
                                    editable={!busy}
                                    placeholder="Enter your phone number"
                                    placeholderTextColor="#999999"
                                    keyboardType="phone-pad"
                                    autoComplete="tel"
                                    accessibilityLabel="Phone"
                                />
                            </View>
                            <View>
                                <Text style={styles.label}>City</Text>
                                <TextInput
                                    style={styles.input}
                                    placeholder="Enter your city"
                                    placeholderTextColor="#999999"
                                    autoCapitalize="words"
                                    accessibilityLabel="City"
                                    value={city}
                                    onChangeText={setCity}
                                    editable={!busy}
                                />
                            </View>
                            <View>
                                <Text style={styles.label}>Delivery address</Text>
                                <TextInput
                                    style={[styles.input, styles.addressInput]}
                                    placeholder="Street, building, apartment"
                                    placeholderTextColor="#999999"
                                    autoCapitalize="sentences"
                                    autoComplete="street-address"
                                    multiline
                                    accessibilityLabel="Delivery address"
                                    value={address}
                                    onChangeText={setAddress}
                                    editable={!busy}
                                />
                            </View>
                        </View>
                    </View>

                    <View style={styles.section}>
                        <Text style={styles.sectionTitle} accessibilityRole="header">Payment method</Text>
                        <View style={styles.paymentOptions}>
                            <Pressable
                                style={styles.paymentOption}
                                accessibilityRole="radio"
                                accessibilityState={{ checked: true, disabled: true }}
                                accessibilityLabel="Cash on delivery"
                                disabled
                            >
                                <View style={[styles.radioCircle, styles.selectedRadio]}>
                                    <View style={styles.radioDot} />
                                </View>
                                <Text style={styles.paymentText}>Cash on delivery</Text>
                            </Pressable>
                            <Pressable
                                style={styles.paymentOption}
                                accessibilityRole="radio"
                                accessibilityState={{ checked: false, disabled: true }}
                                accessibilityLabel="Bank transfer, unavailable"
                                disabled
                            >
                                <View style={styles.radioCircle} />
                                <Text style={styles.paymentText}>Bank transfer (unavailable)</Text>
                            </Pressable>
                        </View>
                    </View>

                    <View style={styles.section}>
                        <Text style={styles.sectionTitle} accessibilityRole="header">Order summary</Text>
                        <View style={styles.summary}>
                            {cartItems.map((item) => (
                                <View key={item.id} style={styles.summaryItem}>
                                    <View style={styles.itemInfo}>
                                        <Text style={styles.productName}>{item.name}</Text>
                                        <Text style={styles.quantity}>Quantity: {item.quantity}</Text>
                                    </View>
                                    <Text style={styles.price}>{formatPrice(item.price * item.quantity)}</Text>
                                </View>
                            ))}
                            <View style={styles.totalRow}>
                                <Text style={styles.totalLabel}>Total:</Text>
                                <Text style={styles.totalValue}>{formatPrice(total)}</Text>
                            </View>
                        </View>
                    </View>

                    </>}
                    {formError ? <Text style={styles.error} accessibilityRole="alert">{formError}</Text> : null}
                    {!confirmedOrder && <Pressable style={[styles.placeOrderButton, disabled && styles.disabledButton]} onPress={handlePlaceOrder} disabled={disabled} accessibilityRole="button" accessibilityState={{ disabled, busy }}>
                        <Text style={styles.placeOrderText}>{busy ? 'Placing order...' : 'Place order'}</Text>
                    </Pressable>}
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    error: {
        fontSize: 14,
        lineHeight: 22,
        color: '#B42318',
        marginBottom: 12,
    },
    disabledButton: {
        opacity: 0.65,
    },
    screen: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    keyboardArea: {
        flex: 1,
    },
    scroll: {
        flex: 1,
    },
    content: {
        paddingHorizontal: 16,
        paddingTop: 16,
        paddingBottom: 48,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 28,
    },
    backArrow: {
        fontSize: 32,
        lineHeight: 36,
        color: '#333333',
    },
    title: {
        fontSize: 20,
        fontWeight: '700',
        color: '#222222',
    },
    section: {
        marginBottom: 28,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#222222',
        marginBottom: 16,
    },
    form: {
        gap: 16,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: '#666666',
        marginBottom: 6,
    },
    input: {
        minHeight: 48,
        paddingHorizontal: 12,
        paddingVertical: 12,
        borderWidth: 1,
        borderColor: '#D5D5D5',
        borderRadius: 10,
        fontSize: 16,
        color: '#222222',
        backgroundColor: '#FFFFFF',
    },
    addressInput: {
        minHeight: 88,
        textAlignVertical: 'top',
    },
    paymentOptions: {
        gap: 12,
    },
    paymentOption: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        padding: 16,
        borderRadius: 14,
        backgroundColor: '#F6F6F6',
    },
    radioCircle: {
        width: 20,
        height: 20,
        borderRadius: 10,
        borderWidth: 2,
        borderColor: '#999999',
        alignItems: 'center',
        justifyContent: 'center',
    },
    selectedRadio: {
        borderColor: '#946A00',
    },
    radioDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: '#946A00',
    },
    paymentText: {
        flex: 1,
        fontSize: 16,
        color: '#222222',
    },
    paymentNotice: {
        marginTop: 12,
        fontSize: 14,
        lineHeight: 20,
        color: '#666666',
    },
    summary: {
        padding: 16,
        borderRadius: 14,
        backgroundColor: '#F6F6F6',
    },
    summaryItem: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 12,
        marginBottom: 20,
    },
    itemInfo: {
        flex: 1,
        minWidth: 0,
    },
    productName: {
        fontSize: 16,
        lineHeight: 22,
        fontWeight: '600',
        color: '#222222',
    },
    quantity: {
        marginTop: 6,
        fontSize: 14,
        color: '#666666',
    },
    price: {
        fontSize: 16,
        lineHeight: 22,
        fontWeight: '700',
        color: '#946A00',
    },
    totalRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
        paddingTop: 20,
        borderTopWidth: 1,
        borderTopColor: '#E5E5E5',
    },
    totalLabel: {
        fontSize: 20,
        fontWeight: '700',
        color: '#222222',
    },
    totalValue: {
        fontSize: 24,
        fontWeight: '700',
        color: '#222222',
    },
    placeOrderButton: {
        minHeight: 52,
        paddingHorizontal: 20,
        paddingVertical: 14,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 12,
        backgroundColor: '#222222',
    },
    placeOrderText: {
        fontSize: 16,
        fontWeight: '700',
        color: '#FFFFFF',
        textAlign: 'center',
    },
});
