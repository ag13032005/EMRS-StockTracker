import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import StockEntry from '@/models/StockEntry';
import Item from '@/models/Item';
import { requireAuth } from '@/lib/auth';

export async function GET(request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const itemId = searchParams.get('itemId');

    const filter = {};

    if (itemId) {
      filter.itemId = itemId;
    }

    if (startDate || endDate) {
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

    const stockEntries = await StockEntry.find(filter)
      .populate('itemId', 'name category unit totalStock totalUsed')
      .sort({ date: -1, createdAt: -1 });

    return NextResponse.json({
      success: true,
      data: stockEntries,
      count: stockEntries.length,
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

    const { itemId, quantityAdded, date, notes } = await request.json();

    if (!itemId || quantityAdded === undefined || !date) {
      return NextResponse.json(
        { success: false, message: 'itemId, quantityAdded, and date are required' },
        { status: 400 }
      );
    }

    if (quantityAdded <= 0) {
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

    const stockEntry = await StockEntry.create({
      itemId,
      itemName: item.name,
      quantityAdded,
      date: new Date(date),
      notes: notes || '',
      createdBy: authUser.name || authUser.username,
    });

    // Increment totalStock on item
    item.totalStock += quantityAdded;
    await item.save();

    return NextResponse.json({
      success: true,
      message: 'Stock added successfully',
      data: stockEntry,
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
