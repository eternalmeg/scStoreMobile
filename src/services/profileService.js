import { request } from './requestHelper';

function readProfile(user) {
    if (!user || typeof user._id !== 'string' || !user._id || typeof user.email !== 'string' || !user.email.trim()) {
        throw new Error('Could not read your profile. Please try again.');
    }
    return {
        _id: user._id,
        email: user.email,
        firstName: typeof user.firstName === 'string' ? user.firstName : '',
        lastName: typeof user.lastName === 'string' ? user.lastName : '',
        phone: typeof user.phone === 'string' ? user.phone : '',
        avatarUrl: typeof user.avatarUrl === 'string' ? user.avatarUrl : '',
        role: typeof user.role === 'string' ? user.role : 'user',
    };
}

export async function getProfile(token) {
    return readProfile(await request('/auth/profile', 'GET', undefined, token));
}

export async function updateProfile(data, token) {
    try {
        const profileData = {
            firstName: data.firstName,
            lastName: data.lastName,
            avatarUrl: data.avatarUrl,
        };
        if (data.phone !== undefined) {
            profileData['phone'] = data.phone;
        }
        const user = await request('/auth/users/update', 'PUT', profileData, token);
        return readProfile(user);
    } catch (error) {
        if (error.status === 401 || error.status === 403) {
            throw new Error('Please log in again to save your profile.');
        }
        if (error.status === 400) {
            if (data.phone !== undefined) {
                throw new Error('Check your names (2–20 characters) and new phone (9–15 digits, optionally starting with +), then try again.');
            }
            throw new Error('Check your names (2–20 characters) and profile details, then try again.');
        }
        if (error.status === 0) throw error;
        throw new Error('Could not save your profile. Please try again.');
    }
}
