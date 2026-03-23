import jwt from 'jsonwebtoken';


export const JWT_SECRET = process.env.JWT_SECRET || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiaWF0IjoxNzc0Mjg2NzcyLCJleHAiOjE3NzQyOTAzNzJ9.4d8GUoaWPxrCk6EPcD6E1u9iifJdOu0uLMFRVNWwJbg';

interface TokenPayload {
  id: number;
}

export function generateToken(user: TokenPayload): string {
    const payload: TokenPayload = {
        id: user.id,
    };
    return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}

export function verifyToken(token: string): TokenPayload | null {
    try {
        const decoded = jwt.verify(token, JWT_SECRET) as TokenPayload;
        return decoded;
    } catch (err) {
        console.error('Invalid token:', err);
        return null;
    }

}

