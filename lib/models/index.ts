import mongoose from 'mongoose'

const UserSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  fullName: { type: String, required: true },
}, { timestamps: true })

export const User = mongoose.models.User || mongoose.model('User', UserSchema)

const OrganizationSchema = new mongoose.Schema({
  name: { type: String, required: true },
  ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true })

export const Organization = mongoose.models.Organization || mongoose.model('Organization', OrganizationSchema)

const SupplierSchema = new mongoose.Schema({
  organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
  name: { type: String, required: true },
  phone: { type: String },
  email: { type: String },
  address: { type: String },
}, { timestamps: true })

export const Supplier = mongoose.models.Supplier || mongoose.model('Supplier', SupplierSchema)

const MedicineSchema = new mongoose.Schema({
  organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
  name: { type: String, required: true },
  generic_name: { type: String },
  category: { type: String },
  batch_number: { type: String, required: true },
  expiry_date: { type: Date, required: true },
  quantity: { type: Number, required: true, default: 0 },
  purchase_price: { type: Number, required: true },
  selling_price: { type: Number, required: true },
  minimum_stock: { type: Number, required: true, default: 10 },
  supplierId: { type: mongoose.Schema.Types.ObjectId, ref: 'Supplier' },
}, { timestamps: true })

export const Medicine = mongoose.models.Medicine || mongoose.model('Medicine', MedicineSchema)

const SaleSchema = new mongoose.Schema({
  organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
  invoice_number: { type: String, required: true },
  total_amount: { type: Number, required: true },
  payment_method: { type: String, required: true },
  created_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true })

export const Sale = mongoose.models.Sale || mongoose.model('Sale', SaleSchema)

const SaleItemSchema = new mongoose.Schema({
  saleId: { type: mongoose.Schema.Types.ObjectId, ref: 'Sale', required: true },
  medicineId: { type: mongoose.Schema.Types.ObjectId, ref: 'Medicine', required: true },
  quantity: { type: Number, required: true },
  unit_price: { type: Number, required: true },
  total_price: { type: Number, required: true },
}, { timestamps: true })

export const SaleItem = mongoose.models.SaleItem || mongoose.model('SaleItem', SaleItemSchema)

const StockMovementSchema = new mongoose.Schema({
  organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
  medicineId: { type: mongoose.Schema.Types.ObjectId, ref: 'Medicine', required: true },
  type: { type: String, required: true, enum: ['PURCHASE', 'SALE', 'RETURN', 'ADJUSTMENT', 'DAMAGE', 'EXPIRY'] },
  quantity: { type: Number, required: true },
  referenceId: { type: mongoose.Schema.Types.ObjectId },
  reason: { type: String },
  created_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true })

export const StockMovement = mongoose.models.StockMovement || mongoose.model('StockMovement', StockMovementSchema)
