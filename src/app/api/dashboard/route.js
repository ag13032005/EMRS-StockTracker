import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Item from '@/models/Item';
import User from '@/models/User';
import UsageLog from '@/models/UsageLog';

export async function GET() {
  try {
    await connectDB();

    // Total items count
    const totalItems = await Item.countDocuments();

    // Aggregate totalStock and totalUsed across all items
    const stockAgg = await Item.aggregate([
      {
        $group: {
          _id: null,
          totalStockValue: { $sum: '$totalStock' },
          totalUsedValue: { $sum: '$totalUsed' },
        },
      },
    ]);

    const totalStockValue = stockAgg.length > 0 ? stockAgg[0].totalStockValue : 0;
    const totalUsedValue = stockAgg.length > 0 ? stockAgg[0].totalUsedValue : 0;

    // Low stock items: items where remaining (totalStock - totalUsed) < lowStockThreshold
    const lowStockItems = await Item.find({
      $expr: {
        $lt: [
          { $subtract: ['$totalStock', '$totalUsed'] },
          '$lowStockThreshold',
        ],
      },
    }).sort({ name: 1 });

    // Pending users count
    const pendingUsers = await User.countDocuments({ status: 'pending' });

    // Today's usage: sum of usage quantity for today
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    const todayUsageAgg = await UsageLog.aggregate([
      {
        $match: {
          date: { $gte: todayStart, $lte: todayEnd },
        },
      },
      {
        $group: {
          _id: null,
          totalQuantity: { $sum: '$quantity' },
        },
      },
    ]);

    const todayUsage = todayUsageAgg.length > 0 ? todayUsageAgg[0].totalQuantity : 0;

    // Recent usage: last 7 days aggregated by date
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const recentUsage = await UsageLog.aggregate([
      {
        $match: {
          date: { $gte: sevenDaysAgo },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$date' },
          },
          totalQuantity: { $sum: '$quantity' },
          count: { $sum: 1 },
        },
      },
      {
        $sort: { _id: 1 },
      },
      {
        $project: {
          _id: 0,
          date: '$_id',
          totalQuantity: 1,
          count: 1,
        },
      },
    ]);

    // Recent usage logs: last 10 entries
    const recentUsageLogs = await UsageLog.find()
      .populate('itemId', 'name category unit')
      .sort({ createdAt: -1 })
      .limit(10);

    return NextResponse.json({
      success: true,
      data: {
        totalItems,
        totalStockValue,
        totalUsedValue,
        lowStockItems,
        pendingUsers,
        todayUsage,
        recentUsage,
        recentUsageLogs,
      },
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}
