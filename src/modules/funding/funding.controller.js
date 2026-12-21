import { getCollections } from '../../config/db.js';

function serializeFund(doc) {
  return {
    id: String(doc._id),
    donorName: doc.donorName || '',
    donorEmail: doc.donorEmail || '',
    donorAvatar: doc.donorAvatar || '',
    amount: Number(doc.amount) || 0,
    currency: doc.currency || 'usd',
    transactionId: doc.transactionId || '',
    fundedAt: doc.fundedAt || doc.createdAt || null,
  };
}

export async function getAllFunds(req, res, next) {
  try {
    const { fundings } = getCollections();
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
    const skip = (page - 1) * limit;

    const [docs, total, totalAgg] = await Promise.all([
      fundings.find({}).sort({ fundedAt: -1 }).skip(skip).limit(limit).toArray(),
      fundings.countDocuments({}),
      fundings.aggregate([{ $group: { _id: null, sum: { $sum: '$amount' } } }]).toArray(),
    ]);

    res.json({
      funds: docs.map(serializeFund),
      totalAmount: Number(totalAgg[0]?.sum || 0),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function recordFund(req, res, next) {
  try {
    const { fundings } = getCollections();
    const amount = Number(req.body.amount);
    const transactionId = String(req.body.transactionId || '').trim();

    if (!Number.isFinite(amount) || amount < 1) {
      return res.status(400).json({ message: 'Invalid funding amount' });
    }

    if (transactionId) {
      const duplicate = await fundings.findOne({ transactionId });
      if (duplicate) {
        return res.json({
          message: 'Funding already recorded',
          fund: serializeFund(duplicate),
        });
      }
    }

    const now = new Date();
    const doc = {
      donorId: req.user.id,
      donorName: req.user.name,
      donorEmail: req.user.email,
      donorAvatar: req.user.avatar || '',
      amount,
      currency: String(req.body.currency || 'usd').toLowerCase(),
      transactionId: transactionId || `TXN-${Date.now()}`,
      fundedAt: now,
      createdAt: now,
    };

    const result = await fundings.insertOne(doc);
    const created = await fundings.findOne({ _id: result.insertedId });

    res.status(201).json({
      message: 'Thank you for your generous funding!',
      fund: serializeFund(created),
    });
  } catch (error) {
    next(error);
  }
}
