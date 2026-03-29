import * as contactsService from '../services/contactsServices.js';

import controllerWrapper from '../decorators/controllerWrapper.js';

import HttpError from '../helpers/HttpError.js';

const getAllContacts = async (req, res) => {
  const { id: owner } = req.user;
  const { page, limit, favorite } = req.query;
  const contacts = await contactsService.listContacts({ owner, page, limit, favorite });
  res.json(contacts);
};

const getOneContact = async (req, res) => {
  const { id } = req.params;
  const { id: owner } = req.user;
  const contact = await contactsService.getContactById(id, owner);
  if (!contact) {
    throw HttpError(404, `Contact with id ${id} not found`);
  }
  res.json(contact);
};

const deleteContact = async (req, res) => {
  const { id } = req.params;
  const { id: owner } = req.user;
  const contact = await contactsService.removeContact(id, owner);
  if (!contact) {
    throw HttpError(404, `Contact with id ${id} not found`);
  }
  res.json(contact);
};

const createContact = async (req, res) => {
  const { id: owner } = req.user;
  const newContact = await contactsService.addContact(req.body, owner);
  res.status(201).json(newContact);
};

const updateContact = async (req, res) => {
  const { id } = req.params;
  const { id: owner } = req.user;
  const updatedContact = await contactsService.updateContactById(id, req.body, owner);
  if (!updatedContact) {
    throw HttpError(404, `Contact with id ${id} not found`);
  }
  res.json(updatedContact);
};

const updateStatusContact = async (req, res) => {
  const { id } = req.params;
  const { id: owner } = req.user;
  const updatedContact = await contactsService.updateContactById(id, req.body, owner);
  if (!updatedContact) {
    throw HttpError(404, `Contact with id ${id} not found`);
  }
  res.json(updatedContact);
};

export default {
  getAllContacts: controllerWrapper(getAllContacts),
  getOneContact: controllerWrapper(getOneContact),
  deleteContact: controllerWrapper(deleteContact),
  createContact: controllerWrapper(createContact),
  updateContact: controllerWrapper(updateContact),
  updateStatusContact: controllerWrapper(updateStatusContact),
};
