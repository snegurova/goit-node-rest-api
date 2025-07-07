import * as contactsService from '../services/contactsServices.js';

import controllerWrapper from '../decorators/controllerWrapper.js';

import HttpError from '../helpers/HttpError.js';

const getAllContacts = async (req, res) => {
  const contacts = await contactsService.listContacts();
  if (!contacts) {
    throw HttpError(404, 'Contacts not found');
  }
  res.json(contacts);
};

const getOneContact = async (req, res) => {
  const { id } = req.params;
  const contact = await contactsService.getContactById(id);
  if (!contact) {
    throw HttpError(404, `Contact with id ${id} not found`);
  }
  res.json(contact);
};

const deleteContact = async (req, res) => {
  const { id } = req.params;
  const contact = await contactsService.removeContact(id);
  if (!contact) {
    throw HttpError(404, `Contact with id ${id} not found`);
  }
  res.json(contact);
};

const createContact = async (req, res) => {
  const { name, email, phone } = req.body;
  const newContact = await contactsService.addContact(name, email, phone);
  res.status(201).json(newContact);
};

const updateContact = async (req, res) => {
  const { id } = req.params;
  const updatedContact = await contactsService.updateContactById(id, req.body);
  if (!updatedContact) {
    throw HttpError(404, `Contact with id ${id} not found`);
  }
  res.json(updatedContact);
};

const updateStatusContact = async (req, res) => {
  const { id } = req.params;
  const updatedContact = await contactsService.updateContactById(id, req.body);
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
