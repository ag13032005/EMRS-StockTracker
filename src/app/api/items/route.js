import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Item from '@/models/Item';
import { requireAuth } from '@/lib/auth';

export async function GET(request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search');
    const category = searchParams.get('category');

    const filter = {};

    if (search) {
      filter.name = { $regex: search, $options: 'i' };
    }

    if (category) {
      filter.category = category;
    }

    const items = await Item.find(filter).sort({ category: 1, name: 1 });

    return NextResponse.json({
      success: true,
      data: items,
      count: items.length,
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
    await requireAuth(request);
    await connectDB();

    const body = await request.json();
    const { name, category, unit, initialStock, totalStock, lowStockThreshold } = body;

    if (!name || !category || !unit) {
      return NextResponse.json(
        { success: false, message: 'Name, category, and unit are required' },
        { status: 400 }
      );
    }

    const existingItem = await Item.findOne({ name: name.trim() });
    if (existingItem) {
      return NextResponse.json(
        { success: false, message: 'An item with this name already exists' },
        { status: 409 }
      );
    }

    const item = await Item.create({
      name: name.trim(),
      category,
      unit,
      totalStock: Number(totalStock || initialStock || 0),
      lowStockThreshold: lowStockThreshold || 5,
    });

    return NextResponse.json({
      success: true,
      message: 'Item created successfully',
      data: item,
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
