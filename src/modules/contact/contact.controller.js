import { getCollections } from '../../config/db.js';

export async function submitContactMessage(req, res, next) {
  try {
    const { contacts } = getCollections();
    const { name, email, phone, message } = req.body;

    if (!name?.trim() || !email?.trim() || !message?.trim()) {
      return res.status(400).json({
        message: 'Name, email, and message are required',
      });
    }

    const doc = {
      name: name.trim(),
      email: email.trim(),
      phone: typeof phone === 'string' ? phone.trim() : '',
      message: message.trim(),
      createdAt: new Date(),
    };

    const result = await contacts.insertOne(doc);
    res.status(201).json({
      message: 'Your message has been received. Our team will get back to you soon.',
      id: String(result.insertedId),
    });
  } catch (error) {
    next(error);
  }
}
