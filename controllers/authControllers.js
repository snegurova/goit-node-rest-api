import fs from 'fs/promises';
import path from 'path';
import bcrypt from 'bcryptjs';
import gravatar from 'gravatar';
import jwt from 'jsonwebtoken';
import { nanoid } from 'nanoid';
import User from '../db/User.js';
import controllerWrapper from '../decorators/controllerWrapper.js';
import HttpError from '../helpers/HttpError.js';
import { sendVerificationEmail } from '../services/emailServices.js';

const avatarsDir = path.resolve('public', 'avatars');

const register = async (req, res) => {
  const { email, password } = req.body;
  const existingUser = await User.findOne({ where: { email } });

  if (existingUser) {
    throw HttpError(409, 'Email in use');
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const avatarURL = gravatar.url(email, {
    s: '250',
    d: 'retro',
    protocol: 'https',
  });
  const verificationToken = nanoid();
  const user = await User.create({
    email,
    password: hashedPassword,
    avatarURL,
    verificationToken,
  });

  await sendVerificationEmail(email, verificationToken);

  res.status(201).json({
    user: {
      email: user.email,
      subscription: user.subscription,
    },
  });
};

const login = async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ where: { email } });

  if (!user) {
    throw HttpError(401, 'Email or password is wrong');
  }

  if (!user.verify) {
    throw HttpError(401, 'Email not verified');
  }

  const isPasswordMatch = await bcrypt.compare(password, user.password);

  if (!isPasswordMatch) {
    throw HttpError(401, 'Email or password is wrong');
  }

  const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, {
    expiresIn: '24h',
  });

  await user.update({ token });

  res.json({
    token,
    user: {
      email: user.email,
      subscription: user.subscription,
    },
  });
};

const logout = async (req, res) => {
  const { user } = req;

  if (!user) {
    throw HttpError(401, 'Not authorized');
  }

  await user.update({ token: null });
  res.status(204).send();
};

const getCurrent = async (req, res) => {
  const { user } = req;

  if (!user) {
    throw HttpError(401, 'Not authorized');
  }

  res.json({
    email: user.email,
    subscription: user.subscription,
  });
};

const verifyEmail = async (req, res) => {
  const { verificationToken } = req.params;
  const user = await User.findOne({ where: { verificationToken } });

  if (!user) {
    throw HttpError(404, 'User not found');
  }

  await user.update({
    verify: true,
    verificationToken: null,
  });

  res.json({
    message: 'Verification successful',
  });
};

const resendVerificationEmail = async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ where: { email } });

  if (!user) {
    throw HttpError(404, 'User not found');
  }

  if (user.verify) {
    throw HttpError(400, 'Verification has already been passed');
  }

  const verificationToken = user.verificationToken || nanoid();

  if (verificationToken !== user.verificationToken) {
    await user.update({ verificationToken });
  }

  await sendVerificationEmail(email, verificationToken);

  res.json({
    message: 'Verification email sent',
  });
};

const updateSubscription = async (req, res) => {
  const { user } = req;
  const { subscription } = req.body;

  if (!user) {
    throw HttpError(401, 'Not authorized');
  }

  await user.update({ subscription });

  res.json({
    email: user.email,
    subscription: user.subscription,
  });
};

const updateAvatar = async (req, res) => {
  const { user, file } = req;

  if (!user) {
    throw HttpError(401, 'Not authorized');
  }

  if (!file) {
    throw HttpError(400, 'Avatar file is required');
  }

  const extension = path.extname(file.originalname) || '.jpg';
  const fileName = `${user.id}_${Date.now()}${extension}`;
  const newAvatarPath = path.join(avatarsDir, fileName);
  const previousAvatarURL = user.avatarURL;

  await fs.rename(file.path, newAvatarPath);

  const avatarURL = `/avatars/${fileName}`;
  await user.update({ avatarURL });

  if (previousAvatarURL?.startsWith('/avatars/')) {
    const previousAvatarPath = path.join(
      avatarsDir,
      path.basename(previousAvatarURL)
    );

    if (previousAvatarPath !== newAvatarPath) {
      await fs.unlink(previousAvatarPath).catch(() => null);
    }
  }

  res.json({ avatarURL });
};

export default {
  register: controllerWrapper(register),
  login: controllerWrapper(login),
  logout: controllerWrapper(logout),
  getCurrent: controllerWrapper(getCurrent),
  verifyEmail: controllerWrapper(verifyEmail),
  resendVerificationEmail: controllerWrapper(resendVerificationEmail),
  updateSubscription: controllerWrapper(updateSubscription),
  updateAvatar: controllerWrapper(updateAvatar),
};
