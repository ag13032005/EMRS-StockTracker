import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';

const JWT_SECRET = process.env.JWT_SECRET;

export function signToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    return null;
  }
}

export async function getAuthUser(request) {
  try {
    const cookieStore = await cookies();
    const tokenCookie = cookieStore.get('auth-token');

    if (!tokenCookie) {
      return null;
    }

    const decoded = verifyToken(tokenCookie.value);
    return decoded;
  } catch (error) {
    return null;
  }
}

export async function requireAuth(request) {
  const user = await getAuthUser(request);

  if (!user) {
    throw new Error('Authentication required. Please log in.');
  }

  return user;
}

export async function requireAdmin(request) {
  const user = await requireAuth(request);

  if (user.role !== 'admin') {
    throw new Error('Admin access required.');
  }

  return user;
}
