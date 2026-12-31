// Game texts: uz, ru, en come from the call; the other languages are looked up by the English text.
// Numbers are written as # in the keys. Column order: fa ar vi es pt tr id.
import { getLang } from './i18n'

const ORDER = ['fa', 'ar', 'vi', 'es', 'pt', 'tr', 'id']
const TEXT: Record<string, string> = {
  'Today': 'امروز|اليوم|Hôm nay|Hoy|Hoje|Bugün|Hari ini',
  'tries': 'تلاش|محاولات|lượt|intentos|tentativas|hak|kesempatan',
  'Level': 'سطح|المستوى|Cấp|Nivel|Nível|Seviye|Level',
  'Best': 'رکورد|الأفضل|Kỷ lục|Mejor|Recorde|En iyi|Terbaik',
  'No best score yet': 'هنوز رکوردی نیست|لا يوجد رقم قياسي بعد|Chưa có kỷ lục|Aún sin récord|Ainda sem recorde|Henüz rekor yok|Belum ada rekor',
  'Back tomorrow': 'فردا برگردید|عُد غدًا|Mai quay lại|Vuelve mañana|Volte amanhã|Yarın gel|Kembali besok',
  'SHIELD': 'سپر|درع|KHIÊN|ESCUDO|ESCUDO|KALKAN|PERISAI',
  'SHIP UPGRADED': 'سفینه ارتقا یافت|تمت ترقية السفينة|TÀU ĐÃ NÂNG CẤP|NAVE MEJORADA|NAVE MELHORADA|GEMİ GÜÇLENDİ|KAPAL DITINGKATKAN',
  'GREAT!': 'عالی!|رائع!|TUYỆT!|¡GENIAL!|ÓTIMO!|HARİKA!|HEBAT!',
  'FRENZY': 'طوفان|هيجان|CUỒNG NHIỆT|FRENESÍ|FRENESI|ÇILGINLIK|MENGGILA',
  'FREEZE': 'یخ‌زدگی|تجميد|ĐÓNG BĂNG|CONGELAR|CONGELAR|DONDURMA|BEKU',
  'Piano': 'پیانو|بيانو|Dương cầm|Piano|Piano|Piyano|Piano',
  'Tap every tile. Miss none.': 'همه کاشی‌ها را بزنید. هیچ‌کدام را جا نیندازید.|اضغط كل البلاطات ولا تفوّت أيًا منها.|Chạm mọi ô. Đừng bỏ sót.|Toca todas las fichas. No falles.|Toque em todas as peças. Não perca nenhuma.|Her karoya dokun. Hiçbirini kaçırma.|Ketuk semua ubin. Jangan terlewat.',
  'Egg Ninja': 'نینجای تخم‌مرغ|نينجا البيض|Ninja Trứng|Ninja de huevos|Ninja dos ovos|Yumurta Ninja|Ninja Telur',
  'Slice eggs, avoid bombs. # lives.': 'تخم‌مرغ‌ها را ببرید، از بمب دوری کنید. ۳ جان.|اقطع البيض وتجنّب القنابل. ٣ أرواح.|Chém trứng, tránh bom. # mạng.|Corta huevos, evita bombas. # vidas.|Corte ovos, evite bombas. # vidas.|Yumurtaları kes, bombadan kaç. # can.|Iris telur, hindari bom. # nyawa.',
  'I reached level #! Score: #. Can you beat me?': 'به سطح # رسیدم! امتیاز: #. می‌توانی ببری؟|وصلت إلى المستوى #! النتيجة: #. هل تغلبني؟|Tôi đạt cấp #! Điểm: #. Bạn thắng nổi không?|¡Llegué al nivel #! Puntos: #. ¿Me superas?|Cheguei ao nível #! Pontos: #. Consegue me vencer?|# seviyesine ulaştım! Skor: #. Beni geçebilir misin?|Aku mencapai level #! Skor: #. Bisa kalahkan aku?',
  'My new record: #! Can you beat me?': 'رکورد جدیدم: #! می‌توانی ببری؟|رقمي الجديد: #! هل تغلبني؟|Kỷ lục mới của tôi: #! Bạn thắng nổi không?|Mi nuevo récord: #. ¿Me superas?|Meu novo recorde: #! Consegue me vencer?|Yeni rekorum: #! Geçebilir misin?|Rekor baruku: #! Bisa kalahkan aku?',
  'Slice eggs, not bombs': 'تخم‌مرغ ببرید، نه بمب|اقطع البيض لا القنابل|Chém trứng, đừng chém bom|Corta huevos, no bombas|Corte ovos, não bombas|Bombayı değil yumurtayı kes|Iris telur, bukan bom',
  'Tap the falling tiles': 'کاشی‌های افتان را بزنید|اضغط البلاطات الساقطة|Chạm các ô đang rơi|Toca las fichas que caen|Toque nas peças que caem|Düşen karolara dokun|Ketuk ubin yang jatuh',
  'Tap to fly': 'برای پرواز ضربه بزنید|اضغط لتطير|Chạm để bay|Toca para volar|Toque para voar|Uçmak için dokun|Ketuk untuk terbang',
  'Drag left and right': 'به چپ و راست بکشید|اسحب يمينًا ويسارًا|Kéo sang trái và phải|Desliza a los lados|Arraste para os lados|Sağa sola sürükle|Geser kiri dan kanan',
  'All # tries used today.': 'هر # تلاش امروز استفاده شد.|استُخدمت محاولات اليوم الـ#.|Đã dùng hết # lượt hôm nay.|Usaste los # intentos de hoy.|As # tentativas de hoje acabaram.|Bugünkü # hak bitti.|# kesempatan hari ini sudah habis.',
  'No connection.': 'اتصال برقرار نیست.|لا يوجد اتصال.|Mất kết nối.|Sin conexión.|Sem conexão.|Bağlantı yok.|Tidak ada koneksi.',
  'BRONZE': 'برنز|برونز|ĐỒNG|BRONCE|BRONZE|BRONZ|PERUNGGU',
  'SILVER': 'نقره|فضة|BẠC|PLATA|PRATA|GÜMÜŞ|PERAK',
  'GOLD': 'طلا|ذهب|VÀNG|ORO|OURO|ALTIN|EMAS',
  'NEW RECORD!': 'رکورد جدید!|رقم قياسي جديد!|KỶ LỤC MỚI!|¡NUEVO RÉCORD!|NOVO RECORDE!|YENİ REKOR!|REKOR BARU!',
  'GO!': 'برو!|انطلق!|BẮT ĐẦU!|¡YA!|VAI!|BAŞLA!|MULAI!',
  'Sound': 'صدا|الصوت|Âm thanh|Sonido|Som|Ses|Suara',
  'Close': 'بستن|إغلاق|Đóng|Cerrar|Fechar|Kapat|Tutup',
  'Level # reached!': 'به سطح # رسیدید!|وصلت إلى المستوى #!|Đã đạt cấp #!|¡Nivel # alcanzado!|Nível # alcançado!|# seviyesine ulaştın!|Level # tercapai!',
  'New record!': 'رکورد جدید!|رقم قياسي جديد!|Kỷ lục mới!|¡Nuevo récord!|Novo recorde!|Yeni rekor!|Rekor baru!',
  'Bronze': 'برنز|برونزية|Đồng|Bronce|Bronze|Bronz|Perunggu',
  'Silver': 'نقره|فضية|Bạc|Plata|Prata|Gümüş|Perak',
  'Gold': 'طلا|ذهبية|Vàng|Oro|Ouro|Altın|Emas',
  'Your best': 'رکورد شما|أفضل نتيجة لك|Kỷ lục của bạn|Tu récord|Seu recorde|Rekorun|Rekormu',
  'Play longer and better for more ♤ · # a day': 'بیشتر و بهتر بازی کنید تا ♤ بیشتر بگیرید · # بار در روز|العب أطول وأفضل لتربح ♤ أكثر · # مرات يوميًا|Chơi lâu và hay hơn để thêm ♤ · # lượt/ngày|Juega más y mejor para más ♤ · # al día|Jogue mais e melhor para ganhar mais ♤ · # por dia|Daha uzun ve iyi oyna, daha çok ♤ kazan · günde #|Main lebih lama dan jago untuk ♤ lebih · # per hari',
  'Show off': 'پز بده|تباهَ|Khoe ngay|Presumir|Exibir|Hava at|Pamer',
}

export const say = (uz: string, ru: string, en: string) => {
  const lang = getLang() as string
  if (lang === 'uz') return uz
  if (lang === 'ru') return ru
  const nums = en.match(/\d+/g) ?? []
  const found = TEXT[en.replace(/\d+/g, '#')]?.split('|')[ORDER.indexOf(lang)]
  let i = 0
  return found ? found.replace(/#/g, () => nums[i++] ?? '') : en
}
