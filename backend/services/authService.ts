import jwt from 'jsonwebtoken';


const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret_key';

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

