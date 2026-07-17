export interface Product {
  id: string;
  name: string;
  price: number;
  costPrice: number; // For profit analytics
  stock: number;
  category: string;
  barcode?: string;
  imageColor?: string; // Tailwind background color class for quick visual ID
  imageIcon?: string; // Lucide icon name
}

export interface Category {
  id: string;
  name: string;
  icon: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Transaction {
  id: string;
  receiptNumber: string;
  date: string;
  items: {
    productId: string;
    name: string;
    price: number;
    costPrice: number;
    quantity: number;
    total: number;
  }[];
  subtotal: number;
  discount: number; // Nominal discount
  tax: number; // Percent or nominal
  serviceFee: number; // Nominal
  total: number;
  paymentMethod: 'CASH' | 'QRIS' | 'GOPAY' | 'OVO' | 'DEBIT';
  cashPaid?: number; // For cash payments
  cashChange?: number; // For cash payments
  cashierName: string;
}

export interface StoreInfo {
  name: string;
  address: string;
  phone: string;
  headerMessage: string;
  footerMessage: string;
}
