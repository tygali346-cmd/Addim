# Addım | Əlçatanlıq platforması

**Addım əlilliyi olan insanların bir məkanın girişinə dair məlumatı səfərdən əvvəl tapmasını asanlaşdırmaq üçün hazırlanmış prototipdir.** İlkin nümunələr Bakı üçündür; yoxlanmış məkan reyestri, maneəsiz marşrut zəmanəti, canlı könüllülük xidməti və ya aktiv iş elanı bazası deyil.

| Bölmə | Bu prototipdə nəyi sınamaq olar? |
|---|---|
| Xəritə | Rampa, lift və digər imkanlara görə süzmək; xəritədən istifadə etmədən siyahıya baxmaq. Məkan məlumatını səfərdən əvvəl yoxlayın. |
| Xidmət bələdçisi | Nümunə mövzulara və köməkçi texnologiyalar barədə açıq resurslara baxmaq. |
| Könüllülük | Məşq suallarını cavablandırmaq; nəticədə heç bir real müraciət göndərilmir. |
| İş imkanları | Nümunə elanlara baxmaq; bunlar vakansiya və ya müraciət kanalı deyil. |

[Auditin xülasəsi](AUDIT/00-EXECUTIVE-SUMMARY.md) · [Buraxılışdan əvvəl yoxlanılası addımlar](AUDIT/OWNER-ACTIONS.md) · [Tərəfdaşlar üçün konsept](PROPOSAL/concept-note.md)

## English | Accessibility pilot prototype

Addım brings together an accessibility map and text list, a service guide, a volunteering practice flow, and sample job listings. The first examples are based in Baku and are **not verified venue records or services**. The map’s directions are a preview, not an audited accessible route. Azerbaijani (`/`) and English (`/en/`) are available for the main guest flows and public information pages. Some authenticated and provider-operated flows still need separate staging checks.

For a proposed pilot, start with one area and co-design with a disability-led organisation. Verify entrances and sources on site, assign a local data steward, and measure whether people can independently find the right entrance before making impact claims. No institutional partnership or funding is claimed.

- [English concept note](PROPOSAL/concept-note.md) and [municipal pilot template](PROPOSAL/municipal-pilot-template.md)
- [Impact framework](AUDIT/impact-framework.md) and [funding pathways](PROPOSAL/target-funders.md)
- [Architecture](docs/architecture.md), [data model](docs/data-model.md), [deployment checklist](docs/deployment.md), [contributing](docs/contributing.md), [security reporting](SECURITY.md)

## Local development and verification

Use Node.js 24. A Gemini key is **not** required to open the guest demo or run the test suite.

```sh
git clone --branch audit/full-overhaul https://github.com/tygali346-cmd/Addim.git
cd Addim
npm ci
npm run dev
```

Open `http://localhost:3000`. Do not sign in to a production Firebase project to test; use a separate staging project or the emulator and synthetic data. The server-side AI and voice endpoints default off. The legacy client PIN is not a second factor and is no longer offered on this branch.

```sh
npm run lint       # TypeScript check
npm run build      # browser and server bundle
npm test           # API and sample export checks
npm run test:rules # separate demo Firebase emulator; Java 21
```

For browser checks, LCP readings, keyboard coverage and known gaps, see [verification notes](AUDIT/FIXES.md) and [the progress log](AUDIT/PROGRESS.md). A loaded map can retain local search/list access when connectivity drops; an offline reload is not supported. Accessibility remains a target, not a formal compliance claim.

**Release status:** this review branch and its protected preview are separate from [the existing public site](https://addim.vercel.app). Do not merge or enable services on the public site without owner approval. See [owner actions](AUDIT/OWNER-ACTIONS.md).
