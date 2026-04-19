import { useState, useEffect } from "react";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";

const COLORS = ["#2563eb", "#16a34a", "#f59e0b", "#ef4444", "#8b5cf6", "#06b6d4"];

// Configuration endpoint n8n
const API_ENDPOINT = "https://simpliify.app.n8n.cloud/webhook/boostdashboard-data";

function getProspectIdFromUrl() {
  if (typeof window === "undefined") return "BE-001";
  const params = new URLSearchParams(window.location.search);
  const fromQuery = params.get("prospect_id");
  if (fromQuery) return fromQuery;
  const path = window.location.pathname.replace(/^\/+|\/+$/g, "");
  if (path && /^[A-Z]{2,4}-\d{3,}$/.test(path)) return path;
  return "BE-001";
}

const StatCard = ({ label, value, sub, color = "blue" }) => {
  const colorMap = {
    blue: "bg-blue-50 border-blue-200 text-blue-700",
    green: "bg-green-50 border-green-200 text-green-700",
    amber: "bg-amber-50 border-amber-200 text-amber-700",
    purple: "bg-purple-50 border-purple-200 text-purple-700",
    cyan: "bg-cyan-50 border-cyan-200 text-cyan-700",
    red: "bg-red-50 border-red-200 text-red-700",
  };
  return (
    <div className={`rounded-xl border-2 p-4 ${colorMap[color]}`}>
      <div className="text-sm font-medium opacity-80">{label}</div>
      <div className="text-3xl font-bold mt-1">{value}</div>
      {sub && <div className="text-xs mt-1 opacity-70">{sub}</div>}
    </div>
  );
};

const StatusBadge = ({ statut }) => {
  const styles = {
    "publié": "bg-green-100 text-green-800",
    "publie": "bg-green-100 text-green-800",
    "planifié": "bg-blue-100 text-blue-800",
    "planifie": "bg-blue-100 text-blue-800",
    "brouillon": "bg-amber-100 text-amber-800",
    "a_publier": "bg-blue-100 text-blue-800",
    "a_valider": "bg-amber-100 text-amber-800",
    "actif": "bg-green-100 text-green-800",
    "inactif": "bg-gray-100 text-gray-600",
    "en attente": "bg-red-100 text-red-800",
  };
  return (
    <span className={`px-2 py-1 rounded-full text-xs font-medium ${styles[statut] || "bg-gray-100 text-gray-800"}`}>
      {statut}
    </span>
  );
};

const PrioriteBadge = ({ priorite }) => {
  const styles = {
    haute: "bg-red-100 text-red-800",
    moyenne: "bg-amber-100 text-amber-800",
    basse: "bg-green-100 text-green-800",
  };
  return (
    <span className={`px-2 py-1 rounded-full text-xs font-medium ${styles[priorite] || "bg-gray-100 text-gray-800"}`}>
      {priorite}
    </span>
  );
};

const FALLBACK_DATA = {
  client: "—",
  pack: "—",
  agent: "Agent Marketing",
  mois_actuel: 1,
  semaine_actuelle: "—",
  date_debut: "—",
  prochain_rapport: "—",
  kpis: { posts_publies: 0, impressions_totales: 0, engagement_rate: 0, leads_generes: 0, articles_blog: 0, newsletters: 0 },
  plateformes: [],
  evolution: [],
  calendrier: [],
  actions_attente: [],
  timeline: { mois_total: 6, mois_ecoule: 0, phase: "—", prochaine_etape: "—", visio: "—" },
};

export default function DashboardClient() {
  const [activeTab, setActiveTab] = useState("overview");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [prospectId] = useState(getProspectIdFromUrl());

  useEffect(() => {
    let cancelled = false;
    async function fetchDashboard() {
      setLoading(true);
      setError(null);
      try {
        const url = `${API_ENDPOINT}?prospect_id=${encodeURIComponent(prospectId)}`;
        const res = await fetch(url, { method: "GET" });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        if (cancelled) return;
        if (json.error) {
          setError(json.error);
          setData(FALLBACK_DATA);
        } else {
          setData(json);
        }
      } catch (e) {
        if (!cancelled) {
          setError(e.message || "Erreur de chargement des données");
          setData(FALLBACK_DATA);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    fetchDashboard();
    const interval = setInterval(fetchDashboard, 5 * 60 * 1000);
    return () => { cancelled = true; clearInterval(interval); };
  }, [prospectId]);

  if (loading && !data) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
          <div className="text-gray-600">Chargement du dashboard pour {prospectId}…</div>
        </div>
      </div>
    );
  }

  const d = data || FALLBACK_DATA;

  return (
    <div className="min-h-screen bg-gray-50 p-6 font-sans">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Boost Exports <span className="text-blue-600">Dashboard</span>
            </h1>
            <p className="text-gray-500 mt-1">
              {d.client} — {d.pack} — {d.agent}
            </p>
          </div>
          <div className="text-right">
            <div className="text-sm text-gray-500">Semaine {d.semaine_actuelle}</div>
            <div className="text-sm font-medium text-blue-600">
              Prochain rapport : {d.prochain_rapport}
            </div>
            {loading && <div className="text-xs text-gray-400 mt-1">Actualisation…</div>}
          </div>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-800 rounded-lg p-4">
            <div className="font-semibold">Problème de chargement</div>
            <div className="text-sm mt-1">{error}</div>
            <div className="text-xs mt-2 text-red-600">
              Prospect ID demandé : <code className="bg-red-100 px-1 rounded">{prospectId}</code>.
              Vérifier que la ligne existe dans Fiche_Prospect + que l'endpoint n8n est actif.
            </div>
          </div>
        )}

        <div className="flex gap-2 mb-6 flex-wrap">
          {[
            { id: "overview", label: "Vue globale" },
            { id: "calendrier", label: "Calendrier" },
            { id: "actions", label: "Actions" },
            { id: "timeline", label: "Accompagnement" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? "bg-blue-600 text-white"
                  : "bg-white text-gray-600 hover:bg-gray-100 border border-gray-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === "overview" && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              <StatCard label="Posts publiés" value={d.kpis.posts_publies} color="blue" />
              <StatCard label="Impressions" value={(d.kpis.impressions_totales || 0).toLocaleString()} color="green" sub={d.kpis.impressions_totales === 0 ? "Phase 2 — APIs" : undefined} />
              <StatCard label="Engagement" value={`${d.kpis.engagement_rate || 0}%`} color="amber" sub={d.kpis.engagement_rate === 0 ? "Phase 2 — APIs" : undefined} />
              <StatCard label="Leads générés" value={d.kpis.leads_generes} color="purple" />
              <StatCard label="Articles blog" value={d.kpis.articles_blog} color="cyan" />
              <StatCard label="Newsletters" value={d.kpis.newsletters} color="red" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-xl border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Évolution posts publiés</h3>
                {d.evolution.length === 0 ? (
                  <div className="h-[250px] flex items-center justify-center text-gray-400">Pas encore de données</div>
                ) : (
                  <ResponsiveContainer width="100%" height={250}>
                    <LineChart data={d.evolution}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="semaine" />
                      <YAxis />
                      <Tooltip />
                      <Line type="monotone" dataKey="posts" stroke="#2563eb" strokeWidth={3} dot={{ r: 6 }} name="Posts" />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </div>

              <div className="bg-white rounded-xl border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Posts par plateforme (semaine)</h3>
                {d.plateformes.length === 0 ? (
                  <div className="h-[250px] flex items-center justify-center text-gray-400">Pas encore de publications</div>
                ) : (
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={d.plateformes}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="nom" />
                      <YAxis allowDecimals={false} />
                      <Tooltip />
                      <Bar dataKey="posts" radius={[8, 8, 0, 0]}>
                        {d.plateformes.map((_, i) => (
                          <Cell key={i} fill={COLORS[i % COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Détail par plateforme</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-3 px-4 font-medium text-gray-500">Plateforme</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-500">Posts</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-500">Impressions</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-500">Engagement</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-500">Statut</th>
                    </tr>
                  </thead>
                  <tbody>
                    {d.plateformes.length === 0 ? (
                      <tr><td colSpan={5} className="text-center text-gray-400 py-6">Pas encore de données</td></tr>
                    ) : (
                      d.plateformes.map((p, i) => (
                        <tr key={i} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="py-3 px-4 font-medium">{p.nom}</td>
                          <td className="py-3 px-4">{p.posts}</td>
                          <td className="py-3 px-4">{(p.impressions || 0).toLocaleString()}</td>
                          <td className="py-3 px-4">{p.engagement || 0}%</td>
                          <td className="py-3 px-4"><StatusBadge statut={p.statut} /></td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === "calendrier" && (
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Calendrier éditorial — {d.semaine_actuelle}</h3>
            {d.calendrier.length === 0 ? (
              <p className="text-gray-500 text-center py-8">
                Aucun contenu planifié cette semaine.<br />
                Le calendrier sera alimenté par l'agent <code>boostcontent</code> lundi matin.
              </p>
            ) : (
              <div className="space-y-3">
                {d.calendrier.map((item, i) => (
                  <div key={i} className="flex items-center justify-between p-4 rounded-lg border border-gray-100 hover:border-blue-200 hover:bg-blue-50 transition-colors">
                    <div className="flex items-center gap-4 flex-1 min-w-0">
                      <div className="w-20 text-sm font-semibold text-gray-700 shrink-0">{item.jour}</div>
                      <div className="px-3 py-1 rounded-md bg-gray-100 text-xs font-medium text-gray-600 shrink-0">{item.plateforme}</div>
                      <div className="text-sm text-gray-800 truncate">{item.sujet}</div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0 ml-4">
                      <span className="text-xs text-gray-400">{item.type}</span>
                      <StatusBadge statut={item.statut} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "actions" && (
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Actions en attente</h3>
            {d.actions_attente.length === 0 ? (
              <p className="text-gray-500 text-center py-8">Aucune action en attente</p>
            ) : (
              <div className="space-y-3">
                {d.actions_attente.map((action, i) => (
                  <div key={i} className="flex items-center justify-between p-4 rounded-lg border border-gray-100">
                    <div className="flex items-center gap-4 flex-1 min-w-0">
                      <div className="px-3 py-1 rounded-md bg-blue-50 text-xs font-medium text-blue-700 shrink-0">{action.type}</div>
                      <div className="text-sm text-gray-800 truncate">{action.detail}</div>
                    </div>
                    <PrioriteBadge priorite={action.priorite} />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "timeline" && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Accompagnement 6 mois</h3>
              <div className="mb-6">
                <div className="flex justify-between text-sm text-gray-500 mb-2">
                  <span>Mois {Math.ceil(d.timeline.mois_ecoule)} / {d.timeline.mois_total}</span>
                  <span>{Math.round((d.timeline.mois_ecoule / d.timeline.mois_total) * 100)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-4">
                  <div
                    className="bg-blue-600 h-4 rounded-full transition-all"
                    style={{ width: `${Math.min(100, (d.timeline.mois_ecoule / d.timeline.mois_total) * 100)}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-lg bg-blue-50 border border-blue-200">
                  <div className="text-sm font-semibold text-blue-800">Phase actuelle</div>
                  <div className="text-lg font-bold text-blue-900 mt-1">{d.timeline.phase}</div>
                  <div className="text-sm text-blue-600 mt-2">{d.timeline.prochaine_etape}</div>
                </div>
                <div className="p-4 rounded-lg bg-gray-50 border border-gray-200">
                  <div className="text-sm font-semibold text-gray-600">Point visio</div>
                  <div className="text-lg font-bold text-gray-800 mt-1">{d.timeline.visio}</div>
                  <div className="text-sm text-gray-500 mt-2">Rapports : Hebdomadaires (M1 → M6, toujours)</div>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-6 gap-2">
                {[1, 2, 3, 4, 5, 6].map((m) => (
                  <div
                    key={m}
                    className={`p-3 rounded-lg text-center ${
                      m <= Math.ceil(d.timeline.mois_ecoule)
                        ? "bg-blue-600 text-white"
                        : m <= 2
                        ? "bg-blue-100 text-blue-800 border border-blue-200"
                        : "bg-gray-100 text-gray-500 border border-gray-200"
                    }`}
                  >
                    <div className="text-xs font-medium">M{m}</div>
                    <div className="text-xs mt-1">{m <= 2 ? "Intense" : "Light"}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Cadence de reporting</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 rounded-lg border border-gray-200">
                  <div className="text-sm font-medium text-gray-500">Rapport hebdo</div>
                  <div className="text-lg font-bold text-gray-900 mt-1">Chaque vendredi</div>
                  <div className="text-xs text-green-600 mt-1">M1 → M6 (toujours)</div>
                </div>
                <div className="p-4 rounded-lg border border-gray-200">
                  <div className="text-sm font-medium text-gray-500">Point visio</div>
                  <div className="text-lg font-bold text-gray-900 mt-1">
                    {d.timeline.mois_ecoule <= 2 ? "1x/semaine" : "1x/mois"}
                  </div>
                  <div className="text-xs text-blue-600 mt-1">Hebdo M1-M2, mensuel M3-M6</div>
                </div>
                <div className="p-4 rounded-lg border border-gray-200">
                  <div className="text-sm font-medium text-gray-500">Alertes Telegram</div>
                  <div className="text-lg font-bold text-gray-900 mt-1">Temps réel</div>
                  <div className="text-xs text-purple-600 mt-1">Chaque action importante</div>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="mt-8 text-center text-xs text-gray-400">
          Boost Exports AI — Dashboard Client v2 — Prospect <code className="bg-gray-100 px-1">{prospectId}</code> — Données live depuis Fiche_Prospect
        </div>
      </div>
    </div>
  );
}
