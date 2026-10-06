import { useEffect, useState } from "react";
import {
  Search,
  Edit2,
  ShoppingCart,
  Mail,
  MapPin,
  Calendar,
  Package,
  ChevronLeft,
  ChevronRight,
  X,
  Trash2,
  UserPlus,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  ExternalLink,
} from "lucide-react";
import { OrderDetailsModal } from "../../../components/OrderDetailsModal";
import { ConfirmDialog } from "../../../components/ConfirmDialog";
import { useAuth } from "../../../auth/authContext";
import {
  createCustomer,
  deleteCustomer,
  getCustomers,
  updateCustomer,
} from "../../../data/api";
import "./index.css";
import { t } from "../../../i18n";

const STATUS_STYLES = {
  new: "bg-[#dbeafe] text-[#1e40af]",
  washing: "bg-[#fef3c7] text-[#92400e]",
  ready: "bg-[#d1fae5] text-[#065f46]",
  delivered: "bg-[#f1f5f9] text-[#475569]",
  canceled: "bg-[#fee2e2] text-[#991b1b]",
};

export function Customer({
  orders = [],
  onOpenNewOrder,
  onPickupOrder,
  onStatusChange,
}) {
  const { user, token } = useAuth();

  const [customers, setCustomers] = useState([]);

  // Server message shown on the page (loading, deleting) or in the open form
  const [pageError, setPageError] = useState("");
  const [formError, setFormError] = useState("");

  useEffect(() => {
    getCustomers(token)
      .then(setCustomers)
      .catch((err) => setPageError(t(err.message)));
  }, [token]);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [expandedRow, setExpandedRow] = useState(null);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const itemsPerPage = 5;

  const filtered = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.phone.includes(searchQuery) ||
      c.code.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const paginated = filtered.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  const toggleRow = (id) => setExpandedRow(expandedRow === id ? null : id);

  // Only admins can delete a customer, and never one who has orders
  const isAdmin = user?.role === "admin";

  const hasOrders = (customer) =>
    (customer.totalOrders || 0) > 0 || (customer.orders || []).length > 0;

  // Deleting asks first, in our own confirmation popup
  const [deleteCustomerId, setDeleteCustomerId] = useState(null);

  const handleDelete = (id) => setDeleteCustomerId(id);

  const confirmDelete = async () => {
    const id = deleteCustomerId;

    setDeleteCustomerId(null);
    setPageError("");

    try {
      await deleteCustomer(token, id);

      setCustomers((prev) => prev.filter((c) => c.id !== id));
      if (expandedRow === id) setExpandedRow(null);
    } catch (err) {
      setPageError(t(err.message));
    }
  };

  const handleSaveEdit = async (updated) => {
    setFormError("");

    try {
      const saved = await updateCustomer(token, updated.id, updated);

      setCustomers((prev) => prev.map((c) => (c.id === saved.id ? saved : c)));
      setEditingCustomer(null);
    } catch (err) {
      setFormError(t(err.message));
    }
  };

  const handleAdd = async (data) => {
    setFormError("");

    try {
      const added = await createCustomer(token, data);

      setCustomers((prev) => [added, ...prev]);
      setShowAddModal(false);
    } catch (err) {
      setFormError(t(err.message));
    }
  };

  const closeForm = () => {
    setFormError("");
    setEditingCustomer(null);
    setShowAddModal(false);
  };

  return (
    <div className="font-['Inter',sans-serif] animate-[customer-fadeIn_0.5s_ease-out]">
      {/* ── Header ── */}
      <div className="mb-7">
        <div className="flex justify-between items-start mb-5 flex-wrap gap-4">
          <div>
            <h1 className="customer-customers font-['Plus_Jakarta_Sans',sans-serif] text-4xl font-extrabold mb-1 tracking-[-0.02em]">
              {t("Customers")}
            </h1>
            <p className="text-slate-500 text-[0.9375rem]">
              {customers.length} {t("total customers")}
            </p>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="customer-add-customer px-[1.375rem] py-3 rounded-[11px] font-semibold text-[0.9375rem] cursor-pointer border-none inline-flex items-center gap-2 transition-all duration-200 text-white hover:-translate-y-px hover:shadow-[0_6px_16px_rgba(29,71,113,0.28)]"
          >
            <UserPlus size={17} />
            {t("Add Customer")}
          </button>
        </div>
        <div className="relative max-w-[420px]">
          <Search
            size={17}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
          />
          <input
            placeholder={t("Search by name, phone, or ID…")}
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full py-3 pl-11 pr-4 border-2 border-slate-200 rounded-xl text-[0.9375rem] font-['Inter',sans-serif] bg-white transition-all duration-200 placeholder:text-slate-400 focus:outline-none focus:border-[#54B6C3] focus:shadow-[0_0_0_3px_rgba(84,182,195,0.1)]"
          />
        </div>
      </div>

      {pageError && (
        <p className="mb-5 rounded-[10px] border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-700">
          {pageError}
        </p>
      )}

      {/* ── Table ── */}
      <div className="bg-white rounded-[20px] border border-slate-200 overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-slate-50">
                <th className="px-5 py-3.5 text-left text-[0.6875rem] font-bold text-slate-400 uppercase tracking-[0.07em] border-b border-slate-200 whitespace-nowrap">
                  {t("Customer")}
                </th>
                <th className="px-5 py-3.5 text-left text-[0.6875rem] font-bold text-slate-400 uppercase tracking-[0.07em] border-b border-slate-200 whitespace-nowrap min-w-[200px]">
                  {t("Phone")}
                </th>
                <th className="px-5 py-3.5 text-left text-[0.6875rem] font-bold text-slate-400 uppercase tracking-[0.07em] border-b border-slate-200 whitespace-nowrap">
                  {t("Total Orders")}
                </th>
                <th className="px-5 py-3.5 text-left text-[0.6875rem] font-bold text-slate-400 uppercase tracking-[0.07em] border-b border-slate-200 whitespace-nowrap">
                  {t("Total Spent")}
                </th>
                <th className="px-5 py-3.5 text-left text-[0.6875rem] font-bold text-slate-400 uppercase tracking-[0.07em] border-b border-slate-200 whitespace-nowrap">
                  {t("Amount Owed")}
                </th>
                <th className="px-5 py-3.5 text-left text-[0.6875rem] font-bold text-slate-400 uppercase tracking-[0.07em] border-b border-slate-200 whitespace-nowrap">
                  {t("Actions")}
                </th>
                <th className="px-5 py-3.5 border-b border-slate-200" />
              </tr>
            </thead>
            <tbody>
              {paginated.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="text-center py-12 px-4 text-slate-400 text-sm"
                  >
                    <Package
                      size={38}
                      className="mx-auto mb-3 opacity-35 block"
                    />
                    {t("No customers found")}
                  </td>
                </tr>
              ) : (
                paginated.flatMap((customer) => {
                  const isOpen = expandedRow === customer.id;
                  const initials = customer.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase();

                  const rows = [
                    <tr
                      key={customer.id}
                      onClick={() => toggleRow(customer.id)}
                      className={`cursor-pointer transition-colors duration-150 hover:bg-slate-50 ${isOpen ? "bg-sky-50" : ""}`}
                    >
                      {/* Customer */}
                      <td className="px-5 py-4 text-[0.9375rem] border-b border-slate-100 align-middle">
                        <div className="flex items-center gap-3.5">
                          <div className="customer-add-customer w-10 h-10 rounded-xl text-white font-['Plus_Jakarta_Sans',sans-serif] font-bold text-[0.9rem] flex items-center justify-center flex-shrink-0 shadow-[0_4px_10px_rgba(29,71,113,0.25)]">
                            {initials}
                          </div>
                          <div>
                            <p className="font-['Plus_Jakarta_Sans',sans-serif] font-bold text-slate-900 mb-0.5">
                              {customer.name}
                            </p>
                            <p className="text-[0.8rem] text-slate-400">
                              {customer.code}
                            </p>
                          </div>
                        </div>
                      </td>
                      {/* Phone */}
                      <td className="px-5 py-4 text-[0.9375rem] border-b border-slate-100 align-middle text-slate-600 whitespace-nowrap min-w-[200px]">
                        {customer.phone}
                      </td>
                      {/* Total orders */}
                      <td className="px-5 py-4 text-[0.9375rem] border-b border-slate-100 align-middle">
                        <span className="font-['Plus_Jakarta_Sans',sans-serif] font-bold text-[#1D4771] text-[1.0625rem]">
                          {customer.totalOrders}
                        </span>
                      </td>
                      {/* Total spent */}
                      <td className="px-5 py-4 text-[0.9375rem] border-b border-slate-100 align-middle">
                        <span className="font-['Plus_Jakarta_Sans',sans-serif] font-bold text-emerald-500">
                          {customer.totalSpent.toLocaleString()}{" "}
                          <span className="font-medium text-[0.8rem] text-slate-400">
                            {t("Birr")}
                          </span>
                        </span>
                      </td>
                      {/* Amount owed */}
                      <td className="px-5 py-4 text-[0.9375rem] border-b border-slate-100 align-middle">
                        {(() => {
                          const pendingTotal = customer.orders
                            .filter((o) =>
                              ["new", "washing", "ready"].includes(o.status),
                            )
                            .reduce((sum, o) => sum + o.total, 0);
                          const owed =
                            customer.amountOwed ?? customer.balance ?? 0;
                          if (owed === 0) {
                            return (
                              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-[100px] text-[0.6875rem] font-bold uppercase tracking-[0.05em] whitespace-nowrap bg-emerald-50 text-emerald-600">
                                {t("Clear")}
                              </span>
                            );
                          }
                          return (
                            <div>
                              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-[100px] text-[0.6875rem] font-bold uppercase tracking-[0.05em] whitespace-nowrap bg-rose-50 text-rose-600">
                                <AlertCircle size={11} />
                                {owed} {t("Birr")}
                              </span>
                              {pendingTotal > 0 && owed < pendingTotal && (
                                <p className="text-xs text-slate-400 mt-1">
                                  {t("of")} {pendingTotal} {t("Birr pending")}
                                </p>
                              )}
                            </div>
                          );
                        })()}
                      </td>
                      {/* Actions */}
                      <td
                        className="px-5 py-4 text-[0.9375rem] border-b border-slate-100 align-middle"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex gap-1.5">
                          <button
                            title={t("New Order")}
                            onClick={() => onOpenNewOrder && onOpenNewOrder()}
                            className="w-[30px] h-[30px] rounded-lg border border-slate-200 bg-white inline-flex items-center justify-center cursor-pointer transition-all duration-150 text-slate-500 hover:bg-blue-50 hover:text-[#1D4771] hover:border-blue-200"
                          >
                            <ShoppingCart size={14} />
                          </button>
                          <button
                            title={t("Edit")}
                            onClick={() => setEditingCustomer({ ...customer })}
                            className="w-[30px] h-[30px] rounded-lg border border-slate-200 bg-white inline-flex items-center justify-center cursor-pointer transition-all duration-150 text-slate-500 hover:bg-slate-100 hover:text-slate-700 hover:border-slate-300"
                          >
                            <Edit2 size={14} />
                          </button>
                          {isAdmin && (
                            <button
                              title={
                                hasOrders(customer)
                                  ? t("Customers with orders can't be deleted")
                                  : t("Delete")
                              }
                              disabled={hasOrders(customer)}
                              onClick={() => handleDelete(customer.id)}
                              className="w-[30px] h-[30px] rounded-lg border border-slate-200 bg-white inline-flex items-center justify-center cursor-pointer transition-all duration-150 text-slate-500 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-white disabled:hover:text-slate-500 disabled:hover:border-slate-200"
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>
                      </td>
                      {/* Chevron */}
                      <td className="px-5 py-4 text-[0.9375rem] border-b border-slate-100 align-middle pr-5">
                        <div
                          className="w-7 h-7 rounded-lg flex items-center justify-center transition-all duration-200"
                          style={{
                            background: isOpen
                              ? "rgba(29,71,113,0.08)"
                              : "transparent",
                          }}
                        >
                          {isOpen ? (
                            <ChevronUp size={16} className="text-[#1D4771]" />
                          ) : (
                            <ChevronDown size={16} className="text-slate-400" />
                          )}
                        </div>
                      </td>
                    </tr>,
                  ];

                  if (isOpen) {
                    rows.push(
                      <tr key={`${customer.id}-exp`}>
                        <td
                          colSpan={7}
                          className="p-0 bg-slate-50 border-b-2 border-slate-200"
                        >
                          <div className="px-8 pt-6 pb-7 animate-[expandRow_0.2s_ease-out]">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                              {/* Contact info */}
                              <div>
                                <p className="font-['Plus_Jakarta_Sans',sans-serif] font-bold text-xs text-[#1D4771] uppercase tracking-[0.08em] mb-4">
                                  {t("Contact Details")}
                                </p>
                                <div className="flex flex-col gap-2.5">
                                  {[
                                    { Icon: Mail, text: customer.email || t("No email") },
                                    { Icon: MapPin, text: customer.address || t("No address") },
                                    {
                                      Icon: Calendar,
                                      text: t("Member since {date}", { date: customer.joinDate }),
                                    },
                                  ].map(({ Icon, text }) => (
                                    <div
                                      key={text}
                                      className="flex items-center gap-2.5 text-slate-500 text-[0.9375rem]"
                                    >
                                      <div className="customer-contact-info-div w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0">
                                        <Icon
                                          size={15}
                                          className="text-[#54B6C3]"
                                        />
                                      </div>
                                      <span>{text}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>

                              {/* Pending orders */}
                              <div>
                                <p className="font-['Plus_Jakarta_Sans',sans-serif] font-bold text-xs text-[#1D4771] uppercase tracking-[0.08em] mb-4">
                                  {t("Pending Orders")}
                                </p>
                                {(() => {
                                  const pending = customer.orders.filter((o) =>
                                    ["new", "washing", "ready"].includes(
                                      o.status,
                                    ),
                                  );
                                  if (pending.length === 0) {
                                    return (
                                      <p className="text-slate-400 text-[0.9375rem]">
                                        {t("No pending orders")}
                                      </p>
                                    );
                                  }
                                  return (
                                    <div className="flex flex-col gap-2">
                                      {pending.map((order) => (
                                        <div
                                          key={order.id}
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            // The full order (items, payments) is in the
                                            // shared list; the summary is the fallback
                                            setSelectedOrder(
                                              orders.find(
                                                (o) => o.id === order.id,
                                              ) ?? {
                                                ...order,
                                                customer: customer.name,
                                                phone: customer.phone,
                                              },
                                            );
                                          }}
                                          className="flex items-center justify-between px-4 py-3 bg-white rounded-[10px] border border-slate-200 cursor-pointer transition-all duration-150 hover:border-[#54B6C3] hover:shadow-[0_2px_8px_rgba(84,182,195,0.15)]"
                                        >
                                          <div>
                                            <div className="flex items-center gap-2 mb-0.5">
                                              <p className="font-['Plus_Jakarta_Sans',sans-serif] font-bold text-slate-900 text-[0.9375rem]">
                                                {order.id}
                                              </p>
                                              <ExternalLink
                                                size={13}
                                                className="text-slate-400"
                                              />
                                            </div>
                                            <p className="text-[0.8rem] text-slate-400">
                                              {order.date} · {order.items} {t("items")}
                                            </p>
                                          </div>
                                          <div className="flex flex-col items-end gap-1.5">
                                            <span
                                              className={`inline-flex items-center gap-1 px-3 py-1 rounded-[100px] text-[0.6875rem] font-bold uppercase tracking-[0.05em] whitespace-nowrap ${STATUS_STYLES[order.status]}`}
                                            >
                                              {order.status}
                                            </span>
                                            <span className="font-['Plus_Jakarta_Sans',sans-serif] font-bold text-emerald-500 text-sm">
                                              {order.total} {t("Birr")}
                                            </span>
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  );
                                })()}
                              </div>
                            </div>
                          </div>
                        </td>
                      </tr>,
                    );
                  }

                  return rows;
                })
              )}
            </tbody>
          </table>
        </div>

        {/* ── Pagination ── */}
        <div className="flex justify-between items-center px-6 py-4 border-t border-slate-100 flex-wrap gap-3">
          <p className="text-sm text-slate-400">
            {t("Showing")}{" "}
            <strong className="text-slate-700">
              {Math.min((currentPage - 1) * itemsPerPage + 1, filtered.length)}
            </strong>
            –
            <strong className="text-slate-700">
              {Math.min(currentPage * itemsPerPage, filtered.length)}
            </strong>{" "}
            {t("of")} <strong className="text-slate-700">{filtered.length}</strong>
          </p>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setCurrentPage((p) => p - 1)}
              disabled={currentPage === 1}
              className="w-8 h-8 rounded-lg border border-slate-200 bg-white inline-flex items-center justify-center cursor-pointer transition-all duration-150 text-slate-500 hover:bg-slate-100 hover:text-slate-700 hover:border-slate-300 disabled:opacity-35 disabled:cursor-not-allowed"
            >
              <ChevronLeft size={16} />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                className={`w-[34px] h-[34px] rounded-lg border-none cursor-pointer font-semibold text-sm transition-all duration-150 ${
                  currentPage === page
                    ? "text-white"
                    : "bg-transparent text-slate-500 hover:bg-slate-50"
                }`}
                style={
                  currentPage === page
                    ? { background: "linear-gradient(135deg,#1D4771,#54B6C3)" }
                    : undefined
                }
              >
                {page}
              </button>
            ))}
            <button
              onClick={() => setCurrentPage((p) => p + 1)}
              disabled={currentPage === totalPages}
              className="w-8 h-8 rounded-lg border border-slate-200 bg-white inline-flex items-center justify-center cursor-pointer transition-all duration-150 text-slate-500 hover:bg-slate-100 hover:text-slate-700 hover:border-slate-300 disabled:opacity-35 disabled:cursor-not-allowed"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* ── Edit Modal ── */}
      {editingCustomer && (
        <CustomerFormModal
          title={t("Edit Customer")}
          initialData={editingCustomer}
          error={formError}
          onClose={closeForm}
          onSubmit={handleSaveEdit}
          submitLabel={t("Save Changes")}
        />
      )}

      {/* ── Add Modal ── */}
      {showAddModal && (
        <CustomerFormModal
          title={t("Add New Customer")}
          initialData={{ name: "", phone: "", email: "", address: "" }}
          error={formError}
          onClose={closeForm}
          onSubmit={handleAdd}
          submitLabel={t("Add Customer")}
          isNew
        />
      )}

      {/* ── Order Details Modal ── */}
      <ConfirmDialog
        open={deleteCustomerId !== null}
        title={t("Delete this customer?")}
        message={t("{name} will be removed from the customer list.", { name: customers.find((c) => c.id === deleteCustomerId)?.name ?? t("This customer") })}
        confirmLabel={t("Delete")}
        danger
        onConfirm={confirmDelete}
        onCancel={() => setDeleteCustomerId(null)}
      />

      <OrderDetailsModal
        isOpen={!!selectedOrder}
        onClose={() => setSelectedOrder(null)}
        order={selectedOrder}
        onStatusChange={onStatusChange}
        onPickup={(order) => {
          setSelectedOrder(null);
          onPickupOrder?.(order);
        }}
      />
    </div>
  );
}

function CustomerFormModal({
  title,
  initialData,
  error,
  onClose,
  onSubmit,
  submitLabel,
  isNew,
}) {
  const [form, setForm] = useState({ ...initialData });
  const fields = [
    {
      label: t("Full Name"),
      key: "name",
      type: "text",
      placeholder: t("Full name"),
      required: true,
    },
    {
      label: t("Phone Number"),
      key: "phone",
      type: "tel",
      placeholder: "+251 XXX XXX XXX",
      required: true,
    },
    {
      label: t("Email"),
      key: "email",
      type: "email",
      placeholder: "email@example.com",
      required: false,
    },
    {
      label: t("Address"),
      key: "address",
      type: "text",
      placeholder: t("Address"),
      required: false,
    },
  ];

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 bg-black/40 flex items-center justify-center z-[1000] p-4 backdrop-blur-[4px]"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-[22px] w-full max-w-[500px] overflow-hidden animate-[customer-modalIn_0.25s_ease-out]"
      >
        {/* Header */}
        <div className="px-7 pt-[1.625rem] pb-5 border-b border-slate-100 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="customer-add-customer w-[38px] h-[38px] rounded-[10px] flex items-center justify-center">
              <UserPlus size={18} color="white" />
            </div>
            <h2 className="font-['Plus_Jakarta_Sans',sans-serif] font-bold text-xl text-slate-900">
              {title}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-[30px] h-[30px] rounded-lg border border-slate-200 bg-white inline-flex items-center justify-center cursor-pointer transition-all duration-150 text-slate-500 hover:bg-slate-100 hover:text-slate-700 hover:border-slate-300"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="px-7 pt-[1.625rem] pb-[1.625rem] flex flex-col gap-4">
          {fields.map(({ label, key, type, placeholder, required }) => (
            <div key={key}>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                {label} {required && <span className="text-rose-500">*</span>}
              </label>
              <input
                type={type}
                placeholder={placeholder}
                value={form[key] || ""}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                className="w-full py-3 px-4 border-2 border-slate-200 rounded-[10px] text-[0.9375rem] font-['Inter',sans-serif] transition-all duration-200 focus:outline-none focus:border-[#54B6C3] focus:shadow-[0_0_0_3px_rgba(84,182,195,0.12)]"
              />
            </div>
          ))}

          {error && (
            <p className="rounded-[10px] border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-700">
              {error}
            </p>
          )}
        </div>

        {/* Footer */}
        <div className="px-7 py-[1.125rem] border-t border-slate-100 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-[1.375rem] py-3 rounded-[11px] font-semibold text-[0.9375rem] cursor-pointer inline-flex items-center gap-2 transition-all duration-200 bg-white text-slate-500 border-2 border-slate-200 hover:bg-slate-50"
          >
            {t("Cancel")}
          </button>
          <button
            disabled={!form.name || !form.phone}
            onClick={() => onSubmit(form)}
            className="customer-add-customer px-[1.375rem] py-3 rounded-[11px] font-semibold text-[0.9375rem] cursor-pointer border-none inline-flex items-center gap-2 transition-all duration-200 text-white hover:-translate-y-px hover:shadow-[0_6px_16px_rgba(29,71,113,0.28)] disabled:opacity-50 disabled:cursor-not-allowed disabled:translate-y-0 disabled:shadow-none"
          >
            {isNew && <UserPlus size={16} />}
            {submitLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
