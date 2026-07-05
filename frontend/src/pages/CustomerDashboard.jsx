import React, { useState, useEffect } from 'react';
import { useAuth, api } from '../context/AuthContext';
import { 
  Calendar, 
  Users, 
  Clock, 
  LogOut, 
  Plus, 
  AlertTriangle, 
  CheckCircle, 
  UtensilsCrossed, 
  Trash2,
  X
} from 'lucide-react';

const CustomerDashboard = () => {
  const { user, logout } = useAuth();
  
  // Reservations list
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('12:00 - 14:00');
  const [guests, setGuests] = useState('2');

  // Notifications
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Cancellation Modal details
  const [cancelModalId, setCancelModalId] = useState(null);
  const [isCancelling, setIsCancelling] = useState(false);

  // Fetch reservations on mount
  const fetchReservations = async () => {
    try {
      const response = await api.get('/reservations/my');
      setReservations(response.data);
    } catch (err) {
      console.error('Error fetching reservations', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReservations();
  }, []);

  const handleBookTable = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');
    setIsSubmitting(true);

    const guestCount = parseInt(guests, 10);
    if (!date || !timeSlot || isNaN(guestCount) || guestCount <= 0) {
      setFormError('Please fill in all fields correctly.');
      setIsSubmitting(false);
      return;
    }

    try {
      const response = await api.post('/reservations', {
        date,
        timeSlot,
        guests: guestCount
      });
      
      const newReservation = response.data.reservation;
      setFormSuccess(`Reservation confirmed! You have been allocated ${newReservation.table?.number || 'a table'}.`);
      
      // Reset form
      setDate('');
      setGuests('2');
      setTimeSlot('12:00 - 14:00');
      
      // Refresh list
      fetchReservations();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to book reservation. No tables are available for the selected slot and size.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancelClick = (id) => {
    setCancelModalId(id);
  };

  const handleConfirmCancel = async () => {
    if (!cancelModalId) return;
    setIsCancelling(true);
    try {
      await api.put(`/reservations/my/${cancelModalId}/cancel`);
      setReservations(prev => 
        prev.map(res => res._id === cancelModalId ? { ...res, status: 'cancelled' } : res)
      );
      setCancelModalId(null);
    } catch (err) {
      alert(err.response?.data?.message || 'Error cancelling reservation');
    } finally {
      setIsCancelling(false);
    }
  };

  // Get current date string for input 'min' attribute to prevent booking in the past
  const getMinDateStr = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Luxury Navbar */}
      <nav className="glass-panel" style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '20px 40px',
        margin: '20px',
        borderRadius: '12px',
        borderBottom: '1px solid var(--border-gold)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontFamily: 'var(--font-serif)', fontSize: '1.4rem', color: 'var(--gold-primary)', fontWeight: 'bold' }}>
            Gourmet Reserve
          </span>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <span style={{ fontSize: '0.95rem', color: 'var(--text-muted)' }}>
            Welcome, <strong style={{ color: 'var(--text-white)' }}>{user?.username}</strong>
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

      {/* Main Content Dashboard layout */}
      <div style={{
        flex: 1,
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
        gap: '30px',
        padding: '0 20px 40px 20px',
        maxWidth: '1200px',
        width: '100%',
        margin: '0 auto'
      }}>
        
        {/* Left Side: Create Booking */}
        <div>
          <div className="glass-panel animate-fade" style={{ padding: '30px', border: '1px solid var(--border-glass)' }}>
            <h2 className="gold-title" style={{ fontSize: '1.6rem', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Plus size={22} style={{ color: 'var(--gold-primary)' }} />
              Book A Table
            </h2>

            {formError && (
              <div className="alert-box alert-error">
                <AlertTriangle size={18} />
                <span>{formError}</span>
              </div>
            )}

            {formSuccess && (
              <div className="alert-box alert-success">
                <CheckCircle size={18} />
                <span>{formSuccess}</span>
              </div>
            )}

            <form onSubmit={handleBookTable}>
              <div className="form-group">
                <label className="form-label">Dining Date</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type="date"
                    className="form-input"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    min={getMinDateStr()}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Available Seating Window</label>
                <select
                  className="form-select"
                  value={timeSlot}
                  onChange={(e) => setTimeSlot(e.target.value)}
                  required
                >
                  <option value="12:00 - 14:00">Lunch (12:00 PM - 2:00 PM)</option>
                  <option value="14:00 - 16:00">Late Lunch (2:00 PM - 4:00 PM)</option>
                  <option value="18:00 - 20:00">Dinner (6:00 PM - 8:00 PM)</option>
                  <option value="20:00 - 22:00">Late Dinner (8:00 PM - 10:00 PM)</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Number of Guests</label>
                <input
                  type="number"
                  className="form-input"
                  min="1"
                  max="12"
                  value={guests}
                  onChange={(e) => setGuests(e.target.value)}
                  required
                />
              </div>

              <button
                type="submit"
                className="btn-primary"
                style={{ width: '100%', marginTop: '10px' }}
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Securing reservation...' : 'Reserve Table'}
              </button>
            </form>
          </div>
        </div>

        {/* Right Side: Existing Reservations */}
        <div>
          <div className="glass-panel animate-fade" style={{ padding: '30px', border: '1px solid var(--border-glass)', height: '100%', display: 'flex', flexDirection: 'column' }}>
            <h2 className="gold-title" style={{ fontSize: '1.6rem', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Calendar size={22} style={{ color: 'var(--gold-primary)' }} />
              Your Reservations
            </h2>

            {loading ? (
              <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <p style={{ color: 'var(--text-muted)' }}>Retrieving bookings...</p>
              </div>
            ) : reservations.length === 0 ? (
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>
                <UtensilsCrossed size={48} style={{ color: 'var(--border-gold)', marginBottom: '15px' }} />
                <h3 style={{ fontFamily: 'var(--font-primary)', fontSize: '1.1rem', color: 'var(--text-white)', marginBottom: '5px' }}>
                  No active reservations yet
                </h3>
                <p style={{ fontSize: '0.9rem' }}>Use the form to secure your table at Gourmet Reserve.</p>
              </div>
            ) : (
              <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '15px', maxHeight: '480px' }}>
                {reservations.map((res) => (
                  <div 
                    key={res._id} 
                    className="glass-panel" 
                    style={{ 
                      padding: '20px', 
                      background: 'rgba(0, 0, 0, 0.25)', 
                      border: '1px solid var(--border-glass)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-white)', fontWeight: 600, fontSize: '1rem', marginBottom: '6px' }}>
                        <Calendar size={16} style={{ color: 'var(--gold-primary)' }} />
                        {res.date}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '20px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Clock size={14} />
                          {res.timeSlot}
                        </span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Users size={14} />
                          {res.guests} {res.guests === 1 ? 'Guest' : 'Guests'}
                        </span>
                      </div>
                      <div style={{ marginTop: '10px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                        Seating: <strong style={{ color: 'var(--gold-primary)' }}>{res.table?.number || 'TBD'}</strong> (fits {res.table?.capacity || '-'})
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '10px' }}>
                      <span className={`badge ${res.status === 'confirmed' ? 'badge-confirmed' : 'badge-cancelled'}`}>
                        {res.status}
                      </span>
                      {res.status === 'confirmed' && (
                        <button
                          onClick={() => handleCancelClick(res._id)}
                          className="btn-danger"
                          style={{ padding: '6px 12px', fontSize: '0.75rem', gap: '4px' }}
                        >
                          <Trash2 size={12} />
                          <span>Cancel</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Confirmation Modal */}
      {cancelModalId && (
        <div className="modal-overlay">
          <div className="modal-content">
            <button 
              className="btn-secondary" 
              onClick={() => setCancelModalId(null)}
              style={{ position: 'absolute', top: '15px', right: '15px', padding: '5px', borderRadius: '50%' }}
            >
              <X size={16} />
            </button>
            <h3 className="gold-title" style={{ fontSize: '1.4rem', marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <AlertTriangle style={{ color: 'var(--danger)' }} />
              Cancel Reservation?
            </h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: '25px', fontSize: '0.95rem' }}>
              Are you sure you want to cancel this booking? This will immediately free up the table capacity for other diners and cannot be undone.
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
              <button 
                className="btn-secondary" 
                onClick={() => setCancelModalId(null)}
                disabled={isCancelling}
              >
                Go Back
              </button>
              <button 
                className="btn-primary" 
                onClick={handleConfirmCancel}
                style={{ background: 'var(--danger)', color: '#fff', boxShadow: 'none' }}
                disabled={isCancelling}
              >
                {isCancelling ? 'Cancelling...' : 'Confirm Cancellation'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerDashboard;
