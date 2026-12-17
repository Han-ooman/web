# Graph Report - web  (2026-12-17)

## Corpus Check
- 211 files · ~284,371 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 48 file(s) not represented in the graph (top: (none) 12, .sqlite 8, .sqlite-shm 7)

## Summary
- 1258 nodes · 4062 edges · 66 communities (62 shown, 4 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 27 edges (avg confidence: 0.84)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `b32ce82a`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- lucide-react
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
- ref_node_assert
- layanan.ts
- event-going-section.tsx
- package.json
- trackEvent
- compilerOptions
- hapus-akun.tsx
- devDependencies
- bejelujur.invite.$token.tsx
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
- home.tsx
- event-contributions.ts
- event-seo.ts
- entry.server.tsx
- apiClient
- sw.js
- user.use-case.ts
- faq-content.ts
- place-view-beacon.test.ts
- upload-sitemap.sh
- wisata.tsx
- ensure-sitemap-bucket.sh
- encyclopedia.use-case.ts
- @mantine/core
- words.$lemma.tsx
- failover.ts
- word.use-case.ts
- usage-labels.ts
- analytics.ts
- discussion.use-case.ts
- privacy-policy.tsx
- word-view-beacon.test.ts
- usaha-contribute-form.tsx
- failover-policy.test.ts
- overrides
- markdown-html.ts
- bejelujor-public.ts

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
  README.md → app/presentation/utils/display-image-url.ts
- `fetchCuisineSlugs()` --indirect_call--> `parseApiCuisine()`  [INFERRED]
  scripts/generate-sitemap.ts → app/domain/cuisines-parse.ts
- `main()` --calls--> `buildSitemapItems()`  [EXTRACTED]
  scripts/generate-sitemap.ts → app/application/utils/sitemap-items.ts
- `main()` --calls--> `collectVerifiedWords()`  [EXTRACTED]
  scripts/generate-sitemap.ts → app/application/utils/sitemap-items.ts
- `main()` --calls--> `buildUrlsetXml()`  [EXTRACTED]
  scripts/generate-sitemap.ts → app/application/utils/sitemap.ts

## Import Cycles
- None detected.

## Communities (66 total, 4 thin omitted)

### Community 0 - "lucide-react"
Cohesion: 0.17
Nodes (19): stripLocalePrefix(), searchWords(), WordSummary, AnalyticsEvents, LetterPad(), LETTERS, DirectionLabel(), SearchBar() (+11 more)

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
Cohesion: 0.15
Nodes (8): abortError(), AbortLike, COLD_HOST_MAX_IN_FLIGHT, ColdHostGate, Waiter, acquireApiSlot(), acquireColdSlot(), __resetFailoverForTests()

### Community 6 - "api-publik.tsx"
Cohesion: 0.13
Nodes (16): API_PUBLIK_ATTRIBUTION, API_PUBLIK_BASE, API_PUBLIK_DOCS_URL, API_PUBLIK_INTRO, API_PUBLIK_OPENAPI_PUBLIC_URL, API_PUBLIK_OPENAPI_URL, API_PUBLIK_OUT_OF_SCOPE, ApiPublikScalar() (+8 more)

### Community 7 - "usaha-parse.ts"
Cohesion: 0.16
Nodes (19): fetchUsahaBySlug(), ApiUsaha, ApiUsahaItem, KIND_LABELS, KINDS, mapItem(), mapUsaha(), OPERATIONAL (+11 more)

### Community 8 - "localePath"
Cohesion: 0.06
Nodes (90): getCatalog(), getFixedT(), isAppLocale(), localePath(), buildCuisineJsonLd(), buildCuisineListJsonLd(), buildCuisineListSeo(), isLocale() (+82 more)

### Community 9 - "events.ts"
Cohesion: 0.16
Nodes (17): EventGoingState, EventImage, EventImagePage, EventListFilters, ApiEvent, EventCategoryRef, eventOccurrenceLabel(), EventOccurrenceStatus (+9 more)

### Community 10 - "locale-layout.tsx"
Cohesion: 0.12
Nodes (18): getClientI18n(), createI18nInstance(), LOCALE_COOKIE, fromAcceptLanguage(), localeCookieHeader(), localeCookieValue(), parseCookie(), resolvePreferredLocale() (+10 more)

### Community 11 - "event-contribute-form.tsx"
Cohesion: 0.29
Nodes (8): submitEventContribution(), uploadEventPoster(), fetchEventCategories(), EventContributeForm(), combineLocal(), submit(), SOURCE_TYPES, EventKontribusiPage()

### Community 12 - "api-client.ts"
Cohesion: 0.13
Nodes (17): ApiErrorDetail, ApiErrorPayload, ApiResponse, ApiResponseError, ApiResponseSuccess, CursorMeta, CursorPage, AppError (+9 more)

### Community 13 - "react-router"
Cohesion: 0.11
Nodes (8): DEFAULT_LOCALE, LayananSeoLabels, SLUG_VIEW_PREFIX, SlugViewStorage, apiBaseUrlFallbacks, env, KulinerListPage(), react-router

### Community 14 - "ref_node_assert"
Cohesion: 0.25
Nodes (3): LayananSeoInput, ITEM, createGtag()

### Community 15 - "layanan.ts"
Cohesion: 0.12
Nodes (19): ContentRelatedLink, parseContentRelatedLink(), parseContentRelatedList(), fetchLayananBySlug(), Layanan, LayananCategory, LayananCategoryOption, LayananCategoryWire (+11 more)

### Community 16 - "event-going-section.tsx"
Cohesion: 0.23
Nodes (13): fetchMyEventContributions(), markEventGoing(), eventDateReached(), unmarkEventGoing(), submitLayanan(), authHeaders(), readAccessToken(), EventGoingSection() (+5 more)

### Community 17 - "package.json"
Cohesion: 0.09
Nodes (23): description, engines, node, name, private, type, version, @cloudflare/workers-types (+15 more)

### Community 18 - "trackEvent"
Cohesion: 0.13
Nodes (13): personLabel(), trackEvent(), BejelujurPublicPage(), EncyclopediaListPage(), blankMassRows(), KontribusiMassalPage(), onSubmit(), MassRow (+5 more)

### Community 19 - "compilerOptions"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, allowJs, esModuleInterop, forceConsistentCasingInFileNames, isolatedModules, jsx, lib (+12 more)

### Community 20 - "hapus-akun.tsx"
Cohesion: 0.23
Nodes (14): confirmAccountDeletion(), requestAccountDeletion(), resetPassword(), ResetPasswordInput, formError(), HapusAkunPage(), onConfirm(), onRequest() (+6 more)

### Community 21 - "devDependencies"
Cohesion: 0.11
Nodes (19): devDependencies, cf, @cloudflare/vite-plugin, @cloudflare/workers-types, eslint, @eslint/js, eslint-plugin-react, eslint-plugin-react-hooks (+11 more)

### Community 22 - "bejelujur.invite.$token.tsx"
Cohesion: 0.28
Nodes (10): OpenInAppBarProps, isInAppBrowserUserAgent(), isMobileUserAgent(), PublicWebDeepEntity, sambaskuAppDeepLink(), sambaskuAppPathForPublicEntity(), shouldShowOpenInAppBar(), BejelujurInvitePage() (+2 more)

### Community 23 - "rss[.]xml.ts"
Cohesion: 0.27
Nodes (9): LatestWord, listLatestWords(), buildRssXml(), RssChannel, RssItem, toRfc822(), loader(), loadLatestWords() (+1 more)

### Community 24 - "dependencies"
Cohesion: 0.11
Nodes (18): dependencies, highlight.js, i18next, isbot, lucide-react, @mantine/code-highlight, @mantine/core, @mantine/hooks (+10 more)

### Community 25 - "sitemap[.]xml.ts"
Cohesion: 0.24
Nodes (11): listEncyclopediaArticles(), listEncyclopediaCategories(), collectVerifiedWords(), EncyclopediaArticleListItem, fetchEncyclopediaArticles(), fetchEvents(), fetchLayanan(), fetchUsahas() (+3 more)

### Community 26 - "cuisines.ts"
Cohesion: 0.21
Nodes (15): fetchCuisineBySlug(), fetchCuisines(), fetchCuisinesFromCdn(), Cuisine, CuisineImage, CuisineSource, parseApiCuisine(), parseCdnCuisines() (+7 more)

### Community 27 - "assert-live-behavior.sh"
Cohesion: 0.34
Nodes (12): assert_cache_fill(), assert_cache_fill_or_warm(), assert_shared_cache(), assert_xcache(), check_sitemap(), check_word_page(), fail(), get_headers() (+4 more)

### Community 28 - "sitemap-items.ts"
Cohesion: 0.29
Nodes (10): buildSitemapItems(), lastmodOf(), letterOf(), SITEMAP_OBJECT_KEY, SitemapSlugRef, SitemapSourceWord, SitemapWord, SitemapWordPage (+2 more)

### Community 29 - "contribute-form.tsx"
Cohesion: 0.15
Nodes (20): ACCEPT, ContributeForm(), submit(), errorText(), PhotoDropzone(), slugify(), TYPES, uploadPlaceImage() (+12 more)

### Community 30 - "seo.ts"
Cohesion: 0.11
Nodes (18): sharedInit, AppLocale, AppLocaleConfig, byCode, LocaleLayoutData, EncyclopediaArticleSeoInput, SAMBAS_ADDRESS, SeoMetaProps (+10 more)

### Community 31 - "generate-sitemap.ts"
Cohesion: 0.25
Nodes (12): ApiPlace, apiListUrl(), CuisinesApiPayload, fetchCuisineSlugs(), fetchPlaceSlugs(), fetchSlugPages(), fetchWordPage(), main() (+4 more)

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
Nodes (15): formatWordType(), MONTH_NAMES_ID, MeaningGroup, MeaningGroupMember, WordAudio, WordClass, WordExample, WordMeaning (+7 more)

### Community 37 - "sitemap.ts"
Cohesion: 0.44
Nodes (8): seoLocales(), buildUrlsetXml(), imageEntriesXml(), priorityForLocale(), SitemapImage, SitemapItem, xhtmlAlternates(), xmlEscape()

### Community 38 - "home.tsx"
Cohesion: 0.16
Nodes (10): HOME_NAV_HUBS, APP_STORE_URL, PLAY_STORE_URL, isOwnHost(), OWN_HOSTS, withSambaskuUtm(), FaqItem, FaqPage() (+2 more)

### Community 39 - "event-contributions.ts"
Cohesion: 0.24
Nodes (9): compressImageForUpload(), PHOTO_UPLOAD_MAX_HEIGHT, PHOTO_UPLOAD_MAX_WIDTH, PHOTO_UPLOAD_QUALITY, EventContribution, EventContributionPayload, EventContributionStatus, SubmitEventContributionInput (+1 more)

### Community 40 - "event-seo.ts"
Cohesion: 0.29
Nodes (8): buildEventSeoCopy(), eventOgLocale(), EventSeoLabels, interpolate(), LABELS, ROW, truncateSeo(), Event

### Community 41 - "entry.server.tsx"
Cohesion: 0.33
Nodes (4): streamTimeout, RFC-9110, isbot, react-dom

### Community 42 - "apiClient"
Cohesion: 0.15
Nodes (13): listCategories(), listArticleComments(), listEncyclopediaTags(), listMyEncyclopediaContributions(), sendArticleView(), CategoryOption, apiClient(), resolveUrl() (+5 more)

### Community 43 - "sw.js"
Cohesion: 0.60
Nodes (3): cachePut(), handleAsset(), handleNavigation()

### Community 44 - "user.use-case.ts"
Cohesion: 0.50
Nodes (3): getPublicProfile(), PublicProfile, loader()

### Community 46 - "place-view-beacon.test.ts"
Cohesion: 0.48
Nodes (3): placeViewKey(), PlaceViewStorage, recordPlaceViewOnce()

### Community 49 - "wisata.tsx"
Cohesion: 0.17
Nodes (21): mergeContentRelatedLinks(), fetchPlaces(), ApiImage, mapPlace(), Place, PlaceCategory, placeCategoryLabel(), placeCover() (+13 more)

### Community 51 - "encyclopedia.use-case.ts"
Cohesion: 0.13
Nodes (19): getEncyclopediaArticle(), ListEncyclopediaArticlesParams, submitEncyclopediaContribution(), ArticleDetailResponse, EncyclopediaArticle, EncyclopediaArticleAuthor, EncyclopediaArticleListItem, EncyclopediaCategory (+11 more)

### Community 52 - "@mantine/core"
Cohesion: 0.18
Nodes (18): APP_LOCALES, getLocaleConfig(), swapLocalePath(), AppDownloadBadges(), Header(), MobileDrawer, LanguageSwitcher(), LanguageSwitcherPanel() (+10 more)

### Community 53 - "words.$lemma.tsx"
Cohesion: 0.17
Nodes (14): useLocale(), formatWordClass(), RelatedWord, groupRelations(), RELATION_LABELS, RELATION_ORDER, RelationSection, sendWordView() (+6 more)

### Community 54 - "failover.ts"
Cohesion: 0.17
Nodes (12): activeTier(), advanceTier(), apiGate, ApiTier, cancelProbe(), coldGate, effectiveIndex(), hasFallbacks() (+4 more)

### Community 55 - "word.use-case.ts"
Cohesion: 0.15
Nodes (20): getWordByLemma(), getWordDetail(), getWordOfDay(), getWotdCoverUrl(), KbbiSuggestion, listWordsAtoZ(), ListWordsParams, SearchWordsParams (+12 more)

### Community 56 - "usage-labels.ts"
Cohesion: 0.21
Nodes (12): WordDetail, BROWSE_EXCLUDED_USAGE_LABELS, label(), PROMINENT_USAGE_LABELS, REGISTER_LABELS, USAGE_LABEL_LABELS, USAGE_LABELS, UsageLabel (+4 more)

### Community 57 - "analytics.ts"
Cohesion: 0.17
Nodes (15): AnalyticsEventName, AnalyticsParams, ensureGtagLoaded(), isGaDebugMode(), isGaEnabled(), measurementId(), scheduleGtagScript(), trackPageView() (+7 more)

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

### Community 65 - "bejelujor-public.ts"
Cohesion: 0.40
Nodes (4): BejelujorPublicPerson, BejelujorPublicSnapshot, fetchBejelujorPublic(), loader()

## Knowledge Gaps
- **263 isolated node(s):** `sharedInit`, `AppLocaleConfig`, `byCode`, `ResetPasswordInput`, `ListDiscussionsParams` (+258 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 366 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `@mantine/core` connect `@mantine/core` to `lucide-react`, `useLocalePath`, `kontribusi.tsx`, `og.words[.]png.ts`, `api-publik.tsx`, `localePath`, `locale-layout.tsx`, `event-contribute-form.tsx`, `react-router`, `layanan.ts`, `event-going-section.tsx`, `package.json`, `trackEvent`, `hapus-akun.tsx`, `bejelujur.invite.$token.tsx`, `contribute-form.tsx`, `seo.ts`, `layanan.kontribusi.tsx`, `word.entity.ts`, `home.tsx`, `wisata.tsx`, `words.$lemma.tsx`, `word.use-case.ts`, `usage-labels.ts`, `analytics.ts`, `privacy-policy.tsx`, `usaha-contribute-form.tsx`?**
  _High betweenness centrality (0.064) - this node is a cross-community bridge._
- **Why does `localePath()` connect `localePath` to `lucide-react`, `useLocalePath`, `kontribusi.tsx`, `api-publik.tsx`, `locale-layout.tsx`, `event-contribute-form.tsx`, `react-router`, `trackEvent`, `hapus-akun.tsx`, `rss[.]xml.ts`, `seo.ts`, `layanan.kontribusi.tsx`, `sitemap.ts`, `home.tsx`, `event-seo.ts`, `wisata.tsx`, `@mantine/core`, `words.$lemma.tsx`, `word.use-case.ts`, `analytics.ts`, `privacy-policy.tsx`?**
  _High betweenness centrality (0.061) - this node is a cross-community bridge._
- **Why does `apiClient()` connect `apiClient` to `lucide-react`, `useLocalePath`, `kontribusi.tsx`, `ColdHostGate`, `usaha-parse.ts`, `localePath`, `events.ts`, `event-contribute-form.tsx`, `api-client.ts`, `layanan.ts`, `event-going-section.tsx`, `trackEvent`, `hapus-akun.tsx`, `rss[.]xml.ts`, `sitemap[.]xml.ts`, `cuisines.ts`, `contribute-form.tsx`, `event-contributions.ts`, `user.use-case.ts`, `wisata.tsx`, `encyclopedia.use-case.ts`, `words.$lemma.tsx`, `failover.ts`, `word.use-case.ts`, `discussion.use-case.ts`, `privacy-policy.tsx`, `usaha-contribute-form.tsx`, `failover-policy.test.ts`, `bejelujor-public.ts`?**
  _High betweenness centrality (0.061) - this node is a cross-community bridge._
- **What connects `sharedInit`, `AppLocaleConfig`, `byCode` to the rest of the system?**
  _263 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `useLocalePath` be split into smaller, more focused modules?**
  _Cohesion score 0.0578790141896938 - nodes in this community are weakly interconnected._
- **Should `worker.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07431693989071038 - nodes in this community are weakly interconnected._
- **Should `kontribusi.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.11553030303030302 - nodes in this community are weakly interconnected._