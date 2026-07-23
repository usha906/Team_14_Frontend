import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { vendorApi } from "../../api/vendorApi";
import { categoryApi } from "../../api/categoryApi";

/**
 * VendorAddEditProduct — handles both Add (no state) and Edit (location.state.product).
 * Calls POST /vendor/products or PUT /vendor/products/{id}.
 */
export default function VendorAddEditProduct() {
  const navigate  = useNavigate();
  const location  = useLocation();
  const editProduct = location.state?.product ?? null; // set by VendorMyShop when editing
  const isEdit    = !!editProduct;

  const [categories, setCategories] = useState([]);
  const [saving, setSaving]         = useState(false);
  const [error, setError]           = useState("");
  const [success, setSuccess]       = useState("");

  const [form, setForm] = useState({
    name:              editProduct?.name              ?? "",
    description:       editProduct?.description       ?? "",
    sku:               editProduct?.sku               ?? "",
    price:             editProduct?.price             ?? "",
    discountPrice:     editProduct?.discountPrice     ?? "",
    unit:              editProduct?.unit              ?? "",
    stockQuantity:     editProduct?.stockQuantity     ?? "",
    lowStockThreshold: editProduct?.lowStockThreshold ?? 10,
    categoryId:        editProduct?.categoryId        ?? "",
  });

  // Load categories on mount
  useEffect(() => {
    categoryApi.getAll()
      .then((res) => {
        // response shape: ApiResponse<List<CategoryResponse>>
        const list = res?.data ?? res ?? [];
        setCategories(Array.isArray(list) ? list : []);
      })
      .catch(() => setError("Failed to load categories. Please refresh and try again."));
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    // Basic client-side validation
    if (!form.name.trim())        return setError("Product name is required.");
    if (!form.price)              return setError("Price is required.");
    if (!form.unit.trim())        return setError("Unit is required (e.g. kg, litre, pack).");
    if (form.stockQuantity === "") return setError("Stock quantity is required.");
    if (!form.categoryId)         return setError("Please select a category.");

    if (form.discountPrice && Number(form.discountPrice) >= Number(form.price)) {
      return setError("Discount price must be lower than the regular price.");
    }

    const payload = {
      name:              form.name.trim(),
      description:       form.description.trim() || null,
      sku:               form.sku.trim() || null,
      price:             Number(form.price),
      discountPrice:     form.discountPrice ? Number(form.discountPrice) : null,
      unit:              form.unit.trim(),
      stockQuantity:     Number(form.stockQuantity),
      lowStockThreshold: Number(form.lowStockThreshold) || 10,
      categoryId:        Number(form.categoryId),
    };

    setSaving(true);
    try {
      if (isEdit) {
        await vendorApi.updateProduct(editProduct.id, payload);
        setSuccess("Product updated successfully!");
      } else {
        await vendorApi.createProduct(payload);
        setSuccess("Product added successfully!");
        setForm({
          name: "", description: "", sku: "", price: "",
          discountPrice: "", unit: "", stockQuantity: "",
          lowStockThreshold: 10, categoryId: "",
        });
      }
      // Navigate back to shop after a short delay so vendor sees the success message
      setTimeout(() => navigate("/vendor/shop"), 1200);
    } catch (err) {
      const msg = err.response?.data?.message ?? err.message ?? "Failed to save product.";
      setError(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="qc-vendor-page-header">
        <h1 className="qc-vendor-page-title">
          {isEdit ? "Edit Product" : "Add New Product"}
        </h1>
        <p className="qc-vendor-page-subtitle">
          {isEdit
            ? `Editing: ${editProduct.name}`
            : "Add a grocery item to your shop. Customers will see it immediately after saving."}
        </p>
      </div>

      <div className="qc-vendor-card" style={{ maxWidth: 800 }}>
        <div className="qc-vendor-card-header">
          <span className="qc-vendor-card-title">
            {isEdit ? "Edit Product Details" : "Product Details"}
          </span>
        </div>

        <form className="qc-vendor-form" onSubmit={handleSubmit} noValidate>
          {error   && <div className="qc-vendor-error">{error}</div>}
          {success && <div className="qc-vendor-success">✅ {success}</div>}

          <div className="qc-vendor-form-grid">
            {/* Product Name */}
            <div className="qc-vendor-form-group full-width">
              <label className="qc-vendor-label" htmlFor="prod-name">
                Product Name <span>*</span>
              </label>
              <input
                id="prod-name" name="name" className="qc-vendor-input"
                placeholder="e.g. Organic Red Tomatoes"
                value={form.name} onChange={handleChange} maxLength={150}
              />
            </div>

            {/* Description */}
            <div className="qc-vendor-form-group full-width">
              <label className="qc-vendor-label" htmlFor="prod-desc">Description</label>
              <textarea
                id="prod-desc" name="description" className="qc-vendor-textarea"
                placeholder="Brief description of the product…"
                value={form.description} onChange={handleChange} maxLength={2000}
              />
            </div>

            {/* Category */}
            <div className="qc-vendor-form-group">
              <label className="qc-vendor-label" htmlFor="prod-category">
                Category <span>*</span>
              </label>
              <select
                id="prod-category" name="categoryId" className="qc-vendor-select"
                value={form.categoryId} onChange={handleChange}
              >
                <option value="">— Select category —</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            {/* SKU */}
            <div className="qc-vendor-form-group">
              <label className="qc-vendor-label" htmlFor="prod-sku">SKU</label>
              <input
                id="prod-sku" name="sku" className="qc-vendor-input"
                placeholder="e.g. TOM-RED-1KG (optional)"
                value={form.sku} onChange={handleChange} maxLength={60}
              />
              <span className="qc-vendor-hint">Unique stock-keeping unit — leave blank if unsure.</span>
            </div>

            {/* Price */}
            <div className="qc-vendor-form-group">
              <label className="qc-vendor-label" htmlFor="prod-price">
                Price (₹) <span>*</span>
              </label>
              <input
                id="prod-price" name="price" type="number" min="0.01" step="0.01"
                className="qc-vendor-input" placeholder="e.g. 49.00"
                value={form.price} onChange={handleChange}
              />
            </div>

            {/* Discount Price */}
            <div className="qc-vendor-form-group">
              <label className="qc-vendor-label" htmlFor="prod-discount">
                Discount Price (₹)
              </label>
              <input
                id="prod-discount" name="discountPrice" type="number" min="0" step="0.01"
                className="qc-vendor-input" placeholder="e.g. 39.00 (optional)"
                value={form.discountPrice} onChange={handleChange}
              />
              <span className="qc-vendor-hint">Must be less than the regular price.</span>
            </div>

            {/* Unit */}
            <div className="qc-vendor-form-group">
              <label className="qc-vendor-label" htmlFor="prod-unit">
                Unit <span>*</span>
              </label>
              <input
                id="prod-unit" name="unit" className="qc-vendor-input"
                placeholder="e.g. kg, litre, dozen, pack"
                value={form.unit} onChange={handleChange}
              />
            </div>

            {/* Stock Quantity */}
            <div className="qc-vendor-form-group">
              <label className="qc-vendor-label" htmlFor="prod-stock">
                Stock Quantity <span>*</span>
              </label>
              <input
                id="prod-stock" name="stockQuantity" type="number" min="0" step="1"
                className="qc-vendor-input" placeholder="e.g. 100"
                value={form.stockQuantity} onChange={handleChange}
              />
            </div>

            {/* Low Stock Threshold */}
            <div className="qc-vendor-form-group">
              <label className="qc-vendor-label" htmlFor="prod-threshold">
                Low Stock Alert Threshold
              </label>
              <input
                id="prod-threshold" name="lowStockThreshold" type="number" min="0" step="1"
                className="qc-vendor-input" placeholder="e.g. 10"
                value={form.lowStockThreshold} onChange={handleChange}
              />
              <span className="qc-vendor-hint">You'll be alerted when stock falls below this number.</span>
            </div>
          </div>

          <div className="qc-vendor-form-actions">
            <button
              type="button" className="qc-btn-cancel-vendor"
              onClick={() => navigate("/vendor/shop")} disabled={saving}
            >
              Cancel
            </button>
            <button type="submit" className="qc-btn-primary-vendor" disabled={saving}>
              {saving ? "Saving…" : isEdit ? "Save Changes" : "Add Product"}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
