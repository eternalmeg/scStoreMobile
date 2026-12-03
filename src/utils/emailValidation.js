import isEmail from 'validator/lib/isEmail';

export function isValidEmail(value) {
    if (typeof value !== 'string') {
        return false;
    }
    return isEmail(value, { allow_utf8_local_part: false, blacklisted_chars: '"' });
}
