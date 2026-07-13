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

  // Fixed input style with proper CSS properties
  const inputStyle = {
    width: "100%",
    padding: "0.625rem 0.875rem",
    border: "1.5px solid #e2e8f0",
    borderRadius: "8px",
    fontSize: "0.9375rem",
    fontFamily: "'Inter', sans-serif",
    outline: "none",
    transition: "all 0.2s",
  };

  return (
    <div style={{ animation: "fadeIn 0.4s ease-out" }}>
      <style>{`
        @keyframes fadeIn { 
          from {
            opacity: 0;
            transform: translateY(12px);
          } 
          to {
            opacity: 1;
            transform: translateY(0);
          } 
        }
        .price-input:focus { 
          border-color: #54B6C3 !important; 
          box-shadow: 0 0 0 3px rgba(84,182,195,0.12) !important; 
        }
        .edit-btn { 
          width: 32px; 
          height: 32px; 
          border-radius: 8px; 
          border: 1px solid #e2e8f0; 
          background: white; 
          color: #64748b; 
          cursor: pointer; 
          display: flex; 
          align-items: center; 
          justify-content: center; 
          transition: all 0.15s; 
        }
        .edit-btn:hover { 
          border-color: #1D4771; 
          color: #1D4771; 
        }
      `}</style>

      {/* Header */}
      <div
        style={{
          marginBottom: "2rem",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
        }}
      >
        <div>
          <h1
            style={{
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              fontWeight: 800,
              fontSize: "1.875rem",
              color: "#0f172a",
              marginBottom: "0.5rem",
            }}
          >
            Price Management
          </h1>
          <p style={{ color: "#64748b", fontSize: "0.9375rem" }}>
            Configure item prices, service multipliers, and express pricing
          </p>
        </div>

        {/* Save button */}
        {hasChanges && (
          <button
            onClick={handleSaveAll}
            style={{
              padding: "0.875rem 1.5rem",
              borderRadius: "12px",
              border: "none",
              background: "linear-gradient(135deg,#10b981,#059669)",
              color: "white",
              fontWeight: 700,
              fontSize: "0.9375rem",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              boxShadow: "0 4px 12px rgba(16,185,129,0.3)",
            }}
          >
            <Save size={18} /> Save All Changes
          </button>
        )}

        {saved && (
          <div
            style={{
              padding: "0.875rem 1.25rem",
              background: "#f0fdf4",
              border: "1.5px solid #86efac",
              borderRadius: "12px",
              display: "flex",
              alignItems: "center",
              gap: "0.625rem",
            }}
          >
            <CheckCircle size={18} style={{ color: "#10b981" }} />
            <span
              style={{
                fontWeight: 600,
                color: "#15803d",
                fontSize: "0.9375rem",
              }}
            >
              Changes saved successfully!
            </span>
          </div>
        )}
      </div>

      {/* Express Service Settings */}
      <div
        style={{
          background: "white",
          borderRadius: "16px",
          padding: "1.5rem",
          border: "1px solid #e2e8f0",
          marginBottom: "1.5rem",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.625rem",
            marginBottom: "1.25rem",
          }}
        >
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: 9,
              background: "linear-gradient(135deg,#1D4771,#54B6C3)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Tag size={16} color="white" />
          </div>
          <h2
            style={{
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              fontWeight: 700,
              fontSize: "1.125rem",
              color: "#0f172a",
            }}
          >
            Express Service Pricing
          </h2>
        </div>

        <div
          style={{
            padding: "1.25rem",
            background: "#f8fafc",
            borderRadius: "12px",
            border: "1px solid #f1f5f9",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "1.5rem" }}>
            <div style={{ flex: 1 }}>
              <p
                style={{
                  fontSize: "0.875rem",
                  color: "#64748b",
                  marginBottom: "0.375rem",
                }}
              >
                Express service multiplier applied to all orders
              </p>
              <p style={{ fontSize: "0.8125rem", color: "#94a3b8" }}>
                Example: 100 Birr order × {expressMultiplier} ={" "}
                {(100 * expressMultiplier).toFixed(0)} Birr
              </p>
            </div>

            {!editingExpress ? (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.75rem",
                }}
              >
                <div
                  style={{
                    padding: "0.75rem 1.25rem",
                    background:
                      "linear-gradient(135deg,rgba(245,158,11,0.1),rgba(245,158,11,0.05))",
                    border: "1.5px solid rgba(245,158,11,0.3)",
                    borderRadius: "10px",
                  }}
                >
                  <span
                    style={{
                      fontFamily: "'Plus Jakarta Sans', sans-serif",
                      fontWeight: 800,
                      color: "#f59e0b",
                      fontSize: "1.5rem",
                    }}
                  >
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
              <div
                style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}
              >
                <span
                  style={{
                    fontSize: "1.25rem",
                    fontWeight: 700,
                    color: "#0f172a",
                  }}
                >
                  ×
                </span>
                <input
                  type="number"
                  step="0.1"
                  value={expressMultiplier}
                  onChange={(e) => setExpressMultiplier(Number(e.target.value))}
                  className="price-input"
                  style={{
                    ...inputStyle,
                    width: "80px",
                    textAlign: "center",
                    fontWeight: 700,
                    fontSize: "1rem",
                  }}
                />
                <button
                  onClick={handleSaveExpress}
                  style={{
                    padding: "0.5rem 0.75rem",
                    borderRadius: 8,
                    border: "none",
                    background: "linear-gradient(135deg,#1D4771,#54B6C3)",
                    color: "white",
                    fontWeight: 600,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.25rem",
                  }}
                >
                  <Save size={14} />
                </button>
                <button
                  onClick={() => {
                    setExpressMultiplier(INITIAL_EXPRESS);
                    setEditingExpress(false);
                  }}
                  style={{
                    padding: "0.5rem",
                    borderRadius: 8,
                    border: "1px solid #e2e8f0",
                    background: "white",
                    color: "#64748b",
                    cursor: "pointer",
                  }}
                >
                  <X size={14} />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "1.5rem",
        }}
      >
        {/* ═══ ITEMS ═══ */}
        <div
          style={{
            background: "white",
            borderRadius: "16px",
            padding: "1.5rem",
            border: "1px solid #e2e8f0",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "1.25rem",
            }}
          >
            <div
              style={{ display: "flex", alignItems: "center", gap: "0.625rem" }}
            >
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 9,
                  background: "linear-gradient(135deg,#1D4771,#54B6C3)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Tag size={16} color="white" />
              </div>
              <h2
                style={{
                  fontFamily: "'Plus Jakarta Sans', sans-serif",
                  fontWeight: 700,
                  fontSize: "1.125rem",
                  color: "#0f172a",
                }}
              >
                Item Pricing
              </h2>
            </div>
            <button
              onClick={() => setAddingItem(true)}
              style={{
                padding: "0.5rem 1rem",
                borderRadius: "10px",
                border: "none",
                background: "linear-gradient(135deg,#1D4771,#54B6C3)",
                color: "white",
                fontWeight: 600,
                fontSize: "0.875rem",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "0.375rem",
                fontFamily: "'Inter', sans-serif",
              }}
            >
              <Plus size={15} /> Add Item
            </button>
          </div>

          <div
            style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}
          >
            {/* Add new item form */}
            {addingItem && (
              <div
                style={{
                  padding: "1rem",
                  background: "#f8fafc",
                  borderRadius: "10px",
                  border: "1px solid #e2e8f0",
                }}
              >
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1.5fr 1fr auto",
                    gap: "0.5rem",
                    marginBottom: "0.75rem",
                  }}
                >
                  <input
                    placeholder="Item name..."
                    value={newItemLabel}
                    onChange={(e) => setNewItemLabel(e.target.value)}
                    className="price-input"
                    style={inputStyle}
                  />
                  <input
                    type="number"
                    placeholder="Price"
                    value={newItemPrice}
                    onChange={(e) => setNewItemPrice(e.target.value)}
                    className="price-input"
                    style={inputStyle}
                  />
                  <button
                    onClick={handleAddItem}
                    disabled={!newItemLabel || !newItemPrice}
                    style={{
                      padding: "0.625rem 1rem",
                      borderRadius: 8,
                      border: "none",
                      background:
                        newItemLabel && newItemPrice
                          ? "linear-gradient(135deg,#10b981,#059669)"
                          : "#e2e8f0",
                      color: newItemLabel && newItemPrice ? "white" : "#94a3b8",
                      fontWeight: 600,
                      fontSize: "0.875rem",
                      cursor:
                        newItemLabel && newItemPrice
                          ? "pointer"
                          : "not-allowed",
                      fontFamily: "'Inter', sans-serif",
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
                  style={{
                    fontSize: "0.8125rem",
                    color: "#64748b",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    fontWeight: 500,
                  }}
                >
                  Cancel
                </button>
              </div>
            )}

            {/* Item list */}
            {currentItems.map((item) => {
              const isEditing = editingItem?.id === item.id;
              return (
                <div
                  key={item.id}
                  style={{
                    padding: "1rem",
                    background: "#f8fafc",
                    borderRadius: "10px",
                    border: "1px solid #f1f5f9",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.875rem",
                  }}
                >
                  {!isEditing ? (
                    <>
                      <div style={{ flex: 1 }}>
                        <p
                          style={{
                            fontWeight: 600,
                            color: "#0f172a",
                            fontSize: "0.9375rem",
                          }}
                        >
                          {item.label}
                        </p>
                      </div>
                      <div
                        style={{
                          padding: "0.5rem 1rem",
                          background: "white",
                          borderRadius: "8px",
                          border: "1px solid #e2e8f0",
                        }}
                      >
                        <span
                          style={{
                            fontFamily: "'Plus Jakarta Sans', sans-serif",
                            fontWeight: 700,
                            color: "#1D4771",
                            fontSize: "1rem",
                          }}
                        >
                          {item.price} Birr
                        </span>
                      </div>
                      <button
                        onClick={() => handleEditItem(item)}
                        className="edit-btn"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        onClick={() => handleDeleteItem(item.id)}
                        className="edit-btn"
                        style={{ color: "#dc2626", borderColor: "#fecaca" }}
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
                        className="price-input"
                        style={{ ...inputStyle, flex: 1 }}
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
                        className="price-input"
                        style={{ ...inputStyle, width: "100px" }}
                      />
                      <button
                        onClick={handleSaveItem}
                        style={{
                          padding: "0.5rem 0.75rem",
                          borderRadius: 8,
                          border: "none",
                          background: "linear-gradient(135deg,#1D4771,#54B6C3)",
                          color: "white",
                          fontWeight: 600,
                          cursor: "pointer",
                        }}
                      >
                        <Save size={14} />
                      </button>
                      <button
                        onClick={() => setEditingItem(null)}
                        style={{
                          padding: "0.5rem",
                          borderRadius: 8,
                          border: "1px solid #e2e8f0",
                          background: "white",
                          color: "#64748b",
                          cursor: "pointer",
                        }}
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
              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  marginTop: "1rem",
                  padding: "1rem",
                  borderTop: "1px solid #e2e8f0",
                }}
              >
                <button
                  onClick={() => setCurrentPage(currentPage - 1)}
                  disabled={currentPage === 1}
                  style={{
                    padding: "0.5rem 0.75rem",
                    borderRadius: "8px",
                    border: currentPage === 1 ? "1px solid #e2e8f0" : "none",
                    background:
                      currentPage === 1
                        ? "#f1f5f9"
                        : "linear-gradient(135deg,#1D4771,#54B6C3)",
                    color: currentPage === 1 ? "#94a3b8" : "white",
                    fontWeight: 600,
                    fontSize: "0.875rem",
                    cursor: currentPage === 1 ? "not-allowed" : "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.375rem",
                    fontFamily: "'Inter', sans-serif",
                    transition: "all 0.2s",
                  }}
                >
                  <ChevronLeft size={14} />
                </button>
                <span
                  style={{
                    margin: "0 1rem",
                    fontSize: "0.875rem",
                    color: "#64748b",
                    fontWeight: 600,
                  }}
                >
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  onClick={() => setCurrentPage(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  style={{
                    padding: "0.5rem 0.75rem",
                    borderRadius: "8px",
                    border:
                      currentPage === totalPages ? "1px solid #e2e8f0" : "none",
                    background:
                      currentPage === totalPages
                        ? "#f1f5f9"
                        : "linear-gradient(135deg,#1D4771,#54B6C3)",
                    color: currentPage === totalPages ? "#94a3b8" : "white",
                    fontWeight: 600,
                    fontSize: "0.875rem",
                    cursor:
                      currentPage === totalPages ? "not-allowed" : "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.375rem",
                    fontFamily: "'Inter', sans-serif",
                    transition: "all 0.2s",
                  }}
                >
                  <ChevronRight size={14} />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* ═══ SERVICES ═══ */}
        <div
          style={{
            background: "white",
            borderRadius: "16px",
            padding: "1.5rem",
            border: "1px solid #e2e8f0",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.625rem",
              marginBottom: "1.25rem",
            }}
          >
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 9,
                background: "linear-gradient(135deg,#1D4771,#54B6C3)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Tag size={16} color="white" />
            </div>
            <h2
              style={{
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                fontWeight: 700,
                fontSize: "1.125rem",
                color: "#0f172a",
              }}
            >
              Service Multipliers
            </h2>
          </div>

          <div
            style={{
              padding: "1rem",
              background: "#fffbeb",
              border: "1.5px solid #fde68a",
              borderRadius: "10px",
              marginBottom: "1rem",
              display: "flex",
              alignItems: "flex-start",
              gap: "0.625rem",
            }}
          >
            <AlertCircle
              size={16}
              style={{ color: "#f59e0b", flexShrink: 0, marginTop: "0.125rem" }}
            />
            <div>
              <p
                style={{
                  fontSize: "0.875rem",
                  color: "#92400e",
                  fontWeight: 600,
                  marginBottom: "0.25rem",
                }}
              >
                Service Multipliers
              </p>
              <p style={{ fontSize: "0.8125rem", color: "#b45309" }}>
                These values multiply the base item price. Example: Shirt (35
                Birr) × Dry Clean (1.5) = 52.5 Birr
              </p>
            </div>
          </div>

          <div
            style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}
          >
            {services.map((service) => {
              const isEditing = editingService?.id === service.id;
              return (
                <div
                  key={service.id}
                  style={{
                    padding: "1rem",
                    background: "#f8fafc",
                    borderRadius: "10px",
                    border: "1px solid #f1f5f9",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.875rem",
                  }}
                >
                  {!isEditing ? (
                    <>
                      <div style={{ flex: 1 }}>
                        <p
                          style={{
                            fontWeight: 600,
                            color: "#0f172a",
                            fontSize: "0.9375rem",
                          }}
                        >
                          {service.label}
                        </p>
                      </div>
                      <div
                        style={{
                          padding: "0.5rem 1rem",
                          background: "white",
                          borderRadius: "8px",
                          border: "1px solid #e2e8f0",
                        }}
                      >
                        <span
                          style={{
                            fontFamily: "'Plus Jakarta Sans', sans-serif",
                            fontWeight: 700,
                            color: "#1D4771",
                            fontSize: "1rem",
                          }}
                        >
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
                        className="price-input"
                        style={{ ...inputStyle, flex: 1 }}
                      />
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "0.375rem",
                        }}
                      >
                        <span
                          style={{
                            fontSize: "1rem",
                            fontWeight: 700,
                            color: "#0f172a",
                          }}
                        >
                          ×
                        </span>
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
                          className="price-input"
                          style={{
                            ...inputStyle,
                            width: "80px",
                            textAlign: "center",
                          }}
                        />
                      </div>
                      <button
                        onClick={handleSaveService}
                        style={{
                          padding: "0.5rem 0.75rem",
                          borderRadius: 8,
                          border: "none",
                          background: "linear-gradient(135deg,#1D4771,#54B6C3)",
                          color: "white",
                          fontWeight: 600,
                          cursor: "pointer",
                        }}
                      >
                        <Save size={14} />
                      </button>
                      <button
                        onClick={() => setEditingService(null)}
                        style={{
                          padding: "0.5rem",
                          borderRadius: 8,
                          border: "1px solid #e2e8f0",
                          background: "white",
                          color: "#64748b",
                          cursor: "pointer",
                        }}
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
