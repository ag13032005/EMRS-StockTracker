import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import User from '@/models/User';

export async function POST(request) {
  try {
    await connectDB();

    const { name, username, password, phone, role } = await request.json();

    if (!name || !username || !password) {
      return NextResponse.json(
        { success: false, message: 'Name, username, and password are required' },
        { status: 400 }
      );
    }

    const existingUser = await User.findOne({ username: username.toLowerCase().trim() });

    if (existingUser) {
      return NextResponse.json(
        { success: false, message: 'Username already exists' },
        { status: 409 }
      );
    }

    const user = await User.create({
      name,
      username: username.toLowerCase().trim(),
      password,
      phone: phone || '',
      role: role || 'staff',
      status: 'pending',
    });

    return NextResponse.json({
      success: true,
      message: 'Registration successful. Please wait for admin approval.',
      data: {
        userId: user._id,
        name: user.name,
        username: user.username,
        role: user.role,
        status: user.status,
      },
    }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}
