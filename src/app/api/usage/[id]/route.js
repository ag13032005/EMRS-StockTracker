import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import UsageLog from '@/models/UsageLog';
import Item from '@/models/Item';
import { requireAuth } from '@/lib/auth';

export async function PUT(request, { params }) {
  try {
    await requireAuth(request);
    await connectDB();

    const { id } = await params;
    const body = await request.json();
    const { quantity, date, notes } = body;

    const usageLog = await UsageLog.findById(id);
    if (!usageLog) {
      return NextResponse.json(
        { success: false, message: 'Usage entry not found' },
        { status: 404 }
      );
    }

    const item = await Item.findById(usageLog.itemId);
    if (!item) {
      return NextResponse.json(
        { success: false, message: 'Associated item not found' },
        { status: 404 }
      );
    }

    // Adjust totalUsed: subtract old quantity, add new quantity
    if (quantity !== undefined) {
      const oldQuantity = usageLog.quantity;
      item.totalUsed = item.totalUsed - oldQuantity + quantity;
      await item.save();
      usageLog.quantity = quantity;
    }

    if (date !== undefined) usageLog.date = new Date(date);
    if (notes !== undefined) usageLog.notes = notes;

    await usageLog.save();

    return NextResponse.json({
      success: true,
      message: 'Usage entry updated successfully',
      data: usageLog,
    });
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

export async function DELETE(request, { params }) {
  try {
    await requireAuth(request);
    await connectDB();

    const { id } = await params;

    const usageLog = await UsageLog.findById(id);
    if (!usageLog) {
      return NextResponse.json(
        { success: false, message: 'Usage entry not found' },
        { status: 404 }
      );
    }

    // Subtract quantity from item.totalUsed
    const item = await Item.findById(usageLog.itemId);
    if (item) {
      item.totalUsed = Math.max(0, item.totalUsed - usageLog.quantity);
      await item.save();
    }

    await UsageLog.findByIdAndDelete(id);

    return NextResponse.json({
      success: true,
      message: 'Usage entry deleted successfully',
    });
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
