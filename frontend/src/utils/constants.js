export const APP_NAME = import.meta.env.VITE_APP_NAME || 'SwiftRoute';
export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

export const TOKEN_STORAGE_KEYS = {
  ACCESS: 'swiftroute_access_token',
  REFRESH: 'swiftroute_refresh_token',
  USER: 'swiftroute_user',
  EXPIRES_AT: 'swiftroute_expires_at',
};

export const SHIPMENT_STATUSES = [
  { value: 'pending', label: 'Pending', badge: 'badge-warning', step: 0 },
  { value: 'picked_up', label: 'Picked Up', badge: 'badge-info', step: 1 },
  { value: 'in_transit', label: 'In Transit', badge: 'badge-primary', step: 2 },
  {
    value: 'out_for_delivery',
    label: 'Out for Delivery',
    badge: 'badge-secondary',
    step: 3,
  },
  { value: 'delivered', label: 'Delivered', badge: 'badge-success', step: 4 },
  { value: 'cancelled', label: 'Cancelled', badge: 'badge-error', step: -1 },
];

export const SHIPMENT_STATUS_MAP = Object.fromEntries(
  SHIPMENT_STATUSES.map((s) => [s.value, s])
);

export const SHIPMENT_CATEGORIES = [
  { value: 'document', label: 'Document' },
  { value: 'parcel', label: 'Parcel' },
  { value: 'fragile', label: 'Fragile' },
  { value: 'electronics', label: 'Electronics' },
  { value: 'bulk', label: 'Bulk Cargo' },
  { value: 'express', label: 'Express' },
];

export const SHIPMENT_CATEGORY_MAP = Object.fromEntries(
  SHIPMENT_CATEGORIES.map((c) => [c.value, c])
);

export const VEHICLE_TYPES = [
  { value: 'bike', label: 'Motorbike' },
  { value: 'car', label: 'Car' },
  { value: 'van', label: 'Delivery Van' },
  { value: 'truck', label: 'Cargo Truck' },
];

export const COURIER_STATUSES = [
  { value: 'available', label: 'Available', badge: 'badge-success' },
  { value: 'on_delivery', label: 'On Delivery', badge: 'badge-warning' },
  { value: 'inactive', label: 'Inactive', badge: 'badge-ghost' },
];

export const COURIER_STATUS_MAP = Object.fromEntries(
  COURIER_STATUSES.map((s) => [s.value, s])
);

export const PAGE_SIZE_OPTIONS = [5, 10, 20, 50];

export const COMMON_CITIES = [
  'Dhaka',
  'Chattogram',
  'Sylhet',
  'Khulna',
  'Rajshahi',
  'Barishal',
  'Rangpur',
  'Mymensingh',
  'Gazipur',
  'Narayanganj',
];

export const ALLOWED_NEXT_STATUSES = {
  pending: ['picked_up', 'cancelled'],
  picked_up: ['in_transit', 'cancelled'],
  in_transit: ['out_for_delivery', 'cancelled'],
  out_for_delivery: ['delivered', 'cancelled'],
  delivered: [],
  cancelled: [],
};
