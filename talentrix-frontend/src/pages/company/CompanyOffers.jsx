import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, Pencil, PlusCircle, MapPin, Briefcase, Users } from 'lucide-react';
import { offerApi } from '../../api/talentrixApi';

const TYPE_BADGE = {
  STAGE: 'bg-sky-50 text-sky-600',
  PFE: 'bg-sky-50 text-sky-600',
  EMPLOI: 'bg-sky-50 text-sky-600',
  MISSION: 'bg-sky-50 text-sky-600',
};

const STATUS_BADGE = {
  PUBLISHED: { label: 'Actif', className: 'bg-emerald-50 text-emerald-600' },
  DRAFT: { label: 'Brouillon', className: 'bg-gray-100 text-gray-500' },
  CLOSED: { label: 'Fermé', className: 'bg-red-50 text-red-500' },
};

const TYPE_LABEL = { STAGE: 'Internship', PFE: 'PFE', EMPLOI: 'Job', MISSION: 'Mission' };

export default function CompanyOffers() {
  const navigate = useNavigate();
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const local = JSON.parse(localStorage.getItem('talentrix_company_offers') || '[]');
    offerApi.getMine().then((res) => {
      const api = Array.isArray(res.data) ? res.data : [];
      const apiIds = new Set(api.map(o => o.id));
      setOffers([...local.filter(o => !apiIds.has(o.id)), ...api]);
    }).catch(() => setOffers(local)).finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">My Offers</h1>
        <button
          onClick={() => navigate('/company/offers/new')}
          className="flex items-center gap-2 bg-[#128a9c] text-white text-sm font-medium px-4 py-2.5 rounded-lg hover:bg-[#0a1e24] transition"
        >
          <PlusCircle size={16} />
          New Offer
        </button>
      </div>

      {loading && <p className="text-sm text-gray-400">Loading...</p>}

      <div className="space-y-4">
        {offers.map((offer) => {
          const statusInfo = STATUS_BADGE[offer.status] || STATUS_BADGE.DRAFT;
          return (
            <div
              key={offer.id}
              className="bg-white rounded-2xl border border-gray-100 p-5 flex items-center justify-between"
            >
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <h3 className="font-semibold text-gray-900">{offer.title}</h3>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${TYPE_BADGE[offer.opportunityType]}`}>
                    {TYPE_LABEL[offer.opportunityType]}
                  </span>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${statusInfo.className}`}>
                    {statusInfo.label}
                  </span>
                </div>
                <div className="flex items-center gap-4 text-xs text-gray-400">
                  {offer.location && (
                    <span className="flex items-center gap-1">
                      <MapPin size={13} /> {offer.location}
                    </span>
                  )}
                  {offer.workMode && (
                    <span className="flex items-center gap-1">
                      <Briefcase size={13} /> {offer.workMode}
                    </span>
                  )}
                  <span className="flex items-center gap-1">
                    <Users size={13} /> {offer._count?.applications ?? 0} applications
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => navigate(`/company/offers/${offer.id}/candidates`)}
                  className="h-9 w-9 flex items-center justify-center rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50"
                  title="Voir les candidats"
                >
                  <Eye size={16} />
                </button>
                <button
                  className="h-9 w-9 flex items-center justify-center rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50"
                  title="Edit"
                >
                  <Pencil size={16} />
                </button>
              </div>
            </div>
          );
        })}

        {!loading && offers.length === 0 && (
          <p className="text-sm text-gray-400 text-center py-10">
            No published offers yet. Click "New Offer" to get started.
          </p>
        )}
      </div>
    </div>
  );
}
