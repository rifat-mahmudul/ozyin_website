export type UserRole = "USER" | "MODERATOR" | "ADMIN";
export type UserStatus =
  | "PENDING_VERIFICATION"
  | "ACTIVE"
  | "INACTIVE"
  | "BLOCKED";

export type ProductStatus = "DRAFT" | "ACTIVE" | "ARCHIVED";
export type FulfillmentType = "IN_HOUSE" | "SUPPLIER" | "HYBRID";
export type DeliveryZone = "INSIDE_DHAKA" | "OUTSIDE_DHAKA";
export type PaymentMethod = "COD" | "BKASH" | "NAGAD";
export type PaymentStatus =
  | "UNPAID"
  | "PENDING"
  | "PAID"
  | "FAILED"
  | "REFUNDED"
  | "PARTIALLY_REFUNDED";

export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PROCESSING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED"
  | "RETURNED"
  | "REFUNDED";

export type AddressType = "HOME" | "OFFICE" | "OTHER";

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
  meta?: PaginationMeta;
  errors?: Array<{ field: string; message: string }>;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: UserRole;
  status: UserStatus;
  avatar: string | null;
  emailVerifiedAt: string | null;
  phoneVerifiedAt: string | null;
  createdAt: string;
}

export interface LoginChallengeResponseData {
  requiresOtp: true;
  challengeId: string;
  channel: "EMAIL" | "SMS";
  destination: string;
  expiresAt: string;
  resendAvailableInSeconds: number;
}

export interface LoginResponseData {
  user: UserProfile;
  accessToken: string;
  expiresIn: number;
  csrfToken: string;
}

export interface RegisterResponseData {
  user: {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    status: UserStatus;
    createdAt: string;
  };
  verification: {
    challengeId: string;
    expiresAt: string;
  };
}

export interface VerifyEmailResponseData {
  userId: string;
  email: string;
  status: UserStatus;
  emailVerifiedAt: string;
}

export interface AuthSessionItem {
  familyId: string;
  userAgent: string | null;
  ipAddress: string | null;
  createdAt: string;
  lastActiveAt: string;
  expiresAt: string;
  isCurrent: boolean;
}

export interface UploadedImage {
  mediaType?: "IMAGE";
  url: string;
  publicId: string;
  width: number;
  height: number;
  format: string;
  bytes: number;
  storage?: "cloudinary" | "local";
}

export interface CategorySummary {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image: string | null;
  imagePublicId: string | null;
  parentId: string | null;
  parent?: { id: string; name: string; slug: string } | null;
  children?: Array<{
    id: string;
    name: string;
    slug: string;
    image: string | null;
    sortOrder: number;
    isActive: boolean;
  }>;
  sortOrder: number;
  isActive: boolean;
  _count: {
    products: number;
    children: number;
  };
}

export interface BrandSummary {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  logo: string | null;
  logoPublicId: string | null;
  isActive: boolean;
  _count: {
    products: number;
  };
}

export interface VariantFlashSaleInfo {
  flashSaleId: string;
  flashSaleName: string;
  salePrice: string;
  startsAt: string;
  endsAt: string;
  remainingCap: number | null;
  maxQtyPerOrder: number | null;
}

export interface ProductVariantSummary {
  id: string;
  name: string;
  sku: string;
  barcode: string | null;
  price: string;
  effectivePrice: string;
  compareAtPrice: string | null;
  attributes: Record<string, string | number | boolean> | null;
  image: string | null;
  isDefault: boolean;
  isActive: boolean;
  inStock: boolean;
  lowStockUrgency: boolean;
  flashSale: VariantFlashSaleInfo | null;
  inventory: {
    trackInventory: boolean;
    allowBackorder: boolean;
    availableQuantity: number;
  } | null;
}

export interface ProductImageSummary {
  id: string;
  url: string;
  publicId: string | null;
  mediaType?: "IMAGE" | "VIDEO";
  thumbnailUrl?: string | null;
  altText: string | null;
  sortOrder: number;
  isPrimary: boolean;
}

export interface ProductSummary {
  id: string;
  name: string;
  slug: string;
  shortDescription: string | null;
  description: string | null;
  status: ProductStatus;
  fulfillmentType: FulfillmentType;
  isFeatured: boolean;
  salesCount?: number;
  viewCount?: number;
  averageRating: number;
  reviewCount: number;
  categoryId: string;
  brandId: string | null;
  minPrice: string | null;
  inStock: boolean;
  category: { id: string; name: string; slug: string } | null;
  brand: { id: string; name: string; slug: string; logo: string | null } | null;
  images: ProductImageSummary[];
  variants: ProductVariantSummary[];
  createdAt: string;
  updatedAt: string;
  sellingScore?: number;
  recentUnits14d?: number;
}

export interface ProductViewHistoryItem {
  viewId: string;
  viewCount: number;
  lastViewedAt: string;
  product: {
    id: string;
    name: string;
    slug: string;
    minPrice: string | null;
    thumbnailUrl: string | null;
  };
}

export interface BundleItemSummary {
  id?: string;
  variantId: string;
  quantity: number;
  sku?: string;
  variantName?: string;
  unitPrice?: string;
  product?: {
    id: string;
    name: string;
    slug: string;
    image?: string | null;
  };
  variant?: {
    name: string;
    sku: string;
    price: string;
    product: { id: string; name: string; slug: string };
  };
}

export interface ActiveBundle {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  badgeText: string | null;
  discountType: "PERCENTAGE" | "FIXED_AMOUNT";
  discountValue: string;
  isActive: boolean;
  startsAt: string | null;
  endsAt: string | null;
  priority: number;
  originalTotal: string;
  estimatedSavings: string;
  bundlePrice: string;
  stats?: {
    ordersCount: number;
    revenueGenerated: string;
  };
  items: BundleItemSummary[];
}

export interface ProductRecommendations {
  productId: string;
  frequentlyBoughtTogether: ProductSummary[];
  similarProducts: ProductSummary[];
  activeBundles: Array<{
    id: string;
    name: string;
    slug: string;
    badgeText: string | null;
    discountType: "PERCENTAGE" | "FIXED_AMOUNT";
    discountValue: string;
    items: BundleItemSummary[];
  }>;
}

export interface FlashSaleItemSummary {
  id: string;
  variantId: string;
  salePrice: string;
  regularPrice: string;
  discountPercent: number;
  maxQtyPerOrder: number | null;
  stockCap: number | null;
  soldCount: number;
  remainingCap: number | null;
  sku: string;
  variantName: string;
  availableStock: number;
  product: {
    id: string;
    name: string;
    slug: string;
    image: string | null;
  };
}

export interface ActiveFlashSale {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  bannerText: string | null;
  startsAt: string;
  endsAt: string;
  isActive: boolean;
  runtimeStatus: "LIVE" | "SCHEDULED" | "ENDED" | "PAUSED";
  stats: {
    unitsSold: number;
    revenue: string;
  };
  items: FlashSaleItemSummary[];
}

export interface CartItem {
  id: string;
  variantId: string;
  quantity: number;
  unitPrice: string;
  regularUnitPrice: string;
  compareAtPrice: string | null;
  flashSaleName: string | null;
  flashSaleEndsAt: string | null;
  lineTotal: string;
  isAvailable: boolean;
  availableQuantity: number;
  variantName: string;
  sku: string;
  image: string | null;
  product: {
    id: string;
    name: string;
    slug: string;
  };
}

export interface CartUpsellSuggestion {
  bundleId: string;
  name: string;
  badgeText: string | null;
  estimatedSavings: string;
  missingItems: Array<{
    variantId: string;
    productName: string;
    variantName: string;
    sku: string;
    unitPrice: string;
    neededQuantity: number;
  }>;
}

export interface CartData {
  id: string | null;
  guestToken: string | null;
  items: CartItem[];
  itemCount: number;
  subtotal: string;
  bundleDiscount: string;
  estimatedTotal: string;
  appliedBundle: {
    id: string;
    name: string;
    discountAmount: string;
  } | null;
  upsellSuggestions: CartUpsellSuggestion[];
  freeDeliveryThreshold: string | null;
  freeDeliveryUnlocked: boolean;
  freeDeliveryRemaining: string | null;
  currency: "BDT";
}

export interface CustomerAddress {
  id: string;
  userId: string;
  fullName: string;
  phone: string;
  division: string;
  district: string;
  upazila: string | null;
  area: string | null;
  street: string;
  postalCode: string | null;
  addressType: AddressType | null;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ShippingAddressPayload {
  fullName: string;
  phone: string;
  division: string;
  district: string;
  upazila?: string;
  area?: string;
  street: string;
  postalCode?: string;
}

export interface PublicStoreSettings {
  storeName: string;
  currency: string;
  insideDhakaDeliveryCharge: string;
  outsideDhakaDeliveryCharge: string;
  codEnabled: boolean;
  advancePaymentEnabled: boolean;
  requireAdvanceDeliveryCharge: boolean;
  bkashNumber: string | null;
  nagadNumber: string | null;
  manualPaymentInstructions: string | null;
  freeDeliveryThreshold: string | null;
  metaPixelId: string | null;
  ga4MeasurementId: string | null;
  maxOrderQuantity: number;
  maxCodOrderAmount: string | null;
  checkoutOtpChannel: "SMS" | "EMAIL";
  maxOtpResendsPerSession: number;
  bkashGatewayEnabled?: boolean;
}

export interface StoreOffer {
  id: string;
  title: string;
  subtitle: string | null;
  badgeText: string | null;
  popupTitle: string | null;
  popupDescription: string | null;
  popupImage: string | null;
  ctaText: string | null;
  ctaUrl: string | null;
  showPopup: boolean;
  firstOrderOnly: boolean;
  autoApply: boolean;
  discountType: "NONE" | "PERCENTAGE" | "FIXED";
  discountValue: string;
  maxDiscountAmount: string | null;
  freeDelivery: boolean;
  minOrderAmount: string | null;
  startsAt: string | null;
  expiresAt: string | null;
}

export interface CouponValidationResult {
  coupon: {
    id: string;
    code: string;
    discountType: "PERCENTAGE" | "FIXED";
    discountValue: string | number;
    maxDiscountAmount: string | number | null;
  };
  discountAmount: string;
}

export interface OfferEvaluateResult {
  eligible: boolean;
  offer: StoreOffer | null;
  discountAmount: string;
  freeDelivery: boolean;
  effectiveDeliveryCharge: string;
}

export interface CheckoutInitiateResponse {
  checkoutSessionId: string;
  expiresAt: string;
  summary: {
    items: Array<{
      variantId: string;
      flashSaleId: string | null;
      productName: string;
      variantName: string;
      sku: string;
      unitPrice: string;
      quantity: number;
      lineTotal: string;
    }>;
    subtotalAmount: string;
    deliveryCharge: string;
    discountAmount: string;
    bundleDiscount: string;
    totalAmount: string;
    couponCode: string | null;
    offerTitle: string | null;
    bundleName: string | null;
    freeDeliveryApplied: boolean;
    currency: string;
    deliveryZone: DeliveryZone;
    paymentMethod: PaymentMethod;
  };
  verification: {
    channel: "EMAIL" | "SMS";
    destination: string;
    challengeId: string;
    expiresAt: string;
    maxResends: number;
  };
}

export interface CheckoutResendResponse {
  checkoutSessionId: string;
  verification: {
    channel: "EMAIL" | "SMS";
    destination: string;
    challengeId: string;
    expiresAt: string;
    resendsUsed: number;
    maxResends: number;
  };
}

export interface CustomerOrderItem {
  id: string;
  variantId: string;
  productName: string;
  variantName: string;
  sku: string;
  unitPrice: string;
  quantity: number;
  lineTotal: string;
}

export interface CustomerOrderPayment {
  id: string;
  method: PaymentMethod;
  status: PaymentStatus;
  amount: string;
  currency: string;
  customerTransactionRef: string | null;
  gatewayTransactionId?: string | null;
  verifiedAt?: string | null;
  screenshotUrl: string | null;
}

export interface BkashCreateResponse {
  paymentID: string;
  bkashURL: string;
  amount: string;
  currency: string;
  orderNumber: string;
  chargeType: "FULL_ORDER" | "DELIVERY_CHARGE";
}

export interface BkashExecuteResponse {
  alreadyPaid?: boolean;
  orderNumber: string;
  orderStatus: OrderStatus;
  paymentStatus: PaymentStatus;
  trxID: string;
  amount: string;
  currency: string;
}

export interface CustomerOrderStatusHistory {
  fromStatus: OrderStatus | null;
  toStatus: OrderStatus;
  note: string | null;
  createdAt: string;
}

export interface CustomerOrder {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  deliveryZone: DeliveryZone;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: ShippingAddressPayload & Record<string, unknown>;
  subtotalAmount: string;
  deliveryCharge: string;
  discountAmount: string;
  couponCode?: string | null;
  offerTitle?: string | null;
  freeDeliveryApplied?: boolean;
  totalAmount: string;
  currency: string;
  customerNote: string | null;
  bkashPayToken?: string;
  createdAt: string;
  updatedAt?: string;
  items: CustomerOrderItem[];
  payment: CustomerOrderPayment | null;
  statusHistory: CustomerOrderStatusHistory[];
}

export interface ProductReviewItem {
  id: string;
  rating: number;
  title: string | null;
  comment: string;
  isVerifiedPurchase: boolean;
  adminReply: string | null;
  adminRepliedAt: string | null;
  createdAt: string;
  user: {
    name: string;
  };
}

export interface ProductReviewSummary {
  averageRating: number;
  reviewCount: number;
  breakdown: {
    5: number;
    4: number;
    3: number;
    2: number;
    1: number;
  };
}

export interface ProductReviewEligibility {
  eligible: boolean;
  hasDeliveredOrder: boolean;
  alreadyReviewed: boolean;
}

export interface SupportMessage {
  id: string;
  conversationId: string;
  senderRole?: "CUSTOMER" | "STAFF";
  senderType?: "CUSTOMER" | "STAFF" | "SYSTEM";
  senderName?: string;
  senderId?: string | null;
  senderUserId?: string | null;
  body: string;
  seenAt?: string | null;
  createdAt: string;
}

export interface SupportConversation {
  id: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string | null;
  subject: string;
  status: "OPEN" | "PENDING" | "IN_PROGRESS" | "RESOLVED" | "CLOSED";
  lastMessagePreview?: string | null;
  unreadForCustomer?: number;
  createdAt: string;
  updatedAt: string;
  messages?: SupportMessage[];
  _count?: {
    messages: number;
  };
}

export interface CareerJobSummary {
  id: string;
  title: string;
  slug: string;
  department: string;
  location: string;
  jobType: "FULL_TIME" | "PART_TIME" | "CONTRACT" | "INTERNSHIP";
  workplaceType: "ON_SITE" | "REMOTE" | "HYBRID";
  salaryRange: string | null;
  summary: string;
  responsibilities?: string | null;
  requirements?: string | null;
  openings: number;
  deadline: string | null;
  createdAt: string;
}

export type BannerSlot = "MAIN" | "SIDE_TOP" | "SIDE_BOTTOM";

export interface HeroBannerItem {
  id: string;
  slot: BannerSlot;
  title: string | null;
  imageUrl: string;
  productId: string;
  sortOrder: number;
  isActive: boolean;
  product: {
    id: string;
    name: string;
    slug: string;
    thumbnailUrl: string | null;
    minPrice: string | null;
  };
}

export interface PublicHeroBannersData {
  banners: HeroBannerItem[];
  slots: {
    main: HeroBannerItem[];
    sideTop: HeroBannerItem[];
    sideBottom: HeroBannerItem[];
  };
}
