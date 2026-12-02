const createMessage = (title, data) => ({ message: `${title} yaradıldı`, data });
const editMessage = (title, data) => ({ message: `${title} yeniləndi`, data });
const deleteMessage = (title, data) => ({ message: `${title} silindi`, data });
const errorMessage = (message, error) => ({ message, error });

module.exports = { createMessage, editMessage, deleteMessage, errorMessage };
