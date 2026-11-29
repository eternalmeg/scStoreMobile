import { ActivityIndicator, Image, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Link } from 'expo-router';
import { useCart } from '../context/useCart';

function formatPrice(price) {
    return `${price.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })} €`;
}

export default function CartScreen() {
    const { cartItems, total, loading, ready, busy, error, reload, changeQuantity, removeItem, cleanupPending, finishCheckout } = useCart();
    const disabled = loading || busy || !ready || cleanupPending;
    return (
        <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
            <ScrollView style={styles.scroll} contentContainerStyle={styles.content} refreshControl={<RefreshControl refreshing={loading} onRefresh={() => { void reload(); }} />}>
                <Text style={styles.title} accessibilityRole="header">Cart</Text>
                {loading && <ActivityIndicator size="large" color="#946A00" accessibilityLabel="Loading cart" />}
                {busy && <ActivityIndicator color="#946A00" accessibilityLabel="Updating cart" />}
                {error ? (
                    <View style={styles.status}>
                        <Text style={styles.error} accessibilityRole="alert">{error}</Text>
                        <Pressable onPress={() => { if (cleanupPending) void finishCheckout(); else void reload(); }} disabled={loading || busy} accessibilityRole="button">
                            <Text style={styles.continueText}>{cleanupPending ? 'Clear purchased items' : 'Try again'}</Text>
                        </Pressable>
                    </View>
                ) : null}
                {ready && !loading && cartItems.length === 0 && <Text style={styles.empty}>Your cart is empty.</Text>}

                <View style={styles.items}>
                    {cartItems.map((item) => (
                        <View key={item.id} style={styles.item}>
                            <View style={styles.imageFrame}>
                                {item.image ? (
                                    <Image
                                        source={{ uri: item.image }}
                                        style={styles.productImage}
                                        resizeMode="contain"
                                        accessibilityLabel={item.name}
                                    />
                                ) : (
                                    <View style={styles.placeholder}>
                                        <Text style={styles.placeholderText}>No image</Text>
                                    </View>
                                )}
                            </View>

                            <View style={styles.itemInfo}>
                                <Text style={styles.productName}>{item.name}</Text>
                                <Text style={styles.price}>{formatPrice(item.price)}</Text>
                                <View style={styles.itemControls}>
                                    <View style={styles.quantityControl}>
                                        <Pressable style={styles.quantityStep} onPress={() => { void changeQuantity(item.id, -1); }} disabled={disabled || item.quantity === 1} accessibilityRole="button" accessibilityLabel={`Decrease quantity of ${item.name}`}>
                                            <Text style={styles.quantitySymbol}>−</Text>
                                        </Pressable>
                                        <Text style={styles.quantity}>{item.quantity}</Text>
                                        <Pressable style={styles.quantityStep} onPress={() => { void changeQuantity(item.id, 1); }} disabled={disabled} accessibilityRole="button" accessibilityLabel={`Increase quantity of ${item.name}`}>
                                            <Text style={styles.quantitySymbol}>+</Text>
                                        </Pressable>
                                    </View>
                                    <Pressable onPress={() => { void removeItem(item.id); }} disabled={disabled} accessibilityRole="button" accessibilityLabel={`Remove ${item.name}`} hitSlop={8}>
                                        <Text style={styles.remove}>Remove</Text>
                                    </Pressable>
                                </View>
                            </View>
                        </View>
                    ))}
                </View>

                <View style={styles.summary}>
                    <View style={styles.totalRow}>
                        <Text style={styles.totalLabel}>Total:</Text>
                        <Text style={styles.totalValue}>{formatPrice(total)}</Text>
                    </View>
                    <View style={styles.actions}>
                        <Link href="/cart/checkout" asChild>
                            <Pressable style={StyleSheet.flatten([styles.checkoutButton, (disabled || cartItems.length === 0) && styles.disabledButton])} disabled={disabled || cartItems.length === 0} accessibilityRole="button">
                                <Text style={styles.checkoutText}>Proceed to checkout</Text>
                            </Pressable>
                        </Link>
                        <Link href="/catalog" asChild>
                            <Pressable style={styles.continueButton} accessibilityRole="button">
                                <Text style={styles.continueText}>Continue shopping</Text>
                            </Pressable>
                        </Link>
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    status: {
        gap: 12,
        marginBottom: 20,
    },
    error: {
        fontSize: 14,
        lineHeight: 22,
        color: '#B42318',
    },
    empty: {
        fontSize: 16,
        lineHeight: 24,
        color: '#666666',
    },
    disabledButton: {
        opacity: 0.65,
    },
    screen: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    scroll: {
        flex: 1,
    },
    content: {
        paddingHorizontal: 16,
        paddingTop: 16,
        paddingBottom: 48,
    },
    title: {
        fontSize: 28,
        fontWeight: '700',
        color: '#222222',
        marginBottom: 24,
    },
    items: {
        gap: 12,
    },
    item: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 12,
        padding: 12,
        borderRadius: 14,
        backgroundColor: '#F6F6F6',
    },
    imageFrame: {
        width: 80,
        height: 80,
        flexShrink: 0,
        padding: 6,
        borderRadius: 10,
        backgroundColor: '#FFFFFF',
    },
    productImage: {
        width: '100%',
        height: '100%',
    },
    placeholder: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 6,
        backgroundColor: '#EEEEEE',
    },
    placeholderText: {
        fontSize: 12,
        color: '#777777',
        textAlign: 'center',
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
    price: {
        marginTop: 6,
        fontSize: 16,
        fontWeight: '700',
        color: '#946A00',
    },
    itemControls: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: 12,
        marginTop: 12,
    },
    quantityControl: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#D5D5D5',
        borderRadius: 8,
        backgroundColor: '#FFFFFF',
    },
    quantityStep: {
        width: 30,
        minHeight: 32,
        alignItems: 'center',
        justifyContent: 'center',
    },
    quantitySymbol: {
        fontSize: 20,
        color: '#333333',
    },
    quantity: {
        minWidth: 28,
        textAlign: 'center',
        fontSize: 14,
        fontWeight: '600',
        color: '#222222',
    },
    remove: {
        fontSize: 13,
        color: '#666666',
        textDecorationLine: 'underline',
    },
    summary: {
        marginTop: 24,
        paddingTop: 20,
        borderTopWidth: 1,
        borderTopColor: '#E5E5E5',
    },
    totalRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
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
    actions: {
        gap: 12,
        marginTop: 24,
    },
    checkoutButton: {
        minHeight: 52,
        paddingHorizontal: 20,
        paddingVertical: 14,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 12,
        backgroundColor: '#222222',
    },
    checkoutText: {
        fontSize: 16,
        fontWeight: '700',
        color: '#FFFFFF',
        textAlign: 'center',
    },
    continueButton: {
        minHeight: 52,
        paddingHorizontal: 20,
        paddingVertical: 14,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: '#333333',
        borderRadius: 12,
        backgroundColor: '#FFFFFF',
    },
    continueText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#333333',
        textAlign: 'center',
    },
});
