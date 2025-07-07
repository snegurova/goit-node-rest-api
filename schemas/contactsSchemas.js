import Joi from 'joi';

export const createContactSchema = Joi.object({
  name: Joi.string().required(),
  email: Joi.string().required(),
  phone: Joi.string().required(),
  favorite: Joi.boolean(),
});

export const updateContactSchema = Joi.object({
  name: Joi.string(),
  email: Joi.string(),
  phone: Joi.string(),
  favorite: Joi.boolean(),
})
  .min(1)
  .required()
  .messages({
    'object.min': 'Body must have at least one field',
  });

export const updateStatusContactSchema = Joi.object({
  favorite: Joi.boolean().required(),
})
  .min(1)
  .required()
  .messages({
    'object.min': 'Body must have at least one field',
  });
