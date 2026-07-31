import mongoose, { Document, Schema } from 'mongoose';

export interface IDeliveryZone extends Document {
  name: string;
  areas: string[];
  deliveryFee: number;
  estimatedDeliveryTime: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const deliveryZoneSchema = new Schema<IDeliveryZone>(
  {
    name: { type: String, required: true, trim: true },
    areas: [{ type: String, required: true }],
    deliveryFee: { type: Number, required: true },
    estimatedDeliveryTime: { type: String, default: '' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

deliveryZoneSchema.index({ isActive: 1, name: 1 });

export const DeliveryZone = mongoose.model<IDeliveryZone>(
  'DeliveryZone',
  deliveryZoneSchema
);
