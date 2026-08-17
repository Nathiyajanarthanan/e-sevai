import { useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas-pro';
import { Upload, ArrowRight, CheckCircle, Edit3 } from 'lucide-react';
import Tesseract from 'tesseract.js';

// ─────────────────────────────────────────────────────────────────────────────
// CERTIFICATE FONT — single Tamil-compatible serif used across ALL text.
// "Noto Serif Tamil" covers Tamil glyphs perfectly with consistent metrics.
// We embed it as a Google Fonts link in the certificate's own <style> block.
// ─────────────────────────────────────────────────────────────────────────────
const CERT_FONT = '"Noto Serif Tamil", "Lohit Tamil", "Tamil MN", serif';

// ─────────────────────────────────────────────────────────────────────────────
// SMART ADDRESS KEYWORD DICTIONARY
// Government-approved Tamil equivalents. Keys are lowercase.
// ─────────────────────────────────────────────────────────────────────────────
const ADDRESS_KEYWORD_DICT = {
  // Road / Layout
  'street': 'தெரு',      'st': 'தெரு',
  'road': 'சாலை',        'rd': 'சாலை',
  'nagar': 'நகர்',       'nagaram': 'நகரம்',
  'colony': 'காலனி',     'layout': 'தளவமைப்பு',
  'lane': 'சந்து',       'cross': 'குறுக்கு',
  'main': 'முதன்மை',    'avenue': 'வீதி',
  'bypass': 'சுற்றுவழி','highway': 'நெடுஞ்சாலை',
  'junction': 'சந்திப்பு','circle': 'வட்டம்',
  'ring road': 'வளைய சாலை',

  // Place / Location
  'village': 'கிராமம்',  'town': 'நகரம்',    'city': 'நகரம்',
  'district': 'மாவட்டம்','taluk': 'வட்டம்',  'taluku': 'வட்டம்',
  'panchayat': 'பஞ்சாயத்து',
  'post': 'அஞ்சல்',     'po': 'அஞ்சல்',
  'pincode': 'அஞ்சல் குறியீடு', 'pin': 'அஞ்சல் குறியீடு',
  'state': 'மாநிலம்',   'area': 'பகுதி',
  'block': 'தொகுதி',    'ward': 'வார்டு',   'zone': 'மண்டலம்',

  // Direction
  'north': 'வடக்கு',    'south': 'தெற்கு',
  'east': 'கிழக்கு',   'west': 'மேற்கு',
  'northeast': 'வடகிழக்கு', 'northwest': 'வடமேற்கு',
  'southeast': 'தென்கிழக்கு','southwest': 'தென்மேற்கு',

  // Building / Unit
  'house': 'இல்லம்',    'door no': 'கதவு எண்', 'door': 'கதவு',
  'flat': 'அடுக்ககம்',  'apartment': 'குடியிருப்பு',
  'floor': 'மாடி',      'plot': 'மனை',
  'survey': 'புல எண்',  'building': 'கட்டிடம்',
  'complex': 'வளாகம்',  'towers': 'கோபுரங்கள்', 'tower': 'கோபுரம்',

  // Landmarks
  'near': 'அருகில்',    'opposite': 'எதிரில்',
  'behind': 'பின்னால்', 'beside': 'பக்கத்தில்',
  'next to': 'அடுத்து',
  'hospital': 'மருத்துவமனை', 'school': 'பள்ளி',
  'college': 'கல்லூரி', 'temple': 'கோவில்',
  'mosque': 'மசூதி',    'church': 'தேவாலயம்',
  'market': 'சந்தை',    'bus stand': 'பேருந்து நிலையம்',
  'bus stop': 'பேருந்து நிறுத்தம்',
  'railway': 'இரயில்வே','station': 'நிலையம்',
  'park': 'பூங்கா',     'ground': 'மைதானம்',
  'office': 'அலுவலகம்', 'bank': 'வங்கி',
  'police': 'காவல்',

  // Tamil Nadu districts
  'chennai': 'சென்னை',   'madurai': 'மதுரை',
  'coimbatore': 'கோயம்புத்தூர்', 'perambalur': 'பெரம்பலூர்',
  'veppur': 'வேப்பூர்',  'salem': 'சேலம்',
  'trichy': 'திருச்சி',  'tiruchirappalli': 'திருச்சிராப்பள்ளி',
  'tirunelveli': 'திருநெல்வேலி', 'erode': 'ஈரோடு',
  'thanjavur': 'தஞ்சாவூர்', 'vellore': 'வேலூர்',
  'tiruppur': 'திருப்பூர்', 'cuddalore': 'கடலூர்',
  'nagapattinam': 'நாகப்பட்டினம்', 'dindigul': 'திண்டுக்கல்',
  'krishnagiri': 'கிருஷ்ணகிரி', 'dharmapuri': 'தருமபுரி',
  'virudhunagar': 'விருதுநகர்', 'ramanathapuram': 'இராமநாதபுரம்',
  'thoothukudi': 'தூத்துக்குடி', 'tiruvarur': 'திருவாரூர்',
  'kancheepuram': 'காஞ்சிபுரம்', 'villupuram': 'விழுப்புரம்',
  'pudukkottai': 'புதுக்கோட்டை', 'ariyalur': 'அரியலூர்',
  'sivaganga': 'சிவகங்கை', 'namakkal': 'நாமக்கல்',
  'theni': 'தேனி',       'karur': 'கரூர்',
  'tiruvannamalai': 'திருவண்ணாமலை',

  // Abbreviations
  'no': 'எண்', 'no.': 'எண்',

  // Common names
  'sri': 'ஸ்ரீ', 'kumar': 'குமார்',
  'arivalagan': 'அறிவழகன்', 'akshaya': 'அக்ஷயா',
};

// ─────────────────────────────────────────────────────────────────────────────
// NUMERIC PROTECTION
// A token is "numeric/special" if it contains NO English letters.
// Door numbers (12/5), PINs (621116), hyphens, commas, etc. are all preserved.
// ─────────────────────────────────────────────────────────────────────────────
const isNumericOrSpecial = (token) => !/[a-zA-Z]/.test(token);

// ─────────────────────────────────────────────────────────────────────────────
// GOOGLE INPUT TOOLS — transliterates a single unknown word to Tamil script.
// Only called when dictionary lookup fails.
// ─────────────────────────────────────────────────────────────────────────────
const transliterateWord = async (word) => {
  try {
    const res = await fetch(
      `https://inputtools.google.com/request?text=${encodeURIComponent(word)}&itc=ta-t-i0-und&num=1`
    );
    const data = await res.json();
    return data[0] === 'SUCCESS' ? data[1][0][1][0] : word;
  } catch {
    return word; // network failure — keep original
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// SMART TRANSLATE ENGINE
// Pass 1: numeric/special → preserved as-is (English numerals stay English)
// Pass 2: two-word phrase dictionary lookup (e.g. "bus stand")
// Pass 3: single-word dictionary lookup  (e.g. "street" → "தெரு")
// Pass 4: Google Input Tools as last resort for proper nouns / unknown words
// ─────────────────────────────────────────────────────────────────────────────
const smartTranslate = async (text) => {
  if (!text) return '';
  const rawTokens = text.split(/(\s+)/); // preserves whitespace tokens
  const result = [];
  let i = 0;

  while (i < rawTokens.length) {
    const token = rawTokens[i];

    // ── Whitespace: preserve as-is ──────────────────────────────────────────
    if (/^\s+$/.test(token)) { result.push(token); i++; continue; }

    const lower = token.toLowerCase();

    // ── Pass 1: numeric / special characters ────────────────────────────────
    if (isNumericOrSpecial(token)) { result.push(token); i++; continue; }

    // ── Pass 2: two-word phrase look-ahead ──────────────────────────────────
    const nextToken = rawTokens[i + 2];
    if (nextToken && !/^\s+$/.test(nextToken)) {
      const phrase = `${lower} ${nextToken.toLowerCase()}`;
      if (ADDRESS_KEYWORD_DICT[phrase]) {
        result.push(ADDRESS_KEYWORD_DICT[phrase]);
        i += 4; // consume: word + space + nextWord + space
        continue;
      }
    }

    // ── Pass 3: single-word dictionary ──────────────────────────────────────
    if (ADDRESS_KEYWORD_DICT[lower]) {
      result.push(ADDRESS_KEYWORD_DICT[lower]);
      i++;
      continue;
    }

    // ── Pass 4: Google Input Tools fallback ─────────────────────────────────
    result.push(await transliterateWord(token));
    i++;
  }

  return result.join('');
};

// ─────────────────────────────────────────────────────────────────────────────
// DYNAMIC FONT SIZE HELPER
// Reduces base font size gracefully when body text is long.
// ─────────────────────────────────────────────────────────────────────────────
const getDynamicFontSize = (textLength, base = 16) => {
  if (textLength < 100) return base;
  if (textLength < 160) return base - 1;
  if (textLength < 220) return base - 2;
  if (textLength < 300) return base - 3;
  return base - 4;
};

// ─────────────────────────────────────────────────────────────────────────────
// TAMIL FIELD — shared component for "auto-fill + editable" Tamil fields.
// Shows a live preview of the auto-translated value, and lets the user
// manually correct it before the certificate is generated.
// ─────────────────────────────────────────────────────────────────────────────
const TamilField = ({ label, name, value, onChange, translating, placeholder }) => (
  <div>
    <label className="block text-sm font-medium text-gray-700 mb-1">
      {label}
      {translating && (
        <span className="ml-2 text-xs text-blue-500 animate-pulse">⟳ தமிழில் மாற்றுகிறது…</span>
      )}
    </label>
    <div className="relative">
      <textarea
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder || 'தமிழில் தட்டச்சு செய்யவும் அல்லது தானாக நிரப்பப்படும்'}
        rows={2}
        className="input-field bg-amber-50 border-amber-300 focus:ring-amber-500 focus:border-amber-500 resize-none pr-8 text-base leading-relaxed"
        style={{ fontFamily: CERT_FONT }}
        dir="auto"
      />
      <Edit3 className="absolute top-3 right-2.5 w-4 h-4 text-amber-400 pointer-events-none" />
    </div>
    <p className="text-xs text-gray-400 mt-1 flex items-center gap-1">
      <CheckCircle className="w-3 h-3 text-green-400" />
      நீங்கள் தமிழ் விசைப்பலகை மூலம் திருத்தலாம்
    </p>
  </div>
);

// ─────────────────────────────────────────────────────────────────────────────
// SERVICES CONFIGURATION
// ─────────────────────────────────────────────────────────────────────────────
const SERVICES_CONFIG = {
  'income-certificate':              { tnCode: '420', revCode: '103', tamil: 'வருமானச் சான்றிதழ்' },
  'community-certificate':           { tnCode: '421', revCode: '101', tamil: 'சாதிச் சான்றிதழ்' },
  'nativity-certificate':            { tnCode: '422', revCode: '102', tamil: 'இருப்பிடச் சான்றிதழ்' },
  'legal-heir-certificate':          { tnCode: '423', revCode: '114', tamil: 'வாரிசு சான்றிதழ்' },
  'first-graduate-certificate':      { tnCode: '424', revCode: '104', tamil: 'முதல் பட்டதாரி சான்றிதழ்' },
  'residence-certificate':           { tnCode: '425', revCode: '116', tamil: 'குடியிருப்பு சான்றிதழ்' },
  'widow-certificate':               { tnCode: '426', revCode: '109', tamil: 'கைம்பெண் சான்றிதழ்' },
  'farmer-certificate':              { tnCode: '427', revCode: '116', tamil: 'உழவர் சான்றிதழ்' },
  'family-certificate':              { tnCode: '428', revCode: '116', tamil: 'குடும்ப சான்றிதழ்' },
  'birth-certificate':               { tnCode: '429', revCode: '116', tamil: 'பிறப்புச் சான்றிதழ்' },
  'death-certificate':               { tnCode: '430', revCode: '116', tamil: 'இறப்புச் சான்றிதழ்' },
  'marriage-certificate':            { tnCode: '431', revCode: '116', tamil: 'திருமணச் சான்றிதழ்' },
  'senior-citizen-certificate':      { tnCode: '432', revCode: '116', tamil: 'மூத்த குடிமக்கள் சான்றிதழ்' },
  'disability-certificate':          { tnCode: '433', revCode: '116', tamil: 'மாற்றுத்திறனாளி சான்றிதழ்' },
  'pension-certificate':             { tnCode: '434', revCode: '116', tamil: 'ஓய்வூதியச் சான்றிதழ்' },
  'obc-certificate':                 { tnCode: '435', revCode: '116', tamil: 'பிற்படுத்தப்பட்டோர் சான்றிதழ்' },
  'unemployment-certificate':        { tnCode: '436', revCode: '108', tamil: 'வேலையின்மை சான்றிதழ்' },
  'aadhaar-update-request':          { tnCode: '437', revCode: '116', tamil: 'ஆதார் திருத்தக் கோரிக்கை' },
  'ration-card-services':            { tnCode: '438', revCode: '116', tamil: 'குடும்ப அட்டை சேவைகள்' },
  'land-record-services':            { tnCode: '439', revCode: '116', tamil: 'நில பதிவு சேவைகள்' },
  'income-tax-related-services':     { tnCode: '440', revCode: '116', tamil: 'வருமான வரி சேவைகள்' },
  'business-license-certificate':    { tnCode: '441', revCode: '116', tamil: 'வணிக உரிமச் சான்றிதழ்' },
  'water-connection-certificate':    { tnCode: '442', revCode: '116', tamil: 'குடிநீர் இணைப்பு சான்றிதழ்' },
  'electricity-connection-certificate': { tnCode: '443', revCode: '116', tamil: 'மின் இணைப்பு சான்றிதழ்' },
  'ews-certificate':                 { tnCode: '444', revCode: '116', tamil: 'EWS சான்றிதழ்' },
  'bonafide-certificate':            { tnCode: '445', revCode: '116', tamil: 'போனஃபைட் சான்றிதழ்' },
  'transfer-certificate':            { tnCode: '446', revCode: '116', tamil: 'பள்ளி மாற்றுச் சான்றிதழ்' },
  'migration-certificate':           { tnCode: '447', revCode: '116', tamil: 'இடம்பெயர்வு சான்றிதழ்' },
  'minority-certificate':            { tnCode: '448', revCode: '116', tamil: 'சிறுபான்மையினர் சான்றிதழ்' },
  'agriculture-subsidy-certificate': { tnCode: '449', revCode: '116', tamil: 'வேளாண் மானியச் சான்றிதழ்' },
  'deserted-woman-certificate':      { tnCode: '426', revCode: '105', tamil: 'கணவரால் கைவிடப்பட்டோர் சான்றிதழ்' },
  'agricultural-income-certificate': { tnCode: '420', revCode: '106', tamil: 'வேளாண் வருமானச் சான்றிதழ்' },
  'family-migration-certificate':    { tnCode: '447', revCode: '107', tamil: 'குடும்ப இடப்பெயர்வு சான்றிதழ்' },
};

// ─────────────────────────────────────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────────────────────────────────────
const ServiceForm = () => {
  const { serviceId } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading]       = useState(false);
  const [ocrLoading, setOcrLoading] = useState(false);
  const [ocrStatus, setOcrStatus]   = useState('');

  // Track which fields are currently being auto-translated
  const [translating, setTranslating] = useState({});

  const receiptRef  = useRef(null);
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    applicantName: '',
    applicantNameTamil: '',
    fatherName: '',
    fatherNameTamil: '',
    dob: '',
    gender: '',
    aadhaar: '',
    mobile: '',
    address: '',
    addressTamil: '',
    district: '',
    districtTamil: '',
    taluk: '',
    talukTamil: '',
    income: '',
  });

  const getServiceInfo = () =>
    SERVICES_CONFIG[serviceId] || { tnCode: '420', revCode: '103', tamil: 'சான்றிதழ்' };

  const generateCANNumber = () => {
    const d = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    return `CAN${d}${Math.floor(1000000 + Math.random() * 9000000)}`;
  };

  const generateTNNumber = () => {
    const info = getServiceInfo();
    const d = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    return `TN-${info.tnCode}${d}${Math.floor(1000 + Math.random() * 9000)}`;
  };

  const [canNumber] = useState(generateCANNumber);
  const [appNumber] = useState(generateTNNumber);

  // ── Handlers ──────────────────────────────────────────────────────────────
  const handleInputChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  /**
   * Auto-translates an English field value and populates the corresponding
   * Tamil field. Marks the field as "translating" while working.
   */
  const handleTranslate = async (text, fieldName) => {
    if (!text.trim()) return;
    setTranslating(prev => ({ ...prev, [fieldName]: true }));
    try {
      const translated = await smartTranslate(text);
      setFormData(prev => ({ ...prev, [`${fieldName}Tamil`]: translated }));
    } catch (e) {
      console.error('Translation failed', e);
    } finally {
      setTranslating(prev => ({ ...prev, [fieldName]: false }));
    }
  };

  // ── Aadhaar OCR ───────────────────────────────────────────────────────────
  const handleAadhaarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setOcrLoading(true);
    setOcrStatus('AI Engine initializing…');
    try {
      const result = await Tesseract.recognize(file, 'eng', {
        logger: m => {
          if (m.status === 'recognizing text')
            setOcrStatus(`Extracting: ${Math.round(m.progress * 100)}%`);
        },
      });
      const text  = result.data.text;
      const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 2);
      const aadhaarMatch = text.match(/\b\d{4}\s\d{4}\s\d{4}\b/);
      const dobMatch     = text.match(/\b(?:DOB|YOB|Year of Birth)[\s:]*([0-9]{2,4}[/-][0-9]{2}[/-][0-9]{2,4}|[0-9]{4})\b/i);
      let guessedName = '';
      if (dobMatch) {
        const idx = lines.findIndex(l => l.includes(dobMatch[0]));
        if (idx > 0) guessedName = lines[idx - 1].replace(/[^A-Za-z\s]/g, '').trim();
      }
      const aadhaarStr = aadhaarMatch ? aadhaarMatch[0] : '';
      const dobStr     = dobMatch     ? dobMatch[1]      : '';
      setFormData(prev => ({
        ...prev,
        applicantName: guessedName || prev.applicantName,
        aadhaar: aadhaarStr || prev.aadhaar,
        dob:     dobStr     || prev.dob,
      }));
      if (guessedName) handleTranslate(guessedName, 'applicantName');
      alert(`AI Extraction Complete!\n\nAadhaar: ${aadhaarStr}\nName: ${guessedName}\nDOB: ${dobStr}\n\nPlease verify and fill any remaining fields.`);
    } catch {
      alert('AI Processing Failed. Could not read the image.');
    } finally {
      setOcrLoading(false);
      setOcrStatus('');
    }
  };

  // ── PDF Generation ────────────────────────────────────────────────────────
  /**
   * Captures the hidden certificate div using html2canvas at 2x scale for high resolution.
   * This completely avoids the SVG serialization bugs in dom-to-image-more where Tailwind CSS
   * variables create unwanted borders and boxes.
   * Fits to exactly one A4 page, scaling down if needed.
   */
  const generatePDF = async () => {
    const el = receiptRef.current;
    try {
      // Ensure all custom fonts (Noto Serif Tamil) are loaded before capturing
      if (document.fonts) {
        await document.fonts.ready;
      }

      const canvas = await html2canvas(el, {
        scale: 2, // Double resolution for sharpness
        useCORS: true, // Load external resources/fonts correctly
        backgroundColor: '#ffffff',
        logging: false,
      });

      const imgData = canvas.toDataURL('image/jpeg', 0.98);

      const pdf  = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();
      
      const imgW = canvas.width;
      const imgH = canvas.height;
      const imgAspect = imgH / imgW;
      const renderedH = pageW * imgAspect;

      if (renderedH <= pageH) {
        pdf.addImage(imgData, 'JPEG', 0, 0, pageW, renderedH);
      } else {
        // Scale down uniformly to fit the page height
        const sf      = pageH / renderedH;
        const scaledW = pageW * sf;
        pdf.addImage(imgData, 'JPEG', (pageW - scaledW) / 2, 0, scaledW, pageH);
      }
      pdf.save(`${appNumber}_Acknowledgment.pdf`);
    } catch (err) {
      console.error('PDF generation failed:', err);
      alert('Error generating PDF. Check console for details.');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(async () => {
      await generatePDF();
      setLoading(false);
      alert('Application submitted! Downloading acknowledgment…');
      navigate('/dashboard');
    }, 1500);
  };

  // ── Derived values for certificate ────────────────────────────────────────
  const serviceInfo      = getServiceInfo();
  const tamilServiceName = serviceInfo.tamil;
  const revCode          = serviceInfo.revCode;
  const currentDate      = new Date().toLocaleDateString('en-GB'); // DD/MM/YYYY — English numerals

  // Use verified Tamil if provided, otherwise fall back to English
  const dispName     = formData.applicantNameTamil || formData.applicantName || '___';
  const dispAddress  = formData.addressTamil       || formData.address       || '___';
  const dispDistrict = formData.districtTamil      || formData.district      || '___';

  // Measure body length to pick the right font size
  const bodyLen = `வருவாய்த் துறையால் வழங்கப்படும் REV-${revCode} ${tamilServiceName} பெறுவதற்காக ${dispDistrict} மாவட்டம், ${dispAddress} என்ற நிரந்தர முகவரியை கொண்டவரும், ${dispDistrict} மாவட்டம், ${dispAddress} என்ற முகவரியில் தற்போது வசித்து வரும் திரு ${dispName} என்பவரிடம் குடிமக்கள் கணக்கு எண் (CAN) ${canNumber} வாயிலாக ${currentDate} அன்று விண்ணப்ப எண் ${appNumber} பெற்றமைக்கான ஒப்புகை வழங்கப்படுகிறது.`.length;

  const bodyFontSize   = getDynamicFontSize(bodyLen, 16);
  const bodyLineHeight = bodyFontSize <= 13 ? 1.8 : bodyFontSize <= 15 ? 2.0 : 2.2;

  // ── Shared inline styles for the certificate ──────────────────────────────
  // ALL text inside the certificate uses CERT_FONT → uniform appearance.
  const certBase = {
    fontFamily: CERT_FONT,
    color: '#111111',
    wordBreak: 'break-word',
    overflowWrap: 'anywhere',
  };
  // Dynamic data shown in bold
  const certBold = { ...certBase, fontWeight: '700' };
  // Static label text (slightly lighter)
  const certNormal = { ...certBase, fontWeight: '600' };

  // ─────────────────────────────────────────────────────────────────────────
  // RENDER
  // ─────────────────────────────────────────────────────────────────────────
  return (
    <div className="max-w-4xl mx-auto pb-12 relative">

      {/* ── Application Form ─────────────────────────────────────────────── */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {/* Header */}
        <div className="bg-brand-900 px-8 py-6 text-white">
          <h1 className="text-2xl font-bold capitalize">
            Apply for {serviceId?.replace(/-/g, ' ')} Certificate
          </h1>
          <p className="text-brand-200 mt-1">Fill the details correctly as per Aadhaar.</p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-8">

          {/* AI Upload */}
          <div className="bg-blue-50 border-2 border-blue-200 border-dashed rounded-xl p-6 text-center">
            <h2 className="text-xl font-bold text-blue-900 mb-2">✨ AI Auto-Fill via Aadhaar Upload</h2>
            <p className="text-blue-700 text-sm mb-4">
              Upload your Aadhaar card — our AI will extract and fill all details in English and Tamil automatically.
            </p>
            <input type="file" ref={fileInputRef} onChange={handleAadhaarUpload} className="hidden" accept="image/*,.pdf" />
            <button
              type="button"
              onClick={() => fileInputRef.current.click()}
              disabled={ocrLoading}
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-6 rounded-lg shadow transition-colors flex items-center gap-2 mx-auto"
            >
              <Upload className="w-5 h-5" />
              {ocrLoading ? (ocrStatus || 'Extracting…') : 'Upload Aadhaar for Auto-Fill'}
            </button>
          </div>

          {/* Tamil edit notice */}
          <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-xl px-5 py-4">
            <Edit3 className="w-5 h-5 text-amber-500 mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-amber-800">தமிழ் திருத்தம் (Tamil Verification)</p>
              <p className="text-xs text-amber-700 mt-0.5">
                The yellow fields below contain auto-translated Tamil text.
                You can review and correct any spelling using a Tamil keyboard before generating the certificate.
              </p>
            </div>
          </div>

          {/* Personal Details */}
          <div>
            <h2 className="text-lg font-bold text-gray-900 border-b pb-2 mb-4">Personal Details / தனிப்பட்ட விவரங்கள்</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

              {/* Applicant Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Applicant Name (English) *</label>
                <input
                  required type="text" name="applicantName"
                  value={formData.applicantName}
                  onChange={handleInputChange}
                  onBlur={(e) => handleTranslate(e.target.value, 'applicantName')}
                  className="input-field"
                  placeholder="As per Aadhaar"
                />
              </div>
              <TamilField
                label="விண்ணப்பதாரர் பெயர் (Tamil) — திருத்தலாம்"
                name="applicantNameTamil"
                value={formData.applicantNameTamil}
                onChange={handleInputChange}
                translating={translating.applicantName}
                placeholder="e.g. முத்துசாமி"
              />

              {/* Father / Husband Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Father / Husband Name (English)</label>
                <input
                  type="text" name="fatherName"
                  value={formData.fatherName}
                  onChange={handleInputChange}
                  onBlur={(e) => handleTranslate(e.target.value, 'fatherName')}
                  className="input-field"
                  placeholder="Father's or husband's name"
                />
              </div>
              <TamilField
                label="தந்தை / கணவர் பெயர் (Tamil) — திருத்தலாம்"
                name="fatherNameTamil"
                value={formData.fatherNameTamil}
                onChange={handleInputChange}
                translating={translating.fatherName}
              />

              {/* District */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">District (English) *</label>
                <input
                  required type="text" name="district"
                  value={formData.district}
                  onChange={handleInputChange}
                  onBlur={(e) => handleTranslate(e.target.value, 'district')}
                  className="input-field"
                  placeholder="e.g. Perambalur"
                />
              </div>
              <TamilField
                label="மாவட்டம் (Tamil) — திருத்தலாம்"
                name="districtTamil"
                value={formData.districtTamil}
                onChange={handleInputChange}
                translating={translating.district}
                placeholder="e.g. பெரம்பலூர்"
              />

              {/* Taluk */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Taluk (English) *</label>
                <input
                  required type="text" name="taluk"
                  value={formData.taluk}
                  onChange={handleInputChange}
                  onBlur={(e) => handleTranslate(e.target.value, 'taluk')}
                  className="input-field"
                  placeholder="e.g. Veppur"
                />
              </div>
              <TamilField
                label="வட்டம் (Tamil) — திருத்தலாம்"
                name="talukTamil"
                value={formData.talukTamil}
                onChange={handleInputChange}
                translating={translating.taluk}
                placeholder="e.g. வேப்பூர்"
              />

              {/* Address */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Full Address (English) *</label>
                <input
                  required type="text" name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  onBlur={(e) => handleTranslate(e.target.value, 'address')}
                  className="input-field"
                  placeholder="Door No, Street, Village, District, PIN"
                />
              </div>
              <div className="md:col-span-2">
                <TamilField
                  label="முழு முகவரி (Tamil) — திருத்தலாம்"
                  name="addressTamil"
                  value={formData.addressTamil}
                  onChange={handleInputChange}
                  translating={translating.address}
                  placeholder="கதவு எண், தெரு, கிராமம், மாவட்டம்"
                />
              </div>

              {/* Income (only for income certificate) */}
              {serviceId === 'income-certificate' && (
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Annual Income (₹) *</label>
                  <input
                    required type="number" name="income"
                    onChange={handleInputChange}
                    className="input-field"
                    placeholder="e.g. 150000"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Submit */}
          <div className="pt-6 border-t flex justify-end">
            <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2 px-8">
              {loading
                ? 'Processing…'
                : <><ArrowRight className="w-5 h-5" /> Submit &amp; Download Certificate</>
              }
            </button>
          </div>
        </form>
      </div>

      {/* ────────────────────────────────────────────────────────────────────
          HIDDEN CERTIFICATE TEMPLATE  (Redesigned)
          ▸ A4: 794 × 1123 px @ 96 dpi
          ▸ SINGLE outer border only — no inner double border, no boxed fields
          ▸ Content distributed across the full page with balanced spacing
          ▸ Government-document style: header band → meta row → divider →
            body paragraphs → details grid → footer strip
          ▸ All text: CERT_FONT (uniform Tamil serif)
          ▸ Dynamic values: certBold (fontWeight 700, same font)
          ▸ Numbers: always English digits (never converted)
      ──────────────────────────────────────────────────────────────────── */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: '-9999px',
          left: '-9999px',
          width: '794px',
          height: '1123px',
          overflow: 'hidden',
        }}
      >
        {/* Noto Serif Tamil — ensures uniform Tamil glyph rendering */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Noto+Serif+Tamil:wght@400;600;700&display=swap');
          .cert-root, .cert-root * {
            font-family: ${CERT_FONT} !important;
            -webkit-font-smoothing: antialiased;
            box-sizing: border-box;
          }
        `}</style>

        <div
          ref={receiptRef}
          className="cert-root"
          style={{
            width: '794px',
            height: '1123px',
            backgroundColor: '#ffffff',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {/* ═══════════════════════════════════════════════════════════════
              SINGLE OUTER BORDER — absolutely positioned so it always
              surrounds the page regardless of content height.
          ═══════════════════════════════════════════════════════════════ */}
          <div style={{
            position: 'absolute',
            top: 12, left: 12, right: 12, bottom: 12,
            border: '2px solid #1a1a1a',
            pointerEvents: 'none',
            zIndex: 20,
          }} />

          {/* ═══════════════════════════════════════════════════════════════
              MAIN CONTENT — flex column, full height, padded inside border
          ═══════════════════════════════════════════════════════════════ */}
          <div style={{
            position: 'absolute',
            top: 12, left: 12, right: 12, bottom: 12,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            zIndex: 1,
          }}>

            {/* ── HEADER BAND ─────────────────────────────────────────── */}
            {/* Dark band at top: department name + certificate title      */}
            <div style={{
              backgroundColor: '#1a1a1a',
              padding: '18px 36px 16px',
              textAlign: 'center',
              flexShrink: 0,
            }}>
              <p style={{
                ...certNormal,
                color: '#ffffff',
                fontSize: '13px',
                letterSpacing: '0.12em',
                marginBottom: '6px',
                fontWeight: '600',
              }}>
                தமிழ்நாடு அரசு — வருவாய்த் துறை
              </p>
              <h1 style={{
                ...certBold,
                color: '#ffffff',
                fontSize: '22px',
                letterSpacing: '0.08em',
                margin: 0,
              }}>
                ஒப்புகைச் சீட்டு
              </h1>
              <p style={{
                ...certNormal,
                color: '#cccccc',
                fontSize: '12px',
                letterSpacing: '0.1em',
                marginTop: '5px',
              }}>
                ACKNOWLEDGEMENT RECEIPT
              </p>
            </div>

            {/* ── META ROW: App number | Date | CAN ───────────────────── */}
            {/* Two-column row just below header — no boxes, just text     */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              padding: '14px 36px 12px',
              borderBottom: '1px solid #cccccc',
              flexShrink: 0,
              backgroundColor: '#f7f7f7',
            }}>
              {/* Left: Application number + CAN */}
              <div>
                <p style={{ ...certNormal, fontSize: '13px', margin: '0 0 4px' }}>
                  விண்ணப்ப எண் :{' '}
                  <span style={certBold}>{appNumber}</span>
                </p>
                <p style={{ ...certNormal, fontSize: '13px', margin: 0 }}>
                  CAN எண் :{' '}
                  <span style={certBold}>{canNumber}</span>
                </p>
              </div>
              {/* Right: Date + Service code */}
              <div style={{ textAlign: 'right' }}>
                <p style={{ ...certNormal, fontSize: '13px', margin: '0 0 4px' }}>
                  தேதி :{' '}
                  <span style={certBold}>{currentDate}</span>
                </p>
                <p style={{ ...certNormal, fontSize: '13px', margin: 0 }}>
                  சேவை குறியீடு :{' '}
                  <span style={certBold}>REV-{revCode}</span>
                </p>
              </div>
            </div>

            {/* ── BODY SECTION ────────────────────────────────────────── */}
            {/* Grows to fill available space; all paragraphs justified    */}
            <div style={{
              flex: 1,
              padding: '28px 40px 0px',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
            }}>

              {/* Service name label */}
              <p style={{
                ...certNormal,
                fontSize: '14px',
                textAlign: 'center',
                marginBottom: '22px',
                color: '#444',
                letterSpacing: '0.04em',
                flexShrink: 0,
              }}>
                {tamilServiceName}
              </p>

              {/* ── Primary acknowledgement paragraph ─────────────────── */}
              <p style={{
                ...certNormal,
                fontSize: `${bodyFontSize}px`,
                lineHeight: bodyLineHeight,
                textAlign: 'justify',
                marginBottom: '22px',
                flexShrink: 1,
              }}>
                வருவாய்த் துறையால் வழங்கப்படும் REV-<span style={certBold}>{revCode}</span>{' '}
                {tamilServiceName} பெறுவதற்காக{' '}
                <span style={certBold}>{dispDistrict}</span> மாவட்டம்,{' '}
                <span style={certBold}>{dispAddress}</span>{' '}
                என்ற நிரந்தர முகவரியை கொண்டவரும்,{' '}
                <span style={certBold}>{dispDistrict}</span> மாவட்டம்,{' '}
                <span style={certBold}>{dispAddress}</span>{' '}
                என்ற முகவரியில் தற்போது வசித்து வரும் திரு{' '}
                <span style={certBold}>{dispName}</span>{' '}
                என்பவரிடம் குடிமக்கள் கணக்கு எண் (CAN){' '}
                <span style={certBold}>{canNumber}</span> வாயிலாக{' '}
                <span style={certBold}>{currentDate}</span> அன்று விண்ணப்ப எண்{' '}
                <span style={certBold}>{appNumber}</span>{' '}
                பெற்றமைக்கான ஒப்புகை வழங்கப்படுகிறது.
              </p>

              {/* ── Fee paragraph ─────────────────────────────────────── */}
              <p style={{
                ...certNormal,
                fontSize: `${bodyFontSize}px`,
                lineHeight: bodyLineHeight,
                textAlign: 'justify',
                marginBottom: '28px',
                flexShrink: 0,
              }}>
                இதற்கென மின் மாவட்ட சேவை கட்டணமாக ரூ.{' '}
                <span style={certBold}>60.00/-</span>{' '}
                (ரூபாய் அறுபது மட்டும்) பெறப்பட்டது.
              </p>

              {/* ── Details grid — 2 columns, clean layout ────────────── */}
              {/* No boxes — light separator lines between rows            */}
              <div style={{
                borderTop: '1px solid #cccccc',
                marginBottom: '24px',
                flexShrink: 0,
              }}>
                {[
                  { label: 'விண்ணப்பதாரர் பெயர்', value: dispName },
                  { label: 'நிரந்தர முகவரி', value: dispAddress },
                  { label: 'மாவட்டம்', value: dispDistrict },
                  { label: 'சேவை கட்டணம்', value: 'ரூ. 60.00/- (ரூபாய் அறுபது மட்டும்)' },
                  { label: 'விண்ணப்பம் பெற்ற தேதி', value: currentDate },
                  { label: 'விண்ணப்ப எண்', value: appNumber },
                  { label: 'CAN எண்', value: canNumber },
                ].map(({ label, value }) => (
                  <div key={label} style={{
                    display: 'flex',
                    borderBottom: '1px solid #e8e8e8',
                    padding: '8px 0',
                    alignItems: 'flex-start',
                    gap: '12px',
                  }}>
                    <span style={{
                      ...certNormal,
                      fontSize: '13px',
                      color: '#555',
                      minWidth: '200px',
                      flexShrink: 0,
                    }}>
                      {label}
                    </span>
                    <span style={{ ...certNormal, fontSize: '13px', color: '#555', flexShrink: 0 }}>:</span>
                    <span style={{
                      ...certBold,
                      fontSize: '13px',
                      wordBreak: 'break-word',
                      flex: 1,
                    }}>
                      {value}
                    </span>
                  </div>
                ))}
              </div>

              {/* ── Spacer — pushes footer to bottom ──────────────────── */}
              <div style={{ flex: 1 }} />

              {/* ── Signature row ─────────────────────────────────────── */}
              <div style={{
                display: 'flex',
                justifyContent: 'flex-end',
                marginBottom: '24px',
                flexShrink: 0,
              }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{
                    ...certNormal,
                    fontSize: '12px',
                    color: '#666',
                    borderTop: '1px solid #999',
                    paddingTop: '6px',
                    minWidth: '180px',
                  }}>
                    அலுவலர் கையொப்பம் / முத்திரை
                  </div>
                </div>
              </div>

            </div>{/* end body section */}

            {/* ── FOOTER STRIP ────────────────────────────────────────── */}
            {/* Dark strip at bottom — helpline + status URL              */}
            <div style={{
              backgroundColor: '#f0f0f0',
              borderTop: '1px solid #cccccc',
              padding: '12px 36px',
              flexShrink: 0,
              display: 'flex',
              flexDirection: 'column',
              gap: '5px',
            }}>
              <p style={{
                ...certNormal,
                fontSize: '12px',
                margin: 0,
                color: '#333',
              }}>
                📞 கட்டணமில்லா எண் :{' '}
                <span style={certBold}>18004256000</span>
                {'  '}—{'  '}
                இச்சேவை தொடர்பான புகார் இருப்பின் தொடர்புகொள்ளவும்.
              </p>
              <p style={{
                ...certNormal,
                fontSize: '12px',
                margin: 0,
                color: '#333',
              }}>
                🌐 நிலையறிய :{' '}
                <span style={{ ...certBold, fontSize: '11px' }}>
                  https://tnedistrict.tn.gov.in/tneda/
                </span>
                {'  '}— விண்ணப்ப எண்{' '}
                <span style={certBold}>{appNumber}</span>{' '}
                உள்ளீடு செய்யவும்.
              </p>
            </div>

          </div>{/* end main flex column */}
        </div>{/* end cert-root */}
      </div>{/* end off-screen wrapper */}

    </div>
  );
};

export default ServiceForm;
