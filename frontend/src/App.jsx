
import React, { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import { api } from "./api";
import "./App.css";

const emptyProduct = {
  name: "", sku: "", category: "", type: "Adhesive Tape",
  width: "", thickness: "", brand: "Motobond",
  standardRollLength: "", purchasePrice: "", sellingPrice: "",
  minimumStock: 10
};

const emptyVendor = {
  name: "", contactPerson: "", phone: "",
  email: "", address: "", gstNumber: ""
};

function Landing() {
  return (
    <div className="landing">
      <nav className="topbar">
        <h2>MOTOBOND <span>INDUSTRIES</span></h2>
        <div className="nav-links">
          <a href="#about">About</a>
          <a href="#products">Products</a>
          <a href="#contact">Contact</a>
          <Link to="/employee">Employee Portal</Link>
          <Link to="/admin" className="nav-button">Admin Portal</Link>
        </div>
      </nav>

      <section className="hero">
        <p className="eyebrow">INDUSTRIAL ADHESIVE SOLUTIONS</p>
        <h1>Bonding Industries.<br /><span>Building Trust.</span></h1>
        <p>
          Motobond Industries delivers dependable adhesive tape solutions
          for industrial and commercial applications.
        </p>
        <Link to="/employee" className="primary-button">Access Inventory</Link>
      </section>

      <section id="about" className="landing-section">
        <h2>About Motobond Industries</h2>
        <p>
          We provide quality adhesive tape products with a focus on
          reliability, consistency and customer satisfaction.
        </p>
      </section>

      <section id="products" className="landing-section">
        <h2>Our Product Categories</h2>
        <div className="landing-grid">
          {["BOPP Tapes", "Masking Tapes", "Double Sided Tapes", "Industrial Tapes"].map(item =>
            <div className="landing-card" key={item}>{item}</div>
          )}
        </div>
      </section>

      <section className="landing-section">
        <h2>Industries We Serve</h2>
        <p>Packaging · Automotive · Manufacturing · Construction · Electrical</p>
      </section>

      <section id="contact" className="landing-section">
        <h2>Contact Motobond Industries</h2>
        <p>Contact our team for product enquiries and business requirements.</p>
      </section>

      <footer>© {new Date().getFullYear()} Motobond Industries. All rights reserved.</footer>
    </div>
  );
}

function Portal({ admin = false }) {
  const [page, setPage] = useState("dashboard");
  const [dashboard, setDashboard] = useState(null);
  const [products, setProducts] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [rolls, setRolls] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [selectedHistoryVendor, setSelectedHistoryVendor] = useState("all");

  const [productForm, setProductForm] = useState(emptyProduct);
  const [editingProductId, setEditingProductId] = useState(null);

  const [vendorForm, setVendorForm] = useState(emptyVendor);
  const [editingVendorId, setEditingVendorId] = useState(null);

  const [receiptForm, setReceiptForm] = useState({
    productId: "", vendorId: "", rollCount: 1,
    lengthPerRoll: "", purchasePrice: "", notes: ""
  });

  const [cutForm, setCutForm] = useState({
    rollId: "", cutLength: "", notes: ""
  });

  const [damageForm, setDamageForm] = useState({
    rollId: "", notes: ""
  });

  async function loadData() {
    setLoading(true);
    setError("");

    try {
      const [d, p, v, r, t] = await Promise.all([
        api.getDashboard(),
        api.getProducts(),
        api.getVendors(),
        api.getRolls(),
        api.getTransactions()
      ]);

      setDashboard(d);
      setProducts(p);
      setVendors(v);
      setRolls(r);
      setTransactions(t);
    } catch (err) {
      setError(err.message + " — Check that the backend is running.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function notify(text) {
    setMessage(text);
    setError("");
    window.setTimeout(() => setMessage(""), 4000);
  }

  function getProductPayload() {
    return {
      ...productForm,
      width: Number(productForm.width),
      thickness: Number(productForm.thickness || 0),
      standardRollLength: Number(productForm.standardRollLength),
      purchasePrice: Number(productForm.purchasePrice || 0),
      sellingPrice: Number(productForm.sellingPrice || 0),
      minimumStock: Number(productForm.minimumStock || 0)
    };
  }

  function resetProductForm() {
    setProductForm({ ...emptyProduct });
    setEditingProductId(null);
  }

  async function handleSaveProduct(e) {
    e.preventDefault();

    try {
      const productData = getProductPayload();

      if (editingProductId) {
        await api.updateProduct(editingProductId, productData);
        notify("Product updated successfully.");
      } else {
        await api.addProduct(productData);
        notify("Product added successfully.");
      }

      resetProductForm();
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  function startProductEdit(product) {
    setEditingProductId(product._id);

    setProductForm({
      name: product.name || "",
      sku: product.sku || "",
      category: product.category || "",
      type: product.type || "Adhesive Tape",
      width: product.width ?? "",
      thickness: product.thickness ?? "",
      brand: product.brand || "Motobond",
      standardRollLength: product.standardRollLength ?? "",
      purchasePrice: product.purchasePrice ?? "",
      sellingPrice: product.sellingPrice ?? "",
      minimumStock: product.minimumStock ?? 10
    });

    setError("");
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetVendorForm() {
    setVendorForm({ ...emptyVendor });
    setEditingVendorId(null);
  }

  function startVendorEdit(vendor) {
    setEditingVendorId(vendor._id);

    setVendorForm({
      name: vendor.name || "",
      contactPerson: vendor.contactPerson || "",
      phone: vendor.phone || "",
      email: vendor.email || "",
      address: vendor.address || "",
      gstNumber: vendor.gstNumber || ""
    });

    setError("");
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSaveVendor(e) {
    e.preventDefault();

    try {
      if (editingVendorId) {
        await api.updateVendor(editingVendorId, vendorForm);
        notify("Vendor updated successfully.");
      } else {
        await api.addVendor(vendorForm);
        notify("Vendor added successfully.");
      }

      resetVendorForm();
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleReceipt(e) {
    e.preventDefault();

    try {
      const result = await api.receiveStock({
        ...receiptForm,
        rollCount: Number(receiptForm.rollCount),
        lengthPerRoll: Number(receiptForm.lengthPerRoll),
        purchasePrice: Number(receiptForm.purchasePrice || 0)
      });

      notify(`${result.rolls.length} individual rolls received successfully.`);

      setReceiptForm({
        productId: "", vendorId: "", rollCount: 1,
        lengthPerRoll: "", purchasePrice: "", notes: ""
      });

      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleCut(e) {
    e.preventDefault();

    try {
      const result = await api.cutTape({
        ...cutForm,
        cutLength: Number(cutForm.cutLength)
      });

      notify(`Cut recorded. Remaining length: ${result.roll.remainingLength} metres.`);

      setCutForm({ rollId: "", cutLength: "", notes: "" });
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDamage(e) {
    e.preventDefault();

    if (!damageForm.rollId) {
      setError("Please select a roll to mark as damaged.");
      return;
    }

    const selectedRoll = rolls.find(r => r._id === damageForm.rollId);

    if (!selectedRoll || selectedRoll.status !== "available") {
      setError("This roll is not available for damage marking.");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to mark roll ${selectedRoll.rollId} as damaged? Its remaining ${selectedRoll.remainingLength} metres will be excluded from available inventory.`
    );

    if (!confirmed) return;

    try {
      const result = await api.markRollDamaged({
        rollId: damageForm.rollId,
        notes: damageForm.notes || "Roll marked as damaged"
      });

      notify(result.message || "Roll marked as damaged successfully.");

      setDamageForm({ rollId: "", notes: "" });
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function deactivateProduct(id) {
    if (!window.confirm("Deactivate this product?")) return;

    try {
      await api.deactivateProduct(id);
      notify("Product deactivated.");
      resetProductForm();
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function deactivateVendor(id) {
    if (!window.confirm("Deactivate this vendor?")) return;

    try {
      await api.deactivateVendor(id);
      notify("Vendor deactivated.");
      resetVendorForm();
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  const filteredProducts = products.filter(p =>
    `${p.name} ${p.sku} ${p.category}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const filteredRolls = rolls.filter(r =>
    `${r.rollId} ${r.product?.name || ""} ${r.product?.sku || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const availableRolls = rolls.filter(r => r.status === "available");
  const damagedRolls = rolls.filter(r => r.status === "damaged");

  const vendorPurchases = transactions.filter(t =>
    t.transactionType === "receipt" &&
    t.vendor &&
    (selectedHistoryVendor === "all" ||
      (typeof t.vendor === "object"
        ? t.vendor._id === selectedHistoryVendor
        : t.vendor === selectedHistoryVendor))
  );

  const totalPurchasedRolls = vendorPurchases.reduce(
    (sum, t) => sum + Number(t.quantity || 0), 0
  );

  const totalPurchasedMetres = vendorPurchases.reduce(
    (sum, t) => sum + Number(t.length || 0), 0
  );

  const totalPurchaseValue = vendorPurchases.reduce(
    (sum, t) => sum +
      Number(t.purchasePrice || 0) * Number(t.quantity || 0), 0
  );

  const navItems = [
    ["dashboard", "Dashboard"],
    ["inventory", "Inventory"],
    ["receipt", "Receive Stock"],
    ["cutting", "Tape Cutting"],
    ["damage", "Damaged Stock"],
    ["history", "Stock History"],
    ["vendorHistory", "Vendor Purchase History"],
    ["products", "Products"],
    ["vendors", "Vendors"]
  ];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <h2>MOTOBOND</h2>
          <small>INDUSTRIES</small>
        </div>

        <p className="sidebar-label">
          {admin ? "ADMINISTRATION" : "EMPLOYEE WORKSPACE"}
        </p>

        {navItems.map(([key, label]) => (
          <button
            key={key}
            className={page === key ? "side-link active" : "side-link"}
            onClick={() => {
              setPage(key);
              setSearch("");
              setError("");
            }}
          >
            {label}
          </button>
        ))}

        <div className="sidebar-bottom">
          <Link to="/" className="side-link">← Company Website</Link>
          <Link to={admin ? "/employee" : "/admin"} className="side-link">
            {admin ? "Employee Portal" : "Admin Portal"}
          </Link>
        </div>
      </aside>

      <main className="main-area">
        <header className="app-header">
          <div>
            <p className="eyebrow">MOTOBOND INDUSTRIES</p>
            <h2>{admin ? "Admin Portal" : "Employee Portal"}</h2>
          </div>

          <div className="header-right">
            <span className="status-dot"></span>
            <span>Inventory System</span>
            <button className="refresh-button" onClick={loadData}>
              ↻ Refresh
            </button>
          </div>
        </header>

        <div className="content">
          {message && <div className="success-message">{message}</div>}
          {error && <div className="error-message">{error}</div>}
          {loading && <p>Loading inventory data...</p>}

          {page === "dashboard" && (
            <>
              <div className="page-heading">
                <div>
                  <h1>Dashboard Overview</h1>
                  <p>Live inventory information from your database.</p>
                </div>
              </div>

              <div className="stats-grid">
                <Stat title="Active Products" value={dashboard?.productCount ?? "—"} />
                <Stat title="Available Rolls" value={dashboard?.availableRollCount ?? "—"} />
                <Stat title="Total Metres" value={`${Number(dashboard?.totalMetres || 0).toLocaleString()} m`} />
                <Stat title="Inventory Value" value={`₹${Number(dashboard?.inventoryValue || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`} />
              </div>

              <section className="panel">
                <h3>Low Stock Alerts</h3>
                {dashboard?.lowStockProducts?.length ? (
                  <Table headers={["Product", "SKU", "Available Rolls", "Minimum Stock"]}>
                    {dashboard.lowStockProducts.map(p => (
                      <tr key={p._id}>
                        <td>{p.name}</td>
                        <td>{p.sku}</td>
                        <td><span className="warning-text">{p.availableRolls}</span></td>
                        <td>{p.minimumStock}</td>
                      </tr>
                    ))}
                  </Table>
                ) : <p>No low stock alerts.</p>}
              </section>

              <section className="panel">
                <h3>Recent Stock Movements</h3>
                <TransactionTable transactions={dashboard?.recentTransactions || []} />
              </section>
            </>
          )}

          {page === "inventory" && (
            <>
              <div className="page-heading">
                <div>
                  <h1>Inventory</h1>
                  <p>Track every individual tape roll and its remaining length.</p>
                </div>
              </div>

              <input
                className="search-input"
                placeholder="Search product or roll ID..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />

              <section className="panel">
                <Table headers={["Roll ID", "Product", "SKU", "Original Length", "Remaining", "Vendor", "Status"]}>
                  {filteredRolls.map(r => (
                    <tr key={r._id}>
                      <td>{r.rollId}</td>
                      <td>{r.product?.name}</td>
                      <td>{r.product?.sku}</td>
                      <td>{r.originalLength} m</td>
                      <td><strong>{r.remainingLength} m</strong></td>
                      <td>{r.vendor?.name || "—"}</td>
                      <td><span className={`status ${r.status}`}>{r.status}</span></td>
                    </tr>
                  ))}
                </Table>
                {!filteredRolls.length && <p>No rolls found.</p>}
              </section>
            </>
          )}

          {page === "receipt" && (
            <>
              <div className="page-heading">
                <div>
                  <h1>Receive New Stock</h1>
                  <p>Register purchases and generate unique IDs for each roll.</p>
                </div>
              </div>

              <form className="panel form-grid" onSubmit={handleReceipt}>
                <label>
                  Product
                  <select required value={receiptForm.productId}
                    onChange={e => setReceiptForm({ ...receiptForm, productId: e.target.value })}>
                    <option value="">Select product</option>
                    {products.map(p => <option key={p._id} value={p._id}>{p.name} ({p.sku})</option>)}
                  </select>
                </label>

                <label>
                  Vendor
                  <select value={receiptForm.vendorId}
                    onChange={e => setReceiptForm({ ...receiptForm, vendorId: e.target.value })}>
                    <option value="">Select vendor (optional)</option>
                    {vendors.map(v => <option key={v._id} value={v._id}>{v.name}</option>)}
                  </select>
                </label>

                <label>
                  Number of Rolls
                  <input type="number" min="1" required value={receiptForm.rollCount}
                    onChange={e => setReceiptForm({ ...receiptForm, rollCount: e.target.value })} />
                </label>

                <label>
                  Length per Roll (metres)
                  <input type="number" min="0.01" step="0.01" required value={receiptForm.lengthPerRoll}
                    onChange={e => setReceiptForm({ ...receiptForm, lengthPerRoll: e.target.value })} />
                </label>

                <label>
                  Purchase Price per Roll (₹)
                  <input type="number" min="0" step="0.01" value={receiptForm.purchasePrice}
                    onChange={e => setReceiptForm({ ...receiptForm, purchasePrice: e.target.value })} />
                </label>

                <label>
                  Purchase Notes
                  <input value={receiptForm.notes}
                    onChange={e => setReceiptForm({ ...receiptForm, notes: e.target.value })} />
                </label>

                <button className="primary-button" type="submit">Receive Stock</button>
              </form>
            </>
          )}

          {page === "cutting" && (
            <>
              <div className="page-heading">
                <div>
                  <h1>Tape Cutting</h1>
                  <p>Select a specific roll and record the cut length.</p>
                </div>
              </div>

              <form className="panel form-grid" onSubmit={handleCut}>
                <label>
                  Select Available Roll
                  <select required value={cutForm.rollId}
                    onChange={e => setCutForm({ ...cutForm, rollId: e.target.value })}>
                    <option value="">Choose roll</option>
                    {availableRolls.map(r => (
                      <option key={r._id} value={r._id}>
                        {r.rollId} — {r.product?.name} — {r.remainingLength} m remaining
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Cut Length (metres)
                  <input type="number" min="0.01" step="0.01" required value={cutForm.cutLength}
                    onChange={e => setCutForm({ ...cutForm, cutLength: e.target.value })} />
                </label>

                <label>
                  Notes
                  <input value={cutForm.notes}
                    onChange={e => setCutForm({ ...cutForm, notes: e.target.value })} />
                </label>

                <button className="primary-button" type="submit">Record Tape Cut</button>
              </form>

              <section className="panel">
                <h3>Available Rolls</h3>
                <Table headers={["Roll ID", "Product", "Remaining Length"]}>
                  {availableRolls.map(r => (
                    <tr key={r._id}>
                      <td>{r.rollId}</td>
                      <td>{r.product?.name}</td>
                      <td>{r.remainingLength} m</td>
                    </tr>
                  ))}
                </Table>
              </section>
            </>
          )}

          {page === "damage" && (
            <>
              <div className="page-heading">
                <div>
                  <h1>Damaged Stock Management</h1>
                  <p>Mark unusable rolls as damaged so they are excluded from available inventory.</p>
                </div>
              </div>

              <section className="panel">
                <h3>Mark a Roll as Damaged</h3>
                <form className="form-grid" onSubmit={handleDamage}>
                  <label>
                    Select Available Roll
                    <select required value={damageForm.rollId}
                      onChange={e => setDamageForm({ ...damageForm, rollId: e.target.value })}>
                      <option value="">Choose a roll</option>
                      {availableRolls.map(r => (
                        <option key={r._id} value={r._id}>
                          {r.rollId} — {r.product?.name} — {r.remainingLength} m remaining
                        </option>
                      ))}
                    </select>
                  </label>

                  <label>
                    Damage Reason / Notes
                    <input placeholder="Example: Torn, contaminated or unusable"
                      value={damageForm.notes}
                      onChange={e => setDamageForm({ ...damageForm, notes: e.target.value })} />
                  </label>

                  <button className="small-danger" type="submit">Mark Roll as Damaged</button>
                </form>
              </section>

              <section className="panel">
                <h3>Damaged Rolls ({damagedRolls.length})</h3>
                <Table headers={["Roll ID", "Product", "Original Length", "Remaining Length", "Vendor", "Status"]}>
                  {damagedRolls.map(r => (
                    <tr key={r._id}>
                      <td>{r.rollId}</td>
                      <td>{r.product?.name || "—"}</td>
                      <td>{r.originalLength} m</td>
                      <td>{r.remainingLength} m</td>
                      <td>{r.vendor?.name || "—"}</td>
                      <td><span className={`status ${r.status}`}>{r.status}</span></td>
                    </tr>
                  ))}
                </Table>
                {!damagedRolls.length && <p>No damaged rolls recorded.</p>}
              </section>
            </>
          )}

          {page === "history" && (
            <>
              <div className="page-heading">
                <div>
                  <h1>Stock History</h1>
                  <p>Recorded purchases, cuts, damages and adjustments.</p>
                </div>
              </div>
              <TransactionTable transactions={transactions} />
            </>
          )}

          {page === "vendorHistory" && (
            <>
              <div className="page-heading">
                <div>
                  <h1>Vendor Purchase History</h1>
                  <p>Review stock purchases and purchase values by supplier.</p>
                </div>
              </div>

              <section className="panel">
                <label>
                  Filter by Vendor
                  <select value={selectedHistoryVendor}
                    onChange={e => setSelectedHistoryVendor(e.target.value)}>
                    <option value="all">All Vendors</option>
                    {vendors.map(v => <option key={v._id} value={v._id}>{v.name}</option>)}
                  </select>
                </label>
              </section>

              <div className="stats-grid">
                <Stat title="Purchased Rolls" value={totalPurchasedRolls} />
                <Stat title="Purchased Metres" value={`${totalPurchasedMetres.toLocaleString()} m`} />
                <Stat title="Total Purchase Value" value={`₹${totalPurchaseValue.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`} />
              </div>

              <section className="panel">
                <h3>Purchase Records</h3>
                <Table headers={["Purchase Date", "Vendor", "Product", "SKU", "Roll Quantity", "Metres Purchased", "Price per Roll", "Total Value", "Notes"]}>
                  {vendorPurchases.map(t => (
                    <tr key={t._id}>
                      <td>{new Date(t.transactionDate).toLocaleString()}</td>
                      <td>{t.vendor?.name || "—"}</td>
                      <td>{t.product?.name || "—"}</td>
                      <td>{t.product?.sku || "—"}</td>
                      <td>{t.quantity || 0}</td>
                      <td>{Number(t.length || 0).toLocaleString()} m</td>
                      <td>₹{Number(t.purchasePrice || 0).toLocaleString("en-IN")}</td>
                      <td>₹{(Number(t.purchasePrice || 0) * Number(t.quantity || 0)).toLocaleString("en-IN", { maximumFractionDigits: 2 })}</td>
                      <td>{t.notes || "—"}</td>
                    </tr>
                  ))}
                </Table>
                {!vendorPurchases.length && <p>No purchase records found for this vendor.</p>}
              </section>
            </>
          )}

          {page === "products" && (
            <>
              <div className="page-heading">
                <div>
                  <h1>Product Management</h1>
                  <p>Add, edit and manage your tape products.</p>
                </div>
              </div>

              {admin && (
                <section className="panel">
                  <h3>{editingProductId ? "Edit Product" : "Add New Product"}</h3>

                  <form className="form-grid" onSubmit={handleSaveProduct}>
                    <label>
                      Product Name
                      <input required value={productForm.name}
                        onChange={e => setProductForm({ ...productForm, name: e.target.value })} />
                    </label>

                    <label>
                      SKU
                      <input required value={productForm.sku}
                        onChange={e => setProductForm({ ...productForm, sku: e.target.value })} />
                    </label>

                    <label>
                      Category
                      <input required value={productForm.category}
                        onChange={e => setProductForm({ ...productForm, category: e.target.value })} />
                    </label>

                    <label>
                      Type
                      <input value={productForm.type}
                        onChange={e => setProductForm({ ...productForm, type: e.target.value })} />
                    </label>

                    <label>
                      Width (mm)
                      <input type="number" min="0" step="0.01" required value={productForm.width}
                        onChange={e => setProductForm({ ...productForm, width: e.target.value })} />
                    </label>

                    <label>
                      Thickness
                      <input type="number" min="0" step="0.01" value={productForm.thickness}
                        onChange={e => setProductForm({ ...productForm, thickness: e.target.value })} />
                    </label>

                    <label>
                      Brand
                      <input value={productForm.brand}
                        onChange={e => setProductForm({ ...productForm, brand: e.target.value })} />
                    </label>

                    <label>
                      Standard Roll Length (m)
                      <input type="number" min="0.01" required value={productForm.standardRollLength}
                        onChange={e => setProductForm({ ...productForm, standardRollLength: e.target.value })} />
                    </label>

                    <label>
                      Purchase Price (₹)
                      <input type="number" min="0" value={productForm.purchasePrice}
                        onChange={e => setProductForm({ ...productForm, purchasePrice: e.target.value })} />
                    </label>

                    <label>
                      Selling Price (₹)
                      <input type="number" min="0" value={productForm.sellingPrice}
                        onChange={e => setProductForm({ ...productForm, sellingPrice: e.target.value })} />
                    </label>

                    <label>
                      Minimum Stock (rolls)
                      <input type="number" min="0" value={productForm.minimumStock}
                        onChange={e => setProductForm({ ...productForm, minimumStock: e.target.value })} />
                    </label>

                    <div className="form-actions">
                      <button className="primary-button" type="submit">
                        {editingProductId ? "Save Changes" : "Add Product"}
                      </button>

                      {editingProductId && (
                        <button type="button" className="refresh-button" onClick={resetProductForm}>
                          Cancel Editing
                        </button>
                      )}
                    </div>
                  </form>
                </section>
              )}

              <input className="search-input" placeholder="Search products..."
                value={search} onChange={e => setSearch(e.target.value)} />

              <section className="panel">
                <Table headers={["Name", "SKU", "Category", "Width", "Roll Length", "Purchase Price", "Action"]}>
                  {filteredProducts.map(p => (
                    <tr key={p._id}>
                      <td>{p.name}</td>
                      <td>{p.sku}</td>
                      <td>{p.category}</td>
                      <td>{p.width} mm</td>
                      <td>{p.standardRollLength} m</td>
                      <td>₹{p.purchasePrice}</td>
                      <td>
                        {admin ? (
                          <div className="form-actions">
                            <button type="button" className="refresh-button" onClick={() => startProductEdit(p)}>
                              Edit
                            </button>
                            <button type="button" className="small-danger" onClick={() => deactivateProduct(p._id)}>
                              Deactivate
                            </button>
                          </div>
                        ) : "View"}
                      </td>
                    </tr>
                  ))}
                </Table>
                {!filteredProducts.length && <p>No products found.</p>}
              </section>
            </>
          )}

          {page === "vendors" && (
            <>
              <div className="page-heading">
                <div>
                  <h1>Vendor Management</h1>
                  <p>Manage your stock suppliers.</p>
                </div>
              </div>

              {admin && (
                <section className="panel">
                  <h3>{editingVendorId ? "Edit Vendor" : "Add New Vendor"}</h3>

                  <form className="form-grid" onSubmit={handleSaveVendor}>
                    <label>
                      Vendor Name
                      <input required value={vendorForm.name}
                        onChange={e => setVendorForm({ ...vendorForm, name: e.target.value })} />
                    </label>

                    <label>
                      Contact Person
                      <input value={vendorForm.contactPerson}
                        onChange={e => setVendorForm({ ...vendorForm, contactPerson: e.target.value })} />
                    </label>

                    <label>
                      Phone
                      <input required value={vendorForm.phone}
                        onChange={e => setVendorForm({ ...vendorForm, phone: e.target.value })} />
                    </label>

                    <label>
                      Email
                      <input type="email" value={vendorForm.email}
                        onChange={e => setVendorForm({ ...vendorForm, email: e.target.value })} />
                    </label>

                    <label>
                      Address
                      <input value={vendorForm.address}
                        onChange={e => setVendorForm({ ...vendorForm, address: e.target.value })} />
                    </label>

                    <label>
                      GST Number
                      <input value={vendorForm.gstNumber}
                        onChange={e => setVendorForm({ ...vendorForm, gstNumber: e.target.value })} />
                    </label>

                    <div className="form-actions">
                      <button className="primary-button" type="submit">
                        {editingVendorId ? "Save Changes" : "Add Vendor"}
                      </button>

                      {editingVendorId && (
                        <button type="button" className="refresh-button" onClick={resetVendorForm}>
                          Cancel Editing
                        </button>
                      )}
                    </div>
                  </form>
                </section>
              )}

              <section className="panel">
                <Table headers={["Vendor", "Contact Person", "Phone", "Email", "Address", "Action"]}>
                  {vendors.map(v => (
                    <tr key={v._id}>
                      <td>{v.name}</td>
                      <td>{v.contactPerson}</td>
                      <td>{v.phone}</td>
                      <td>{v.email}</td>
                      <td>{v.address}</td>
                      <td>
                        {admin ? (
                          <div className="form-actions">
                            <button type="button" className="refresh-button"
                              onClick={() => startVendorEdit(v)}>
                              Edit
                            </button>
                            <button type="button" className="small-danger"
                              onClick={() => deactivateVendor(v._id)}>
                              Deactivate
                            </button>
                          </div>
                        ) : "View"}
                      </td>
                    </tr>
                  ))}
                </Table>
                {!vendors.length && <p>No vendors found.</p>}
              </section>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

function Stat({ title, value }) {
  return (
    <div className="stat-card">
      <p>{title}</p>
      <h2>{value}</h2>
    </div>
  );
}

function Table({ headers, children }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>{headers.map(h => <th key={h}>{h}</th>)}</tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

function TransactionTable({ transactions }) {
  return (
    <section className="panel">
      <Table headers={["Date", "Type", "Product", "Roll ID", "Quantity", "Length", "Vendor"]}>
        {transactions.map(t => (
          <tr key={t._id}>
            <td>{new Date(t.transactionDate).toLocaleString()}</td>
            <td><span className={`status ${t.transactionType}`}>{t.transactionType}</span></td>
            <td>{t.product?.name || "—"}</td>
            <td>{t.roll?.rollId || "Multiple rolls"}</td>
            <td>{t.quantity}</td>
            <td>{t.length} m</td>
            <td>{t.vendor?.name || "—"}</td>
          </tr>
        ))}
      </Table>
      {!transactions.length && <p>No stock transactions recorded yet.</p>}
    </section>
  );
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/employee" element={<Portal />} />
      <Route path="/admin" element={<Portal admin />} />
      <Route path="*" element={<Landing />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
