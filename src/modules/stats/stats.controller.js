import { getCollections } from '../../config/db.js';

export async function getDashboardStats(_req, res, next) {
  try {
    const { users, donationRequests, fundings } = getCollections();

    const [totalUsers, totalDonors, totalRequests, fundingAgg, statusAgg] = await Promise.all([
      users.countDocuments({}),
      users.countDocuments({ $or: [{ role: 'donor' }, { role: { $exists: false } }] }),
      donationRequests.countDocuments({}),
      fundings.aggregate([{ $group: { _id: null, sum: { $sum: '$amount' } } }]).toArray(),
      donationRequests.aggregate([{ $group: { _id: '$donationStatus', count: { $sum: 1 } } }]).toArray(),
    ]);

    const statusCounts = { pending: 0, inprogress: 0, done: 0, canceled: 0 };
    for (const item of statusAgg) {
      if (item._id && item._id in statusCounts) {
        statusCounts[item._id] = item.count;
      }
    }

    res.json({
      totalUsers,
      totalDonors,
      totalFunding: Number(fundingAgg[0]?.sum || 0),
      totalRequests,
      statusCounts,
    });
  } catch (error) {
    next(error);
  }
}

export async function getChartStats(_req, res, next) {
  try {
    const { donationRequests } = getCollections();
    const now = new Date();

    const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);
    const docs = await donationRequests
      .find({ createdAt: { $gte: sixMonthsAgo } }, { projection: { createdAt: 1, donationStatus: 1 } })
      .toArray();

    // Daily: last 7 days
    const dailyMap = new Map();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      dailyMap.set(key, { label, requests: 0, completed: 0 });
    }

    // Weekly: last 4 weeks
    const weeklyBuckets = [];
    for (let i = 3; i >= 0; i--) {
      const end = new Date(now);
      end.setHours(23, 59, 59, 999);
      end.setDate(now.getDate() - i * 7);
      const start = new Date(end);
      start.setDate(end.getDate() - 6);
      start.setHours(0, 0, 0, 0);
      weeklyBuckets.push({
        label: `Week ${4 - i}`,
        start,
        end,
        requests: 0,
        completed: 0,
      });
    }

    // Monthly: last 6 months
    const monthlyMap = new Map();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
      monthlyMap.set(key, { label, requests: 0, completed: 0 });
    }

    for (const doc of docs) {
      const created = doc.createdAt ? new Date(doc.createdAt) : null;
      if (!created || Number.isNaN(created.getTime())) continue;

      const dayKey = created.toISOString().slice(0, 10);
      if (dailyMap.has(dayKey)) {
        const entry = dailyMap.get(dayKey);
        entry.requests += 1;
        if (doc.donationStatus === 'done') entry.completed += 1;
      }

      for (const bucket of weeklyBuckets) {
        if (created >= bucket.start && created <= bucket.end) {
          bucket.requests += 1;
          if (doc.donationStatus === 'done') bucket.completed += 1;
          break;
        }
      }

      const monthKey = `${created.getFullYear()}-${String(created.getMonth() + 1).padStart(2, '0')}`;
      if (monthlyMap.has(monthKey)) {
        const entry = monthlyMap.get(monthKey);
        entry.requests += 1;
        if (doc.donationStatus === 'done') entry.completed += 1;
      }
    }

    res.json({
      daily: Array.from(dailyMap.values()),
      weekly: weeklyBuckets.map(({ label, requests, completed }) => ({
        label,
        requests,
        completed,
      })),
      monthly: Array.from(monthlyMap.values()),
    });
  } catch (error) {
    next(error);
  }
}
