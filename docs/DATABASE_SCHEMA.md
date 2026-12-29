# Database Schema — South Quality Cane Furniture

> MySQL via Prisma ORM. All monetary values in INR using DECIMAL(12,2).

---

## Entity Relationship Overview

```
User ──────────────── CustomerProfile
     │               AdminProfile
     │               Address (1:N)
     │               Order (1:N)
     │               Review (1:N)
     │               WishlistItem (1:N)
     │               CartItem (1:N)
     │               CustomQuotation (1:N)
     │               AuditLog (1:N)

Category ───────────── Product (1:N, with self-referential parent/child)

Product ────────────── ProductImage (1:N)
        │              ProductVariant (1:N)
        │              ProductSpecification (1:N)
        │              ProductMeasurement (1:N)
        │              Inventory (1:1 or via variant)
        │              ProductReview (1:N)
        │              OrderItem (1:N)
        │              WishlistItem (1:N)
        │              CartItem (1:N)
        │              ProductView (1:N)
        │              CollectionProduct (N:M via ProductCollection)
        │              ProductRelation (N:M self)
        │              CouponProduct (N:M via Coupon)

Order ──────────────── OrderItem (1:N)
      │               OrderStatusHistory (1:N)
      │               Payment (1:N)
      │               Shipment (1:N)
      │               Invoice (1:1)
      │               ReturnRequest (1:N)

Payment ────────────── PaymentTransaction (1:N)
        │              Refund (1:N)

Shipment ───────────── ShipmentEvent (1:N)
         │             Courier

Coupon ─────────────── CouponProduct (N:M)
       │               CouponCategory (N:M)
       │               CouponUsage (1:N)
```

---

## Key Design Decisions

### Money
- All prices stored as `DECIMAL(10, 2)` or `DECIMAL(12, 2)` for order totals
- Never use FLOAT for monetary values
- Currency is always "INR" for now; field stored for future multi-currency

### Order Snapshots
- `Order.shippingAddressSnapshot` (JSON) captures address at order time
- `OrderItem.productName`, `.productSku`, `.unitPrice` are immutable snapshots
- Product edits after order placement do not affect historical orders

### Inventory
- `Inventory.quantity` = physical stock
- `Inventory.reservedQuantity` = reserved for pending orders
- Available = quantity − reservedQuantity
- `InventoryMovement` tracks every change with reason

### Authentication
- Auth.js v5 (NextAuth) with Prisma adapter
- JWT strategy with `role` field
- Password hashed with bcrypt (12 rounds)
- Session tokens stored in `sessions` table

### Soft Delete
- Products: `deletedAt` field (soft delete)
- Orders: never deleted, only cancelled
- Users: `isActive` flag (soft disable)

### Audit Trail
- `AuditLog` records `action`, `entity`, `entityId`, `oldData`, `newData`
- All sensitive admin operations logged

---

## Enum Reference

| Enum | Values |
|------|--------|
| UserRole | SUPER_ADMIN, OWNER, MANAGER, ORDER_STAFF, CONTENT_MANAGER, SUPPORT_STAFF, CUSTOMER |
| ProductStatus | DRAFT, ACTIVE, INACTIVE, OUT_OF_STOCK, ARCHIVED |
| InventoryType | IN_STOCK, MADE_TO_ORDER, PRE_ORDER, DISCONTINUED |
| OrderStatus | PENDING → CONFIRMED → PROCESSING → MANUFACTURING → READY_TO_DISPATCH → SHIPPED → OUT_FOR_DELIVERY → DELIVERED (or CANCELLED/RETURNED/REFUNDED) |
| PaymentStatus | PENDING, AWAITING_PAYMENT, PARTIALLY_PAID, PAID, FAILED, REFUNDED, PARTIALLY_REFUNDED, CANCELLED |
| PaymentMethod | RAZORPAY, UPI, GOOGLE_PAY, PHONE_PE, NET_BANKING, CASH_ON_DELIVERY, BANK_TRANSFER, OFFLINE_PAYMENT |
| ShipmentStatus | ORDER_CONFIRMED → ... → DELIVERED |
| TrackingSource | INTERNAL, COURIER_API, MANUAL |
| ReviewStatus | PENDING, APPROVED, REJECTED, FLAGGED |
| QuotationStatus | PENDING, REVIEWING, QUOTED, ACCEPTED, REJECTED, CONVERTED, EXPIRED |
| ReturnStatus | PENDING, APPROVED, REJECTED, PICKED_UP, RECEIVED, INSPECTED, REFUND_INITIATED, COMPLETED |

---

## Indexes

Key indexes defined:
- `users.email` (unique)
- `users.phone` (unique)
- `products.slug` (unique)
- `products.sku` (unique)
- `products.categoryId`, `status`, `isBestSeller`, etc.
- `orders.orderNumber` (unique)
- `orders.userId`, `status`, `paymentStatus`, `createdAt`
- `order_items.orderId`, `productId`
- `shipments.awbNumber`
- `coupons.code` (unique)
- `audit_logs.entity+entityId`, `createdAt`

---

## Migration Commands

```bash
# Create migration from schema changes
npx prisma migrate dev --name <migration-name>

# Apply migrations in production
npx prisma migrate deploy

# Reset database (development only)
npx prisma migrate reset

# View migration status
npx prisma migrate status

# Generate Prisma client after schema changes
npx prisma generate

# Open Prisma Studio (database browser)
npx prisma studio
```
