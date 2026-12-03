import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Image, Keyboard, KeyboardAvoidingView, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Link, router, useIsFocused } from 'expo-router';
import { useAuth } from '../context/useAuth';
import * as profileService from '../services/profileService';
import * as cloudinaryService from '../services/cloudinaryService';
import BackButton from '../components/BackButton';

export default function EditProfileScreen() {
    const { user, token, updateProfile } = useAuth();
    const userId = user?._id;
    const focused = useIsFocused();
    const [firstName, setFirstName] = useState(user?.firstName || '');
    const [lastName, setLastName] = useState(user?.lastName || '');
    const [phone, setPhone] = useState(user?.phone || '');
    const [email, setEmail] = useState(user?.email || '');
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState('');
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [attempt, setAttempt] = useState(0);
    const [photo, setPhoto] = useState(null);
    const [choosingPhoto, setChoosingPhoto] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [photoError, setPhotoError] = useState('');
    const [needsSettings, setNeedsSettings] = useState(false);
    const saving = useRef(false);
    const picking = useRef(false);
    const originalPhone = useRef('');
    const operationId = useRef(0);

    useEffect(() => {
        if (!focused) return;
        const id = ++operationId.current;
        saving.current = false;
        picking.current = false;
        async function loadProfile() {
            setSubmitting(false);
            setChoosingPhoto(false);
            setUploading(false);
            setPhotoError('');
            setNeedsSettings(false);
            setLoading(true);
            setLoadError('');
            setError('');
            try {
                if (!userId || !token) throw new Error('Please log in to edit your profile.');
                const profile = await profileService.getProfile(token);
                if (id !== operationId.current) return;
                if (profile._id !== userId) throw new Error('Could not load your profile. Please try again.');
                setFirstName(profile.firstName);
                setLastName(profile.lastName);
                setPhone(profile.phone);
                originalPhone.current = profile.phone;
                setEmail(profile.email);
                if (profile.avatarUrl) {
                    setPhoto({ uri: profile.avatarUrl, uploadedUrl: profile.avatarUrl });
                } else {
                    setPhoto(null);
                }
            } catch (err) {
                if (id === operationId.current) {
                    setLoadError(err.status === 401 || err.status === 403
                        ? 'Please log in again to edit your profile.'
                        : 'Could not load your profile. Check your connection and try again.');
                }
            } finally {
                if (id === operationId.current) setLoading(false);
            }
        }
        void loadProfile();
        return () => { operationId.current += 1; };
    }, [focused, userId, token, attempt]);

    const ready = focused && !loading && !loadError && Boolean(userId && token);
    const busy = submitting || choosingPhoto;
    const initials = `${firstName[0] || ''}${lastName[0] || ''}` || email[0] || '';

    function showPhotoOptions() {
        if (!ready || saving.current || picking.current) {
            return;
        }
        const id = operationId.current;
        picking.current = true;
        setChoosingPhoto(true);
        setPhotoError('');
        setNeedsSettings(false);
        Alert.alert('Profile photo', 'Choose a photo source', [
            { text: 'Camera', onPress: () => { void pickPhoto('camera', id); } },
            { text: 'Gallery', onPress: () => { void pickPhoto('gallery', id); } },
            {
                text: 'Cancel',
                style: 'cancel',
                onPress: () => {
                    if (id === operationId.current) {
                        picking.current = false;
                        setChoosingPhoto(false);
                    }
                },
            },
        ], { cancelable: false });
    }

    async function pickPhoto(source, id) {
        if (id !== operationId.current) {
            return;
        }
        try {
            if (source === 'camera' || Platform.OS === 'ios') {
                let permission;
                if (source === 'camera') {
                    permission = await ImagePicker.requestCameraPermissionsAsync();
                } else {
                    permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
                }
                if (id !== operationId.current) {
                    return;
                }
                const limitedAccess = 'accessPrivileges' in permission && permission.accessPrivileges === 'limited';
                if (!permission.granted && !limitedAccess) {
                    if (source === 'camera') {
                        setPhotoError('Camera access was denied. Allow access to take a profile photo.');
                    } else {
                        setPhotoError('Photo library access was denied. Allow access to choose a profile photo.');
                    }
                    setNeedsSettings(!permission.canAskAgain);
                    return;
                }
            }
            let launchPicker = ImagePicker.launchImageLibraryAsync;
            if (source === 'camera') {
                launchPicker = ImagePicker.launchCameraAsync;
            }
            const result = await launchPicker({
                mediaTypes: ['images'],
                allowsEditing: true,
                aspect: [1, 1],
                allowsMultipleSelection: false,
                quality: 0.8,
                preferredAssetRepresentationMode: ImagePicker.UIImagePickerPreferredAssetRepresentationMode.Compatible,
            });
            if (id !== operationId.current || result.canceled) {
                return;
            }
            const selected = cloudinaryService.validatePhoto(result.assets[0]);
            setPhoto(selected);
        } catch (err) {
            if (id === operationId.current) {
                setPhotoError(err.message || 'Could not select a photo. Please try again.');
            }
        } finally {
            if (id === operationId.current) {
                picking.current = false;
                setChoosingPhoto(false);
            }
        }
    }

    function removePhoto() {
        if (saving.current || picking.current) {
            return;
        }
        setPhoto(null);
        setPhotoError('');
        setNeedsSettings(false);
    }

    async function handleSave() {
        if (saving.current || picking.current || !ready) {
            return;
        }
        Keyboard.dismiss();
        setError('');
        const data = { firstName: firstName.trim(), lastName: lastName.trim() };
        if (data.firstName.length < 2 || data.firstName.length > 20) {
            setError('First name must be between 2 and 20 characters.');
            return;
        }
        if (data.lastName.length < 2 || data.lastName.length > 20) {
            setError('Last name must be between 2 and 20 characters.');
            return;
        }
        const newPhone = phone.trim();
        if (newPhone !== originalPhone.current.trim()) {
            if (!newPhone) {
                setError('Phone is required.');
                return;
            }
            if (!/^\+?[0-9]{9,15}$/.test(newPhone)) {
                setError('Enter a valid phone number (9–15 digits).');
                return;
            }
            data['phone'] = newPhone;
        }
        saving.current = true;
        setSubmitting(true);
        const id = operationId.current;
        try {
            let avatarUrl = '';
            if (photo) {
                avatarUrl = photo.uploadedUrl || '';
                if (!avatarUrl) {
                    setUploading(true);
                    avatarUrl = await cloudinaryService.uploadPhoto(photo);
                    if (id !== operationId.current) {
                        return;
                    }
                    setPhoto(current => ({ ...current, uploadedUrl: avatarUrl }));
                    setUploading(false);
                }
            }
            data['avatarUrl'] = avatarUrl;
            const saved = await updateProfile(data);
            if (saved && id === operationId.current) router.dismissTo('/profile');
        } catch (err) {
            if (id === operationId.current) setError(err.message || 'Could not save your profile. Please try again.');
        } finally {
            if (id === operationId.current) {
                saving.current = false;
                setSubmitting(false);
                setUploading(false);
            }
        }
    }

    let saveText = 'Save changes';
    if (uploading) {
        saveText = 'Uploading photo...';
    } else if (submitting) {
        saveText = 'Saving...';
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
                        <BackButton href="/profile" disabled={busy} accessibilityLabel="Back to Profile" />
                        <Text style={styles.headerTitle} accessibilityRole="header">Edit profile</Text>
                    </View>

                    <View style={styles.photoSection}>
                        <View style={styles.avatar}>
                            {photo ? (
                                <Image source={{ uri: photo.uri }} style={styles.avatar} resizeMode="cover" accessibilityLabel="Profile photo preview" />
                            ) : <Text style={styles.avatarInitials}>
                                {initials.toUpperCase()}
                            </Text>}
                        </View>
                        <Pressable
                            style={[styles.changePhotoButton, (!ready || busy) && styles.disabledButton]}
                            accessibilityRole="button"
                            accessibilityState={{ disabled: !ready || busy }}
                            onPress={showPhotoOptions}
                            disabled={!ready || busy}
                        >
                            <Text style={styles.changePhotoText}>Change photo</Text>
                        </Pressable>
                        {photo && <Pressable style={styles.changePhotoButton} onPress={removePhoto} disabled={!ready || busy} accessibilityRole="button">
                            <Text style={styles.changePhotoText}>Remove photo</Text>
                        </Pressable>}
                        {photoError ? <Text style={styles.error} accessibilityRole="alert">{photoError}</Text> : null}
                        {needsSettings && <Pressable style={styles.changePhotoButton} onPress={async () => {
                            const id = operationId.current;
                            try {
                                await Linking.openSettings();
                            } catch {
                                if (id === operationId.current) {
                                    setPhotoError('Could not open settings. Open your phone settings to allow access.');
                                }
                            }
                        }} disabled={busy} accessibilityRole="button">
                            <Text style={styles.changePhotoText}>Open settings</Text>
                        </Pressable>}
                    </View>

                    {loading && <ActivityIndicator size="large" color="#946A00" accessibilityLabel="Loading profile" />}
                    {loadError ? (
                        <View style={styles.status}>
                            <Text style={styles.error} accessibilityRole="alert">{loadError}</Text>
                            <Pressable style={styles.saveButton} onPress={() => setAttempt(current => current + 1)} accessibilityRole="button">
                                <Text style={styles.saveButtonText}>Try again</Text>
                            </Pressable>
                        </View>
                    ) : null}
                    {ready && <View style={styles.form}>
                        <View>
                            <Text style={styles.label}>First name</Text>
                            <TextInput
                                style={styles.input}
                                value={firstName}
                                onChangeText={setFirstName}
                                editable={!busy}
                                autoCapitalize="words"
                                autoCorrect={false}
                                accessibilityLabel="First name"
                            />
                        </View>
                        <View>
                            <Text style={styles.label}>Last name</Text>
                            <TextInput
                                style={styles.input}
                                value={lastName}
                                onChangeText={setLastName}
                                editable={!busy}
                                autoCapitalize="words"
                                autoCorrect={false}
                                accessibilityLabel="Last name"
                            />
                        </View>
                        <View>
                            <Text style={styles.label}>Phone</Text>
                            <TextInput
                                style={styles.input}
                                value={phone}
                                onChangeText={setPhone}
                                editable={!busy}
                                keyboardType="phone-pad"
                                accessibilityLabel="Phone"
                            />
                        </View>
                        <View>
                            <Text style={styles.label}>Email</Text>
                            <TextInput
                                style={[styles.input, styles.readOnlyInput]}
                                value={email}
                                editable={false}
                                accessibilityLabel="Email, read only"
                            />
                        </View>
                    </View>}

                    {error ? <Text style={styles.error} accessibilityRole="alert">{error}</Text> : null}
                    <Pressable style={[styles.saveButton, (!ready || busy) && styles.disabledButton]} onPress={handleSave} disabled={!ready || busy} accessibilityRole="button" accessibilityState={{ disabled: !ready || busy, busy }}>
                        <Text style={styles.saveButtonText}>{saveText}</Text>
                    </Pressable>
                    <Link href="/profile" dismissTo asChild>
                        <Pressable style={styles.cancelButton} disabled={busy} accessibilityRole="button">
                            <Text style={styles.cancelButtonText}>Cancel</Text>
                        </Pressable>
                    </Link>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    status: {
        gap: 12,
    },
    error: {
        marginTop: 16,
        fontSize: 14,
        lineHeight: 22,
        color: '#B42318',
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
        minHeight: 48,
        marginTop: -8,
        marginBottom: 16,
    },
    headerTitle: {
        flexShrink: 1,
        fontSize: 20,
        fontWeight: '700',
        color: '#222222',
    },
    photoSection: {
        alignItems: 'center',
        marginBottom: 28,
    },
    avatar: {
        width: 88,
        height: 88,
        borderRadius: 44,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#F0ECE3',
    },
    avatarInitials: {
        fontSize: 28,
        fontWeight: '700',
        color: '#333333',
    },
    changePhotoButton: {
        marginTop: 12,
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderWidth: 1,
        borderColor: '#D5D5D5',
        borderRadius: 8,
    },
    changePhotoText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#946A00',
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
    readOnlyInput: {
        backgroundColor: '#F6F6F6',
        color: '#666666',
    },
    saveButton: {
        marginTop: 24,
        minHeight: 52,
        paddingHorizontal: 20,
        paddingVertical: 14,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 12,
        backgroundColor: '#222222',
    },
    saveButtonText: {
        fontSize: 16,
        fontWeight: '700',
        color: '#FFFFFF',
        textAlign: 'center',
    },
    cancelButton: {
        marginTop: 16,
        minHeight: 52,
        paddingHorizontal: 20,
        paddingVertical: 14,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: '#333333',
        borderRadius: 12,
    },
    cancelButtonText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#333333',
    },
});
