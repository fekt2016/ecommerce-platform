import mongoose, { Document, Schema } from 'mongoose';

export interface HeroSlide {
  image: { url: string; publicId: string };
  title: string;
  subtitle: string;
  link?: string;
  sortOrder: number;
  isActive: boolean;
}

export interface IStoreSettings extends Document {
  storeName: string;
  logo?: string;
  favicon?: string;
  description?: string;
  contactEmail?: string;
  phoneNumber?: string;
  currency: string;
  country?: string;
  address?: string;
  primaryColor: string;
  secondaryColor: string;
  deliveryEnabled: boolean;
  pickupEnabled: boolean;
  cashOnDeliveryEnabled: boolean;
  paystackEnabled: boolean;
  pickupLocation?: string;
  pickupInstructions?: string;
  heroSlides: HeroSlide[];
  createdAt: Date;
  updatedAt: Date;
}

const heroSlideSchema = new Schema<HeroSlide>(
  {
    image: {
      url: { type: String, required: true },
      publicId: { type: String, required: true },
    },
    title: { type: String, required: true },
    subtitle: { type: String, required: true },
    link: { type: String },
    sortOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { _id: true }
);

const storeSettingsSchema = new Schema<IStoreSettings>(
  {
    storeName: { type: String, required: true, default: 'My Store' },
    logo: { type: String },
    favicon: { type: String },
    description: { type: String },
    contactEmail: { type: String },
    phoneNumber: { type: String },
    currency: { type: String, default: 'GHS' },
    country: { type: String, default: 'Ghana' },
    address: { type: String },
    primaryColor: { type: String, default: '#1a1a2e' },
    secondaryColor: { type: String, default: '#e94560' },
    deliveryEnabled: { type: Boolean, default: true },
    pickupEnabled: { type: Boolean, default: false },
    cashOnDeliveryEnabled: { type: Boolean, default: false },
    paystackEnabled: { type: Boolean, default: true },
    pickupLocation: { type: String },
    pickupInstructions: { type: String },
    heroSlides: { type: [heroSlideSchema], default: [] },
  },
  { timestamps: true }
);

export const StoreSettings = mongoose.model<IStoreSettings>(
  'StoreSettings',
  storeSettingsSchema
);
