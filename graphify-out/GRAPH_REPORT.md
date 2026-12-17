# Graph Report - web  (2026-12-18)

## Corpus Check
- 212 files · ~284,475 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 48 file(s) not represented in the graph (top: (none) 12, .sqlite 8, .sqlite-shm 7)

## Summary
- 1263 nodes · 4079 edges · 66 communities (59 shown, 7 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 27 edges (avg confidence: 0.84)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `6722e71e`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- useLocalePath
- displayImageUrl
- worker.ts
- kontribusi.tsx
- og.words[.]png.ts
- ColdHostGate
- api-publik.tsx
- usaha.$slug.tsx
- localePath
- events.ts
- locales.ts
- seo.ts
- api-client.ts
- wisata.usulan.tsx
- usaha.tsx
- layanan.ts
- eksplorasi.tsx
- package.json
- bejelujor-public.ts
- compilerOptions
- event-contributions.ts
- devDependencies
- trackEvent
- rss[.]xml.ts
- dependencies
- sitemap[.]xml.ts
- cuisines.ts
- assert-live-behavior.sh
- sitemap-items.ts
- contribute-form.tsx
- react-router
- generate-sitemap.ts
- scripts
- SambasKu Web
- layanan.kontribusi.tsx
- sitemap-http.ts
- word.entity.ts
- sitemap.ts
- getFixedT
- getRateLimitDeviceId
- layanan.$slug.tsx
- entry.server.tsx
- apiClient
- sw.js
- user.use-case.ts
- faq-content.ts
- root.tsx
- upload-sitemap.sh
- wisata.$slug.tsx
- ensure-sitemap-bucket.sh
- encyclopedia.use-case.ts
- ref_node_assert
- words.$lemma.tsx
- failover.ts
- word.use-case.ts
- usage-labels.ts
- @react-router/dev
- discussion.use-case.ts
- privacy-policy.tsx
- word-view-beacon.test.ts
- syarat-ketentuan.tsx
- failover-policy.test.ts
- overrides
- markdown-html.ts
- api-publik-scalar.tsx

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

## Communities (66 total, 7 thin omitted)

### Community 0 - "useLocalePath"
Cohesion: 0.05
Nodes (66): getClientI18n(), createI18nInstance(), stripLocalePrefix(), swapLocalePath(), localeCookieHeader(), localeCookieValue(), I18N_DEFAULT_NS, i18nResources (+58 more)

### Community 1 - "displayImageUrl"
Cohesion: 0.06
Nodes (66): getDiscussionDetail(), sendArticleView(), formatDateId(), formatDateTimeId(), MONTH_NAMES_ID, sendCuisineView(), WordImage, WordImageAttribution (+58 more)

### Community 2 - "worker.ts"
Cohesion: 0.09
Nodes (45): cacheKeyRequest(), cacheKeyUrl(), cacheTtlSeconds(), canonicalCachePath(), freshSeconds(), isCacheableRequest(), isOgImagePath(), isSitemapPath() (+37 more)

### Community 3 - "kontribusi.tsx"
Cohesion: 0.11
Nodes (28): DialectRef, LanguageRef, listDialects(), listLanguages(), listWordClasses(), pickDefaultDialectId(), pickIndonesianLanguage(), pickSambasLanguage() (+20 more)

### Community 4 - "og.words[.]png.ts"
Cohesion: 0.14
Nodes (20): LOGO_DATA_URL, clampLemma(), clampText(), isValidLemma(), OG_FALLBACK_PNG, ogPngResponse(), lemmaAltFromLocalizedPath(), LOGO_OG_SIZE (+12 more)

### Community 5 - "ColdHostGate"
Cohesion: 0.17
Nodes (7): abortError(), AbortLike, COLD_HOST_MAX_IN_FLIGHT, ColdHostGate, Waiter, acquireApiSlot(), acquireColdSlot()

### Community 6 - "api-publik.tsx"
Cohesion: 0.16
Nodes (13): API_PUBLIK_ATTRIBUTION, API_PUBLIK_BASE, API_PUBLIK_DOCS_URL, API_PUBLIK_INTRO, API_PUBLIK_OPENAPI_PUBLIC_URL, API_PUBLIK_OPENAPI_URL, API_PUBLIK_OUT_OF_SCOPE, CodeHighlightProvider() (+5 more)

### Community 7 - "usaha.$slug.tsx"
Cohesion: 0.08
Nodes (40): recordSlugViewOnce(), SLUG_VIEW_PREFIX, slugViewKey(), SlugViewStorage, submitUsahaContribution(), SubmitUsahaContributionInput, fetchUsahaBySlug(), fetchUsahaCategories() (+32 more)

### Community 8 - "localePath"
Cohesion: 0.11
Nodes (37): isAppLocale(), localePath(), buildMetaTags(), meta(), meta(), meta(), meta(), meta() (+29 more)

### Community 9 - "events.ts"
Cohesion: 0.14
Nodes (20): LABELS, ROW, EventGoingState, EventImage, EventImagePage, EventListFilters, ApiEvent, Event (+12 more)

### Community 10 - "locales.ts"
Cohesion: 0.11
Nodes (24): APP_LOCALES, AppLocale, AppLocaleConfig, byCode, getLocaleConfig(), LOCALE_COOKIE, fromAcceptLanguage(), parseCookie() (+16 more)

### Community 11 - "seo.ts"
Cohesion: 0.19
Nodes (19): barePathFromLocalized(), buildApiPublikJsonLd(), buildDiscussionFaqJsonLd(), buildEncyclopediaArticleJsonLd(), buildEncyclopediaListJsonLd(), buildHomeJsonLd(), buildHreflangLinks(), buildLetterJsonLd() (+11 more)

### Community 12 - "api-client.ts"
Cohesion: 0.13
Nodes (17): ApiErrorDetail, ApiErrorPayload, ApiResponse, ApiResponseError, ApiResponseSuccess, CursorMeta, CursorPage, AppError (+9 more)

### Community 13 - "wisata.usulan.tsx"
Cohesion: 0.22
Nodes (12): fetchMyEventContributions(), markEventGoing(), eventDateReached(), unmarkEventGoing(), authHeaders(), readAccessToken(), EventGoingSection(), goingLabel() (+4 more)

### Community 14 - "usaha.tsx"
Cohesion: 0.28
Nodes (9): buildUsahaJsonLd(), buildUsahaListJsonLd(), buildUsahaSeoCopy(), interpolate(), usahaSeoLabels(), resolveLocale(), truncateSeo(), UsahaSeoLabels (+1 more)

### Community 15 - "layanan.ts"
Cohesion: 0.12
Nodes (18): ContentRelatedLink, parseContentRelatedLink(), parseContentRelatedList(), fetchLayananBySlug(), Layanan, LayananCategory, LayananCategoryOption, LayananCategoryWire (+10 more)

### Community 17 - "package.json"
Cohesion: 0.09
Nodes (23): description, engines, node, name, private, type, version, @cloudflare/workers-types (+15 more)

### Community 18 - "bejelujor-public.ts"
Cohesion: 0.40
Nodes (4): BejelujorPublicPerson, BejelujorPublicSnapshot, fetchBejelujorPublic(), loader()

### Community 19 - "compilerOptions"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, allowJs, esModuleInterop, forceConsistentCasingInFileNames, isolatedModules, jsx, lib (+12 more)

### Community 20 - "event-contributions.ts"
Cohesion: 0.24
Nodes (9): compressImageForUpload(), PHOTO_UPLOAD_MAX_HEIGHT, PHOTO_UPLOAD_MAX_WIDTH, PHOTO_UPLOAD_QUALITY, EventContribution, EventContributionPayload, EventContributionStatus, SubmitEventContributionInput (+1 more)

### Community 21 - "devDependencies"
Cohesion: 0.11
Nodes (19): devDependencies, cf, @cloudflare/vite-plugin, @cloudflare/workers-types, eslint, @eslint/js, eslint-plugin-react, eslint-plugin-react-hooks (+11 more)

### Community 22 - "trackEvent"
Cohesion: 0.11
Nodes (32): personLabel(), submitLayanan(), AnalyticsEventName, AnalyticsParams, ensureGtagLoaded(), isGaDebugMode(), isGaEnabled(), measurementId() (+24 more)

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
Nodes (16): fetchCuisineBySlug(), fetchCuisines(), fetchCuisinesFromCdn(), Cuisine, cuisineCover(), CuisineImage, CuisineSource, parseApiCuisine() (+8 more)

### Community 27 - "assert-live-behavior.sh"
Cohesion: 0.34
Nodes (12): assert_cache_fill(), assert_cache_fill_or_warm(), assert_shared_cache(), assert_xcache(), check_sitemap(), check_word_page(), fail(), get_headers() (+4 more)

### Community 28 - "sitemap-items.ts"
Cohesion: 0.26
Nodes (11): buildSitemapItems(), lastmodOf(), letterOf(), SITEMAP_OBJECT_KEY, SitemapSlugRef, SitemapSourceWord, SitemapWord, SitemapWordPage (+3 more)

### Community 29 - "contribute-form.tsx"
Cohesion: 0.08
Nodes (42): confirmAccountDeletion(), requestAccountDeletion(), resetPassword(), ResetPasswordInput, formError(), submitEventContribution(), uploadEventPoster(), fetchEventCategories() (+34 more)

### Community 30 - "react-router"
Cohesion: 0.11
Nodes (10): DEFAULT_LOCALE, AnalyticsEvents, apiBaseUrlFallbacks, env, STATUS_COLOR, STATUS_KEY, MassRow, loader() (+2 more)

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
Cohesion: 0.36
Nodes (5): fetchKecamatan(), fetchLayananCategories(), loader(), PhoneDraft, loader()

### Community 35 - "sitemap-http.ts"
Cohesion: 0.30
Nodes (9): DEFAULT_RETRY_DELAYS_MS, fetchSitemapJson(), FetchSitemapJsonOptions, isInfraStatus(), isRetryableStatus(), parseErrorBody(), retryDelayMs(), retryDelaysMs() (+1 more)

### Community 36 - "word.entity.ts"
Cohesion: 0.14
Nodes (14): MeaningGroup, MeaningGroupMember, RelatedWord, WordAudio, WordClass, WordExample, WordMeaning, WordPronunciation (+6 more)

### Community 37 - "sitemap.ts"
Cohesion: 0.53
Nodes (7): seoLocales(), buildUrlsetXml(), imageEntriesXml(), priorityForLocale(), SitemapImage, xhtmlAlternates(), xmlEscape()

### Community 38 - "getFixedT"
Cohesion: 0.22
Nodes (13): getCatalog(), getFixedT(), sharedInit, buildCuisineJsonLd(), buildCuisineListJsonLd(), buildCuisineListSeo(), isLocale(), resolve() (+5 more)

### Community 40 - "layanan.$slug.tsx"
Cohesion: 0.42
Nodes (6): buildLayananDescription(), buildLayananJsonLd(), LayananSeoLabels, resolveLocale(), truncateSeo(), meta()

### Community 41 - "entry.server.tsx"
Cohesion: 0.33
Nodes (4): streamTimeout, RFC-9110, isbot, react-dom

### Community 42 - "apiClient"
Cohesion: 0.16
Nodes (12): listCategories(), listArticleComments(), listEncyclopediaTags(), listMyEncyclopediaContributions(), CategoryOption, apiClient(), resolveUrl(), isColdTier() (+4 more)

### Community 43 - "sw.js"
Cohesion: 0.60
Nodes (3): cachePut(), handleAsset(), handleNavigation()

### Community 44 - "user.use-case.ts"
Cohesion: 0.50
Nodes (3): getPublicProfile(), PublicProfile, loader()

### Community 46 - "root.tsx"
Cohesion: 0.25
Nodes (5): App(), ErrorBoundary(), Layout(), subscribeNoop(), theme

### Community 49 - "wisata.$slug.tsx"
Cohesion: 0.09
Nodes (36): mergeContentRelatedLinks(), placeViewKey(), PlaceViewStorage, recordPlaceViewOnce(), fetchPlaceBySlug(), fetchPlaceImages(), fetchPlaces(), ApiImage (+28 more)

### Community 51 - "encyclopedia.use-case.ts"
Cohesion: 0.14
Nodes (19): getEncyclopediaArticle(), ListEncyclopediaArticlesParams, submitEncyclopediaContribution(), ArticleDetailResponse, EncyclopediaArticle, EncyclopediaArticleAuthor, EncyclopediaArticleListItem, EncyclopediaCategory (+11 more)

### Community 53 - "words.$lemma.tsx"
Cohesion: 0.16
Nodes (15): formatWordClass(), formatWordType(), WordType, groupRelations(), sendWordView(), VerifierMark(), WordAudioPlayer(), WordOgCard() (+7 more)

### Community 54 - "failover.ts"
Cohesion: 0.20
Nodes (11): activeTier(), advanceTier(), apiGate, ApiTier, cancelProbe(), coldGate, effectiveIndex(), hasFallbacks() (+3 more)

### Community 55 - "word.use-case.ts"
Cohesion: 0.18
Nodes (15): getWordByLemma(), getWordDetail(), getWordOfDay(), getWotdCoverUrl(), listWordsAtoZ(), ListWordsParams, SearchWordsParams, withParsedRelated() (+7 more)

### Community 56 - "usage-labels.ts"
Cohesion: 0.21
Nodes (12): WordDetail, BROWSE_EXCLUDED_USAGE_LABELS, label(), PROMINENT_USAGE_LABELS, REGISTER_LABELS, USAGE_LABEL_LABELS, USAGE_LABELS, UsageLabel (+4 more)

### Community 57 - "@react-router/dev"
Cohesion: 0.27
Nodes (3): workerBase, cf, @react-router/dev

### Community 58 - "discussion.use-case.ts"
Cohesion: 0.27
Nodes (8): ListDiscussionsParams, listPublishedDiscussions(), DiscussionPublicDetail, DiscussionPublicImage, DiscussionPublicItem, DiscussionReply, DiscussionReplyStatus, loader()

### Community 59 - "privacy-policy.tsx"
Cohesion: 0.40
Nodes (3): LegalDoc, MarkdownBlocks(), PrivacyPolicyPage()

### Community 60 - "word-view-beacon.test.ts"
Cohesion: 0.48
Nodes (3): recordWordViewOnce(), wordViewKey(), WordViewStorage

### Community 61 - "syarat-ketentuan.tsx"
Cohesion: 0.40
Nodes (3): LegalDoc, MarkdownBlocks(), TermsPage()

### Community 62 - "failover-policy.test.ts"
Cohesion: 0.43
Nodes (5): decideFailoverStep(), FailoverStep, FailoverStepInput, isAbortError(), sameHost()

### Community 63 - "overrides"
Cohesion: 0.50
Nodes (4): fflate, satori, pnpm, overrides

### Community 64 - "markdown-html.ts"
Cohesion: 0.40
Nodes (4): markdownToSafeHtml(), SANITIZE, marked, sanitize-html

### Community 65 - "api-publik-scalar.tsx"
Cohesion: 0.50
Nodes (3): ApiPublikScalar(), ScalarComponent, @scalar/api-reference-react

## Knowledge Gaps
- **261 isolated node(s):** `sharedInit`, `AppLocaleConfig`, `byCode`, `ResetPasswordInput`, `ListDiscussionsParams` (+256 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 365 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `localePath()` connect `localePath` to `useLocalePath`, `displayImageUrl`, `kontribusi.tsx`, `api-publik.tsx`, `usaha.$slug.tsx`, `locales.ts`, `seo.ts`, `wisata.usulan.tsx`, `usaha.tsx`, `eksplorasi.tsx`, `rss[.]xml.ts`, `contribute-form.tsx`, `react-router`, `layanan.kontribusi.tsx`, `sitemap.ts`, `getFixedT`, `layanan.$slug.tsx`, `root.tsx`, `wisata.$slug.tsx`, `words.$lemma.tsx`, `word.use-case.ts`, `privacy-policy.tsx`, `syarat-ketentuan.tsx`?**
  _High betweenness centrality (0.074) - this node is a cross-community bridge._
- **Why does `@mantine/core` connect `useLocalePath` to `displayImageUrl`, `kontribusi.tsx`, `api-publik.tsx`, `usaha.$slug.tsx`, `localePath`, `locales.ts`, `wisata.usulan.tsx`, `usaha.tsx`, `eksplorasi.tsx`, `package.json`, `trackEvent`, `contribute-form.tsx`, `react-router`, `layanan.kontribusi.tsx`, `word.entity.ts`, `getFixedT`, `layanan.$slug.tsx`, `root.tsx`, `wisata.$slug.tsx`, `words.$lemma.tsx`, `word.use-case.ts`, `usage-labels.ts`, `privacy-policy.tsx`, `syarat-ketentuan.tsx`, `api-publik-scalar.tsx`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **Why does `react-router` connect `react-router` to `useLocalePath`, `displayImageUrl`, `worker.ts`, `kontribusi.tsx`, `api-publik.tsx`, `usaha.$slug.tsx`, `localePath`, `locales.ts`, `wisata.usulan.tsx`, `usaha.tsx`, `eksplorasi.tsx`, `package.json`, `trackEvent`, `contribute-form.tsx`, `layanan.kontribusi.tsx`, `getFixedT`, `layanan.$slug.tsx`, `entry.server.tsx`, `root.tsx`, `wisata.$slug.tsx`, `words.$lemma.tsx`, `privacy-policy.tsx`, `syarat-ketentuan.tsx`?**
  _High betweenness centrality (0.064) - this node is a cross-community bridge._
- **What connects `sharedInit`, `AppLocaleConfig`, `byCode` to the rest of the system?**
  _261 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `useLocalePath` be split into smaller, more focused modules?**
  _Cohesion score 0.05464725643896976 - nodes in this community are weakly interconnected._
- **Should `displayImageUrl` be split into smaller, more focused modules?**
  _Cohesion score 0.06148088746324512 - nodes in this community are weakly interconnected._
- **Should `worker.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08754208754208755 - nodes in this community are weakly interconnected._