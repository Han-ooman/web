# Graph Report - web  (2026-12-18)

## Corpus Check
- 211 files · ~284,370 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 48 file(s) not represented in the graph (top: (none) 12, .sqlite 8, .sqlite-shm 7)

## Summary
- 1258 nodes · 4064 edges · 62 communities (55 shown, 7 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 27 edges (avg confidence: 0.84)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `ce05088d`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- @mantine/core
- useLocalePath
- worker.ts
- kontribusi.tsx
- og.words[.]png.ts
- ColdHostGate
- api-publik.tsx
- usaha-parse.ts
- localePath
- events.ts
- locale-layout.tsx
- event-contribute-form.tsx
- api-client.ts
- react-router
- api.entity.ts
- layanan.ts
- eksplorasi.tsx
- package.json
- trackEvent
- compilerOptions
- hapus-akun.tsx
- devDependencies
- analytics.ts
- rss[.]xml.ts
- dependencies
- sitemap[.]xml.ts
- cuisines.ts
- assert-live-behavior.sh
- sitemap-items.ts
- contribute-form.tsx
- seo.ts
- generate-sitemap.ts
- scripts
- SambasKu Web
- layanan.kontribusi.tsx
- sitemap-http.ts
- word.entity.ts
- sitemap.ts
- react-i18next
- getRateLimitDeviceId
- entry.server.tsx
- apiClient
- sw.js
- user.use-case.ts
- faq-content.ts
- upload-sitemap.sh
- wisata.tsx
- ensure-sitemap-bucket.sh
- encyclopedia.use-case.ts
- lucide-react
- words.$lemma.tsx
- failover.ts
- word.use-case.ts
- usage-labels.ts
- discussion.use-case.ts
- privacy-policy.tsx
- word-view-beacon.test.ts
- usaha-contribute-form.tsx
- failover-policy.test.ts
- overrides
- markdown-html.ts

## God Nodes (most connected - your core abstractions)
1. `localePath()` - 122 edges
2. `isAppLocale()` - 109 edges
3. `useLocalePath()` - 91 edges
4. `buildMetaTags()` - 90 edges
5. `getFixedT()` - 76 edges
6. `trackEvent()` - 74 edges
7. `@mantine/core` - 72 edges
8. `apiClient()` - 61 edges
9. `react-router` - 58 edges
10. `DEFAULT_LOCALE` - 54 edges

## Surprising Connections (you probably didn't know these)
- `Aset media` --references--> `displayImageUrl()`  [INFERRED]
  web/README.md → web/app/presentation/utils/display-image-url.ts
- `LocaleLayoutData` --references--> `AppLocale`  [EXTRACTED]
  web/app/application/i18n/use-locale.ts → web/app/application/i18n/locales.ts
- `EncyclopediaDetailPage()` --indirect_call--> `sendArticleView()`  [INFERRED]
  web/app/routes/encyclopedia.$slug.tsx → web/app/application/use-cases/encyclopedia.use-case.ts
- `meta()` --calls--> `buildMetaTags()`  [EXTRACTED]
  web/app/routes/bejelujur.invite.$token.tsx → web/app/application/utils/seo.ts
- `meta()` --calls--> `buildMetaTags()`  [EXTRACTED]
  web/app/routes/reset-password.tsx → web/app/application/utils/seo.ts

## Import Cycles
- None detected.

## Communities (62 total, 7 thin omitted)

### Community 0 - "@mantine/core"
Cohesion: 0.19
Nodes (16): stripLocalePrefix(), searchWords(), WordSummary, LetterPad(), DirectionLabel(), SearchBar(), SearchBarProps, glossLines() (+8 more)

### Community 1 - "useLocalePath"
Cohesion: 0.06
Nodes (81): useLocalePath(), getDiscussionDetail(), formatDateId(), formatDateTimeId(), cuisineCover(), sendCuisineView(), WordImage, WordImageAttribution (+73 more)

### Community 2 - "worker.ts"
Cohesion: 0.07
Nodes (48): cacheKeyRequest(), cacheKeyUrl(), cacheTtlSeconds(), canonicalCachePath(), freshSeconds(), isCacheableRequest(), isOgImagePath(), isSitemapPath() (+40 more)

### Community 3 - "kontribusi.tsx"
Cohesion: 0.12
Nodes (27): DialectRef, LanguageRef, listDialects(), listLanguages(), listWordClasses(), pickDefaultDialectId(), pickIndonesianLanguage(), pickSambasLanguage() (+19 more)

### Community 4 - "og.words[.]png.ts"
Cohesion: 0.15
Nodes (18): LOGO_DATA_URL, clampLemma(), clampText(), isValidLemma(), lemmaAltFromLocalizedPath(), LOGO_OG_SIZE, OG_CARD_HEIGHT, OG_CARD_WIDTH (+10 more)

### Community 5 - "ColdHostGate"
Cohesion: 0.17
Nodes (7): abortError(), AbortLike, COLD_HOST_MAX_IN_FLIGHT, ColdHostGate, Waiter, acquireApiSlot(), acquireColdSlot()

### Community 6 - "api-publik.tsx"
Cohesion: 0.13
Nodes (16): API_PUBLIK_ATTRIBUTION, API_PUBLIK_BASE, API_PUBLIK_DOCS_URL, API_PUBLIK_INTRO, API_PUBLIK_OPENAPI_PUBLIC_URL, API_PUBLIK_OPENAPI_URL, API_PUBLIK_OUT_OF_SCOPE, ApiPublikScalar() (+8 more)

### Community 7 - "usaha-parse.ts"
Cohesion: 0.16
Nodes (19): fetchUsahaBySlug(), ApiUsaha, ApiUsahaItem, KIND_LABELS, KINDS, mapItem(), mapUsaha(), OPERATIONAL (+11 more)

### Community 8 - "localePath"
Cohesion: 0.05
Nodes (94): getCatalog(), getFixedT(), isAppLocale(), localePath(), buildCuisineJsonLd(), buildCuisineListJsonLd(), buildCuisineListSeo(), isLocale() (+86 more)

### Community 9 - "events.ts"
Cohesion: 0.05
Nodes (52): compressImageForUpload(), PHOTO_UPLOAD_MAX_HEIGHT, PHOTO_UPLOAD_MAX_WIDTH, PHOTO_UPLOAD_QUALITY, buildEventSeoCopy(), eventOgLocale(), EventSeoLabels, interpolate() (+44 more)

### Community 10 - "locale-layout.tsx"
Cohesion: 0.12
Nodes (18): getClientI18n(), createI18nInstance(), LOCALE_COOKIE, fromAcceptLanguage(), localeCookieHeader(), localeCookieValue(), parseCookie(), resolvePreferredLocale() (+10 more)

### Community 11 - "event-contribute-form.tsx"
Cohesion: 0.29
Nodes (8): submitEventContribution(), uploadEventPoster(), fetchEventCategories(), EventContributeForm(), combineLocal(), submit(), SOURCE_TYPES, EventKontribusiPage()

### Community 12 - "api-client.ts"
Cohesion: 0.17
Nodes (11): BejelujorPublicPerson, BejelujorPublicSnapshot, AppError, attempt(), bindSignals(), ErrorPayload, InfraFailure, NotFoundError (+3 more)

### Community 13 - "react-router"
Cohesion: 0.12
Nodes (13): LocaleLayoutData, getPublicProfile(), SLUG_VIEW_PREFIX, SlugViewStorage, AnalyticsEvents, LETTERS, STATUS_COLOR, STATUS_KEY (+5 more)

### Community 14 - "api.entity.ts"
Cohesion: 0.15
Nodes (11): listCategories(), ApiErrorDetail, ApiErrorPayload, ApiResponse, ApiResponseError, ApiResponseSuccess, CursorMeta, CursorPage (+3 more)

### Community 15 - "layanan.ts"
Cohesion: 0.12
Nodes (19): ContentRelatedLink, parseContentRelatedLink(), parseContentRelatedList(), fetchLayananBySlug(), Layanan, LayananCategory, LayananCategoryOption, LayananCategoryWire (+11 more)

### Community 17 - "package.json"
Cohesion: 0.09
Nodes (23): description, engines, node, name, private, type, version, @cloudflare/workers-types (+15 more)

### Community 18 - "trackEvent"
Cohesion: 0.19
Nodes (10): fetchBejelujorPublic(), personLabel(), trackEvent(), BejelujurPublicPage(), loader(), EncyclopediaListPage(), blankMassRows(), KontribusiMassalPage() (+2 more)

### Community 19 - "compilerOptions"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, allowJs, esModuleInterop, forceConsistentCasingInFileNames, isolatedModules, jsx, lib (+12 more)

### Community 20 - "hapus-akun.tsx"
Cohesion: 0.23
Nodes (14): confirmAccountDeletion(), requestAccountDeletion(), resetPassword(), ResetPasswordInput, formError(), HapusAkunPage(), onConfirm(), onRequest() (+6 more)

### Community 21 - "devDependencies"
Cohesion: 0.11
Nodes (19): devDependencies, cf, @cloudflare/vite-plugin, @cloudflare/workers-types, eslint, @eslint/js, eslint-plugin-react, eslint-plugin-react-hooks (+11 more)

### Community 22 - "analytics.ts"
Cohesion: 0.14
Nodes (22): AnalyticsEventName, AnalyticsParams, ensureGtagLoaded(), isGaDebugMode(), isGaEnabled(), measurementId(), scheduleGtagScript(), trackPageView() (+14 more)

### Community 23 - "rss[.]xml.ts"
Cohesion: 0.27
Nodes (9): LatestWord, listLatestWords(), buildRssXml(), RssChannel, RssItem, toRfc822(), loader(), loadLatestWords() (+1 more)

### Community 24 - "dependencies"
Cohesion: 0.11
Nodes (18): dependencies, highlight.js, i18next, isbot, lucide-react, @mantine/code-highlight, @mantine/core, @mantine/hooks (+10 more)

### Community 25 - "sitemap[.]xml.ts"
Cohesion: 0.21
Nodes (13): listEncyclopediaArticles(), listEncyclopediaCategories(), collectVerifiedWords(), fetchCuisines(), EncyclopediaArticleListItem, fetchEncyclopediaArticles(), fetchEvents(), fetchLayanan() (+5 more)

### Community 26 - "cuisines.ts"
Cohesion: 0.22
Nodes (14): fetchCuisineBySlug(), fetchCuisinesFromCdn(), Cuisine, CuisineImage, CuisineSource, parseApiCuisine(), parseCdnCuisines(), parseCuisine() (+6 more)

### Community 27 - "assert-live-behavior.sh"
Cohesion: 0.34
Nodes (12): assert_cache_fill(), assert_cache_fill_or_warm(), assert_shared_cache(), assert_xcache(), check_sitemap(), check_word_page(), fail(), get_headers() (+4 more)

### Community 28 - "sitemap-items.ts"
Cohesion: 0.26
Nodes (11): buildSitemapItems(), lastmodOf(), letterOf(), SITEMAP_OBJECT_KEY, SitemapSlugRef, SitemapSourceWord, SitemapWord, SitemapWordPage (+3 more)

### Community 29 - "contribute-form.tsx"
Cohesion: 0.15
Nodes (20): ACCEPT, ContributeForm(), submit(), errorText(), PhotoDropzone(), slugify(), TYPES, uploadPlaceImage() (+12 more)

### Community 30 - "seo.ts"
Cohesion: 0.10
Nodes (18): sharedInit, AppLocale, AppLocaleConfig, byCode, DEFAULT_LOCALE, LayananSeoLabels, EncyclopediaArticleSeoInput, SAMBAS_ADDRESS (+10 more)

### Community 31 - "generate-sitemap.ts"
Cohesion: 0.26
Nodes (11): ApiPlace, apiListUrl(), CuisinesApiPayload, fetchPlaceSlugs(), fetchSlugPages(), fetchWordPage(), main(), nextListCursor() (+3 more)

### Community 32 - "scripts"
Cohesion: 0.17
Nodes (12): scripts, build, build:staging, deploy, deploy:prebuilt, dev, format, lint (+4 more)

### Community 33 - "SambasKu Web"
Cohesion: 0.20
Nodes (9): Aset media, Deploy, Dikerjakan dengan AI, Lingkungan, SambasKu Web, Scripts, Stack, Struktur singkat (+1 more)

### Community 34 - "layanan.kontribusi.tsx"
Cohesion: 0.27
Nodes (8): fetchKecamatan(), fetchLayananCategories(), day(), GroupList(), loader(), PhoneDraft, LayananListPage(), loader()

### Community 35 - "sitemap-http.ts"
Cohesion: 0.30
Nodes (9): DEFAULT_RETRY_DELAYS_MS, fetchSitemapJson(), FetchSitemapJsonOptions, isInfraStatus(), isRetryableStatus(), parseErrorBody(), retryDelayMs(), retryDelaysMs() (+1 more)

### Community 36 - "word.entity.ts"
Cohesion: 0.14
Nodes (14): MeaningGroup, MeaningGroupMember, RelatedWord, WordAudio, WordClass, WordExample, WordMeaning, WordPronunciation (+6 more)

### Community 37 - "sitemap.ts"
Cohesion: 0.53
Nodes (7): seoLocales(), buildUrlsetXml(), imageEntriesXml(), priorityForLocale(), SitemapImage, xhtmlAlternates(), xmlEscape()

### Community 38 - "react-i18next"
Cohesion: 0.14
Nodes (13): HOME_NAV_HUBS, APP_STORE_URL, PLAY_STORE_URL, isOwnHost(), OWN_HOSTS, withSambaskuUtm(), FaqItem, FaqPage() (+5 more)

### Community 41 - "entry.server.tsx"
Cohesion: 0.33
Nodes (4): streamTimeout, RFC-9110, isbot, react-dom

### Community 42 - "apiClient"
Cohesion: 0.22
Nodes (9): listArticleComments(), listEncyclopediaTags(), listMyEncyclopediaContributions(), sendArticleView(), apiClient(), resolveUrl(), isReplayableMethod(), releaseApiSlot() (+1 more)

### Community 43 - "sw.js"
Cohesion: 0.60
Nodes (3): cachePut(), handleAsset(), handleNavigation()

### Community 49 - "wisata.tsx"
Cohesion: 0.17
Nodes (21): mergeContentRelatedLinks(), fetchPlaces(), ApiImage, mapPlace(), Place, PlaceCategory, placeCategoryLabel(), placeCover() (+13 more)

### Community 51 - "encyclopedia.use-case.ts"
Cohesion: 0.14
Nodes (19): getEncyclopediaArticle(), ListEncyclopediaArticlesParams, submitEncyclopediaContribution(), ArticleDetailResponse, EncyclopediaArticle, EncyclopediaArticleAuthor, EncyclopediaArticleListItem, EncyclopediaCategory (+11 more)

### Community 52 - "lucide-react"
Cohesion: 0.17
Nodes (18): APP_LOCALES, getLocaleConfig(), swapLocalePath(), AppDownloadBadges(), Header(), MobileDrawer, LanguageSwitcher(), LanguageSwitcherPanel() (+10 more)

### Community 53 - "words.$lemma.tsx"
Cohesion: 0.17
Nodes (15): useLocale(), formatWordClass(), formatWordType(), MONTH_NAMES_ID, WordType, groupRelations(), sendWordView(), WordAudioPlayer() (+7 more)

### Community 54 - "failover.ts"
Cohesion: 0.18
Nodes (12): activeTier(), advanceTier(), apiGate, ApiTier, cancelProbe(), coldGate, effectiveIndex(), hasFallbacks() (+4 more)

### Community 55 - "word.use-case.ts"
Cohesion: 0.15
Nodes (20): getWordByLemma(), getWordDetail(), getWordOfDay(), getWotdCoverUrl(), KbbiSuggestion, listWordsAtoZ(), ListWordsParams, SearchWordsParams (+12 more)

### Community 56 - "usage-labels.ts"
Cohesion: 0.21
Nodes (12): WordDetail, BROWSE_EXCLUDED_USAGE_LABELS, label(), PROMINENT_USAGE_LABELS, REGISTER_LABELS, USAGE_LABEL_LABELS, USAGE_LABELS, UsageLabel (+4 more)

### Community 58 - "discussion.use-case.ts"
Cohesion: 0.27
Nodes (8): ListDiscussionsParams, listPublishedDiscussions(), DiscussionPublicDetail, DiscussionPublicImage, DiscussionPublicItem, DiscussionReply, DiscussionReplyStatus, loader()

### Community 59 - "privacy-policy.tsx"
Cohesion: 0.40
Nodes (3): LegalDoc, MarkdownBlocks(), PrivacyPolicyPage()

### Community 60 - "word-view-beacon.test.ts"
Cohesion: 0.48
Nodes (3): recordWordViewOnce(), wordViewKey(), WordViewStorage

### Community 61 - "usaha-contribute-form.tsx"
Cohesion: 0.29
Nodes (9): submitUsahaContribution(), SubmitUsahaContributionInput, fetchUsahaCategories(), UsahaKind, KINDS, UsahaContributeForm(), submit(), UsahaKontribusiPage() (+1 more)

### Community 62 - "failover-policy.test.ts"
Cohesion: 0.43
Nodes (5): decideFailoverStep(), FailoverStep, FailoverStepInput, isAbortError(), sameHost()

### Community 63 - "overrides"
Cohesion: 0.50
Nodes (4): fflate, satori, pnpm, overrides

### Community 64 - "markdown-html.ts"
Cohesion: 0.40
Nodes (4): markdownToSafeHtml(), SANITIZE, marked, sanitize-html

## Knowledge Gaps
- **261 isolated node(s):** `sharedInit`, `AppLocaleConfig`, `byCode`, `ResetPasswordInput`, `ListDiscussionsParams` (+256 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 364 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `@mantine/core` connect `@mantine/core` to `useLocalePath`, `kontribusi.tsx`, `og.words[.]png.ts`, `api-publik.tsx`, `localePath`, `events.ts`, `locale-layout.tsx`, `event-contribute-form.tsx`, `react-router`, `layanan.ts`, `eksplorasi.tsx`, `package.json`, `trackEvent`, `hapus-akun.tsx`, `analytics.ts`, `contribute-form.tsx`, `seo.ts`, `layanan.kontribusi.tsx`, `word.entity.ts`, `react-i18next`, `wisata.tsx`, `lucide-react`, `words.$lemma.tsx`, `word.use-case.ts`, `usage-labels.ts`, `privacy-policy.tsx`, `usaha-contribute-form.tsx`?**
  _High betweenness centrality (0.064) - this node is a cross-community bridge._
- **Why does `localePath()` connect `localePath` to `@mantine/core`, `useLocalePath`, `kontribusi.tsx`, `api-publik.tsx`, `events.ts`, `locale-layout.tsx`, `event-contribute-form.tsx`, `react-router`, `eksplorasi.tsx`, `trackEvent`, `hapus-akun.tsx`, `rss[.]xml.ts`, `seo.ts`, `layanan.kontribusi.tsx`, `sitemap.ts`, `react-i18next`, `wisata.tsx`, `lucide-react`, `words.$lemma.tsx`, `word.use-case.ts`, `privacy-policy.tsx`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._
- **Why does `apiClient()` connect `apiClient` to `@mantine/core`, `useLocalePath`, `kontribusi.tsx`, `ColdHostGate`, `usaha-parse.ts`, `localePath`, `events.ts`, `event-contribute-form.tsx`, `api-client.ts`, `react-router`, `api.entity.ts`, `layanan.ts`, `trackEvent`, `hapus-akun.tsx`, `rss[.]xml.ts`, `sitemap[.]xml.ts`, `cuisines.ts`, `contribute-form.tsx`, `getRateLimitDeviceId`, `user.use-case.ts`, `wisata.tsx`, `encyclopedia.use-case.ts`, `words.$lemma.tsx`, `failover.ts`, `word.use-case.ts`, `discussion.use-case.ts`, `privacy-policy.tsx`, `usaha-contribute-form.tsx`, `failover-policy.test.ts`?**
  _High betweenness centrality (0.061) - this node is a cross-community bridge._
- **What connects `sharedInit`, `AppLocaleConfig`, `byCode` to the rest of the system?**
  _261 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `useLocalePath` be split into smaller, more focused modules?**
  _Cohesion score 0.0578790141896938 - nodes in this community are weakly interconnected._
- **Should `worker.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07431693989071038 - nodes in this community are weakly interconnected._
- **Should `kontribusi.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.11553030303030302 - nodes in this community are weakly interconnected._