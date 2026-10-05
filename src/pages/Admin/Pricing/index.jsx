import { useState } from "react";
import {
  Tag,
  Edit2,
  Save,
  X,
  Plus,
  Power,
  RotateCcw,
  AlertCircle,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useAppData } from "../../../data/appDataContext";
import { useAuth } from "../../../auth/authContext";
import {
  createItem,
  setExpressMultiplier as saveExpressMultiplier,
  updateItem,
  updateService,
} from "../../../data/api";
import { ConfirmDialog } from "../../../components/ConfirmDialog";
import "./index.css";

const ITEMS_PER_PAGE = 5; // Pagination limit

// Remounts the editor every time pricing is (re)loaded from the server,
// so it always starts from what is really saved.
export function Pricing() {
  const { pricingVersion } = useAppData();

  // { type: "saved" | "error", text } shown in the header after a save
  const [notice, setNotice] = useState(null);

  return (
    <PricingEditor
      key={pricingVersion}
      notice={notice}
      onNotice={setNotice}
    />
  );
}

function PricingEditor({ notice, onNotice }) {
  // Edits stay local until "Save" sends them to the server; the shared
  // store then reloads, which is what the New Order modal prices from.
  const { pricing, reloadPricing } = useAppData();
  const { token } = useAuth();

  const [items, setItems] = useState(pricing.items);
  const [services, setServices] = useState(pricing.services);
  const [expressMultiplier, setExpressMultiplier] = useState(
    pricing.expressMultiplier,
  );

  const [editingItem, setEditingItem] = useState(null);
  const [editingService, setEditingService] = useState(null);
  const [editingExpress, setEditingExpress] = useState(false);

  const [addingItem, setAddingItem] = useState(false);
  const [newItemLabel, setNewItemLabel] = useState("");
  const [newItemPrice, setNewItemPrice] = useState("");

  const [hasChanges, setHasChanges] = useState(false);
  const [saving, setSaving] = useState(false);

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

  // Items are never deleted, only turned off (active: false): they leave
  // New Order but stay on old orders and receipts. Asks first.
  const [turnOffItemId, setTurnOffItemId] = useState(null);

  const setItemActive = (id, active) => {
    setItems(items.map((i) => (i.id === id ? { ...i, active } : i)));
    setHasChanges(true);
  };

  const confirmTurnOffItem = () => {
    setItemActive(turnOffItemId, false);
    setTurnOffItemId(null);
  };

  const handleAddItem = () => {
    if (!newItemLabel || !newItemPrice) return;
    const newItem = {
      id: `new-${Date.now()}`,
      isNew: true,
      label: newItemLabel,
      price: Number(newItemPrice),
      active: true,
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

  // Save all: sends only what changed, then reloads from the server.
  // If one request fails the rest are skipped and the page shows what
  // was actually saved, with the server's message.
  const handleSaveAll = async () => {
    setSaving(true);

    let error = null;

    try {
      for (const item of items) {
        const price = Number(item.price);
        const active = item.active !== false;

        if (item.isNew) {
          // Added and turned off again before saving: nothing to create
          if (active) await createItem(token, { label: item.label, price });
          continue;
        }

        const before = pricing.items.find((i) => i.id === item.id);
        const changes = {};

        if (item.label !== before.label) changes.label = item.label;
        if (price !== before.price) changes.price = price;
        if (active !== (before.active !== false)) changes.active = active;

        if (Object.keys(changes).length > 0) {
          await updateItem(token, item.id, changes);
        }
      }

      for (const service of services) {
        const multiplier = Number(service.multiplier);
        const before = pricing.services.find((s) => s.id === service.id);
        const changes = {};

        if (service.label !== before.label) changes.label = service.label;
        if (multiplier !== before.multiplier) changes.multiplier = multiplier;

        if (Object.keys(changes).length > 0) {
          await updateService(token, service.id, changes);
        }
      }

      if (Number(expressMultiplier) !== pricing.expressMultiplier) {
        await saveExpressMultiplier(token, Number(expressMultiplier));
      }
    } catch (err) {
      error = err.message;
    }

    onNotice(
      error
        ? { type: "error", text: `Not everything was saved: ${error}` }
        : { type: "saved", text: "Changes saved successfully!" },
    );

    try {
      await reloadPricing();
    } catch {
      setSaving(false);
    }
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
          <button
            onClick={handleSaveAll}
            disabled={saving}
            className="pricing-save-all-changes"
          >
            <Save size={18} /> {saving ? "Saving…" : "Save All Changes"}
          </button>
        )}

        {!hasChanges && notice?.type === "saved" && (
          <div className="pricing-header-div">
            <CheckCircle size={18} className="pricing-header-icon" />
            <span className="pricing-changes-saved-successfully">
              {notice.text}
            </span>
          </div>
        )}

        {!hasChanges && notice?.type === "error" && (
          <div className="pricing-header-div pricing-header-error">
            <AlertCircle size={18} />
            <span>{notice.text}</span>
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
                    setExpressMultiplier(pricing.expressMultiplier);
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
                    min="1"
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
              const isOff = item.active === false;
              return (
                <div
                  key={item.id}
                  className={`pricing-items-div-6 ${isOff ? "pricing-item-off" : ""}`}
                >
                  {!isEditing ? (
                    <>
                      <div className="pricing-express-service-settings-div-5">
                        <p className="pricing-items-p">
                          {item.label}
                          {isOff && (
                            <span className="pricing-item-off-tag">Off</span>
                          )}
                        </p>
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
                      {isOff ? (
                        <button
                          onClick={() => setItemActive(item.id, true)}
                          className="edit-btn"
                          title="Turn back on"
                          aria-label={`Turn ${item.label} back on`}
                        >
                          <RotateCcw size={14} />
                        </button>
                      ) : (
                        <button
                          onClick={() => setTurnOffItemId(item.id)}
                          className="pricing-items-button edit-btn"
                          title="Turn off"
                          aria-label={`Turn off ${item.label}`}
                        >
                          <Power size={14} />
                        </button>
                      )}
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
                        min="1"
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

      <ConfirmDialog
        open={turnOffItemId !== null}
        title="Turn off this item?"
        message={`"${items.find((i) => i.id === turnOffItemId)?.label ?? "This item"}" will no longer appear in New Order. Old orders and receipts keep it, and you can turn it back on.`}
        confirmLabel="Turn off"
        danger
        onConfirm={confirmTurnOffItem}
        onCancel={() => setTurnOffItemId(null)}
      />
    </div>
  );
}
