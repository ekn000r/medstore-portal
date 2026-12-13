const STORAGE_KEY_PROFILE = 'calibro_admin_profile_v1';
const STORAGE_KEY_STOCK = 'calibro_admin_stock_v1';
const STORAGE_KEY_DELETED_STOCK = 'calibro_admin_deleted_stock_v1';

const defaultStockList = [
  { brand: 'Dolo 650mg', salt: 'Paracetamol IP 650 mg', pack: '15 Tablets in Strip', mrp: '₹33', status: 'In Stock' },
  { brand: 'Pan-D', salt: 'Pantoprazole 40 mg + Domperidone 30 mg', pack: '15 Capsules in Strip', mrp: '₹210', status: 'In Stock' },
  { brand: 'Augmentin 625 Duo', salt: 'Amoxicillin 500 mg + Clavulanic Acid 125 mg', pack: '10 Tablets in Strip', mrp: '₹223', status: 'In Stock' },
  { brand: 'Telma 40', salt: 'Telmisartan IP 40 mg', pack: '30 Tablets in Strip', mrp: '₹360', status: 'In Stock' },
  { brand: 'Glycomet-GP 2', salt: 'Glimepiride 2 mg + Metformin 500 mg', pack: '15 Tablets in Strip', mrp: '₹198', status: 'In Stock' },
  { brand: 'Allegra 120mg', salt: 'Fexofenadine Hydrochloride 120 mg', pack: '10 Tablets in Strip', mrp: '₹228', status: 'In Stock' },
  { brand: 'Azithral 500', salt: 'Azithromycin IP 500 mg', pack: '5 Tablets in Strip', mrp: '₹119.50', status: 'Low Stock' },
  { brand: 'Shelcal 500', salt: 'Elemental Calcium 500 mg + Vitamin D3', pack: '15 Tablets in Strip', mrp: '₹145', status: 'In Stock' },
  { brand: 'Ecosprin 75', salt: 'Aspirin Gastro-Resistant IP 75 mg', pack: '14 Tablets in Strip', mrp: '₹5.50', status: 'In Stock' },
  { brand: 'Ascoril LS Syrup', salt: 'Levosalbutamol + Ambroxol + Guaiphenesin', pack: '100 ml Bottle', mrp: '₹128', status: 'In Stock' },
  { brand: 'Montair LC', salt: 'Montelukast 10 mg + Levocetirizine 5 mg', pack: '15 Tablets in Strip', mrp: '₹330', status: 'Low Stock' },
  { brand: 'Volini Gel', salt: 'Diclofenac Diethylamine + Methyl Salicylate', pack: '30 g Tube', mrp: '₹135', status: 'In Stock' },
  { brand: 'Crocin Advance', salt: 'Paracetamol IP 500 mg', pack: '15 Tablets in Strip', mrp: '₹20', status: 'In Stock' },
  { brand: 'Becosules', salt: 'Vitamin B-Complex + Vitamin C', pack: '20 Capsules in Strip', mrp: '₹54', status: 'In Stock' },
  { brand: 'Atorva 10', salt: 'Atorvastatin IP 10 mg', pack: '15 Tablets in Strip', mrp: '₹92', status: 'Low Stock' },
];

const defaultProfile = {
  storeName: 'Shree Balaji Medical Store',
  form20: 'UP-LKO-20-2024-008412',
  form21: 'UP-LKO-21-2024-008413',
  validTill: '31 Dec 2029',
  address: 'Near Aminabad Market, Lucknow, Uttar Pradesh – 226018',
  mapUrl: '',
  portalUrl: 'medstore.in/@shreebalajimedical',
  phone: '+91 98390 42110',
  pharmacistPhone: '+91 98390 42111',
  whatsapp: '+91 98390 42110',
  instagram: '@shreebalajimedical',
  pharmacistName: 'Amit Verma',
  pharmacistQual: 'D.Pharm',
  pharmacistReg: 'UPSPC-84921',
  pharmacistPhotoDataUrl: null,
  lastUpdated: '2026-12-08',
};

function extractPublicUserId(value) {
  return String(value ?? '')
    .trim()
    .replace(/^https?:\/\/(www\.)?(medstore|medical)\.in\/(p\/|@)?/i, '')
    .replace(/^(medstore|medical)\.in\/(p\/|@)?/i, '')
    .replace(/^@+/, '')
    .replace(/\s+/g, '');
}

function formatPublicLink(value) {
  const userId = extractPublicUserId(value) || extractPublicUserId(defaultProfile.portalUrl);
  return `medstore.in/@${userId}`;
}

function loadProfileState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_PROFILE);
    if (!raw) return structuredClone(defaultProfile);
    const parsed = JSON.parse(raw);
    const merged = { ...structuredClone(defaultProfile), ...parsed };
    if (!parsed.pharmacistPhone && parsed.phoneSecondary) {
      merged.pharmacistPhone = parsed.phoneSecondary;
    }
    merged.portalUrl = formatPublicLink(merged.portalUrl);
    return merged;
  } catch {
    return structuredClone(defaultProfile);
  }
}

function persistProfile(profileState) {
  // TODO: Replace with backend API call (e.g. PUT /api/profile)
  try {
    localStorage.setItem(STORAGE_KEY_PROFILE, JSON.stringify(profileState));
  } catch {
    /* ignore storage quota issues in preview */
  }
}

function loadStockState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_STOCK);
    return raw ? JSON.parse(raw) : structuredClone(defaultStockList);
  } catch {
    return structuredClone(defaultStockList);
  }
}

function loadDeletedStockState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_DELETED_STOCK);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function persistDeletedStock(deletedStockState) {
  try {
    localStorage.setItem(STORAGE_KEY_DELETED_STOCK, JSON.stringify(deletedStockState));
  } catch {
    /* ignore storage quota issues in preview */
  }
}

function persistStock(profileState, stockState, deletedStockState) {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const updatedProfile = { ...profileState, lastUpdated: `${yyyy}-${mm}-${dd}` };
  persistProfile(updatedProfile);
  try {
    localStorage.setItem(STORAGE_KEY_STOCK, JSON.stringify(stockState));
  } catch {
    /* ignore storage quota issues in preview */
  }
  persistDeletedStock(deletedStockState);
  return updatedProfile;
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

let toastTimer;
function showToast(msg) {
  const toast = document.getElementById('toast');
  const msgEl = document.getElementById('toast-message');
  if (!toast || !msgEl) return;
  msgEl.textContent = msg;
  toast.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.add('hidden'), 2400);
}
