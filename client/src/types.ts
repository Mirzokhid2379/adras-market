export interface Names {
  uz: string;
  en: string;
  ru: string;
}
export interface Product {
  id: number;
  name: Names;
  cat: string;
  price: number;
  emoji: string;
  bg: string;
  tag: string;
  img: string;
}
export interface User {
  id: number;
  login: string;
  name: string;
}
export interface OrderItem {
  productId: number;
  name: Names;
  emoji: string;
  bg: string;
  price: number;
  qty: number;
}
export interface Order {
  id: number;
  code: string;
  status: string;
  createdAt: string;
  customerName: string;
  phone: string;
  street: string;
  apt: string;
  city: string;
  state: string;
  zip: string;
  locationText: string;
  locationUrl: string;
  slot: string;
  comment: string;
  subtotal: number;
  deliveryFee: number;
  serviceFee: number;
  total: number;
  items: OrderItem[];
}
export interface UsState {
  code: string;
  name: string;
  fee: number;
}
/** Barcha summalar sentda (100 = $1.00) */
export interface Config {
  currency: string;
  freeFrom: number;
  serviceRate: number;
  states: UsState[];
  slots: string[];
}
export interface OrderInput {
  items: { id: number; qty: number }[];
  customerName: string;
  phone: string;
  street: string;
  apt: string;
  city: string;
  state: string;
  zip: string;
  locationText: string;
  lat?: number;
  lng?: number;
  slot: string;
  comment: string;
}
