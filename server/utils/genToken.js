import jwt from 'jsonwebtoken';

export default function genToken(userId) {
    try {
        const token = jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '7d' });
        return token;
    } catch (error) {
        console.log('Error generating token:', error);
        return null;
    }
}