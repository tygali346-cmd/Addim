import { useEffect } from 'react';
import { useLocale } from '../i18n';

export type PublicPage = 'partners' | 'privacy' | 'terms' | 'accessibility' | 'cookies' | 'responsible-ai' | 'changelog';
type Pair = readonly [string, string];
type Section = { title: Pair; text: Pair };
const sections: Record<PublicPage, Section[]> = {
  partners: [
    { title: ['Problem', 'The problem'], text: ['Məkanın girişində rampa və ya lift olub-olmadığını yola çıxmazdan əvvəl öyrənmək çətindir. Xidmət məlumatları müxtəlif mənbələrə bölünüb.', 'People often cannot tell before travelling whether an entrance has a ramp or a lift. Information about public services is spread across different providers.'] },
    { title: ['Addım nə edir?', 'What Addım does'], text: ['Addım dörd istiqaməti birləşdirən prototipdir: əlçatanlıq xəritəsi, xidmət bələdçisi, könüllülük və iş imkanları. Xəritədə filtr və siyahı işləyir; məkan qeydləri ilkin məlumatdır. Bələdçi, könüllülük və iş hissələrində nümunələr var; onlar rəsmi reyestr, könüllü dispetçer xidməti və ya təsdiqli vakansiya axını deyil.', 'Addım is a four-module prototype: accessibility map, service guide, volunteering and employment. The map filters and list work; venue records are preliminary. The other modules contain examples, not an official service registry, volunteer dispatch system or verified vacancy feed.'] },
    { title: ['Pilot necə işləyə bilər?', 'How a pilot could work'], text: ['Bir bələdiyyə, universitet və ya QHT ilə bir ərazidən başlayaq. Əlilliyi olan insanlarla birgə meyarları seçək, məkanları yerində yoxlayaq, giriş fotosunu və yoxlama tarixini əlavə edək. Yerli xidmətlər üçün mənbə və məlumatı yeniləyən tərəf müəyyən edilsin.', 'Start with one district and a municipality, university or disability-led organisation. Co-design the criteria, audit venues on site, attach entrance photos and verification dates, and identify named owners for maintaining local service records.'] },
    { title: ['Nəyi ölçərik?', 'What we would measure'], text: ['Yoxlanmış məkanların sayı, məlumatın yenilənmə müddəti və istifadəçinin düzgün giriş məlumatını müstəqil tapa bilməsi. Rəqəmlər pilotdan əvvəl baza ölçümü kimi toplanacaq; cari təsir iddiası deyil.', 'Track verified venues, record freshness and whether participants find the correct entrance independently. Establish baselines before setting targets; these are planned metrics, not current impact claims.'] },
    { title: ['Növbəti addım', 'Next step'], text: ['Pilotun ərazisini, yerli məlumat sahibini, dilləri və hostinq tələblərini razılaşdıraq. İstehsal hostinqi, məlumat məsuliyyəti və lisenziya şərtləri pilotdan əvvəl ayrıca yazılı razılaşdırılmalıdır.', 'Agree the pilot area, local data steward, languages and hosting requirements. Production hosting, data responsibility and licensing must be agreed in writing before a pilot. No partners or deployments are claimed here.'] }
  ],
  privacy: [
    { title: ['Əhatə və status', 'Scope and status'], text: ['Bu ilkin məxfilik mətnidir. Nəzarətçinin adı, əlaqə ünvanı, hüquqi əsaslar və saxlanma müddətləri real pilotdan əvvəl təsdiqlənməlidir.', 'This is a preliminary privacy notice. The controller, contact channel, lawful bases and retention periods must be confirmed before a live pilot.'] },
    { title: ['Hansı məlumat emal oluna bilər?', 'What may be processed?'], text: ['Daxilolma, profil, məkan təklifi, rəy və geribildirim məlumatları, eləcə də seçdiyiniz cihaz ayarları. Xəritə provayderi xəritə sorğusunu, seçildikdə AI və səs provayderləri göndərilən mətn və ya səsə aid məlumatları emal edə bilər.', 'Authentication, profile, venue suggestions, reviews, feedback and device preferences may be processed. Map providers receive map requests. When chosen, AI and speech providers may process submitted text or speech-related data.'] },
    { title: ['Həssas məlumat və ötürmə', 'Sensitive data and transfers'], text: ['Tibbi sənəd, əlillik statusu və digər şəxsi məlumatları açıq rəyə və ya köməkçiyə yazmayın. Tətbiq olunan yurisdiksiya üzrə həssas məlumat üçün hüquqi əsas, Google/Firebase və digər provayderlərin şərtləri, beynəlxalq ötürmə və saxlanma qaydaları hüquqi baxışda ayrıca dəqiqləşdirilməlidir.', 'Do not put medical records, disability status or other sensitive details in public reviews or the assistant. Confirm special-category conditions, Google/Firebase and other processor terms, international transfers and retention for the applicable jurisdiction before collecting such data.'] },
    { title: ['Hüquqlar və saxlanma', 'Rights and retention'], text: ['Qanun tətbiq edilirsə, məlumatı görmək, düzəliş və silinmə istəmək, emala etiraz və digər hüquqlar mövcud ola bilər. Pilotdan əvvəl məxfi müraciət kanalı və silmə qaydası elan edilməlidir. Brauzer yaddaşını silmək serverdəki məlumatı silmir.', 'Depending on applicable law, access, correction, deletion, objection and other rights may apply. A private rights request channel, retention schedule and deletion process must be published before a pilot. Clearing browser storage does not erase server records.'] }
  ],
  terms: [
    { title: ['Sınaq versiyası', 'Prototype use'], text: ['Xəritə, bələdçi və iş məlumatları yoxlanmış rəsmi tövsiyə deyil. Yola çıxmazdan və müraciət etməzdən əvvəl məlumatı xidmət və ya məkanla təsdiqləyin.', 'Map, guide and job data are not verified official advice. Confirm opening, access and application details with the venue or service before relying on them.'] },
    { title: ['İştirak qaydaları', 'Participation'], text: ['Yalnız paylaşmağa icazəniz olan məlumatı göndərin. Başqa şəxsin məlumatını, saxta rəy və ya zərərli məzmun göndərməyin. Nümunə missiyalar real yardım çağırışı deyil.', 'Submit only information you are allowed to share. Do not post another person’s data, fake reviews or abusive content. Sample missions are not real requests for assistance.'] }
  ],
  accessibility: [
    { title: ['Hədəf və status', 'Target and status'], text: ['Hədəf WCAG 2.2 AA-dır; tam uyğunluq hələ təsdiqlənməyib. Xəritə üzrə yazılı siyahı və filtr var. Xəritə marşrutu yoxlanmış maneəsiz marşrut deyil.', 'The target is WCAG 2.2 AA; full conformance has not been verified. A text list and filters are available as a map alternative. Route previews are not verified accessible routes.'] },
    { title: ['Məlum məhdudiyyətlər', 'Known limitations'], text: ['Xarici xəritə, giriş və media xidmətləri platformaya aid olmayan maneələr yarada bilər. Davamlı yoxlama üçün klaviatura, ekran oxuyucu və yüksək böyütmə sınaqları tamamlanmalıdır.', 'External map, sign-in and media providers may have barriers outside this platform. Keyboard, screen-reader and high-zoom checks need to be completed as part of routine verification.'] },
    { title: ['Maneəni bildirin', 'Report a barrier'], text: ['Layihənin GitHub səhifəsində yalnız ictimai paylaşmağa uyğun maneəni, səhifənin adını və cihaz növünü qeyd edin. Tibbi və ya şəxsi məlumat yazmayın. Məxfi dəstək kanalı pilotdan əvvəl təsdiqlənməlidir.', 'Use the project’s GitHub page only for public-safe reports, stating the page name and device type. Do not post personal or medical information. A private support channel must be agreed before the pilot.'] }
  ],
  cookies: [
    { title: ['Cihazda saxlanan məlumat', 'Information stored on this device'], text: ['Dil seçimi, əlçatanlıq ayarları və bəzi qonaq rejimi məlumatları brauzerdə qala bilər. Firebase giriş sessiyasını idarə edir. Brauzer ayarlarında bu yaddaşı təmizləyə bilərsiniz.', 'Language, accessibility settings and some guest-mode state may stay in the browser. Firebase manages the sign-in session. You can clear this storage through browser settings.'] },
    { title: ['Analitika', 'Analytics'], text: ['Bu prototipdə ayrıca analitika konfiqurasiyası təsdiqlənməyib. Gələcəkdə zəruri olmayan izləmə qoşularsa, tətbiq edilən qanuna uyğun olaraq əvvəlcə məlumatlandırma və lazım gəldikdə razılıq təmin edilməlidir.', 'No separate analytics configuration has been confirmed for this prototype. If non-essential tracking is added, provide notice and obtain consent where applicable before it runs.'] }
  ],
  'responsible-ai': [
    { title: ['Köməkçi nə edir?', 'What the assistant does'], text: ['Gemini platformadakı bölmələri izah etməyə və ilkin bələdçilik verməyə kömək edə bilər. Cavablar səhv ola bilər və insan tərəfindən təsdiqlənmiş məlumat deyil.', 'Gemini may explain platform features and provide initial guidance. Responses can be wrong and are not human-verified.'] },
    { title: ['Məhdudiyyət və şəxsi məlumat', 'Limits and personal data'], text: ['Bu xidmət diaqnoz, hüquqi məsləhət, təcili yardım və ya maneəsiz giriş zəmanəti vermir. Tibbi və şəxsi məlumatı yazmayın. Səsdən yalnız istəyə bağlı istifadə edin. Provayderin saxlanma və təlim şərtləri təsdiqlənmədən bu barədə zəmanət verilmir.', 'This is not diagnosis, legal advice, emergency assistance or a guarantee of accessible entry. Do not submit medical or confidential information. Voice use is optional. No promise about provider retention or training is made without verifying provider terms.'] }
  ],
  changelog: [
    { title: ['Xəritə prototipi', 'Map prototype'], text: ['Axtarış və əlçatanlıq filtrləri ön sıraya çəkildi, xəritəsiz siyahı və sadələşdirilmiş məkan kartları əlavə edildi. BDU kampus ünvanı düzəldildi. Məkan və istiqamət məlumatları ilkin kimi işarələnir.', 'Search and accessibility filters moved to the front, with a map-free list and clearer venue cards. The Baku State University campus address was corrected. Venue features and directions are marked as preliminary.'] },
    { title: ['Beynəlxalq hazırlıq qolu', 'International readiness branch'], text: ['Audit və tərəfdaş sənədləri bu inkişaf qoluna aiddir. Canlı sayta keçid, hüquqi baxış və real məkan yoxlamaları ayrıca mərhələdir.', 'Audit and partner materials describe this development branch. Production rollout, legal review and real venue verification are separate steps.'] }
  ]
};

export function PublicInfoPage({ page }: { page: PublicPage }) {
  const { tr, t, language } = useLocale();
  useEffect(() => {
    const previous = document.title;
    document.title = t(page) + ' | Addım';
    return () => { document.title = previous; };
  }, [language, page]);
  return <article className="mx-auto max-w-3xl rounded-3xl border border-slate-200 bg-slate-50 p-5 text-slate-950 md:p-9">
    <p className="text-sm font-semibold text-emerald-900">{t('prototype')}</p>
    <h1 className="mt-2 text-3xl font-bold md:text-4xl">{t(page)}</h1>
    {page !== 'partners' && page !== 'changelog' && <p className="mt-3 rounded-lg bg-amber-100 px-3 py-2 text-sm font-medium text-amber-950">{t('draft')}</p>}
    <div className="mt-6 space-y-6">
      {sections[page].map(({title, text}) => <section key={title[1]}>
        <h2 className="text-xl font-semibold">{tr(...title)}</h2>
        <p className="mt-1 leading-relaxed text-slate-800">{tr(...text)}</p>
      </section>)}
    </div>
    {(page === 'partners' || page === 'accessibility' || page === 'changelog') && <a className="mt-6 inline-flex min-h-11 items-center font-semibold text-emerald-900 underline underline-offset-4" href="https://github.com/tygali346-cmd/Addim">{tr('Layihənin kodu və ictimai əlaqə', 'Project source and public contact')}</a>}
  </article>;
}
