import React, { useState, useEffect } from 'react';
import { useAuth, api } from '../context/AuthContext';
import {
  Calendar,
  Users,
  Clock,
  LogOut,
  Sliders,
  TrendingUp,
  Activity,
  Plus,
  Trash2,
  Edit,
  CheckCircle,
  X,
  AlertCircle,
  AlertTriangle,
  LayoutGrid
} from 'lucide-react';

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  
  // Dashboard Tabs
  const [activeTab, setActiveTab] = useState('bookings'); // 'bookings' or 'tables'

  // Bookings list state
  const [bookings, setBookings] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(true);
  const [filterDate, setFilterDate] = useState('');

  // Tables list state
  const [tables, setTables] = useState([]);
  const [tablesLoading, setTablesLoading] = useState(true);

  // Edit reservation modal state
  const [editBooking, setEditBooking] = useState(null); // holds reservation object being edited
  const [editDate, setEditDate] = useState('');
  const [editSlot, setEditSlot] = useState('');
  const [editGuests, setEditGuests] = useState(2);
  const [editStatus, setEditStatus] = useState('confirmed');
  const [editError, setEditError] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  // Table CRUD form states
  const [newTableNumber, setNewTableNumber] = useState('');
  const [newTableCapacity, setNewTableCapacity] = useState('2');
  const [tableError, setTableError] = useState('');
  const [tableSuccess, setTableSuccess] = useState('');

  // Fetch Bookings
  const fetchBookings = async (dateParam = '') => {
    setBookingsLoading(true);
    try {
      const url = dateParam ? `/reservations?date=${dateParam}` : '/reservations';
      const response = await api.get(url);
      setBookings(response.data);
    } catch (err) {
      console.error('Error fetching bookings', err);
    } finally {
      setBookingsLoading(false);
    }
  };

  // Fetch Tables
  const fetchTables = async () => {
    setTablesLoading(true);
    try {
      const response = await api.get('/tables');
      setTables(response.data);
    } catch (err) {
      console.error('Error fetching tables', err);
    } finally {
      setTablesLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
    fetchTables();
  }, []);

  // Filter apply/clear helpers
  const handleDateFilterChange = (e) => {
    const selectedDate = e.target.value;
    setFilterDate(selectedDate);
    fetchBookings(selectedDate);
  };

  const handleClearFilter = () => {
    setFilterDate('');
    fetchBookings('');
  };

  // Edit booking modal trigger
  const handleOpenEditModal = (booking) => {
    setEditBooking(booking);
    setEditDate(booking.date);
    setEditSlot(booking.timeSlot);
    setEditGuests(booking.guests);
    setEditStatus(booking.status);
    setEditError('');
  };

  // Submit edit booking API
  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editBooking) return;
    setEditError('');
    setIsUpdating(true);

    try {
      await api.put(`/reservations/${editBooking._id}`, {
        date: editDate,
        timeSlot: editSlot,
        guests: parseInt(editGuests, 10),
        status: editStatus
      });
      // Close modal and refresh list
      setEditBooking(null);
      fetchBookings(filterDate);
    } catch (err) {
      setEditError(err.response?.data?.message || 'Error updating reservation');
    } finally {
      setIsUpdating(false);
    }
  };

  // Cancel booking admin shortcut
  const handleCancelBooking = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    try {
      await api.put(`/reservations/${id}/cancel`);
      fetchBookings(filterDate);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to cancel reservation');
    }
  };

  // Add Table Form handler
  const handleAddTable = async (e) => {
    e.preventDefault();
    setTableError('');
    setTableSuccess('');

    const capacityNum = parseInt(newTableCapacity, 10);
    if (!newTableNumber.trim() || isNaN(capacityNum) || capacityNum <= 0) {
      setTableError('Please specify a valid table name/number and capacity.');
      return;
    }

    try {
      await api.post('/tables', {
        number: newTableNumber,
        capacity: capacityNum
      });
      setTableSuccess(`Table ${newTableNumber} created successfully.`);
      setNewTableNumber('');
      setNewTableCapacity('2');
      fetchTables();
    } catch (err) {
      setTableError(err.response?.data?.message || 'Error creating table.');
    }
  };

  // Toggle Table Active Status
  const handleToggleTableActive = async (table) => {
    try {
      await api.put(`/tables/${table._id}`, {
        isActive: !table.isActive
      });
      fetchTables();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update table status');
    }
  };

  // Delete Table
  const handleDeleteTable = async (id) => {
    if (!window.confirm('Are you sure you want to remove this table configuration?')) return;
    setTableError('');
    setTableSuccess('');

    try {
      await api.delete(`/tables/${id}`);
      setTableSuccess('Table configuration deleted successfully.');
      fetchTables();
    } catch (err) {
      setTableError(err.response?.data?.message || 'Failed to delete table. Make sure no active reservations are associated with it.');
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Admin luxury header banner */}
      <nav className="glass-panel" style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '20px 40px',
        margin: '20px',
        borderRadius: '12px',
        border: '1px solid var(--border-gold)',
        boxShadow: 'var(--shadow-neon)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div>
            <span style={{ fontFamily: 'var(--font-serif)', fontSize: '1.4rem', color: 'var(--gold-primary)', fontWeight: 'bold' }}>
              Gourmet Reserve
            </span>
            <span style={{
              display: 'block',
              fontSize: '0.7rem',
              color: 'var(--gold-light)',
              textTransform: 'uppercase',
              letterSpacing: '2px',
              marginTop: '-2px'
            }}>
              Administrative Console
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <span style={{ fontSize: '0.95rem', color: 'var(--text-muted)' }}>
            Signed in as: <strong style={{ color: 'var(--text-white)' }}>{user?.username} (Admin)</strong>
          </span>
          <button
            onClick={logout}
            className="btn-danger"
            style={{ padding: '8px 16px', display: 'flex', gap: '6px', fontSize: '0.8rem' }}
          >
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </nav>

      {/* Control Tabs */}
      <div style={{ maxWidth: '1200px', width: '100%', margin: '0 auto', padding: '0 20px' }}>
        <div className="tab-container">
          <button
            className={`tab-button ${activeTab === 'bookings' ? 'active' : ''}`}
            onClick={() => setActiveTab('bookings')}
            style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <Calendar size={18} />
            <span>Reservations Registry</span>
          </button>
          <button
            className={`tab-button ${activeTab === 'tables' ? 'active' : ''}`}
            onClick={() => setActiveTab('tables')}
            style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <LayoutGrid size={18} />
            <span>Dining Tables Config</span>
          </button>
        </div>
      </div>

      {/* Main Workspace Panels */}
      <div style={{
        flex: 1,
        maxWidth: '1200px',
        width: '100%',
        margin: '0 auto',
        padding: '0 20px 40px 20px'
      }}>
        {activeTab === 'bookings' ? (
          /* RESERVATIONS TAB VIEW */
          <div className="glass-panel animate-fade" style={{ padding: '30px' }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '20px',
              marginBottom: '25px'
            }}>
              <div>
                <h2 className="gold-title" style={{ fontSize: '1.7rem' }}>Customer Bookings</h2>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                  Oversee, adjust or cancel dining slots across all registered tables.
                </p>
              </div>

              {/* Date Filter Toolbar */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>
                  Filter Date:
                </span>
                <input
                  type="date"
                  className="form-input"
                  value={filterDate}
                  onChange={handleDateFilterChange}
                  style={{ width: '180px', padding: '8px 12px', fontSize: '0.9rem' }}
                />
                {filterDate && (
                  <button
                    onClick={handleClearFilter}
                    className="btn-secondary"
                    style={{ padding: '8px 12px', fontSize: '0.8rem' }}
                  >
                    Clear Filter
                  </button>
                )}
              </div>
            </div>

            {/* List of reservations */}
            {bookingsLoading ? (
              <div style={{ display: 'flex', justifyContent: 'center', padding: '60px 0' }}>
                <p style={{ color: 'var(--text-muted)' }}>Retrieving system bookings...</p>
              </div>
            ) : bookings.length === 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
                <Calendar size={48} style={{ color: 'var(--border-gold)', marginBottom: '15px' }} />
                <h3>No bookings found</h3>
                <p style={{ fontSize: '0.9rem' }}>
                  {filterDate ? `There are no reservations seeded for ${filterDate}.` : 'No reservations found in the database.'}
                </p>
              </div>
            ) : (
              <div className="table-container">
                <table className="luxury-table">
                  <thead>
                    <tr>
                      <th>Guest Details</th>
                      <th>Dining Date</th>
                      <th>Time Window</th>
                      <th>Covers (Guests)</th>
                      <th>Assigned Seating</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.map((booking) => (
                      <tr key={booking._id}>
                        <td>
                          <div style={{ fontWeight: 600, color: 'var(--text-white)' }}>
                            {booking.user?.username || 'Unknown Guest'}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            {booking.user?.email || 'N/A'}
                          </div>
                        </td>
                        <td style={{ fontWeight: 500 }}>{booking.date}</td>
                        <td>{booking.timeSlot}</td>
                        <td>{booking.guests}</td>
                        <td style={{ color: 'var(--gold-primary)', fontWeight: 600 }}>
                          {booking.table?.number || 'Unallocated'}
                          <span style={{ display: 'block', fontSize: '0.75rem', fontWeight: 'normal', color: 'var(--text-muted)' }}>
                            (Capacity: {booking.table?.capacity || '-'})
                          </span>
                        </td>
                        <td>
                          <span className={`badge ${booking.status === 'confirmed' ? 'badge-confirmed' : 'badge-cancelled'}`}>
                            {booking.status}
                          </span>
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: '8px' }}>
                            <button
                              onClick={() => handleOpenEditModal(booking)}
                              className="btn-secondary"
                              style={{ padding: '6px 12px', fontSize: '0.75rem', gap: '4px' }}
                              title="Modify details"
                            >
                              <Edit size={12} />
                              <span>Edit</span>
                            </button>
                            {booking.status === 'confirmed' && (
                              <button
                                onClick={() => handleCancelBooking(booking._id)}
                                className="btn-danger"
                                style={{ padding: '6px 12px', fontSize: '0.75rem', gap: '4px' }}
                                title="Cancel booking"
                              >
                                <X size={12} />
                                <span>Cancel</span>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ) : (
          /* TABLES MANAGEMENT TAB VIEW */
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
            gap: '30px'
          }}>
            {/* Create Table Side */}
            <div>
              <div className="glass-panel animate-fade" style={{ padding: '30px' }}>
                <h2 className="gold-title" style={{ fontSize: '1.6rem', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Plus size={22} style={{ color: 'var(--gold-primary)' }} />
                  Create Dining Table
                </h2>

                {tableError && (
                  <div className="alert-box alert-error">
                    <AlertCircle size={18} />
                    <span>{tableError}</span>
                  </div>
                )}

                {tableSuccess && (
                  <div className="alert-box alert-success">
                    <CheckCircle size={18} />
                    <span>{tableSuccess}</span>
                  </div>
                )}

                <form onSubmit={handleAddTable}>
                  <div className="form-group">
                    <label className="form-label">Table Label / ID</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. Table 7, Booth A"
                      value={newTableNumber}
                      onChange={(e) => setNewTableNumber(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Maximum Seating Capacity</label>
                    <input
                      type="number"
                      className="form-input"
                      min="1"
                      max="20"
                      value={newTableCapacity}
                      onChange={(e) => setNewTableCapacity(e.target.value)}
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    className="btn-primary"
                    style={{ width: '100%', marginTop: '10px' }}
                  >
                    Add to floorplan
                  </button>
                </form>
              </div>
            </div>

            {/* List Tables Side */}
            <div>
              <div className="glass-panel animate-fade" style={{ padding: '30px', height: '100%', display: 'flex', flexDirection: 'column' }}>
                <h2 className="gold-title" style={{ fontSize: '1.6rem', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <LayoutGrid size={22} style={{ color: 'var(--gold-primary)' }} />
                  Floor Plan Tables
                </h2>

                {tablesLoading ? (
                  <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <p style={{ color: 'var(--text-muted)' }}>Retrieving floorplan tables...</p>
                  </div>
                ) : tables.length === 0 ? (
                  <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                    <p>No tables configured yet.</p>
                  </div>
                ) : (
                  <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '15px', maxHeight: '480px' }}>
                    {tables.map((table) => (
                      <div
                        key={table._id}
                        className="glass-panel"
                        style={{
                          padding: '16px 20px',
                          background: 'rgba(0, 0, 0, 0.25)',
                          border: '1px solid var(--border-glass)',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center'
                        }}
                      >
                        <div>
                          <div style={{ fontWeight: 600, color: 'var(--text-white)', fontSize: '1.05rem' }}>
                            {table.number}
                          </div>
                          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', gap: '6px', alignItems: 'center', marginTop: '4px' }}>
                            <Users size={14} />
                            <span>Accommodates: {table.capacity} guests</span>
                          </div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <button
                            onClick={() => handleToggleTableActive(table)}
                            className="btn-secondary"
                            style={{
                              padding: '6px 12px',
                              fontSize: '0.75rem',
                              color: table.isActive ? 'var(--success)' : 'var(--text-muted)',
                              borderColor: table.isActive ? 'rgba(0, 230, 118, 0.3)' : 'var(--border-glass)',
                              background: table.isActive ? 'rgba(0, 230, 118, 0.05)' : 'transparent'
                            }}
                          >
                            {table.isActive ? 'Active' : 'Inactive'}
                          </button>

                          <button
                            onClick={() => handleDeleteTable(table._id)}
                            className="btn-danger"
                            style={{ padding: '6px', minWidth: 'auto' }}
                            title="Delete configuration"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Edit Booking Modal */}
      {editBooking && (
        <div className="modal-overlay">
          <div className="modal-content">
            <button
              className="btn-secondary"
              onClick={() => setEditBooking(null)}
              style={{ position: 'absolute', top: '15px', right: '15px', padding: '5px', borderRadius: '50%' }}
            >
              <X size={16} />
            </button>
            
            <h3 className="gold-title" style={{ fontSize: '1.4rem', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Edit style={{ color: 'var(--gold-primary)' }} />
              Modify Reservation
            </h3>

            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '15px', background: 'rgba(0,0,0,0.2)', padding: '10px', borderRadius: '4px' }}>
              Guest: <strong style={{ color: 'var(--text-white)' }}>{editBooking.user?.username}</strong> ({editBooking.user?.email})
            </div>

            {editError && (
              <div className="alert-box alert-error" style={{ padding: '10px 14px', fontSize: '0.9rem' }}>
                <AlertTriangle size={16} />
                <span>{editError}</span>
              </div>
            )}

            <form onSubmit={handleSaveEdit}>
              <div className="form-group">
                <label className="form-label">Dining Date</label>
                <input
                  type="date"
                  className="form-input"
                  value={editDate}
                  onChange={(e) => setEditDate(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Time Slot</label>
                <select
                  className="form-select"
                  value={editSlot}
                  onChange={(e) => setEditSlot(e.target.value)}
                  required
                >
                  <option value="12:00 - 14:00">12:00 - 14:00</option>
                  <option value="14:00 - 16:00">14:00 - 16:00</option>
                  <option value="18:00 - 20:00">18:00 - 20:00</option>
                  <option value="20:00 - 22:00">20:00 - 22:00</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Covers (Guests)</label>
                <input
                  type="number"
                  className="form-input"
                  min="1"
                  value={editGuests}
                  onChange={(e) => setEditGuests(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Reservation Status</label>
                <select
                  className="form-select"
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value)}
                  required
                >
                  <option value="confirmed">Confirmed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '25px' }}>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setEditBooking(null)}
                  disabled={isUpdating}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                  disabled={isUpdating}
                >
                  {isUpdating ? 'Reallocating...' : 'Apply Modifications'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
