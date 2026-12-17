# Graph Report - web  (2026-12-18)

## Corpus Check
- 213 files · ~284,869 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 48 file(s) not represented in the graph (top: (none) 12, .sqlite 8, .sqlite-shm 7)

## Summary
- 1267 nodes · 4098 edges · 58 communities (53 shown, 5 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 27 edges (avg confidence: 0.84)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `fd167e1d`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- locale-layout.tsx
- usaha.$slug.tsx
- worker.ts
- kontribusi.tsx
- og.words[.]png.ts
- ColdHostGate
- api-publik.tsx
- usaha-parse.ts
- localePath
- events.ts
- acara.tsx
- seo.ts
- api-client.ts
- useLocalePath
- locales.ts
- @mantine/core
- eksplorasi.tsx
- package.json
- bejelujur.public.$slug.tsx
- compilerOptions
- displayImageUrl
- devDependencies
- analytics.ts
- hapus-akun.tsx
- dependencies
- search.tsx
- generate-sitemap.ts
- assert-live-behavior.sh
- api.entity.ts
- event-contribute-form.tsx
- DEFAULT_LOCALE
- ruang-diskusi.$id.tsx
- scripts
- SambasKu Web
- contribute-form.tsx
- sitemap-http.ts
- word.entity.ts
- usaha-contribute-form.tsx
- layanan-seo.ts
- entry.server.tsx
- apiClient
- sw.js
- faq-content.ts
- upload-sitemap.sh
- wisata.$slug.tsx
- ensure-sitemap-bucket.sh
- encyclopedia.use-case.ts
- trackEvent
- failover.ts
- word.use-case.ts
- usage-labels.ts
- discussion.use-case.ts
- privacy-policy.tsx
- syarat-ketentuan.tsx
- overrides
- markdown-html.ts
- react

## God Nodes (most connected - your core abstractions)
1. `localePath()` - 124 edges
2. `isAppLocale()` - 111 edges
3. `useLocalePath()` - 91 edges
4. `buildMetaTags()` - 90 edges
5. `getFixedT()` - 76 edges
6. `trackEvent()` - 74 edges
7. `@mantine/core` - 72 edges
8. `apiClient()` - 61 edges
9. `react-router` - 59 edges
10. `DEFAULT_LOCALE` - 55 edges

## Surprising Connections (you probably didn't know these)
- `Aset media` --references--> `displayImageUrl()`  [INFERRED]
  web/README.md → web/app/presentation/utils/display-image-url.ts
- `Layout()` --calls--> `isAppLocale()`  [EXTRACTED]
  web/app/root.tsx → web/app/application/i18n/locales.ts
- `loader()` --calls--> `localePath()`  [EXTRACTED]
  web/app/routes/legacy-redirect.tsx → web/app/application/i18n/locales.ts
- `meta()` --calls--> `buildMetaTags()`  [EXTRACTED]
  web/app/routes/bejelujur.invite.$token.tsx → web/app/application/utils/seo.ts
- `meta()` --calls--> `buildMetaTags()`  [EXTRACTED]
  web/app/routes/reset-password.tsx → web/app/application/utils/seo.ts

## Import Cycles
- None detected.

## Communities (58 total, 5 thin omitted)

### Community 0 - "locale-layout.tsx"
Cohesion: 0.08
Nodes (31): getClientI18n(), createI18nInstance(), APP_LOCALES, LOCALE_COOKIE, fromAcceptLanguage(), localeCookieHeader(), localeCookieValue(), parseCookie() (+23 more)

### Community 1 - "usaha.$slug.tsx"
Cohesion: 0.13
Nodes (29): formatDateTimeId(), sendCuisineView(), fetchEventBySlug(), fetchEventImages(), recordSlugViewOnce(), SLUG_VIEW_PREFIX, slugViewKey(), SlugViewStorage (+21 more)

### Community 2 - "worker.ts"
Cohesion: 0.07
Nodes (48): cacheKeyRequest(), cacheKeyUrl(), cacheTtlSeconds(), canonicalCachePath(), freshSeconds(), isCacheableRequest(), isOgImagePath(), isSitemapPath() (+40 more)

### Community 3 - "kontribusi.tsx"
Cohesion: 0.12
Nodes (27): DialectRef, LanguageRef, listDialects(), listLanguages(), listWordClasses(), pickDefaultDialectId(), pickIndonesianLanguage(), pickSambasLanguage() (+19 more)

### Community 4 - "og.words[.]png.ts"
Cohesion: 0.14
Nodes (19): LOGO_DATA_URL, clampLemma(), clampText(), isValidLemma(), OG_FALLBACK_PNG, ogPngResponse(), LOGO_OG_SIZE, OG_CARD_HEIGHT (+11 more)

### Community 5 - "ColdHostGate"
Cohesion: 0.12
Nodes (12): abortError(), AbortLike, COLD_HOST_MAX_IN_FLIGHT, ColdHostGate, Waiter, acquireApiSlot(), acquireColdSlot(), decideFailoverStep() (+4 more)

### Community 6 - "api-publik.tsx"
Cohesion: 0.16
Nodes (13): API_PUBLIK_ATTRIBUTION, API_PUBLIK_BASE, API_PUBLIK_DOCS_URL, API_PUBLIK_INTRO, API_PUBLIK_OPENAPI_PUBLIC_URL, API_PUBLIK_OPENAPI_URL, API_PUBLIK_OUT_OF_SCOPE, CodeHighlightProvider() (+5 more)

### Community 7 - "usaha-parse.ts"
Cohesion: 0.12
Nodes (26): fetchUsahaBySlug(), ApiUsaha, ApiUsahaItem, KIND_LABELS, KINDS, mapItem(), mapUsaha(), OPERATIONAL (+18 more)

### Community 8 - "localePath"
Cohesion: 0.12
Nodes (35): isAppLocale(), localePath(), lemmaAltFromLocalizedPath(), buildMetaTags(), ErrorBoundary(), meta(), meta(), meta() (+27 more)

### Community 9 - "events.ts"
Cohesion: 0.05
Nodes (49): compressImageForUpload(), PHOTO_UPLOAD_MAX_HEIGHT, PHOTO_UPLOAD_MAX_WIDTH, PHOTO_UPLOAD_QUALITY, LABELS, ROW, EventContribution, EventContributionPayload (+41 more)

### Community 10 - "acara.tsx"
Cohesion: 0.20
Nodes (14): getLocaleConfig(), buildEventJsonLd(), buildEventListJsonLd(), buildEventSeoCopy(), eventOgLocale(), EventSeoLabels, interpolate(), eventSeoLabels() (+6 more)

### Community 11 - "seo.ts"
Cohesion: 0.14
Nodes (29): getFixedT(), barePathFromLocalized(), buildApiPublikJsonLd(), buildDiscussionFaqJsonLd(), buildEncyclopediaArticleJsonLd(), buildEncyclopediaListJsonLd(), buildFaqJsonLd(), buildHomeJsonLd() (+21 more)

### Community 12 - "api-client.ts"
Cohesion: 0.15
Nodes (13): BejelujorPublicPerson, BejelujorPublicSnapshot, AppError, attempt(), bindSignals(), ErrorPayload, InfraFailure, NotFoundError (+5 more)

### Community 13 - "useLocalePath"
Cohesion: 0.14
Nodes (18): useLocale(), useLocalePath(), HOME_NAV_HUBS, useLocaleSwitch(), LetterPad(), LETTERS, DirectionLabel(), SearchBar() (+10 more)

### Community 14 - "locales.ts"
Cohesion: 0.13
Nodes (19): getCatalog(), sharedInit, AppLocale, AppLocaleConfig, byCode, swapLocalePath(), LocaleLayoutData, SeoMetaProps (+11 more)

### Community 15 - "@mantine/core"
Cohesion: 0.13
Nodes (18): WordImageAttribution, sendLayananView(), APP_STORE_URL, PLAY_STORE_URL, capitalize(), ExtLink(), ImageCredit(), PROVIDER_HOME (+10 more)

### Community 17 - "package.json"
Cohesion: 0.09
Nodes (23): description, engines, node, name, private, type, version, @cloudflare/workers-types (+15 more)

### Community 18 - "bejelujur.public.$slug.tsx"
Cohesion: 0.47
Nodes (4): fetchBejelujorPublic(), personLabel(), BejelujurPublicPage(), loader()

### Community 19 - "compilerOptions"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, allowJs, esModuleInterop, forceConsistentCasingInFileNames, isolatedModules, jsx, lib (+12 more)

### Community 20 - "displayImageUrl"
Cohesion: 0.15
Nodes (20): WordImage, hasViolenceWarning(), IMAGE_CONTENT_WARNING_KEKERASAN, ImageContentWarning, isKnownPendingPlaceholderUrl(), isPendingImage(), PENDING_PLACEHOLDER_HOSTS, RevealViolenceConfirmFooter() (+12 more)

### Community 21 - "devDependencies"
Cohesion: 0.11
Nodes (19): devDependencies, cf, @cloudflare/vite-plugin, @cloudflare/workers-types, eslint, @eslint/js, eslint-plugin-react, eslint-plugin-react-hooks (+11 more)

### Community 22 - "analytics.ts"
Cohesion: 0.10
Nodes (27): AnalyticsEventName, AnalyticsParams, ensureGtagLoaded(), isGaDebugMode(), isGaEnabled(), measurementId(), scheduleGtagScript(), trackPageView() (+19 more)

### Community 23 - "hapus-akun.tsx"
Cohesion: 0.23
Nodes (14): confirmAccountDeletion(), requestAccountDeletion(), resetPassword(), ResetPasswordInput, formError(), HapusAkunPage(), onConfirm(), onRequest() (+6 more)

### Community 24 - "dependencies"
Cohesion: 0.11
Nodes (18): dependencies, highlight.js, i18next, isbot, lucide-react, @mantine/code-highlight, @mantine/core, @mantine/hooks (+10 more)

### Community 25 - "search.tsx"
Cohesion: 0.24
Nodes (11): stripLocalePrefix(), listCategories(), searchWords(), glossLines(), WordCardSkeleton(), WordListSkeleton(), WordCard(), loader() (+3 more)

### Community 26 - "generate-sitemap.ts"
Cohesion: 0.05
Nodes (65): seoLocales(), listEncyclopediaArticles(), listEncyclopediaCategories(), buildRssXml(), RssChannel, RssItem, toRfc822(), buildUrlsetXml() (+57 more)

### Community 27 - "assert-live-behavior.sh"
Cohesion: 0.34
Nodes (12): assert_cache_fill(), assert_cache_fill_or_warm(), assert_shared_cache(), assert_xcache(), check_sitemap(), check_word_page(), fail(), get_headers() (+4 more)

### Community 28 - "api.entity.ts"
Cohesion: 0.18
Nodes (9): ApiErrorDetail, ApiErrorPayload, ApiResponse, ApiResponseError, ApiResponseSuccess, CursorMeta, CursorPage, CategoryOption (+1 more)

### Community 29 - "event-contribute-form.tsx"
Cohesion: 0.18
Nodes (17): submitEventContribution(), uploadEventPoster(), fetchEventCategories(), EventContributeForm(), combineLocal(), submit(), SOURCE_TYPES, CENTER (+9 more)

### Community 30 - "DEFAULT_LOCALE"
Cohesion: 0.11
Nodes (13): DEFAULT_LOCALE, listLatestWords(), buildCuisineJsonLd(), buildCuisineListJsonLd(), buildCuisineListSeo(), isLocale(), resolve(), apiBaseUrlFallbacks (+5 more)

### Community 31 - "ruang-diskusi.$id.tsx"
Cohesion: 0.29
Nodes (8): formatDateId(), MONTH_NAMES_ID, nonEmpty(), WordOfTheDayCard(), wotdCoverSrc(), replyBodyLabel(), RuangDiskusiDetailPage(), sortReplies()

### Community 32 - "scripts"
Cohesion: 0.17
Nodes (12): scripts, build, build:staging, deploy, deploy:prebuilt, dev, format, lint (+4 more)

### Community 33 - "SambasKu Web"
Cohesion: 0.20
Nodes (9): Aset media, Deploy, Dikerjakan dengan AI, Lingkungan, SambasKu Web, Scripts, Stack, Struktur singkat (+1 more)

### Community 34 - "contribute-form.tsx"
Cohesion: 0.23
Nodes (11): ACCEPT, ContributeForm(), submit(), errorText(), PhotoDropzone(), slugify(), TYPES, uploadPlaceImage() (+3 more)

### Community 35 - "sitemap-http.ts"
Cohesion: 0.30
Nodes (9): DEFAULT_RETRY_DELAYS_MS, fetchSitemapJson(), FetchSitemapJsonOptions, isInfraStatus(), isRetryableStatus(), parseErrorBody(), retryDelayMs(), retryDelaysMs() (+1 more)

### Community 36 - "word.entity.ts"
Cohesion: 0.11
Nodes (18): formatWordType(), MeaningGroup, MeaningGroupMember, RelatedWord, WordAudio, WordClass, WordExample, WordMeaning (+10 more)

### Community 37 - "usaha-contribute-form.tsx"
Cohesion: 0.33
Nodes (8): submitUsahaContribution(), SubmitUsahaContributionInput, fetchUsahaCategories(), UsahaKind, KINDS, UsahaContributeForm(), submit(), UsahaKontribusiPage()

### Community 40 - "layanan-seo.ts"
Cohesion: 0.36
Nodes (8): buildLayananDescription(), buildLayananJsonLd(), LayananSeoInput, LayananSeoLabels, resolveLocale(), ITEM, truncateSeo(), meta()

### Community 41 - "entry.server.tsx"
Cohesion: 0.33
Nodes (4): streamTimeout, RFC-9110, isbot, react-dom

### Community 42 - "apiClient"
Cohesion: 0.18
Nodes (10): listArticleComments(), listEncyclopediaTags(), listMyEncyclopediaContributions(), PublicProfile, sendWordView(), apiClient(), resolveUrl(), isReplayableMethod() (+2 more)

### Community 43 - "sw.js"
Cohesion: 0.60
Nodes (3): cachePut(), handleAsset(), handleNavigation()

### Community 49 - "wisata.$slug.tsx"
Cohesion: 0.05
Nodes (60): ContentRelatedLink, mergeContentRelatedLinks(), parseContentRelatedLink(), parseContentRelatedList(), WordDetail, fetchKecamatan(), fetchLayananBySlug(), fetchLayananCategories() (+52 more)

### Community 51 - "encyclopedia.use-case.ts"
Cohesion: 0.15
Nodes (18): getEncyclopediaArticle(), ListEncyclopediaArticlesParams, submitEncyclopediaContribution(), ArticleDetailResponse, EncyclopediaArticle, EncyclopediaArticleAuthor, EncyclopediaArticleListItem, EncyclopediaCategory (+10 more)

### Community 53 - "trackEvent"
Cohesion: 0.13
Nodes (19): getPublicProfile(), formatWordClass(), groupRelations(), trackEvent(), VerifierMark(), WordAudioPlayer(), WordOgCard(), blankMassRows() (+11 more)

### Community 54 - "failover.ts"
Cohesion: 0.18
Nodes (12): activeTier(), advanceTier(), apiGate, ApiTier, cancelProbe(), coldGate, effectiveIndex(), hasFallbacks() (+4 more)

### Community 55 - "word.use-case.ts"
Cohesion: 0.16
Nodes (17): getWordByLemma(), getWordDetail(), getWordOfDay(), getWotdCoverUrl(), KbbiSuggestion, LatestWord, listWordsAtoZ(), ListWordsParams (+9 more)

### Community 56 - "usage-labels.ts"
Cohesion: 0.21
Nodes (12): WordSummary, BROWSE_EXCLUDED_USAGE_LABELS, label(), PROMINENT_USAGE_LABELS, REGISTER_LABELS, USAGE_LABEL_LABELS, USAGE_LABELS, UsageLabel (+4 more)

### Community 58 - "discussion.use-case.ts"
Cohesion: 0.21
Nodes (10): getDiscussionDetail(), ListDiscussionsParams, listPublishedDiscussions(), DiscussionPublicDetail, DiscussionPublicImage, DiscussionPublicItem, DiscussionReply, DiscussionReplyStatus (+2 more)

### Community 59 - "privacy-policy.tsx"
Cohesion: 0.40
Nodes (3): LegalDoc, MarkdownBlocks(), PrivacyPolicyPage()

### Community 61 - "syarat-ketentuan.tsx"
Cohesion: 0.40
Nodes (3): LegalDoc, MarkdownBlocks(), TermsPage()

### Community 63 - "overrides"
Cohesion: 0.50
Nodes (4): fflate, satori, pnpm, overrides

### Community 64 - "markdown-html.ts"
Cohesion: 0.40
Nodes (4): markdownToSafeHtml(), SANITIZE, marked, sanitize-html

### Community 65 - "react"
Cohesion: 0.23
Nodes (7): sendArticleView(), AnalyticsEvents, ApiPublikScalar(), ScalarComponent, EncyclopediaDetailPage(), react, @scalar/api-reference-react

## Knowledge Gaps
- **261 isolated node(s):** `sharedInit`, `AppLocaleConfig`, `byCode`, `ResetPasswordInput`, `ListDiscussionsParams` (+256 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 366 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `localePath()` connect `localePath` to `locale-layout.tsx`, `usaha.$slug.tsx`, `kontribusi.tsx`, `api-publik.tsx`, `events.ts`, `acara.tsx`, `seo.ts`, `useLocalePath`, `locales.ts`, `@mantine/core`, `eksplorasi.tsx`, `bejelujur.public.$slug.tsx`, `analytics.ts`, `hapus-akun.tsx`, `search.tsx`, `generate-sitemap.ts`, `DEFAULT_LOCALE`, `ruang-diskusi.$id.tsx`, `layanan-seo.ts`, `wisata.$slug.tsx`, `trackEvent`, `word.use-case.ts`, `privacy-policy.tsx`, `syarat-ketentuan.tsx`, `react`?**
  _High betweenness centrality (0.075) - this node is a cross-community bridge._
- **Why does `react-router` connect `useLocalePath` to `locale-layout.tsx`, `usaha.$slug.tsx`, `worker.ts`, `kontribusi.tsx`, `api-publik.tsx`, `usaha-parse.ts`, `localePath`, `events.ts`, `acara.tsx`, `seo.ts`, `locales.ts`, `@mantine/core`, `eksplorasi.tsx`, `package.json`, `displayImageUrl`, `analytics.ts`, `hapus-akun.tsx`, `search.tsx`, `DEFAULT_LOCALE`, `ruang-diskusi.$id.tsx`, `entry.server.tsx`, `wisata.$slug.tsx`, `trackEvent`, `privacy-policy.tsx`, `syarat-ketentuan.tsx`, `react`?**
  _High betweenness centrality (0.064) - this node is a cross-community bridge._
- **Why does `@mantine/core` connect `@mantine/core` to `locale-layout.tsx`, `usaha.$slug.tsx`, `kontribusi.tsx`, `api-publik.tsx`, `usaha-parse.ts`, `events.ts`, `acara.tsx`, `seo.ts`, `useLocalePath`, `locales.ts`, `eksplorasi.tsx`, `package.json`, `bejelujur.public.$slug.tsx`, `displayImageUrl`, `analytics.ts`, `hapus-akun.tsx`, `search.tsx`, `event-contribute-form.tsx`, `DEFAULT_LOCALE`, `ruang-diskusi.$id.tsx`, `contribute-form.tsx`, `word.entity.ts`, `usaha-contribute-form.tsx`, `wisata.$slug.tsx`, `trackEvent`, `word.use-case.ts`, `usage-labels.ts`, `privacy-policy.tsx`, `syarat-ketentuan.tsx`, `react`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._
- **What connects `sharedInit`, `AppLocaleConfig`, `byCode` to the rest of the system?**
  _261 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `locale-layout.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.0782608695652174 - nodes in this community are weakly interconnected._
- **Should `usaha.$slug.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.12560975609756098 - nodes in this community are weakly interconnected._
- **Should `worker.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07431693989071038 - nodes in this community are weakly interconnected._