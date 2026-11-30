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
        const user = await request('/auth/users/update', 'PUT', {
            firstName: data.firstName,
            lastName: data.lastName,
            phone: data.phone,
            avatarUrl: data.avatarUrl,
        }, token);
        return readProfile(user);
    } catch (error) {
        if (error.status === 401 || error.status === 403) {
            throw new Error('Please log in again to save your profile.');
        }
        if (error.status === 400) {
            throw new Error('Check your names (2–20 characters) and phone (at least 9 characters), then try again.');
        }
        if (error.status === 0) throw error;
        throw new Error('Could not save your profile. Please try again.');
    }
}
