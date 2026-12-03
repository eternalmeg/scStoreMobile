import { Pressable, StyleSheet } from 'react-native';
import { Link } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';

export default function BackButton({ href, disabled = false, accessibilityLabel }) {
    return (
        <Link href={href} dismissTo asChild>
            <Pressable
                style={styles.button}
                disabled={disabled}
                accessibilityRole="button"
                accessibilityLabel={accessibilityLabel}
                accessibilityState={{ disabled }}
            >
                <Ionicons name="arrow-back" size={24} color="#222222" />
            </Pressable>
        </Link>
    );
}

const styles = StyleSheet.create({
    button: {
        width: 48,
        height: 48,
        marginHorizontal: -10,
        alignItems: 'center',
        justifyContent: 'center',
    },
});
