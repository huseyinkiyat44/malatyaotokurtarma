// Malatya Kurtarıcı — Etkileşim ve Tahmini Fiyat Hesaplayıcı

const vehButtons = document.querySelectorAll('.veh-btn');
const pickupInput = document.getElementById('pickupInput');
const dropoffInput = document.getElementById('dropoffInput');
const unknownDropoff = document.getElementById('unknownDropoff');
const geoBtn = document.getElementById('geoBtn');
const quoteAmt = document.getElementById('quoteAmt');
const quoteDesc = document.getElementById('quoteDesc');
const towForm = document.getElementById('towForm');
const formFeedback = document.getElementById('formFeedback');
const trackForm = document.getElementById('trackForm');
const trackCode = document.getElementById('trackCode');
const trackResult = document.getElementById('trackResult');

let selectedVeh = 'Otomobil';
let selectedMult = 1;

// Dış ilçe ve şehirlerarası isimler (mesafe katsayısı için)
const outerDistricts = [
  'akçadağ', 'darende', 'doğanşehir', 'hekimhan',
  'yazıhan', 'kale', 'pütürge', 'arguvan', 'arapgir', 'kuluncak', 'doğanyol'
];

const intercityPlaces = [
  'adıyaman', 'besni', 'çelikhan', 'gerger', 'gölbaşı', 'kahta', 'samsat', 'sincik', 'tut',
  'gaziantep', 'şahinbey', 'şehitkamil', 'oğuzeli', 'nizip', 'islahiye', 'nurdağı', 'araban', 'karkamış', 'yavuzeli'
];

function updateQuote() {
  const pickup = pickupInput.value.trim().toLowerCase();
  const dropoff = dropoffInput.value.toLowerCase();
  if (!pickup) {
    quoteAmt.textContent = '— ₺';
    quoteDesc.textContent = 'Kaldığınız noktayı seçin, tahmini bütçe burada görünür.';
    return;
  }

  const isIntercity = intercityPlaces.some((d) => pickup.includes(d) || dropoff.includes(d));
  const isOuter = outerDistricts.some((d) => pickup.includes(d) || dropoff.includes(d));

  const baseMin = isIntercity ? 3200 : isOuter ? 1800 : 1100;
  const baseMax = isIntercity ? 5800 : isOuter ? 3400 : 1750;

  const min = Math.round((baseMin * selectedMult) / 50) * 50;
  const max = Math.round((baseMax * selectedMult) / 50) * 50;

  const regionLabel = isIntercity
    ? 'Şehirlerarası / Adıyaman - Gaziantep hattı'
    : isOuter
      ? 'Malatya ilçe bağlantısı'
      : 'Malatya merkez içi';

  quoteAmt.textContent = `${min.toLocaleString('tr-TR')} – ${max.toLocaleString('tr-TR')} ₺`;
  quoteDesc.textContent = `${selectedVeh} · ${regionLabel} tahmini aralık.`;
}

vehButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    vehButtons.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    selectedVeh = btn.dataset.veh;
    selectedMult = parseFloat(btn.dataset.mult || '1');
    updateQuote();
  });
});

pickupInput.addEventListener('input', updateQuote);
dropoffInput.addEventListener('input', updateQuote);

unknownDropoff.addEventListener('change', () => {
  dropoffInput.disabled = unknownDropoff.checked;
  if (unknownDropoff.checked) {
    dropoffInput.value = 'En yakın sanayi / otopark';
  } else {
    dropoffInput.value = '';
  }
  updateQuote();
});

// GPS Konum Alma
geoBtn.addEventListener('click', () => {
  if (!navigator.geolocation) {
    pickupInput.value = 'Yeşilyurt / Malatya (Manuel girin)';
    updateQuote();
    return;
  }
  geoBtn.textContent = 'Konum alınıyor...';
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const lat = pos.coords.latitude.toFixed(4);
      const lng = pos.coords.longitude.toFixed(4);
      pickupInput.value = `Malatya GPS (${lat}, ${lng})`;
      geoBtn.textContent = '📍 Konumumu kullan';
      updateQuote();
    },
    () => {
      geoBtn.textContent = '📍 Konumumu kullan';
      alert('Konum izni alınamadı. Lütfen Malatya içi adresinizi manuel yazın.');
    },
    { timeout: 6000 }
  );
});

// Talep Formu Gönderimi
towForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const pickup = pickupInput.value.trim();
  const name = document.getElementById('nameInput').value.trim();
  const phone = document.getElementById('phoneInput').value.trim();

  if (!pickup || !name || !phone) {
    formFeedback.hidden = false;
    formFeedback.className = 'feedback error';
    formFeedback.textContent = 'Lütfen kaldığınız nokta, ad soyad ve telefon alanlarını doldurun.';
    return;
  }

  const code = `MLT261227-${Math.floor(100 + Math.random() * 900)}`;
  formFeedback.hidden = false;
  formFeedback.className = 'feedback';
  formFeedback.innerHTML = `
    <strong>Talebiniz alındı!</strong> Takip numaranız: <code>${code}</code><br>
    ${pickup} noktasındaki <strong>${selectedVeh}</strong> için en yakın 3 Malatya çekicisine bildirim gönderildi.
  `;
  trackCode.value = code;
});

// Talep Takip
trackForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const code = trackCode.value.trim().toUpperCase();
  if (!code) return;
  trackResult.hidden = false;
  trackResult.innerHTML = `
    <strong>${code}</strong>: Talebiniz aktif. En yakın çekici (Yeşilyurt Bölgesi) 1 dk içinde sizinle iletişime geçecektir.
  `;
});
