import Contact from '../db/Contact.js';

export const listContacts = ({ owner, page = 1, limit = 20, favorite }) => {
  const normalizedPage = Number(page) > 0 ? Number(page) : 1;
  const normalizedLimit = Number(limit) > 0 ? Number(limit) : 20;
  const where = { owner };

  if (favorite !== undefined) {
    where.favorite = favorite === 'true';
  }

  return Contact.findAll({
    where,
    limit: normalizedLimit,
    offset: (normalizedPage - 1) * normalizedLimit,
  });
};

export const getContactById = (contactId, owner) => {
  return Contact.findOne({
    where: {
      id: contactId,
      owner,
    },
  });
};

export const removeContact = async (contactId, owner) => {
  const contact = await getContactById(contactId, owner);
  if (!contact) {
    return null;
  }
  await contact.destroy();

  return contact;
};

export const addContact = (data, owner) => {
  return Contact.create({
    ...data,
    owner,
  });
};

export const updateContactById = async (id, data, owner) => {
  const contact = await getContactById(id, owner);
  if (!contact) {
    return null;
  }
  await contact.update(data);

  return contact;
};
