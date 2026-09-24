import { useState } from "react";
import {
  Tag,
  Edit2,
  Save,
  X,
  Plus,
  Trash2,
  AlertCircle,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import "./index.css";

// ── Mock data ──────────────────────────────────────────────
const INITIAL_ITEMS = [
  { id: "shirt", label: "Shirt", price: 35 },
  { id: "trouser", label: "Trouser", price: 45 },
  { id: "suit", label: "Suit", price: 120 },
  { id: "dress", label: "Dress", price: 80 },
  { id: "jacket", label: "Jacket", price: 90 },
  { id: "blanket", label: "Blanket", price: 150 },
  { id: "bedsheet", label: "Bed Sheet", price: 100 },
  { id: "curtain", label: "Curtain", price: 130 },
  { id: "towel", label: "Towel", price: 30 },
  { id: "sweater", label: "Sweater", price: 55 },
];

const INITIAL_SERVICES = [
  { id: "wash", label: "Wash & Fold", multiplier: 1.0 },
  { id: "dryclean", label: "Dry Clean", multiplier: 1.5 },
  { id: "iron", label: "Iron Only", multiplier: 0.6 },
  { id: "wash_iron", label: "Wash & Iron", multiplier: 1.2 },
];

const INITIAL_EXPRESS = 1.5; // Express service multiplier
const ITEMS_PER_PAGE = 5; // Pagination limit

export function Pricing() {
  const [items, setItems] = useState(INITIAL_ITEMS);
  const [services, setServices] = useState(INITIAL_SERVICES);
  const [expressMultiplier, setExpressMultiplier] = useState(INITIAL_EXPRESS);

  const [editingItem, setEditingItem] = useState(null);
  const [editingService, setEditingService] = useState(null);
  const [editingExpress, setEditingExpress] = useState(false);

  const [addingItem, setAddingItem] = useState(false);
  const [newItemLabel, setNewItemLabel] = useState("");
  const [newItemPrice, setNewItemPrice] = useState("");

  const [hasChanges, setHasChanges] = useState(false);
  const [saved, setSaved] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);

  // Pagination calculations
  const totalPages = Math.ceil(items.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const currentItems = items.slice(startIndex, endIndex);

  // Item handlers
  const handleEditItem = (item) => {
    setEditingItem({ ...item });
  };

  const handleSaveItem = () => {
    setItems(items.map((i) => (i.id === editingItem.id ? editingItem : i)));
    setEditingItem(null);
    setHasChanges(true);
  };

  const handleDeleteItem = (id) => {
    if (!confirm("Are you sure you want to delete this item?")) return;
    setItems(items.filter((i) => i.id !== id));
    setHasChanges(true);
  };

  const handleAddItem = () => {
    if (!newItemLabel || !newItemPrice) return;
    const newItem = {
      id: newItemLabel.toLowerCase().replace(/\s+/g, "_"),
      label: newItemLabel,
      price: Number(newItemPrice),
    };
    setItems([...items, newItem]);
    setNewItemLabel("");
    setNewItemPrice("");
    setAddingItem(false);
    setHasChanges(true);
  };

  // Service handlers
  const handleEditService = (service) => {
    setEditingService({ ...service });
  };

  const handleSaveService = () => {
    setServices(
      services.map((s) => (s.id === editingService.id ? editingService : s)),
    );
    setEditingService(null);
    setHasChanges(true);
  };

  // Express handler
  const handleSaveExpress = () => {
    setEditingExpress(false);
    setHasChanges(true);
  };

  // Save all
  const handleSaveAll = () => {
    // In real app, send to backend
    setSaved(true);
    setHasChanges(false);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="pricing-page">
      {/* Header */}
      <div className="pricing-header">
        <div>
          <h1 className="pricing-price-management">Price Management</h1>
          <p className="pricing-configure-item-prices">
            Configure item prices, service multipliers, and express pricing
          </p>
        </div>

        {/* Save button */}
        {hasChanges && (
          <button onClick={handleSaveAll} className="pricing-save-all-changes">
            <Save size={18} /> Save All Changes
          </button>
        )}

        {saved && (
          <div className="pricing-header-div">
            <CheckCircle size={18} className="pricing-header-icon" />
            <span className="pricing-changes-saved-successfully">
              Changes saved successfully!
            </span>
          </div>
        )}
      </div>

      {/* Express Service Settings */}
      <div className="pricing-express-service-settings">
        <div className="pricing-express-service-settings-div">
          <div className="pricing-express-service-settings-div-2">
            <Tag size={16} color="white" />
          </div>
          <h2 className="pricing-express-service-pricing">
            Express Service Pricing
          </h2>
        </div>

        <div className="pricing-express-service-settings-div-3">
          <div className="pricing-express-service-settings-div-4">
            <div className="pricing-express-service-settings-div-5">
              <p className="pricing-express-service-multiplier">
                Express service multiplier applied to all orders
              </p>
              <p className="pricing-example-100-birr">
                Example: 100 Birr order × {expressMultiplier} ={" "}
                {(100 * expressMultiplier).toFixed(0)} Birr
              </p>
            </div>

            {!editingExpress ? (
              <div className="pricing-express-service-settings-div-6">
                <div className="pricing-express-service-settings-div-7">
                  <span className="pricing-express-service-settings-span">
                    ×{expressMultiplier}
                  </span>
                </div>
                <button
                  onClick={() => setEditingExpress(true)}
                  className="edit-btn"
                >
                  <Edit2 size={14} />
                </button>
              </div>
            ) : (
              <div className="pricing-express-service-settings-div-8">
                <span className="pricing-express-service-settings-span-2">
                  ×
                </span>
                <input
                  type="number"
                  step="0.1"
                  value={expressMultiplier}
                  onChange={(e) => setExpressMultiplier(Number(e.target.value))}
                  className="price-input pricing-multiplier-input pricing-express-input"
                />
                <button
                  onClick={handleSaveExpress}
                  className="pricing-express-service-settings-button"
                >
                  <Save size={14} />
                </button>
                <button
                  onClick={() => {
                    setExpressMultiplier(INITIAL_EXPRESS);
                    setEditingExpress(false);
                  }}
                  className="pricing-express-service-settings-button-2"
                >
                  <X size={14} />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="pricing-page-2">
        {/* ═══ ITEMS ═══ */}
        <div className="pricing-items">
          <div className="pricing-items-div">
            <div className="pricing-items-div-2">
              <div className="pricing-express-service-settings-div-2">
                <Tag size={16} color="white" />
              </div>
              <h2 className="pricing-express-service-pricing">Item Pricing</h2>
            </div>
            <button
              onClick={() => setAddingItem(true)}
              className="pricing-add-item"
            >
              <Plus size={15} /> Add Item
            </button>
          </div>

          <div className="pricing-items-div-3">
            {/* Add new item form */}
            {addingItem && (
              <div className="pricing-items-div-4">
                <div className="pricing-items-div-5">
                  <input
                    placeholder="Item name..."
                    value={newItemLabel}
                    onChange={(e) => setNewItemLabel(e.target.value)}
                    className="price-input"
                  />
                  <input
                    type="number"
                    placeholder="Price"
                    value={newItemPrice}
                    onChange={(e) => setNewItemPrice(e.target.value)}
                    className="price-input"
                  />
                  <button
                    onClick={handleAddItem}
                    disabled={!newItemLabel || !newItemPrice}
                    className="pricing-add"
                    style={{
                      background:
                        newItemLabel && newItemPrice
                          ? "linear-gradient(135deg,#10b981,#059669)"
                          : "#e2e8f0",
                      color: newItemLabel && newItemPrice ? "white" : "#94a3b8",
                      cursor:
                        newItemLabel && newItemPrice
                          ? "pointer"
                          : "not-allowed",
                    }}
                  >
                    Add
                  </button>
                </div>
                <button
                  onClick={() => {
                    setAddingItem(false);
                    setNewItemLabel("");
                    setNewItemPrice("");
                  }}
                  className="pricing-cancel"
                >
                  Cancel
                </button>
              </div>
            )}

            {/* Item list */}
            {currentItems.map((item) => {
              const isEditing = editingItem?.id === item.id;
              return (
                <div key={item.id} className="pricing-items-div-6">
                  {!isEditing ? (
                    <>
                      <div className="pricing-express-service-settings-div-5">
                        <p className="pricing-items-p">{item.label}</p>
                      </div>
                      <div className="pricing-items-div-7">
                        <span className="pricing-birr">{item.price} Birr</span>
                      </div>
                      <button
                        onClick={() => handleEditItem(item)}
                        className="edit-btn"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        onClick={() => handleDeleteItem(item.id)}
                        className="pricing-items-button edit-btn"
                      >
                        <Trash2 size={14} />
                      </button>
                    </>
                  ) : (
                    <>
                      <input
                        value={editingItem.label}
                        onChange={(e) =>
                          setEditingItem({
                            ...editingItem,
                            label: e.target.value,
                          })
                        }
                        className="price-input pricing-input-grow"
                      />
                      <input
                        type="number"
                        value={editingItem.price}
                        onChange={(e) =>
                          setEditingItem({
                            ...editingItem,
                            price: Number(e.target.value),
                          })
                        }
                        className="price-input pricing-price-input"
                      />
                      <button
                        onClick={handleSaveItem}
                        className="pricing-items-button-2"
                      >
                        <Save size={14} />
                      </button>
                      <button
                        onClick={() => setEditingItem(null)}
                        className="pricing-express-service-settings-button-2"
                      >
                        <X size={14} />
                      </button>
                    </>
                  )}
                </div>
              );
            })}

            {/* Pagination controls */}
            {totalPages > 1 && (
              <div className="pricing-items-div-8">
                <button
                  onClick={() => setCurrentPage(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="pricing-items-button-3"
                  style={{
                    border: currentPage === 1 ? "1px solid #e2e8f0" : "none",
                    background:
                      currentPage === 1
                        ? "#f1f5f9"
                        : "linear-gradient(135deg,#1D4771,#54B6C3)",
                    color: currentPage === 1 ? "#94a3b8" : "white",
                    cursor: currentPage === 1 ? "not-allowed" : "pointer",
                  }}
                >
                  <ChevronLeft size={14} />
                </button>
                <span className="pricing-page-of">
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  onClick={() => setCurrentPage(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="pricing-items-button-3"
                  style={{
                    border:
                      currentPage === totalPages ? "1px solid #e2e8f0" : "none",
                    background:
                      currentPage === totalPages
                        ? "#f1f5f9"
                        : "linear-gradient(135deg,#1D4771,#54B6C3)",
                    color: currentPage === totalPages ? "#94a3b8" : "white",
                    cursor:
                      currentPage === totalPages ? "not-allowed" : "pointer",
                  }}
                >
                  <ChevronRight size={14} />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* ═══ SERVICES ═══ */}
        <div className="pricing-items">
          <div className="pricing-express-service-settings-div">
            <div className="pricing-express-service-settings-div-2">
              <Tag size={16} color="white" />
            </div>
            <h2 className="pricing-express-service-pricing">
              Service Multipliers
            </h2>
          </div>

          <div className="pricing-services-div">
            <AlertCircle size={16} className="pricing-services-icon" />
            <div>
              <p className="pricing-service-multipliers">Service Multipliers</p>
              <p className="pricing-these-values-multiply">
                These values multiply the base item price. Example: Shirt (35
                Birr) × Dry Clean (1.5) = 52.5 Birr
              </p>
            </div>
          </div>

          <div className="pricing-items-div-3">
            {services.map((service) => {
              const isEditing = editingService?.id === service.id;
              return (
                <div key={service.id} className="pricing-items-div-6">
                  {!isEditing ? (
                    <>
                      <div className="pricing-express-service-settings-div-5">
                        <p className="pricing-items-p">{service.label}</p>
                      </div>
                      <div className="pricing-items-div-7">
                        <span className="pricing-birr">
                          ×{service.multiplier}
                        </span>
                      </div>
                      <button
                        onClick={() => handleEditService(service)}
                        className="edit-btn"
                      >
                        <Edit2 size={14} />
                      </button>
                    </>
                  ) : (
                    <>
                      <input
                        value={editingService.label}
                        onChange={(e) =>
                          setEditingService({
                            ...editingService,
                            label: e.target.value,
                          })
                        }
                        className="price-input pricing-input-grow"
                      />
                      <div className="pricing-services-div-2">
                        <span className="pricing-services-span">×</span>
                        <input
                          type="number"
                          step="0.1"
                          value={editingService.multiplier}
                          onChange={(e) =>
                            setEditingService({
                              ...editingService,
                              multiplier: Number(e.target.value),
                            })
                          }
                          className="price-input pricing-multiplier-input"
                        />
                      </div>
                      <button
                        onClick={handleSaveService}
                        className="pricing-items-button-2"
                      >
                        <Save size={14} />
                      </button>
                      <button
                        onClick={() => setEditingService(null)}
                        className="pricing-express-service-settings-button-2"
                      >
                        <X size={14} />
                      </button>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
