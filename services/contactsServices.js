import Contact from '../db/Contact.js';

export const listContacts = () => {
  return Contact.findAll();
};

export const getContactById = (contactId) => {
  return Contact.findByPk(contactId);
};

export const removeContact = async (contactId) => {
  const contact = await getContactById(contactId);
  if (!contact) {
    return null;
  }
  await contact.destroy();

  return contact;
};

export const addContact = (name, email, phone) => {
  return Contact.create({
    name,
    email,
    phone,
  });
};

export const updateContactById = async (id, data) => {
  const contact = await getContactById(id);
  if (!contact) {
    return null;
  }
  await contact.update(data);

  return contact;
};
