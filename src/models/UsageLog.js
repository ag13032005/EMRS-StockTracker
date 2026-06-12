import mongoose from 'mongoose';

const UsageLogSchema = new mongoose.Schema({
  itemId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Item',
    required: [true, 'Item ID is required'],
  },
  itemName: {
    type: String,
    required: [true, 'Item name is required'],
  },
  quantity: {
    type: Number,
    required: [true, 'Quantity is required'],
    min: [0, 'Quantity cannot be negative'],
  },
  date: {
    type: Date,
    required: [true, 'Date is required'],
  },
  notes: {
    type: String,
    default: '',
  },
  createdBy: {
    type: String,
    default: '',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const UsageLog = mongoose.models.UsageLog || mongoose.model('UsageLog', UsageLogSchema);

export default UsageLog;
