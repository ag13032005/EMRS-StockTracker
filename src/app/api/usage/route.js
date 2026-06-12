import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import UsageLog from '@/models/UsageLog';
import Item from '@/models/Item';
import { requireAuth } from '@/lib/auth';

export async function GET(request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const date = searchParams.get('date');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const itemId = searchParams.get('itemId');

    const filter = {};

    if (itemId) {
      filter.itemId = itemId;
    }

    if (date) {
      const dayStart = new Date(date);
      dayStart.setHours(0, 0, 0, 0);
      const dayEnd = new Date(date);
      dayEnd.setHours(23, 59, 59, 999);
      filter.date = { $gte: dayStart, $lte: dayEnd };
    } else if (startDate || endDate) {
      filter.date = {};
      if (startDate) {
        const start = new Date(startDate);
        start.setHours(0, 0, 0, 0);
        filter.date.$gte = start;
      }
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        filter.date.$lte = end;
      }
    }

    const usageLogs = await UsageLog.find(filter)
      .populate('itemId', 'name category unit totalStock totalUsed')
      .sort({ date: -1, createdAt: -1 });

    return NextResponse.json({
      success: true,
      data: usageLogs,
      count: usageLogs.length,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const authUser = await requireAuth(request);
    await connectDB();

    const { itemId, quantity, date, notes } = await request.json();

    if (!itemId || quantity === undefined || !date) {
      return NextResponse.json(
        { success: false, message: 'itemId, quantity, and date are required' },
        { status: 400 }
      );
    }

    if (quantity <= 0) {
      return NextResponse.json(
        { success: false, message: 'Quantity must be greater than 0' },
        { status: 400 }
      );
    }

    const item = await Item.findById(itemId);
    if (!item) {
      return NextResponse.json(
        { success: false, message: 'Item not found' },
        { status: 404 }
      );
    }

    const usageLog = await UsageLog.create({
      itemId,
      itemName: item.name,
      quantity,
      date: new Date(date),
      notes: notes || '',
      createdBy: authUser.name || authUser.username,
    });

    // Increment totalUsed on item
    item.totalUsed += quantity;
    await item.save();

    return NextResponse.json({
      success: true,
      message: 'Usage logged successfully',
      data: usageLog,
    }, { status: 201 });
  } catch (error) {
    if (error.message === 'Authentication required. Please log in.') {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: 401 }
      );
    }
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}
