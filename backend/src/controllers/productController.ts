import { Request, Response, NextFunction } from 'express';
import { Product } from '../models/Product';
import { Category } from '../models/Category';
import { AppError } from '../middleware/errorHandler';
import { uploadImage, deleteImage } from '../services/cloudinary';

export async function getProducts(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const {
      search,
      category,
      minPrice,
      maxPrice,
      sort,
      page = '1',
      limit = '20',
    } = req.query;

    const filter: Record<string, unknown> = { isPublished: true };

    if (search) {
      filter.$text = { $search: search as string };
    }

    if (category) {
      filter.category = category;
    }

    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) (filter.price as Record<string, number>).$gte = Number(minPrice);
      if (maxPrice) (filter.price as Record<string, number>).$lte = Number(maxPrice);
    }

    let sortOption: Record<string, 1 | -1> = { createdAt: -1 };
    if (sort === 'price_asc') sortOption = { price: 1 };
    else if (sort === 'price_desc') sortOption = { price: -1 };
    else if (sort === 'name_asc') sortOption = { name: 1 };
    else if (sort === 'name_desc') sortOption = { name: -1 };
    else if (sort === 'oldest') sortOption = { createdAt: 1 };

    const pageNum = Math.max(1, parseInt(page as string, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit as string, 10) || 20));
    const skip = (pageNum - 1) * limitNum;

    const [products, total] = await Promise.all([
      Product.find(filter)
        .sort(sortOption)
        .skip(skip)
        .limit(limitNum)
        .populate('category', 'name slug')
        .lean(),
      Product.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: products,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function getProductBySlug(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const product = await Product.findOne({ slug: req.params.slug }).populate(
      'category',
      'name slug'
    ).lean();

    if (!product) {
      return next(new AppError('Product not found', 404));
    }

    res.json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
}

export async function getProductById(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const product = await Product.findById(req.params.id).populate(
      'category',
      'name slug'
    ).lean();

    if (!product) {
      return next(new AppError('Product not found', 404));
    }

    res.json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
}

export async function createProduct(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const allowed: Record<string, unknown> = {};
    const fields = [
      'name', 'slug', 'description', 'brand', 'category', 'sku',
      'price', 'salePrice', 'costPrice', 'stock', 'lowStockThreshold',
      'condition', 'variants', 'specifications', 'isPublished', 'images',
    ];
    for (const f of fields) {
      if (req.body[f] !== undefined) allowed[f] = req.body[f];
    }

    if (allowed.category && typeof allowed.category === 'string' && !(allowed.category as string).match(/^[0-9a-fA-F]{24}$/)) {
      const slug = (allowed.category as string)
        .toLowerCase()
        .replace(/[^\w\s-]/g, '')
        .replace(/[\s_]+/g, '-')
        .replace(/^-+|-+$/g, '');
      let category = await Category.findOne({ slug });
      if (!category) {
        category = await Category.create({ name: allowed.category as string, slug });
      }
      allowed.category = category._id;
    }

    const product = await Product.create(allowed);
    res.status(201).json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
}

export async function updateProduct(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const allowed: Record<string, unknown> = {};
    const fields = [
      'name', 'slug', 'description', 'brand', 'category', 'sku',
      'price', 'salePrice', 'costPrice', 'stock', 'lowStockThreshold',
      'condition', 'variants', 'specifications', 'isPublished', 'images',
    ];
    for (const f of fields) {
      if (req.body[f] !== undefined) allowed[f] = req.body[f];
    }
    const product = await Product.findByIdAndUpdate(req.params.id, allowed, {
      new: true,
      runValidators: true,
    });

    if (!product) {
      return next(new AppError('Product not found', 404));
    }

    res.json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
}

export async function deleteProduct(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return next(new AppError('Product not found', 404));
    }

    for (const image of product.images) {
      await deleteImage(image.publicId).catch(() => {});
    }

    await Product.findByIdAndDelete(req.params.id);

    res.json({ success: true, message: 'Product deleted' });
  } catch (error) {
    next(error);
  }
}

export async function uploadProductImages(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return next(new AppError('Product not found', 404));
    }

    const files = req.files as Express.Multer.File[];
    if (!files || files.length === 0) {
      return next(new AppError('No images provided', 400));
    }

    const uploadedImages = await Promise.all(
      files.map((file) => uploadImage(file.path))
    );

    const newImages = uploadedImages.map((img, index) => ({
      url: img.url,
      publicId: img.publicId,
      altText: '',
      sortOrder: product.images.length + index,
    }));

    product.images.push(...newImages);
    await product.save();

    res.json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
}

export async function deleteProductImage(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return next(new AppError('Product not found', 404));
    }

    const image = product.images.find((img) => img.publicId === req.params.publicId);
    if (!image) {
      return next(new AppError('Image not found', 404));
    }

    await deleteImage(image.publicId).catch(() => {});

    product.images = product.images.filter((img) => img.publicId !== req.params.publicId);
    await product.save();

    res.json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
}
