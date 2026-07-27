import mongoose, { Document, Schema } from 'mongoose';

export interface IProductImage {
  url: string;
  publicId: string;
  altText: string;
  sortOrder: number;
}

export interface IProductVariant {
  name: string;
  options: {
    label: string;
    price: number;
    salePrice?: number;
    stock: number;
    sku: string;
  }[];
}

export interface IProductSpecification {
  label: string;
  value: string;
}

export interface IProduct extends Document {
  name: string;
  slug: string;
  description: string;
  brand?: string;
  category: mongoose.Types.ObjectId;
  sku: string;
  price: number;
  salePrice?: number;
  costPrice?: number;
  stock: number;
  lowStockThreshold: number;
  condition: string;
  images: IProductImage[];
  variants: IProductVariant[];
  specifications: IProductSpecification[];
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const productImageSchema = new Schema<IProductImage>(
  {
    url: { type: String, required: true },
    publicId: { type: String, required: true },
    altText: { type: String, default: '' },
    sortOrder: { type: Number, default: 0 },
  },
  { _id: false }
);

const productVariantOptionSchema = new Schema(
  {
    label: { type: String, required: true },
    price: { type: Number, required: true },
    salePrice: { type: Number },
    stock: { type: Number, required: true, default: 0 },
    sku: { type: String },
  },
  { _id: false }
);

const productVariantSchema = new Schema(
  {
    name: { type: String, required: true },
    options: [productVariantOptionSchema],
  },
  { _id: false }
);

const productSpecificationSchema = new Schema(
  {
    label: { type: String, required: true },
    value: { type: String, required: true },
  },
  { _id: false }
);

const productSchema = new Schema<IProduct>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true },
    description: { type: String, default: '' },
    brand: { type: String, trim: true },
    category: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
    },
    sku: { type: String, required: true, unique: true },
    price: { type: Number, required: true },
    salePrice: { type: Number },
    costPrice: { type: Number },
    stock: { type: Number, required: true, default: 0 },
    lowStockThreshold: { type: Number, default: 5 },
    condition: { type: String, default: 'new' },
    images: [productImageSchema],
    variants: [productVariantSchema],
    specifications: [productSpecificationSchema],
    isPublished: { type: Boolean, default: false },
  },
  { timestamps: true }
);

productSchema.index({ category: 1 });
productSchema.index({ isPublished: 1, createdAt: -1 });
productSchema.index({ name: 'text', description: 'text', brand: 'text' });

export const Product = mongoose.model<IProduct>('Product', productSchema);
