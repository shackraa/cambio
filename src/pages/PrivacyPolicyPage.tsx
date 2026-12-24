import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useLangStore } from '../store/useLangStore';
import { applyPageSEO } from '../utils/seo';

export function PrivacyPolicyPage() {
  const lang = useLangStore((s) => s.lang);
  const tr = lang === 'tr';

  useEffect(() => {
    applyPageSEO({
      lang,
      canonicalPath: '/privacy',
      title: tr ? 'Gizlilik Politikası | PlayCambio' : 'Privacy Policy | PlayCambio',
      description: tr
        ? 'PlayCambio gizlilik politikası, çerezler, Google Analytics, Microsoft Clarity ve Google AdSense hakkında bilgilendirme.'
        : 'Privacy Policy for PlayCambio covering cookies, local storage, Google Analytics, Microsoft Clarity, and Google AdSense.',
    });
  }, [lang, tr]);

  return (
    <div className="min-h-dvh w-full px-4 sm:px-6 py-8 relative z-10 flex flex-col items-center">
      <div className="w-full max-w-3xl flex flex-col gap-5">
        <header className="flex items-center justify-between">
          <Link
            to="/"
            className="btn-emerald-3d px-4 py-2 rounded-xl text-xs font-extrabold uppercase tracking-wider"
          >
            ← {tr ? 'Ana Sayfaya Dön' : 'Back to Home'}
          </Link>
        </header>

        <article className="luxury-panel rounded-[28px] p-6 sm:p-8 flex flex-col gap-4 text-sm text-emerald-100/85 leading-relaxed">
          <h1 className="text-2xl sm:text-3xl font-black text-[#fdf6e3]">
            {tr ? 'Gizlilik Politikası' : 'Privacy Policy'}
          </h1>
          <p className="text-xs text-emerald-200/65">
            {tr ? 'Son güncelleme: 24 Aralık 2026' : 'Last updated: December 24, 2026'}
          </p>

          <h2 className="text-base font-black text-[#f7e2ab] pt-2">
            {tr ? '1. Toplanan Veriler' : '1. Information We Collect'}
          </h2>
          <p>
            {tr
              ? 'PlayCambio üyelik gerektirmez ve kişisel kimlik bilginizi (e-posta, telefon, şifre) toplamaz. Seçtiğiniz oyuncu rumuzu, kart sırtı tercihiniz, oyun istatistikleriniz ve skor takipçisi verileriniz yalnızca kendi cihazınızdaki tarayıcı belleğinde (localStorage / sessionStorage) saklanır.'
              : 'PlayCambio does not require account registration and does not collect personal contact details such as your email address or phone number. Your chosen nickname, card skin preferences, local game statistics, and score tracker rounds are stored locally in your browser (localStorage / sessionStorage).'}
          </p>

          <h2 className="text-base font-black text-[#f7e2ab] pt-2">
            {tr ? '2. Analitik & Performans (Google Analytics ve Microsoft Clarity)' : '2. Analytics (Google Analytics & Microsoft Clarity)'}
          </h2>
          <p>
            {tr
              ? 'Oyunu geliştirmek ve kullanıcı deneyimini iyileştirmek için Google Analytics 4 ve Microsoft Clarity kullanıyoruz. Bu araçlar anonim kullanım istatistikleri, sayfa görüntülemeleri ve etkileşim ısı haritaları toplar.'
              : 'We use Google Analytics 4 and Microsoft Clarity to understand how players use PlayCambio and improve performance and gameplay. These services collect anonymized usage metrics, page views, and interaction heatmaps.'}
          </p>

          <h2 className="text-base font-black text-[#f7e2ab] pt-2">
            {tr ? '3. Reklamlar ve Çerezler (Google AdSense)' : '3. Advertising & Cookies (Google AdSense)'}
          </h2>
          <p>
            {tr
              ? 'PlayCambio’yu ücretsiz tutmak için Google AdSense reklamları gösterebiliriz. Google ve iş ortakları, bu siteye ve diğer web sitelerine yaptığınız ziyaretlere dayalı reklamlar sunmak için çerezler kullanabilir. Kişiselleştirilmiş reklamları Google Reklam Ayarları üzerinden dilediğiniz zaman kapatabilirsiniz.'
              : 'To keep PlayCambio free to play, we may display ads served by Google AdSense. Third-party vendors, including Google, use cookies to serve ads based on prior visits to this website or other websites. You may opt out of personalized advertising by visiting Google Ads Settings.'}
          </p>

          <h2 className="text-base font-black text-[#f7e2ab] pt-2">
            {tr ? '4. İletişim' : '4. Contact'}
          </h2>
          <p>
            {tr
              ? 'Gizlilikle ilgili sorularınız için GitHub üzerinden (github.com/shackraa/cambio) bizimle iletişime geçebilirsiniz.'
              : 'If you have any questions about this Privacy Policy, you can reach the developer via GitHub at github.com/shackraa/cambio.'}
          </p>
        </article>
      </div>
    </div>
  );
}
