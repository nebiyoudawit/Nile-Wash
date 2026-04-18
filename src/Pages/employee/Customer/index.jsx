import { useState } from "react";
import {
  Search, Edit2, ShoppingCart, Mail,
  MapPin, Calendar, Package,
  ChevronLeft, ChevronRight, X, Trash2, UserPlus,
  ChevronDown, ChevronUp, AlertCircle, ExternalLink
} from "lucide-react";
import { OrderDetailsModal } from "../../../components/OrderDetailsModal";

const MOCK_CUSTOMERS = [
  { id: "C001", name: "Abebe Kebede",    phone: "+251 911 234 567", email: "abebe@email.com",  address: "Bole, Addis Ababa",       totalOrders: 12, totalSpent: 3450, amountOwed: 180,  joinDate: "Jan 15, 2024", orders: [{ id: "LS-001", items: 8, total: 320, date: "Feb 15, 2026", status: "delivered" }, { id: "LS-007", items: 5, total: 180, date: "Feb 10, 2026", status: "ready" }] },
  { id: "C002", name: "Tigist Alemayehu", phone: "+251 922 345 678", email: "tigist@email.com", address: "Piazza, Addis Ababa",      totalOrders: 8,  totalSpent: 2100, amountOwed: 240,  joinDate: "Feb 1, 2024",  orders: [{ id: "LS-003", items: 6, total: 240, date: "Feb 12, 2026", status: "washing" }] },
  { id: "C003", name: "Dawit Haile",      phone: "+251 933 456 789", email: "dawit@email.com",  address: "Kazanchis, Addis Ababa",   totalOrders: 15, totalSpent: 4200, amountOwed: 0,    joinDate: "Dec 10, 2023", orders: [{ id: "LS-004", items: 10, total: 420, date: "Feb 16, 2026", status: "new" }] },
  { id: "C004", name: "Sara Mulugeta",    phone: "+251 944 567 890", email: "sara@email.com",   address: "CMC, Addis Ababa",         totalOrders: 5,  totalSpent: 1200, amountOwed: 0,    joinDate: "Mar 5, 2024",  orders: [] },
  { id: "C005", name: "Yonas Tesfaye",    phone: "+251 955 678 901", email: "yonas@email.com",  address: "Megenagna, Addis Ababa",   totalOrders: 20, totalSpent: 6800, amountOwed: 560,  joinDate: "Sep 20, 2023", orders: [{ id: "LS-009", items: 12, total: 560, date: "Feb 17, 2026", status: "new" }] },
  { id: "C006", name: "Hana Girma",       phone: "+251 966 789 012", email: "hana@email.com",   address: "Sarbet, Addis Ababa",      totalOrders: 3,  totalSpent: 680,  amountOwed: 0,    joinDate: "Jan 8, 2025",  orders: [] },
  { id: "C007", name: "Biruk Tadesse",    phone: "+251 977 890 123", email: "biruk@email.com",  address: "Lideta, Addis Ababa",      totalOrders: 9,  totalSpent: 2750, amountOwed: 150,  joinDate: "Jul 14, 2024", orders: [{ id: "LS-011", items: 7, total: 290, date: "Feb 13, 2026", status: "ready" }] },
  { id: "C008", name: "Meron Bekele",     phone: "+251 988 901 234", email: "meron@email.com",  address: "Gerji, Addis Ababa",       totalOrders: 6,  totalSpent: 1550, amountOwed: 0,    joinDate: "Apr 22, 2024", orders: [] },
  { id: "C009", name: "Kedir Hussain",    phone: "+251 999 012 345", email: "kedir@email.com",  address: "Mexico, Addis Ababa",      totalOrders: 11, totalSpent: 3100, amountOwed: 150,  joinDate: "Nov 3, 2023",  orders: [{ id: "LS-014", items: 4, total: 160, date: "Feb 14, 2026", status: "washing" }] },
  { id: "C010", name: "Liya Solomon",     phone: "+251 900 123 456", email: "liya@email.com",   address: "Ayat, Addis Ababa",        totalOrders: 4,  totalSpent: 920,  amountOwed: 0,    joinDate: "Jun 18, 2024", orders: [] },
];

export function Customer({ customers: propCustomers, onOpenNewOrder }) {
  const [customers, setCustomers] = useState(propCustomers || MOCK_CUSTOMERS);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [expandedRow, setExpandedRow] = useState(null);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const itemsPerPage = 5;

  const filtered = customers.filter(c =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.phone.includes(searchQuery) ||
    c.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const paginated = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const toggleRow = (id) => setExpandedRow(expandedRow === id ? null : id);

  const handleDelete = (id) => {
    if (confirm("Delete this customer?")) {
      setCustomers(customers.filter(c => c.id !== id));
      if (expandedRow === id) setExpandedRow(null);
    }
  };

  const handleSaveEdit = (updated) => {
    setCustomers(customers.map(c => c.id === updated.id ? updated : c));
    setEditingCustomer(null);
  };

  const statusStyle = (status) => ({
    new:       { bg: "#dbeafe", color: "#1e40af" },
    washing:   { bg: "#fef3c7", color: "#92400e" },
    ready:     { bg: "#d1fae5", color: "#065f46" },
    delivered: { bg: "#f1f5f9", color: "#475569" },
    canceled:  { bg: "#fee2e2", color: "#991b1b" },
  })[status] || { bg: "#f1f5f9", color: "#475569" };

  return (
    <div style={{ fontFamily: "'Inter',sans-serif", animation: "fadeIn 0.5s ease-out" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Inter:wght@400;500;600&display=swap');

        @keyframes fadeIn    { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }
        @keyframes expandRow { from { opacity:0; transform:translateY(-4px); } to { opacity:1; transform:translateY(0); } }
        @keyframes modalIn   { from { opacity:0; transform:scale(0.96) translateY(8px); } to { opacity:1; transform:scale(1) translateY(0); } }

        .ct { width:100%; border-collapse:collapse; }

        .ct thead tr { background:#f8fafc; }
        .ct th {
          padding:0.875rem 1.25rem;
          text-align:left;
          font-size:0.6875rem;
          font-weight:700;
          color:#94a3b8;
          text-transform:uppercase;
          letter-spacing:0.07em;
          border-bottom:1px solid #e2e8f0;
          white-space:nowrap;
        }
        .ct td {
          padding:1rem 1.25rem;
          font-size:0.9375rem;
          border-bottom:1px solid #f1f5f9;
          vertical-align:middle;
        }

        .ct tbody tr.main-row {
          cursor:pointer;
          transition:background 0.15s;
        }
        .ct tbody tr.main-row:hover { background:#f8fafc; }
        .ct tbody tr.main-row.open  { background:#f0f9ff; }

        .ct tbody tr.exp-row td    { padding:0; background:#f8fafc; border-bottom:2px solid #e2e8f0; }
        .exp-inner                 { animation:expandRow 0.2s ease-out; }

        .avatar {
          width:40px; height:40px; border-radius:12px;
          background:linear-gradient(135deg,#1D4771,#54B6C3);
          color:white; font-family:'Plus Jakarta Sans',sans-serif;
          font-weight:700; font-size:0.9rem;
          display:flex; align-items:center; justify-content:center; flex-shrink:0;
          box-shadow:0 4px 10px rgba(29,71,113,0.25);
        }

        .badge {
          display:inline-flex; align-items:center; gap:0.25rem;
          padding:0.3rem 0.75rem; border-radius:100px;
          font-size:0.6875rem; font-weight:700;
          text-transform:uppercase; letter-spacing:0.05em; white-space:nowrap;
        }

        .ibt {
          width:30px; height:30px; border-radius:8px;
          border:1px solid #e2e8f0; background:white;
          display:inline-flex; align-items:center; justify-content:center;
          cursor:pointer; transition:all 0.15s; color:#64748b;
        }
        .ibt:hover           { background:#f1f5f9; color:#334155; border-color:#cbd5e1; }
        .ibt.del:hover       { background:#fef2f2; color:#dc2626; border-color:#fecaca; }
        .ibt.cart:hover      { background:#eff6ff; color:#1D4771; border-color:#bfdbfe; }
        .ibt:disabled        { opacity:.35; cursor:not-allowed; }

        .fi {
          width:100%; padding:0.75rem 1rem;
          border:2px solid #e2e8f0; border-radius:10px;
          font-size:0.9375rem; font-family:'Inter',sans-serif;
          transition:all 0.2s;
        }
        .fi:focus { outline:none; border-color:#54B6C3; box-shadow:0 0 0 3px rgba(84,182,195,0.12); }

        .btn {
          padding:0.7rem 1.375rem; border-radius:11px;
          font-weight:600; font-size:0.9375rem;
          cursor:pointer; border:none;
          display:inline-flex; align-items:center; gap:0.5rem;
          transition:all 0.2s;
        }
        .btn-p  { background:linear-gradient(135deg,#1D4771,#54B6C3); color:white; }
        .btn-p:hover  { transform:translateY(-1px); box-shadow:0 6px 16px rgba(29,71,113,0.28); }
        .btn-p:disabled { opacity:.5; cursor:not-allowed; transform:none; box-shadow:none; }
        .btn-s  { background:white; color:#64748b; border:2px solid #e2e8f0; }
        .btn-s:hover  { background:#f8fafc; }

        .mo { position:fixed; inset:0; background:rgba(0,0,0,0.4); display:flex; align-items:center; justify-content:center; z-index:1000; padding:1rem; backdrop-filter:blur(4px); }
        .mb { background:white; border-radius:22px; width:100%; max-width:500px; animation:modalIn 0.25s ease-out; overflow:hidden; }

        .si {
          width:32px; height:32px; border-radius:8px;
          background:rgba(84,182,195,0.12);
          display:flex; align-items:center; justify-content:center; flex-shrink:0;
        }

        .pg-num {
          width:34px; height:34px; border-radius:8px; border:none;
          cursor:pointer; font-weight:600; font-size:0.875rem; transition:all 0.15s;
        }

        .search-wrap { position:relative; max-width:420px; }
        .search-wrap svg { position:absolute; left:1rem; top:50%; transform:translateY(-50%); color:#94a3b8; pointer-events:none; }
        .search-in {
          width:100%; padding:0.75rem 1rem 0.75rem 2.75rem;
          border:2px solid #e2e8f0; border-radius:12px;
          font-size:0.9375rem; font-family:'Inter',sans-serif;
          background:white; transition:all 0.2s;
        }
        .search-in:focus { outline:none; border-color:#54B6C3; box-shadow:0 0 0 3px rgba(84,182,195,0.1); }

        .info-row { display:flex; align-items:center; gap:0.625rem; color:#64748b; font-size:0.9375rem; }
      `}</style>

      {/* ── Header ── */}
      <div style={{ marginBottom: "1.75rem" }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:"1.25rem", flexWrap:"wrap", gap:"1rem" }}>
          <div>
            <h1 style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:"2.25rem", fontWeight:800, background:"linear-gradient(135deg,#1D4771,#54B6C3)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent", backgroundClip:"text", letterSpacing:"-0.02em", marginBottom:"0.3rem" }}>
              Customers
            </h1>
            <p style={{ color:"#64748b", fontSize:"0.9375rem" }}>{customers.length} total customers</p>
          </div>
          <button className="btn btn-p" onClick={() => setShowAddModal(true)}>
            <UserPlus size={17} /> Add Customer
          </button>
        </div>
        <div className="search-wrap">
          <Search size={17} />
          <input className="search-in" placeholder="Search by name, phone, or ID…" value={searchQuery}
            onChange={e => { setSearchQuery(e.target.value); setCurrentPage(1); }} />
        </div>
      </div>

      {/* ── Table ── */}
      <div style={{ background:"white", borderRadius:"20px", border:"1px solid #e2e8f0", overflow:"hidden", boxShadow:"0 1px 3px rgba(0,0,0,0.04)" }}>
        <div style={{ overflowX:"auto" }}>
          <table className="ct">
            <thead>
              <tr>
                <th>Customer</th>
                <th style={{ minWidth: "200px" }}>Phone</th>
                <th>Total Orders</th>
                <th>Total Spent</th>
                <th>Amount Owed</th>
                <th>Actions</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign:"center", padding:"3rem 1rem", color:"#94a3b8" }}>
                    <Package size={38} style={{ margin:"0 auto 0.875rem", opacity:.35, display:"block" }} />
                    No customers found
                  </td>
                </tr>
              ) : paginated.flatMap((customer) => {
                const isOpen = expandedRow === customer.id;
                const initials = customer.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

                return [
                  /* ── Main Row ── */
                  <tr key={customer.id} className={`main-row${isOpen ? " open" : ""}`} onClick={() => toggleRow(customer.id)}>
                    <td>
                      <div style={{ display:"flex", alignItems:"center", gap:"0.875rem" }}>
                        <div className="avatar">{initials}</div>
                        <div>
                          <p style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:700, color:"#0f172a", marginBottom:"0.125rem" }}>{customer.name}</p>
                          <p style={{ fontSize:"0.8rem", color:"#94a3b8" }}>{customer.id}</p>
                        </div>
                      </div>
                    </td>
                    <td style={{ color:"#475569", whiteSpace:"nowrap", minWidth:"200px" }}>{customer.phone}</td>
                    <td style={{ verticalAlign:"middle" }}>
                      <span style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:700, color:"#1D4771", fontSize:"1.0625rem" }}>
                        {customer.totalOrders}
                      </span>
                    </td>
                    <td style={{ verticalAlign:"middle" }}>
                      <span style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:700, color:"#10b981" }}>
                        {customer.totalSpent.toLocaleString()} <span style={{ fontWeight:500, fontSize:"0.8rem", color:"#94a3b8" }}>Birr</span>
                      </span>
                    </td>
                    <td style={{ verticalAlign:"middle" }}>
                      {(() => {
                        const pendingTotal = customer.orders
                          .filter(o => ["new","washing","ready"].includes(o.status))
                          .reduce((sum, o) => sum + o.total, 0);
                        const owed = customer.amountOwed ?? customer.balance ?? 0;
                        if (owed === 0) {
                          return <span className="badge" style={{ background:"#f0fdf4", color:"#16a34a" }}>Clear</span>;
                        }
                        return (
                          <div>
                            <span className="badge" style={{ background:"#fef2f2", color:"#dc2626", display:"inline-flex", alignItems:"center", gap:"0.25rem" }}>
                              <AlertCircle size={11} />{owed} Birr
                            </span>
                            {pendingTotal > 0 && owed < pendingTotal && (
                              <p style={{ fontSize:"0.75rem", color:"#94a3b8", marginTop:"0.25rem" }}>
                                of {pendingTotal} Birr pending
                              </p>
                            )}
                          </div>
                        );
                      })()}
                    </td>
                    <td onClick={e => e.stopPropagation()}>
                      <div style={{ display:"flex", gap:"0.375rem" }}>
                        <button className="ibt cart" title="New Order" onClick={() => onOpenNewOrder && onOpenNewOrder()}>
                          <ShoppingCart size={14} />
                        </button>
                        <button className="ibt" title="Edit" onClick={() => setEditingCustomer({ ...customer })}>
                          <Edit2 size={14} />
                        </button>
                        <button className="ibt del" title="Delete" onClick={() => handleDelete(customer.id)}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                    <td style={{ paddingRight:"1.25rem" }}>
                      <div style={{ width:28, height:28, borderRadius:8, background: isOpen ? "rgba(29,71,113,0.08)" : "transparent", display:"flex", alignItems:"center", justifyContent:"center", transition:"all 0.2s" }}>
                        {isOpen
                          ? <ChevronUp size={16} style={{ color:"#1D4771" }} />
                          : <ChevronDown size={16} style={{ color:"#94a3b8" }} />
                        }
                      </div>
                    </td>
                  </tr>,

                  /* ── Expanded Row ── */
                  isOpen && (
                    <tr key={`${customer.id}-exp`} className="exp-row">
                      <td colSpan={7}>
                        <div className="exp-inner" style={{ padding:"1.5rem 2rem 1.75rem" }}>
                          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"2rem" }}>

                            {/* Contact info */}
                            <div>
                              <p style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:700, fontSize:"0.75rem", color:"#1D4771", textTransform:"uppercase", letterSpacing:"0.08em", marginBottom:"1rem" }}>
                                Contact Details
                              </p>
                              <div style={{ display:"flex", flexDirection:"column", gap:"0.625rem" }}>
                                {[
                                  { Icon: Mail,     text: customer.email },
                                  { Icon: MapPin,   text: customer.address },
                                  { Icon: Calendar, text: `Member since ${customer.joinDate}` },
                                ].map(({ Icon, text }) => (
                                  <div key={text} className="info-row">
                                    <div className="si"><Icon size={15} style={{ color:"#54B6C3" }} /></div>
                                    <span>{text}</span>
                                  </div>
                                ))}
                              </div>
                            </div>

                            {/* Pending orders only */}
                            <div>
                              <p style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:700, fontSize:"0.75rem", color:"#1D4771", textTransform:"uppercase", letterSpacing:"0.08em", marginBottom:"1rem" }}>
                                Pending Orders
                              </p>
                              {(() => {
                                const pending = customer.orders.filter(o => ["new","washing","ready"].includes(o.status));
                                return pending.length === 0 ? (
                                  <p style={{ color:"#94a3b8", fontSize:"0.9375rem" }}>No pending orders</p>
                                ) : (
                                  <div style={{ display:"flex", flexDirection:"column", gap:"0.5rem" }}>
                                    {pending.map(order => {
                                      const s = statusStyle(order.status);
                                      return (
                                        <div
                                          key={order.id}
                                          onClick={e => { e.stopPropagation(); setSelectedOrder(order); }}
                                          style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"0.75rem 1rem", background:"white", borderRadius:"10px", border:"1px solid #e2e8f0", cursor:"pointer", transition:"all 0.15s" }}
                                          onMouseEnter={e => { e.currentTarget.style.borderColor="#54B6C3"; e.currentTarget.style.boxShadow="0 2px 8px rgba(84,182,195,0.15)"; }}
                                          onMouseLeave={e => { e.currentTarget.style.borderColor="#e2e8f0"; e.currentTarget.style.boxShadow="none"; }}
                                        >
                                          <div>
                                            <div style={{ display:"flex", alignItems:"center", gap:"0.5rem", marginBottom:"0.125rem" }}>
                                              <p style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:700, color:"#0f172a", fontSize:"0.9375rem" }}>{order.id}</p>
                                              <ExternalLink size={13} style={{ color:"#94a3b8" }} />
                                            </div>
                                            <p style={{ fontSize:"0.8rem", color:"#94a3b8" }}>{order.date} · {order.items} items</p>
                                          </div>
                                          <div style={{ display:"flex", flexDirection:"column", alignItems:"flex-end", gap:"0.375rem" }}>
                                            <span className="badge" style={{ background:s.bg, color:s.color }}>{order.status}</span>
                                            <span style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:700, color:"#10b981", fontSize:"0.875rem" }}>{order.total} Birr</span>
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                );
                              })()}
                            </div>

                          </div>
                        </div>
                      </td>
                    </tr>
                  )
                ].filter(Boolean);
              })}
            </tbody>
          </table>
        </div>

        {/* ── Pagination ── */}
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"1rem 1.5rem", borderTop:"1px solid #f1f5f9", flexWrap:"wrap", gap:"0.75rem" }}>
          <p style={{ fontSize:"0.875rem", color:"#94a3b8" }}>
            Showing <strong style={{ color:"#334155" }}>{Math.min((currentPage-1)*itemsPerPage+1, filtered.length)}</strong>–<strong style={{ color:"#334155" }}>{Math.min(currentPage*itemsPerPage, filtered.length)}</strong> of <strong style={{ color:"#334155" }}>{filtered.length}</strong>
          </p>
          <div style={{ display:"flex", alignItems:"center", gap:"0.375rem" }}>
            <button onClick={() => setCurrentPage(p => p-1)} disabled={currentPage===1} className="ibt" style={{ width:32, height:32 }}>
              <ChevronLeft size={16} />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i+1).map(page => (
              <button key={page} onClick={() => setCurrentPage(page)} className="pg-num"
                style={{ background: currentPage===page ? "linear-gradient(135deg,#1D4771,#54B6C3)" : "transparent", color: currentPage===page ? "white" : "#64748b" }}>
                {page}
              </button>
            ))}
            <button onClick={() => setCurrentPage(p => p+1)} disabled={currentPage===totalPages} className="ibt" style={{ width:32, height:32 }}>
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* ── Edit Modal ── */}
      {editingCustomer && (
        <CustomerFormModal
          title="Edit Customer"
          initialData={editingCustomer}
          onClose={() => setEditingCustomer(null)}
          onSubmit={handleSaveEdit}
          submitLabel="Save Changes"
        />
      )}

      {/* ── Add Modal ── */}
      {showAddModal && (
        <CustomerFormModal
          title="Add New Customer"
          initialData={{ name:"", phone:"", email:"", address:"" }}
          onClose={() => setShowAddModal(false)}
          onSubmit={(data) => {
            setCustomers(prev => [...prev, {
              ...data,
              id: `C${String(prev.length+1).padStart(3,"0")}`,
              totalOrders: 0, totalSpent: 0, amountOwed: 0,
              joinDate: new Date().toLocaleDateString("en-US", { month:"short", day:"numeric", year:"numeric" }),
              lastOrder: "Never", orders: [],
            }]);
            setShowAddModal(false);
          }}
          submitLabel="Add Customer"
          isNew
        />
      )}

      {/* ── Order Details Modal ── */}
      <OrderDetailsModal
        isOpen={!!selectedOrder}
        onClose={() => setSelectedOrder(null)}
        order={selectedOrder}
      />
    </div>
  );
}

function CustomerFormModal({ title, initialData, onClose, onSubmit, submitLabel, isNew }) {
  const [form, setForm] = useState({ ...initialData });
  const fields = [
    { label: "Full Name",    key:"name",    type:"text",  placeholder:"Full name",         required: true },
    { label: "Phone Number", key:"phone",   type:"tel",   placeholder:"+251 XXX XXX XXX",  required: true },
    { label: "Email",        key:"email",   type:"email", placeholder:"email@example.com",  required: false },
    { label: "Address",      key:"address", type:"text",  placeholder:"Address",            required: false },
  ];

  return (
    <div className="mo" onClick={onClose}>
      <div className="mb" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div style={{ padding:"1.625rem 1.75rem 1.25rem", borderBottom:"1px solid #f1f5f9", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <div style={{ display:"flex", alignItems:"center", gap:"0.75rem" }}>
            <div style={{ width:38, height:38, borderRadius:10, background:"linear-gradient(135deg,#1D4771,#54B6C3)", display:"flex", alignItems:"center", justifyContent:"center" }}>
              <UserPlus size={18} color="white" />
            </div>
            <h2 style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:700, fontSize:"1.25rem", color:"#0f172a" }}>{title}</h2>
          </div>
          <button className="ibt" onClick={onClose}><X size={18} /></button>
        </div>

        {/* Body */}
        <div style={{ padding:"1.625rem 1.75rem", display:"flex", flexDirection:"column", gap:"1rem" }}>
          {fields.map(({ label, key, type, placeholder, required }) => (
            <div key={key}>
              <label style={{ display:"block", fontSize:"0.875rem", fontWeight:600, color:"#334155", marginBottom:"0.4rem" }}>
                {label} {required && <span style={{ color:"#ef4444" }}>*</span>}
              </label>
              <input className="fi" type={type} placeholder={placeholder} value={form[key] || ""}
                onChange={e => setForm({ ...form, [key]: e.target.value })} />
            </div>
          ))}
        </div>

        {/* Footer */}
        <div style={{ padding:"1.125rem 1.75rem", borderTop:"1px solid #f1f5f9", display:"flex", justifyContent:"flex-end", gap:"0.75rem" }}>
          <button className="btn btn-s" onClick={onClose}>Cancel</button>
          <button className="btn btn-p" disabled={!form.name || !form.phone} onClick={() => onSubmit(form)}>
            {isNew && <UserPlus size={16} />}
            {submitLabel}
          </button>
        </div>
      </div>
    </div>
  );
}