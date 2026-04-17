import bcrypt from 'bcryptjs';

const SALT_ROUNDS = 12;

export const hashPassword = async (password) => {
  return bcrypt.hash(password, SALT_ROUNDS);
};

export const comparePassword = async (
plainPassword,
hashedPassword) =>
{
  return bcrypt.compare(plainPassword, hashedPassword);
};