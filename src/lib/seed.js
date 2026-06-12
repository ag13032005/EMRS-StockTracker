import connectDB from '@/lib/mongodb';
import User from '@/models/User';
import Item from '@/models/Item';

export async function seedDatabase() {
  await connectDB();

  let adminCreated = false;

  // Create admin user if not exists
  const existingAdmin = await User.findOne({ username: 'ranjeet.admin' });
  if (!existingAdmin) {
    await User.create({
      name: 'Ranjeet Kumar',
      username: 'ranjeet.admin',
      password: 'Emrs@Sgr2024!',
      role: 'admin',
      status: 'approved',
    });
    adminCreated = true;
  }

  // Seed items
  const items = [
    // Grains & Cereals
    { name: 'Rice', category: 'Grains & Cereals', unit: 'kg' },
    { name: 'Wheat Flour/Atta', category: 'Grains & Cereals', unit: 'kg' },
    { name: 'Semolina/Suji', category: 'Grains & Cereals', unit: 'kg' },
    { name: 'Poha', category: 'Grains & Cereals', unit: 'kg' },
    { name: 'Maida', category: 'Grains & Cereals', unit: 'kg' },
    // Pulses & Lentils
    { name: 'Toor Dal', category: 'Pulses & Lentils', unit: 'kg' },
    { name: 'Chana Dal', category: 'Pulses & Lentils', unit: 'kg' },
    { name: 'Moong Dal', category: 'Pulses & Lentils', unit: 'kg' },
    { name: 'Urad Dal', category: 'Pulses & Lentils', unit: 'kg' },
    { name: 'Rajma', category: 'Pulses & Lentils', unit: 'kg' },
    { name: 'Chana/Chickpeas', category: 'Pulses & Lentils', unit: 'kg' },
    // Oils & Fats
    { name: 'Mustard Oil', category: 'Oils & Fats', unit: 'L' },
    { name: 'Sunflower Oil', category: 'Oils & Fats', unit: 'L' },
    { name: 'Ghee', category: 'Oils & Fats', unit: 'kg' },
    { name: 'Butter', category: 'Oils & Fats', unit: 'kg' },
    // Spices
    { name: 'Salt', category: 'Spices', unit: 'kg' },
    { name: 'Turmeric', category: 'Spices', unit: 'kg' },
    { name: 'Red Chilli Powder', category: 'Spices', unit: 'kg' },
    { name: 'Coriander Powder', category: 'Spices', unit: 'kg' },
    { name: 'Cumin/Jeera', category: 'Spices', unit: 'kg' },
    { name: 'Garam Masala', category: 'Spices', unit: 'kg' },
    { name: 'Black Pepper', category: 'Spices', unit: 'kg' },
    // Vegetables
    { name: 'Onions', category: 'Vegetables', unit: 'kg' },
    { name: 'Potatoes', category: 'Vegetables', unit: 'kg' },
    { name: 'Garlic', category: 'Vegetables', unit: 'kg' },
    { name: 'Ginger', category: 'Vegetables', unit: 'kg' },
    { name: 'Green Chillies', category: 'Vegetables', unit: 'kg' },
    // Dairy
    { name: 'Milk', category: 'Dairy', unit: 'L' },
    { name: 'Curd', category: 'Dairy', unit: 'L' },
    { name: 'Paneer', category: 'Dairy', unit: 'kg' },
    // Others
    { name: 'Sugar', category: 'Others', unit: 'kg' },
    { name: 'Tea Leaves', category: 'Others', unit: 'kg' },
    { name: 'Jaggery', category: 'Others', unit: 'kg' },
    { name: 'Tamarind', category: 'Others', unit: 'kg' },
    { name: 'Papad', category: 'Others', unit: 'packets' },
    { name: 'Pickle', category: 'Others', unit: 'kg' },
    { name: 'Bread', category: 'Others', unit: 'packets' },
  ];

  try {
    await Item.insertMany(items, { ordered: false });
  } catch (error) {
    // Ignore duplicate key errors (code 11000)
    if (error.code !== 11000 && !error.writeErrors) {
      throw error;
    }
  }

  const itemsCount = await Item.countDocuments();

  return {
    admin: adminCreated,
    itemsCount,
  };
}
