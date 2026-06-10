import bcrypt from 'bcryptjs';
import jwt, { SignOptions } from 'jsonwebtoken';
import prisma from '../prisma/client.js';

const secret = process.env.JWT_SECRET ?? 'changeme';
const expiresIn = process.env.JWT_EXPIRES_IN ?? '1h';

export async function registerUser(data: any) {
  const hashed = await bcrypt.hash(data.password, 10);
  return prisma.user.create({
    data: {
      email: data.email,
      name: data.name,
      password: hashed,
      role: 'CUSTOMER',
    },
  });
}

export async function authenticateUser(data: any) {
  const user = await prisma.user.findUnique({ where: { email: data.email } });
  if (!user || !(await bcrypt.compare(data.password, user.password))) {
    throw new Error('Invalid credentials');
  }

  return jwt.sign({ userId: user.id, role: user.role }, secret as jwt.Secret, { expiresIn } as SignOptions);
}
