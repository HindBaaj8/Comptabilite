import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { fetchPassifs, createPassif, removePassif } from '../features/Passifsslice';
import { createTransaction, fetchTransactions } from '../features/Actifsslice';
import { formatCurrency, formatDate } from '../features/Helpers';
import {
  Plus, Trash2, DollarSign, AlertCircle, Truck,
  CreditCard, Receipt, BarChart3, Wallet, Building2, X
} from 'lucide-react';

const Passifsmanager = () => {
  const dispatch = useDispatch();

  const { fournisseurs, dettes, tvaAPayer, items } = useSelector(
    state => state.passifs || {
      fournisseurs: 45000,
      dettes: 30000,
      tvaAPayer: 8000,
      items: []
    }
  );

  const { caisse, banque } = useSelector(
    state => state.actifs || { caisse: 0, banque: 0 }
  );

  const [formData, setFormData] = useState({
    type: 'fournisseurs',
    montant: '',
    description: '',
    date: new Date().toISOString().split('T')[0]
  });

  const [toast, setToast] = useState({ show: false, message: '', type: '' });
  const [notificationModal, setNotificationModal] = useState({ show: false, message: '', type: '' });
  const [showPayModal, setShowPayModal] = useState(false);
  const [payItem, setPayItem] = useState(null);
  const [payMontant, setPayMontant] = useState('');
  const [payCompte, setPayCompte] = useState('caisse');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const showToast = (message, type) => {
    setNotificationModal({ show: true, message, type });
    setTimeout(() => setNotificationModal({ show: false, message: '', type: '' }), 3000);
  };

  const openPayModal = (item) => {
    setPayItem(item);
    setPayMontant('');
    setPayCompte('caisse');
    setShowPayModal(true);
  };

  const closePayModal = () => {
    setShowPayModal(false);
    setPayItem(null);
    setPayMontant('');
  };

  const openDeleteModal = (id) => {
    setDeleteId(id);
    setShowDeleteModal(true);
  };

  const closeDeleteModal = () => {
    setShowDeleteModal(false);
    setDeleteId(null);
  };

  const handlePaySubmit = async () => {
    if (!payItem) return;
    
    const paiement = parseFloat(payMontant);
    if (!payMontant || paiement <= 0) {
      showToast('Veuillez entrer un montant valide', 'error');
      return;
    }

    if (paiement > payItem.montant) {
      showToast('Le montant dépasse le total dû', 'error');
      return;
    }

    if (payCompte === 'caisse' && paiement > caisse) {
      showToast('Solde caisse insuffisant', 'error');
      return;
    } else if (payCompte === 'banque' && paiement > banque) {
      showToast('Solde banque insuffisant', 'error');
      return;
    }

    await dispatch(createTransaction({
      type: 'sortie',
      montant: paiement,
      compte: payCompte,
      description: `Paiement ${payItem.type} : ${payItem.description}`,
      date: new Date().toISOString().split('T')[0],
    }));

    await dispatch(fetchTransactions());
    showToast(`Paiement effectué (${formatCurrency(paiement)})`, 'success');
    closePayModal();
  };

  const handleConfirmDelete = async () => {
    if (deleteId) {
      await dispatch(removePassif(deleteId));
      showToast('Passif supprimé', 'success');
    }
    closeDeleteModal();
  };

  /* ================= SUBMIT ================= */
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.montant || !formData.description) {
      showToast('Veuillez remplir tous les champs', 'error');
      return;
    }

    await dispatch(createPassif({
      type: formData.type,
      montant: formData.montant,
      description: formData.description,
      date: formData.date,
    }));
    showToast('Passif ajouté avec succès', 'success');

    setFormData({
      type: 'fournisseurs',
      montant: '',
      description: '',
      date: new Date().toISOString().split('T')[0]
    });
  };

  const totalPassifs = fournisseurs + dettes + tvaAPayer;
  useEffect(() => {
    dispatch(fetchPassifs());
}, [dispatch]);
  return (
    <div>
      {/* ================= NOTIFICATION MODAL ================= */}
      {notificationModal.show && (
        <div className="modal-overlay" onClick={() => setNotificationModal({ show: false, message: '', type: '' })}>
          <div className="modal-content notification-modal" onClick={e => e.stopPropagation()}>
            <div className={`notification-content ${notificationModal.type}`}>
              <p>{notificationModal.message}</p>
              <button className="btn btn-primary" onClick={() => setNotificationModal({ show: false, message: '', type: '' })}>
                OK
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= KPI ================= */}
      <div className="kpi-grid">
        <div className="kpi-card warning">
          <Truck />
          <div>
            <div className="kpi-label"><span style={{ fontSize: '20px'}}>Fournisseurs</span></div>
            <div className="kpi-value">{formatCurrency(fournisseurs)}</div>
          </div>
        </div>

        <div className="kpi-card warning">
          <CreditCard />
          <div>
            <div className="kpi-label"><span style={{ fontSize: '20px'}}>dettes</span></div>
            <div className="kpi-value">{formatCurrency(dettes)}</div>
          </div>
        </div>

        <div className="kpi-card warning">
          <Receipt />
          <div>
            <div className="kpi-label"><span style={{ fontSize: '20px'}}>TVA à payer</span></div>
            <div className="kpi-value">{formatCurrency(tvaAPayer)}</div>
          </div>
        </div>

        <div className="kpi-card danger">
          <BarChart3 />
          <div>
            <div className="kpi-label"><span style={{ fontSize: '20px'}}>total Passifs</span></div>
            <div className="kpi-value">{formatCurrency(totalPassifs)}</div>
          </div>
        </div>
      </div>

      {/* ================= AVAILABLE BALANCE ================= */}
      <div className="panel" style={{ display: 'flex', gap: '40px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Wallet />
          <strong>Caisse :</strong> {formatCurrency(caisse)}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Building2 />
          <strong>Banque :</strong> {formatCurrency(banque)}
        </div>
      </div><br></br>

      {/* ================= FORM ================= */}
      <div className="form-section">
        <h3>Nouveau passif</h3>

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label>Type</label>
              <select
                value={formData.type}
                onChange={e => setFormData({ ...formData, type: e.target.value })}
              >
                <option value="fournisseurs">Fournisseurs</option>
                <option value="dettes">Dettes</option>
                <option value="tvaAPayer">TVA à payer</option>
              </select>
            </div>

            <div className="form-group">
              <label>Montant</label>
              <input
                type="number"
                value={formData.montant}
                onChange={e => setFormData({ ...formData, montant: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label>Date</label>
              <input
                type="date"
                value={formData.date}
                onChange={e => setFormData({ ...formData, date: e.target.value })}
              />
            </div>

            <div className="form-group full">
              <label>Description</label>
              <textarea
                value={formData.description}
                onChange={e =>
                  setFormData({ ...formData, description: e.target.value })
                }
              />
            </div>
          </div>

          <button className="btn btn-primary">
            <Plus size={18} />
            Ajouter
          </button>
        </form>
      </div>

      {/* ================= TABLE ================= */}
      <div className="table-section">
        <div className="table-header">
          <h3>Liste des passifs</h3>
        </div>

        {items.length > 0 ? (
          <table className="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Type</th>
                <th>Description</th>
                <th>Montant</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {[...items].reverse().map(item => (
                <tr key={item.id}>
                  <td>{formatDate(item.date)}</td>
                  <td>
                    <span className="badge warning">{item.type}</span>
                  </td>
                  <td>{item.description}</td>
                  <td className="danger">{formatCurrency(item.montant)}</td>
                  <td>
                    <div className="action-buttons">
                      <button className="btn-success" onClick={() => openPayModal(item)}>
                        <DollarSign size={14} />
                        Payer
                      </button>
                      <button className="btn-delete" onClick={() => openDeleteModal(item.id)}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="empty-state">
            <AlertCircle size={56} />
            <h4>Aucun passif enregistré</h4>
            <p>Ajoutez votre premier passif</p>
          </div>
        )}
      </div>

      {/* ================= PAY MODAL ================= */}
      {showPayModal && payItem && (
        <div className="modal-overlay" onClick={closePayModal}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <button className="modal-close" onClick={closePayModal}>
              <X size={20} />
            </button>
            <h3>Paiement</h3>
            <p><strong>Type:</strong> {payItem.type}</p>
            <p><strong>Description:</strong> {payItem.description}</p>
            <p><strong>Montant dû:</strong> {formatCurrency(payItem.montant)}</p>
            
            <div className="form-group">
              <label>Montant à payer</label>
              <input
                type="number"
                value={payMontant}
                onChange={e => setPayMontant(e.target.value)}
                placeholder="Entrez le montant"
                max={payItem.montant}
              />
            </div>

            <div className="form-group">
              <label>Compte</label>
              <select
                value={payCompte}
                onChange={e => setPayCompte(e.target.value)}
              >
                <option value="caisse">Caisse ({formatCurrency(caisse)})</option>
                <option value="banque">Banque ({formatCurrency(banque)})</option>
              </select>
            </div>

            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={closePayModal}>
                Annuler
              </button>
              <button className="btn btn-primary" onClick={handlePaySubmit}>
                Confirmer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= DELETE MODAL ================= */}
      {showDeleteModal && (
        <div className="modal-overlay" onClick={closeDeleteModal}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <button className="modal-close" onClick={closeDeleteModal}>
              <X size={20} />
            </button>
            <h3>Confirmer la suppression</h3>
            <p>Êtes-vous sûr de vouloir supprimer ce passif ?</p>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={closeDeleteModal}>
                Annuler
              </button>
              <button className="btn btn-danger" onClick={handleConfirmDelete}>
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Passifsmanager;
