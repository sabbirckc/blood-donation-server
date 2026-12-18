import { ObjectId } from 'mongodb';
import { getCollections } from '../../config/db.js';
import { sanitizeUser } from '../../middlewares/auth.middleware.js';

const VALID_ROLES = ['donor', 'volunteer', 'admin'];
const VALID_STATUSES = ['active', 'blocked'];

export async function getMyProfile(req, res) {
  res.json({ user: req.user });
}

export async function updateMyProfile(req, res, next) {
  try {
    const { users } = getCollections();
    const { name, avatar, bloodGroup, district, upazila } = req.body;

    const updateFields = { updatedAt: new Date() };
    if (typeof name === 'string' && name.trim()) updateFields.name = name.trim();
    if (typeof avatar === 'string') updateFields.image = avatar.trim();
    if (typeof bloodGroup === 'string') updateFields.bloodGroup = bloodGroup.trim();
    if (typeof district === 'string') updateFields.district = district.trim();
    if (typeof upazila === 'string') updateFields.upazila = upazila.trim();

    await users.updateOne({ _id: req.userDoc._id }, { $set: updateFields });
    const updated = await users.findOne({ _id: req.userDoc._id });

    res.json({
      message: 'Profile updated successfully',
      user: sanitizeUser(updated),
    });
  } catch (error) {
    next(error);
  }
}

export async function listAllUsers(req, res, next) {
  try {
    const { users } = getCollections();
    const status = req.query.status;
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
    const skip = (page - 1) * limit;

    const filter = {};
    if (status && VALID_STATUSES.includes(status)) {
      if (status === 'active') {
        filter.$or = [{ status: 'active' }, { status: { $exists: false } }];
      } else {
        filter.status = status;
      }
    }

    const [docs, total] = await Promise.all([
      users.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).toArray(),
      users.countDocuments(filter),
    ]);

    res.json({
      users: docs.map(sanitizeUser),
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

function buildUserIdFilter(id) {
  if (ObjectId.isValid(id)) {
    return { $or: [{ _id: new ObjectId(id) }, { id }] };
  }
  return { id };
}

export async function updateUserStatus(req, res, next) {
  try {
    const { users } = getCollections();
    const { id } = req.params;
    const { status } = req.body;

    if (!VALID_STATUSES.includes(status)) {
      return res.status(400).json({ message: 'Status must be "active" or "blocked"' });
    }

    const filter = buildUserIdFilter(id);
    const target = await users.findOne(filter);
    if (!target) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (String(target._id) === String(req.userDoc._id) && status === 'blocked') {
      return res.status(400).json({ message: 'You cannot block your own account' });
    }

    await users.updateOne({ _id: target._id }, { $set: { status, updatedAt: new Date() } });
    const updated = await users.findOne({ _id: target._id });

    res.json({
      message: `User ${status === 'blocked' ? 'blocked' : 'unblocked'} successfully`,
      user: sanitizeUser(updated),
    });
  } catch (error) {
    next(error);
  }
}

export async function updateUserRole(req, res, next) {
  try {
    const { users } = getCollections();
    const { id } = req.params;
    const { role } = req.body;

    if (!VALID_ROLES.includes(role)) {
      return res.status(400).json({ message: 'Role must be donor, volunteer, or admin' });
    }

    const filter = buildUserIdFilter(id);
    const target = await users.findOne(filter);
    if (!target) {
      return res.status(404).json({ message: 'User not found' });
    }

    await users.updateOne({ _id: target._id }, { $set: { role, updatedAt: new Date() } });
    const updated = await users.findOne({ _id: target._id });

    res.json({
      message: `User role updated to ${role}`,
      user: sanitizeUser(updated),
    });
  } catch (error) {
    next(error);
  }
}

export async function searchPublicDonors(req, res, next) {
  try {
    const { users } = getCollections();
    const { bloodGroup, district, upazila } = req.query;

    const filter = {
      status: { $ne: 'blocked' },
    };

    if (bloodGroup && typeof bloodGroup === 'string' && bloodGroup.trim()) {
      filter.bloodGroup = bloodGroup.trim();
    }
    if (district && typeof district === 'string' && district.trim()) {
      filter.district = district.trim();
    }
    if (upazila && typeof upazila === 'string' && upazila.trim()) {
      filter.upazila = upazila.trim();
    }

    const docs = await users.find(filter).sort({ createdAt: -1 }).limit(100).toArray();

    res.json({
      donors: docs.map((doc) => ({
        id: String(doc._id || doc.id),
        name: doc.name || '',
        email: doc.email || '',
        avatar: doc.image || doc.avatar || '',
        bloodGroup: doc.bloodGroup || '',
        district: doc.district || '',
        upazila: doc.upazila || '',
        role: doc.role || 'donor',
      })),
    });
  } catch (error) {
    next(error);
  }
}
