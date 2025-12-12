import React, { useState, useEffect } from 'react';
import { Search, Plus, Edit, Trash2, Users, X, Save, RotateCcw } from 'lucide-react';

const GestionEquipes = () => {
  const [equipes, setEquipes] = useState([]);
  const [techniciens, setTechniciens] = useState([]);
  const [chantiers, setChantiers] = useState([]);
  const [specialites, setSpecialites] = useState([]);
  const [filtres, setFiltres] = useState({ specialite: '', chantier: '', statut: '' });
  const [recherche, setRecherche] = useState('');
  const [modalOuverte, setModalOuverte] = useState(false);
  const [equipeSelectionnee, setEquipeSelectionnee] = useState(null);
  const [equipesAffichees, setEquipesAffichees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Charger les données initiales
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Charger les équipes
        const equipesResponse = await fetch('/api/equipes');
        if (!equipesResponse.ok) {
          throw new Error('Erreur lors du chargement des équipes');
        }
        const equipesData = await equipesResponse.json();
        setEquipes(equipesData);
        setEquipesAffichees(equipesData);

        // Charger les techniciens
        const techniciensResponse = await fetch('/api/techniciens');
        if (!techniciensResponse.ok) {
          throw new Error('Erreur lors du chargement des techniciens');
        }
        const techniciensData = await techniciensResponse.json();
        setTechniciens(techniciensData);

        // Charger les chantiers
        const chantiersResponse = await fetch('/api/chantiers');
        if (!chantiersResponse.ok) {
          throw new Error('Erreur lors du chargement des chantiers');
        }
        const chantiersData = await chantiersResponse.json();
        setChantiers(chantiersData);

        // Charger les spécialités
        const specialitesResponse = await fetch('/api/specialites');
        if (!specialitesResponse.ok) {
          // Si l'API des spécialités n'existe pas, utiliser des valeurs par défaut
          const defaultSpecialites = [
            { id: 1, nom: 'Soudure' },
            { id: 2, nom: 'Mécanique' },
            { id: 3, nom: 'Électricité' },
            { id: 4, nom: 'Plomberie' },
          ];
          setSpecialites(defaultSpecialites);
        } else {
          const specialitesData = await specialitesResponse.json();
          setSpecialites(specialitesData);
        }

      } catch (err) {
        console.error('Erreur lors du chargement des données:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Filtering and searching
  useEffect(() => {
    let equipesFiltrées = [...equipes];

    if (filtres.specialite) {
      equipesFiltrées = equipesFiltrées.filter(e => e.specialite === filtres.specialite);
    }
    if (filtres.chantier) {
      equipesFiltrées = equipesFiltrées.filter(e => e.chantier?.nom === filtres.chantier);
    }
    if (filtres.statut) {
      equipesFiltrées = equipesFiltrées.filter(e => e.statut === filtres.statut);
    }
    if (recherche) {
      equipesFiltrées = equipesFiltrées.filter(e =>
        e.nom.toLowerCase().includes(recherche.toLowerCase()) ||
        e.chefEquipe?.nom.toLowerCase().includes(recherche.toLowerCase())
      );
    }

    setEquipesAffichees(equipesFiltrées);
  }, [filtres, recherche, equipes]);

  const ouvrirModal = (equipe = null) => {
    setEquipeSelectionnee(equipe || {
      nom: '',
      specialite: '',
      chefEquipeId: '',
      chantierId: '',
      nombreMembres: 1,
      statut: 'active',
    });
    setModalOuverte(true);
  };

  const fermerModal = () => {
    setModalOuverte(false);
    setEquipeSelectionnee(null);
  };

  const sauvegarderEquipe = async () => {
    if (!equipeSelectionnee.nom || !equipeSelectionnee.specialite || !equipeSelectionnee.chefEquipeId) {
      alert('Veuillez remplir tous les champs obligatoires.');
      return;
    }

    const method = equipeSelectionnee.id ? 'PUT' : 'POST';
    const url = equipeSelectionnee.id ? `/api/equipes/${equipeSelectionnee.id}` : '/api/equipes';

    try {
      // Préparer les données à envoyer
      const dataToSend = {
        nom: equipeSelectionnee.nom,
        specialite: equipeSelectionnee.specialite,
        chefEquipeId: parseInt(equipeSelectionnee.chefEquipeId),
        chantierId: equipeSelectionnee.chantierId ? parseInt(equipeSelectionnee.chantierId) : null,
        nombreMembres: equipeSelectionnee.nombreMembres || 1,
        statut: equipeSelectionnee.statut || 'active',
      };

      console.log('Données envoyées:', dataToSend); // Pour debug

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(dataToSend),
      });

      if (!response.ok) {
        // Check if response has content and is JSON
        const contentType = response.headers.get('content-type');
        let errorMessage = `Erreur HTTP ${response.status}: ${response.statusText}`;
        
        if (contentType && contentType.includes('application/json')) {
          try {
            const errorData = await response.json();
            errorMessage = errorData.error || errorData.message || errorMessage;
          } catch (jsonError) {
            console.warn('Could not parse error response as JSON:', jsonError);
          }
        } else {
          // Try to get text response if it's not JSON
          try {
            const errorText = await response.text();
            if (errorText) {
              errorMessage = errorText;
            }
          } catch (textError) {
            console.warn('Could not read error response as text:', textError);
          }
        }
        
        alert(`Erreur: ${errorMessage}`);
        return;
      }

      const updatedEquipe = await response.json();
      if (method === 'POST') {
        setEquipes([...equipes, updatedEquipe]);
      } else {
        setEquipes(equipes.map(e => (e.id === updatedEquipe.id ? updatedEquipe : e)));
      }

      fermerModal();
    } catch (error) {
      console.error('Erreur lors de la sauvegarde de l\'équipe:', error);
      alert('Une erreur est survenue lors de la sauvegarde. Veuillez réessayer.');
    }
  };

  const supprimerEquipe = async (id) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cette équipe ?')) {
      try {
        const response = await fetch(`/api/equipes/${id}`, {
          method: 'DELETE',
        });

        if (!response.ok) {
          const contentType = response.headers.get('content-type');
          let errorMessage = `Erreur HTTP ${response.status}: ${response.statusText}`;
          
          if (contentType && contentType.includes('application/json')) {
            try {
              const errorData = await response.json();
              errorMessage = errorData.error || errorData.message || errorMessage;
            } catch (jsonError) {
              console.warn('Could not parse error response as JSON:', jsonError);
            }
          }
          
          alert(`Erreur lors de la suppression: ${errorMessage}`);
          return;
        }

        setEquipes(equipes.filter(e => e.id !== id));
      } catch (error) {
        console.error('Erreur lors de la suppression de l\'équipe:', error);
        alert('Une erreur est survenue lors de la suppression. Veuillez réessayer.');
      }
    }
  };

  const getStatutBadge = (statut) => {
    const couleurs = {
      active: 'bg-green-100 text-green-800',
      terminé: 'bg-blue-100 text-blue-800',
      inactif: 'bg-gray-100 text-gray-800',
    };
    return couleurs[statut] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-500">Chargement...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          <strong>Erreur:</strong> {error}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Gestion des Équipes</h1>
        <p className="text-gray-600">Gérez vos équipes de chantier et leurs affectations</p>
      </div>

      {/* Filters and search */}
      <div className="bg-white rounded-lg shadow-sm border p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Rechercher</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <input
                type="text"
                placeholder="Nom d'équipe, chef..."
                value={recherche}
                onChange={(e) => setRecherche(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Spécialité</label>
            <select
              value={filtres.specialite}
              onChange={(e) => setFiltres({ ...filtres, specialite: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Toutes les spécialités</option>
              {specialites.map(s => (
                <option key={s.id} value={s.nom}>{s.nom}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Chantier</label>
            <select
              value={filtres.chantier}
              onChange={(e) => setFiltres({ ...filtres, chantier: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Tous les chantiers</option>
              {chantiers.map(c => (
                <option key={c.id} value={c.nom}>{c.nom}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Statut</label>
            <select
              value={filtres.statut}
              onChange={(e) => setFiltres({ ...filtres, statut: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Tous les statuts</option>
              <option value="active">En cours</option>
              <option value="terminé">Terminé</option>
              <option value="inactif">Inactif</option>
            </select>
          </div>
        </div>

        <div className="flex justify-between items-center">
          <div className="text-sm text-gray-600">
            {equipesAffichees.length} équipe(s) trouvée(s)
          </div>
          <button
            onClick={() => ouvrirModal()}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2"
          >
            <Plus className="h-4 w-4" />
            Nouvelle équipe
          </button>
        </div>
      </div>

      {/* Teams Table */}
      <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nom de l'équipe</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Spécialité</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Chef d'équipe</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Chantier</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Membres</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Statut</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {equipesAffichees.map((equipe) => (
                <tr key={equipe.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{equipe.nom}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      {equipe.specialite}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {equipe.chefEquipe ? `${equipe.chefEquipe.prenom} ${equipe.chefEquipe.nom}` : 'Non assigné'}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {equipe.chantier?.nom || 'Non assigné'}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <Users className="h-4 w-4 text-gray-400 mr-1" />
                      <span className="text-sm text-gray-900">{equipe.nombreMembres}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatutBadge(equipe.statut)}`}>
                      {equipe.statut === 'active' ? 'En cours' : equipe.statut === 'terminé' ? 'Terminé' : 'Inactif'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => ouvrirModal(equipe)}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => supprimerEquipe(equipe.id)}
                        className="text-red-600 hover:text-red-900"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal for creating/editing */}
      {modalOuverte && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold text-gray-900">{equipeSelectionnee.id ? 'Modifier l\'équipe' : 'Créer une nouvelle équipe'}</h2>
                <button onClick={fermerModal} className="text-gray-400 hover:text-gray-600">
                  <X className="h-6 w-6" />
                </button>
              </div>
            </div>

            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Nom de l'équipe *</label>
                  <input
                    type="text"
                    value={equipeSelectionnee.nom}
                    onChange={(e) => setEquipeSelectionnee({ ...equipeSelectionnee, nom: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Ex: Équipe Soudure Alpha"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Spécialité *</label>
                  <select
                    value={equipeSelectionnee.specialite}
                    onChange={(e) => setEquipeSelectionnee({ ...equipeSelectionnee, specialite: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Sélectionner une spécialité</option>
                    {specialites.map(s => (
                      <option key={s.id} value={s.nom}>{s.nom}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Chef d'équipe *</label>
                  <select
                    value={equipeSelectionnee.chefEquipeId}
                    onChange={(e) => setEquipeSelectionnee({ ...equipeSelectionnee, chefEquipeId: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Sélectionner un chef d'équipe</option>
                    {techniciens.map(t => (
                      <option key={t.id} value={t.id}>{t.prenom} {t.nom} ({t.specialite})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Chantier d'affectation</label>
                  <select
                    value={equipeSelectionnee.chantierId}
                    onChange={(e) => setEquipeSelectionnee({ ...equipeSelectionnee, chantierId: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Sélectionner un chantier</option>
                    {chantiers.map(c => (
                      <option key={c.id} value={c.id}>{c.nom}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Nombre de membres *</label>
                  <input
                    type="number"
                    min="1"
                    max="20"
                    value={equipeSelectionnee.nombreMembres}
                    onChange={(e) => setEquipeSelectionnee({ ...equipeSelectionnee, nombreMembres: parseInt(e.target.value) || 1 })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Ex: 5"
                  />
                  <p className="text-xs text-gray-500 mt-1">Inclut le chef d'équipe</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Statut</label>
                  <select
                    value={equipeSelectionnee.statut}
                    onChange={(e) => setEquipeSelectionnee({ ...equipeSelectionnee, statut: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="active">En cours</option>
                    <option value="terminé">Terminé</option>
                    <option value="inactif">Inactif</option>
                  </select>
                </div>
              </div>

              {/* Debug info - à supprimer en production */}
              <div className="mt-4 p-3 bg-gray-100 rounded text-xs">
                <strong>Debug:</strong> Chef d'équipe sélectionné: {equipeSelectionnee.chefEquipeId}
                <br />
                <strong>Techniciens disponibles:</strong> {techniciens.map(t => `${t.id}:${t.nom}`).join(', ')}
              </div>
            </div>

            <div className="p-6 border-t bg-gray-50 flex justify-end space-x-4">
              <button onClick={fermerModal} className="px-4 py-2 text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">
                <RotateCcw className="h-4 w-4 inline mr-2" />
                Annuler
              </button>
              <button
                onClick={sauvegarderEquipe}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                <Save className="h-4 w-4 inline mr-2" />
                Enregistrer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GestionEquipes;