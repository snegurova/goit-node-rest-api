import Joi from 'joi';

export const authSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

export const updateSubscriptionSchema = Joi.object({
  subscription: Joi.string().valid('starter', 'pro', 'business').required(),
});

export const resendVerificationEmailSchema = Joi.object({
  email: Joi.string().email().required().messages({
    'any.required': 'missing required field email',
    'string.empty': 'missing required field email',
  }),
});
