import mongoose from 'mongoose';

const ItemSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Item name is required'],
    unique: true,
    trim: true,
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['Grains & Cereals', 'Pulses & Lentils', 'Oils & Fats', 'Spices', 'Vegetables', 'Dairy', 'Others'],
  },
  unit: {
    type: String,
    required: [true, 'Unit is required'],
    enum: ['kg', 'L', 'pieces', 'packets'],
  },
  totalStock: {
    type: Number,
    default: 0,
  },
  totalUsed: {
    type: Number,
    default: 0,
  },
  lowStockThreshold: {
    type: Number,
    default: 5,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

ItemSchema.virtual('remaining').get(function () {
  return this.totalStock - this.totalUsed;
});

ItemSchema.set('toJSON', { virtuals: true });
ItemSchema.set('toObject', { virtuals: true });

const Item = mongoose.models.Item || mongoose.model('Item', ItemSchema);

export default Item;
