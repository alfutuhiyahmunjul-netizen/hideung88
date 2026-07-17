import { Product } from '../types';
import * as Icons from 'lucide-react';

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
  key?: any;
}

// Map of common icons for fast, safe loading
const IconMap: { [key: string]: any } = {
  Utensils: Icons.Utensils,
  Flame: Icons.Flame,
  Soup: Icons.Soup,
  ChefHat: Icons.ChefHat,
  Coffee: Icons.Coffee,
  CupSoda: Icons.CupSoda,
  Apple: Icons.Apple,
  Cookie: Icons.Cookie,
  FlameKindling: Icons.FlameKindling,
  Sparkles: Icons.Sparkles,
};

export default function ProductCard({ product, onAddToCart }: ProductCardProps) {
  const IconComponent = IconMap[product.imageIcon || 'Utensils'] || Icons.Utensils;
  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock <= 5;

  // Format price helper (e.g., 25.000 -> 25k)
  const formatCompactPrice = (price: number) => {
    if (price >= 1000) {
      return `${(price / 1000).toFixed(price % 1000 === 0 ? 0 : 1)}k`;
    }
    return price.toString();
  };

  const formatIDR = (num: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(num);
  };

  return (
    <div
      onClick={() => !isOutOfStock && onAddToCart(product)}
      id={`product-card-${product.id}`}
      className={`group bg-surface-tech border-1.5 border-border-tech p-3.5 flex flex-col justify-between transition-all duration-150 hover:border-accent-tech active:scale-97 select-none cursor-pointer ${
        isOutOfStock ? 'opacity-40 grayscale cursor-not-allowed' : ''
      }`}
    >
      <div className="flex justify-between items-center mb-1.5">
        <span className="font-mono text-[9px] text-accent-tech font-semibold uppercase tracking-wider">
          {product.barcode ? `BAR_${product.barcode.slice(-4)}` : `UID_${product.id.slice(-4).toUpperCase()}`}
        </span>
        <div className="text-slate-500 opacity-60 group-hover:text-accent-tech transition-colors">
          <IconComponent className="w-3.5 h-3.5" />
        </div>
      </div>

      <div className="flex-1 my-1">
        <div className="font-bold text-white text-xs md:text-[13px] leading-snug line-clamp-2 h-9">
          {product.name}
        </div>
        <div className="text-[10px] text-slate-500 font-mono capitalize">
          {product.category}
        </div>
      </div>

      <div className="flex justify-between items-end mt-2.5 pt-2 border-t border-border-tech/40">
        <span className="font-mono text-xs md:text-sm text-accent-tech font-bold" title={formatIDR(product.price)}>
          {formatCompactPrice(product.price)}
        </span>

        <div>
          {isOutOfStock ? (
            <span className="font-mono text-[9px] text-red-500 uppercase tracking-wider">
              Habis
            </span>
          ) : isLowStock ? (
            <span className="font-mono text-[9px] text-amber-500 font-bold uppercase tracking-wider animate-pulse">
              S_LOW: {product.stock}
            </span>
          ) : (
            <span className="font-mono text-[9px] text-slate-400 uppercase tracking-wider">
              S: {product.stock}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
