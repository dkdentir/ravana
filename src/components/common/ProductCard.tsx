import React from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ShoppingCart, BookOpen, Video, Package } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { formatPrice, truncateText, getProductTypeName } from '@/lib/utils';
import type { Product } from '@/types/types';

interface ProductCardProps {
  product: Product;
  className?: string;
}

const typeIcon = (type: string) => {
  if (type === 'article') return <BookOpen className="w-3.5 h-3.5" />;
  if (type === 'video') return <Video className="w-3.5 h-3.5" />;
  return <Package className="w-3.5 h-3.5" />;
};

const ProductCard: React.FC<ProductCardProps> = ({ product, className }) => {
  const { addItem } = useCart();
  const discount = product.original_price
    ? Math.round(((product.original_price - product.price) / product.original_price) * 100)
    : 0;

  return (
    <div className={`product-card bg-card border border-border rounded-md overflow-hidden h-full flex flex-col ${className}`}>
      {/* Image */}
      <Link to={`/store/${product.slug}`} className="block aspect-[4/3] overflow-hidden bg-muted relative">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.title}
            className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted-foreground">
            {typeIcon(product.product_type)}
          </div>
        )}
        {discount > 0 && (
          <Badge className="absolute top-2 right-2 bg-destructive text-destructive-foreground text-xs">
            {discount}٪ تخفیف
          </Badge>
        )}
        {product.is_featured && (
          <Badge className="absolute top-2 left-2 bg-primary text-primary-foreground text-xs">
            ویژه
          </Badge>
        )}
      </Link>

      {/* Content */}
      <div className="p-3 flex flex-col flex-1">
        {/* Type badge */}
        <div className="flex items-center gap-1.5 mb-2">
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            {typeIcon(product.product_type)}
            {getProductTypeName(product.product_type)}
          </span>
          {product.author && (
            <span className="text-xs text-muted-foreground">· {product.author}</span>
          )}
        </div>

        {/* Title */}
        <Link to={`/store/${product.slug}`}>
          <h3 className="text-sm font-semibold leading-snug hover:text-primary transition-colors mb-1 text-balance">
            {truncateText(product.title, 60)}
          </h3>
        </Link>

        {/* Description */}
        {product.description && (
          <p className="text-xs text-muted-foreground leading-relaxed mb-3 flex-1">
            {truncateText(product.description, 80)}
          </p>
        )}

        {/* Meta info */}
        {product.product_type === 'article' && product.page_count && (
          <p className="text-xs text-muted-foreground mb-2">{product.page_count} صفحه</p>
        )}
        {product.product_type === 'video' && product.duration_minutes && (
          <p className="text-xs text-muted-foreground mb-2">{Math.floor(product.duration_minutes / 60)} ساعت {product.duration_minutes % 60} دقیقه</p>
        )}

        {/* Price & Cart */}
        <div className="flex items-center justify-between gap-2 mt-auto pt-3 border-t border-border">
          <div>
            {product.original_price && product.original_price > product.price && (
              <p className="text-xs text-muted-foreground line-through">
                {formatPrice(product.original_price)}
              </p>
            )}
            <p className="text-sm font-semibold">
              {product.price === 0 ? 'رایگان' : formatPrice(product.price)}
            </p>
          </div>
          <Button
            size="sm"
            variant="outline"
            className="text-xs h-8 gap-1 shrink-0"
            onClick={() => addItem(product.id)}
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            افزودن
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
