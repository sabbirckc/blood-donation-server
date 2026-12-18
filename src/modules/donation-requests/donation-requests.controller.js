import { ObjectId } from 'mongodb';
import { getCollections } from '../../config/db.js';

const VALID_BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const VALID_STATUSES = ['pending', 'inprogress', 'done', 'canceled'];

function serializeRequest(doc) {
  if (!doc) return null;
  return {
    id: String(doc._id),
    requesterId: doc.requesterId || '',
    requesterName: doc.requesterName || '',
    requesterEmail: doc.requesterEmail || '',
    recipientName: doc.recipientName || '',
    recipientDistrict: doc.recipientDistrict || '',
    recipientUpazila: doc.recipientUpazila || '',
    hospitalName: doc.hospitalName || '',
    fullAddress: doc.fullAddress || '',
    bloodGroup: doc.bloodGroup || '',
    donationDate: doc.donationDate || '',
    donationTime: doc.donationTime || '',
    requestMessage: doc.requestMessage || '',
    donationStatus: doc.donationStatus || 'pending',
    donorName: doc.donorName || '',
    donorEmail: doc.donorEmail || '',
    createdAt: doc.createdAt || null,
    updatedAt: doc.updatedAt || null,
  };
}

export async function getPublicPendingRequests(req, res, next) {
  try {
    const { donationRequests } = getCollections();
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 12));
    const skip = (page - 1) * limit;

    const filter = { donationStatus: 'pending' };
    if (req.query.bloodGroup && VALID_BLOOD_GROUPS.includes(req.query.bloodGroup)) {
      filter.bloodGroup = req.query.bloodGroup;
    }

    const [docs, total] = await Promise.all([
      donationRequests.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).toArray(),
      donationRequests.countDocuments(filter),
    ]);

    res.json({
      requests: docs.map(serializeRequest),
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

export async function getMyRequests(req, res, next) {
  try {
    const { donationRequests } = getCollections();
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
    const skip = (page - 1) * limit;

    const filter = { requesterEmail: req.user.email };
    if (req.query.status && VALID_STATUSES.includes(req.query.status)) {
      filter.donationStatus = req.query.status;
    }

    const [docs, total] = await Promise.all([
      donationRequests.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).toArray(),
      donationRequests.countDocuments(filter),
    ]);

    res.json({
      requests: docs.map(serializeRequest),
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

export async function getAllRequests(req, res, next) {
  try {
    const { donationRequests } = getCollections();
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
    const skip = (page - 1) * limit;

    const filter = {};
    if (req.query.status && VALID_STATUSES.includes(req.query.status)) {
      filter.donationStatus = req.query.status;
    }

    const [docs, total] = await Promise.all([
      donationRequests.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).toArray(),
      donationRequests.countDocuments(filter),
    ]);

    res.json({
      requests: docs.map(serializeRequest),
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

export async function getRequestById(req, res, next) {
  try {
    const { donationRequests } = getCollections();
    const { id } = req.params;
    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid donation request ID' });
    }

    const doc = await donationRequests.findOne({ _id: new ObjectId(id) });
    if (!doc) {
      return res.status(404).json({ message: 'Donation request not found' });
    }

    res.json({ request: serializeRequest(doc) });
  } catch (error) {
    next(error);
  }
}

export async function createRequest(req, res, next) {
  try {
    const { donationRequests } = getCollections();
    const {
      recipientName,
      recipientDistrict,
      recipientUpazila,
      hospitalName,
      fullAddress,
      bloodGroup,
      donationDate,
      donationTime,
      requestMessage,
    } = req.body;

    if (
      !recipientName?.trim() ||
      !recipientDistrict?.trim() ||
      !recipientUpazila?.trim() ||
      !hospitalName?.trim() ||
      !fullAddress?.trim() ||
      !bloodGroup?.trim() ||
      !donationDate?.trim() ||
      !donationTime?.trim() ||
      !requestMessage?.trim()
    ) {
      return res.status(400).json({ message: 'All donation request fields are required' });
    }

    if (!VALID_BLOOD_GROUPS.includes(bloodGroup.trim())) {
      return res.status(400).json({ message: 'Invalid blood group selected' });
    }

    const now = new Date();
    const newDoc = {
      requesterId: req.user.id,
      requesterName: req.user.name,
      requesterEmail: req.user.email,
      recipientName: recipientName.trim(),
      recipientDistrict: recipientDistrict.trim(),
      recipientUpazila: recipientUpazila.trim(),
      hospitalName: hospitalName.trim(),
      fullAddress: fullAddress.trim(),
      bloodGroup: bloodGroup.trim(),
      donationDate: donationDate.trim(),
      donationTime: donationTime.trim(),
      requestMessage: requestMessage.trim(),
      donationStatus: 'pending',
      donorName: '',
      donorEmail: '',
      createdAt: now,
      updatedAt: now,
    };

    const result = await donationRequests.insertOne(newDoc);
    const created = await donationRequests.findOne({ _id: result.insertedId });

    res.status(201).json({
      message: 'Donation request created successfully',
      request: serializeRequest(created),
    });
  } catch (error) {
    next(error);
  }
}

export async function updateRequest(req, res, next) {
  try {
    const { donationRequests } = getCollections();
    const { id } = req.params;
    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid donation request ID' });
    }

    const existing = await donationRequests.findOne({ _id: new ObjectId(id) });
    if (!existing) {
      return res.status(404).json({ message: 'Donation request not found' });
    }

    const isOwner = existing.requesterEmail === req.user.email;
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: 'Forbidden: you cannot edit this donation request' });
    }

    const editableFields = [
      'recipientName',
      'recipientDistrict',
      'recipientUpazila',
      'hospitalName',
      'fullAddress',
      'bloodGroup',
      'donationDate',
      'donationTime',
      'requestMessage',
    ];

    const updates = { updatedAt: new Date() };
    for (const field of editableFields) {
      if (typeof req.body[field] === 'string' && req.body[field].trim()) {
        if (field === 'bloodGroup' && !VALID_BLOOD_GROUPS.includes(req.body[field].trim())) {
          return res.status(400).json({ message: 'Invalid blood group selected' });
        }
        updates[field] = req.body[field].trim();
      }
    }

    await donationRequests.updateOne({ _id: existing._id }, { $set: updates });
    const updated = await donationRequests.findOne({ _id: existing._id });

    res.json({
      message: 'Donation request updated successfully',
      request: serializeRequest(updated),
    });
  } catch (error) {
    next(error);
  }
}

export async function donateToRequest(req, res, next) {
  try {
    const { donationRequests } = getCollections();
    const { id } = req.params;
    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid donation request ID' });
    }

    const existing = await donationRequests.findOne({ _id: new ObjectId(id) });
    if (!existing) {
      return res.status(404).json({ message: 'Donation request not found' });
    }

    if (existing.donationStatus !== 'pending') {
      return res.status(400).json({
        message: `This donation request is already "${existing.donationStatus}"`,
      });
    }

    await donationRequests.updateOne(
      { _id: existing._id },
      {
        $set: {
          donationStatus: 'inprogress',
          donorName: req.user.name,
          donorEmail: req.user.email,
          updatedAt: new Date(),
        },
      }
    );

    const updated = await donationRequests.findOne({ _id: existing._id });
    res.json({
      message: 'Donation confirmed! Status updated to inprogress.',
      request: serializeRequest(updated),
    });
  } catch (error) {
    next(error);
  }
}

export async function updateRequestStatus(req, res, next) {
  try {
    const { donationRequests } = getCollections();
    const { id } = req.params;
    const { donationStatus } = req.body;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid donation request ID' });
    }
    if (!VALID_STATUSES.includes(donationStatus)) {
      return res.status(400).json({
        message: 'Status must be pending, inprogress, done, or canceled',
      });
    }

    const existing = await donationRequests.findOne({ _id: new ObjectId(id) });
    if (!existing) {
      return res.status(404).json({ message: 'Donation request not found' });
    }

    const isOwner = existing.requesterEmail === req.user.email;
    const isAdminOrVolunteer = req.user.role === 'admin' || req.user.role === 'volunteer';

    if (!isOwner && !isAdminOrVolunteer) {
      return res.status(403).json({ message: 'Forbidden: cannot update this request status' });
    }

    if (!isAdminOrVolunteer && isOwner) {
      if (existing.donationStatus !== 'inprogress' || !['done', 'canceled'].includes(donationStatus)) {
        return res.status(400).json({
          message: 'Donors can only change inprogress requests to done or canceled',
        });
      }
    }

    await donationRequests.updateOne(
      { _id: existing._id },
      { $set: { donationStatus, updatedAt: new Date() } }
    );

    const updated = await donationRequests.findOne({ _id: existing._id });
    res.json({
      message: `Donation status updated to ${donationStatus}`,
      request: serializeRequest(updated),
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteRequest(req, res, next) {
  try {
    const { donationRequests } = getCollections();
    const { id } = req.params;
    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid donation request ID' });
    }

    const existing = await donationRequests.findOne({ _id: new ObjectId(id) });
    if (!existing) {
      return res.status(404).json({ message: 'Donation request not found' });
    }

    const isOwner = existing.requesterEmail === req.user.email;
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: 'Forbidden: only the requester or admin can delete' });
    }

    await donationRequests.deleteOne({ _id: existing._id });
    res.json({ message: 'Donation request deleted successfully' });
  } catch (error) {
    next(error);
  }
}
