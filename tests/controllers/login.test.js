jest.mock('../../db/User.js', () => ({
  __esModule: true,
  default: {
    findOne: jest.fn(),
  },
}));

jest.mock('bcryptjs', () => ({
  __esModule: true,
  default: {
    compare: jest.fn(),
    hash: jest.fn(),
  },
}));

jest.mock('jsonwebtoken', () => ({
  __esModule: true,
  default: {
    sign: jest.fn(),
  },
}));

jest.mock('nanoid', () => ({
  __esModule: true,
  nanoid: jest.fn(() => 'mocked-verification-token'),
}));

jest.mock('../../services/emailServices.js', () => ({
  __esModule: true,
  sendVerificationEmail: jest.fn(),
}));

const User = require('../../db/User.js').default;
const bcrypt = require('bcryptjs').default;
const jwt = require('jsonwebtoken').default;
const authControllers = require('../../controllers/authControllers.js').default;

const createRes = () => {
  const res = {
    body: null,
    statusCode: 200,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };

  res.status = jest.fn(res.status.bind(res));
  res.json = jest.fn(res.json.bind(res));

  return res;
};

beforeEach(() => {
  jest.clearAllMocks();
  process.env.JWT_SECRET = 'test-secret';
});

const loginUser = async () => {
  const user = {
    id: 1,
    email: 'test@example.com',
    password: 'hashed-password',
    subscription: 'starter',
    verify: true,
    update: jest.fn().mockResolvedValue(undefined),
  };

  User.findOne.mockResolvedValue(user);
  bcrypt.compare.mockResolvedValue(true);
  jwt.sign.mockReturnValue('mocked-jwt-token');

  const req = {
    body: {
      email: 'test@example.com',
      password: '123456',
    },
  };
  const res = createRes();
  const next = jest.fn();

  await authControllers.login(req, res, next);

  return { next, res, user };
};

test('response should have status code 200', async () => {
  const { next, res } = await loginUser();

  expect(next).not.toHaveBeenCalled();
  expect(res.statusCode).toBe(200);
});

test('response should return token', async () => {
  const { res, user } = await loginUser();

  expect(user.update).toHaveBeenCalledWith({ token: 'mocked-jwt-token' });
  expect(res.body).toHaveProperty('token', 'mocked-jwt-token');
});

test('response should return user object with email and subscription as strings', async () => {
  const { res } = await loginUser();

  expect(res.body).toHaveProperty('user');
  expect(typeof res.body.user.email).toBe('string');
  expect(typeof res.body.user.subscription).toBe('string');
  expect(res.body.user).toEqual({
    email: 'test@example.com',
    subscription: 'starter',
  });
});
