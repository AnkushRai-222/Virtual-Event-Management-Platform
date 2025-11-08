const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const register = async (email, password, name, role) => {
  try {
    if (!email || !password || !name || !role) {
      throw new Error('All fields are required');
    }
    if (!['organizer', 'attendee'].includes(role)) {
      throw new Error('Role must be organizer or attendee');
    }
    const existingUser = global.users.find(user => user.email === email);
    if (existingUser) {
      throw new Error('User already exists');
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = { id: global.users.length + 1, email, password: hashedPassword, name, role };
    global.users.push(user);
    return { message: 'User registered successfully' };
  } catch (error) {
    throw error;
  }
};

const login = async (email, password) => {
  try {
    const user = global.users.find(user => user.email === email);
    if (!user) {
      throw new Error('Invalid credentials');
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      throw new Error('Invalid credentials');
    }
    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1h' });
    return { token };
  } catch (error) {
    throw error;
  }
};

module.exports = { register, login };
