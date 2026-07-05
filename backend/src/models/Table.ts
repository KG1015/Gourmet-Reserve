import { Schema, model } from 'mongoose';

const TableSchema = new Schema(
  {
    number: { type: String, required: true, unique: true, trim: true },
    capacity: { type: Number, required: true, min: 1 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Table = model('Table', TableSchema);
export default Table;
