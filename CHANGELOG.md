# Changelog

## [1.2.0](https://github.com/Doggo785/ListFM/compare/v1.1.0...v1.2.0) (2026-12-10)


### Features

* **api:** remember the latest release notes each account read ([d465fca](https://github.com/Doggo785/ListFM/commit/d465fcacfd00a32a4b9db8ef1b05a2bf3f971f1f))
* **ui:** tell users what's new when ListFM is updated ([02ea29e](https://github.com/Doggo785/ListFM/commit/02ea29e57cb474882316edd58e1ef3bba3b25427))


### Bug Fixes

* **release:** keep the What's new notes file an object so release-please rewrites it whole ([09a596d](https://github.com/Doggo785/ListFM/commit/09a596d011cc408ed03bed35708fed95ab081893))

## [1.1.0](https://github.com/Doggo785/ListFM/compare/v1.0.1...v1.1.0) (2026-11-20)


### Features

* **automations:** drop the oldest period first when an automation's playlists are pruned ([3bfb957](https://github.com/Doggo785/ListFM/commit/3bfb9575e13de3e829eb53825b7540e3c2e72360))
* **automations:** run an automation as of a past moment, and list the periods its schedules never made ([20cda77](https://github.com/Doggo785/ListFM/commit/20cda774f3845c6fa095cae65fb09d9450ba0cf1))
* **ui:** burn the edges of the cover of the playlist that goes next ([dc88aba](https://github.com/Doggo785/ListFM/commit/dc88abac9ca1dc97aa7ee9e720f3c85de92d7fa5))
* **ui:** name periods as calendars do, and make an automation's missing periods from its shelf ([9f42c8a](https://github.com/Doggo785/ListFM/commit/9f42c8aba3e3d81f3d5a62fdfce6558085e3dca3))
* **ui:** show the running version beside the logo and in the landing footer ([c1c0dc6](https://github.com/Doggo785/ListFM/commit/c1c0dc64d935f5cac7ff3f97d304e4ea19abf86f))

## [1.0.1](https://github.com/Doggo785/ListFM/compare/v1.0.0...v1.0.1) (2026-11-18)


### Bug Fixes

* **ui:** stop the preview saying it updates after an undone change ([8a53b28](https://github.com/Doggo785/ListFM/commit/8a53b28691bf42a1d4520ce185259902913e3b91)), closes [#171](https://github.com/Doggo785/ListFM/issues/171)

## [1.0.0](https://github.com/Doggo785/ListFM/compare/v0.7.0...v1.0.0) (2026-11-12)


### Features

* **api:** harden ListFM for its public launch ([#160](https://github.com/Doggo785/ListFM/issues/160)) ([ade26b4](https://github.com/Doggo785/ListFM/commit/ade26b424441f4a7439ba0f78f60631ad9fce329))
* **auth:** confirm addresses and reset passwords by mail ([#162](https://github.com/Doggo785/ListFM/issues/162)) ([22e783e](https://github.com/Doggo785/ListFM/commit/22e783ec6fdf46fa026f4f12e27162aa9158340a))
* **dashboard:** say covers come after the import instead of a bare ribbon ([0d752b2](https://github.com/Doggo785/ListFM/commit/0d752b21fb11e0dd6ee5cda2e0f08eaa681211cc))
* **deploy:** self-hostable Docker Compose stack and a new README ([#163](https://github.com/Doggo785/ListFM/issues/163)) ([8548205](https://github.com/Doggo785/ListFM/commit/8548205bcdc130d452987727223b1df9e83ae6fb))
* **ui:** replace the Vite favicon with the ListFM logo ([3797c87](https://github.com/Doggo785/ListFM/commit/3797c87e83aa9f15ae1bb9eb51af472cfb47ff2a))


### Bug Fixes

* **privacy:** keep provider ids out of the account creation logs ([928308a](https://github.com/Doggo785/ListFM/commit/928308a015704476921aca7399be4d79ec2838d3))
* **tags:** refresh expired artists a few at a time ([c912d17](https://github.com/Doggo785/ListFM/commit/c912d172f55466b0829f8431ae7b52392e9dd679))


### Documentation

* **roadmap:** mark ListFM live at listfm.doggolabs.fr ([2d8164b](https://github.com/Doggo785/ListFM/commit/2d8164b9c23f595a27480b5260cd3e65e69b2e39))

## [0.7.0](https://github.com/Doggo785/ListFM/compare/v0.6.0...v0.7.0) (2026-11-10)


### Features

* **guide:** walk newcomers through ListFM while their listens arrive ([#154](https://github.com/Doggo785/ListFM/issues/154)) ([54d6734](https://github.com/Doggo785/ListFM/commit/54d67349b5e0501879b9eceb9b76b41f18df0700))
* **landing:** rebuild the landing page as the machine itself ([#150](https://github.com/Doggo785/ListFM/issues/150)) ([218d0da](https://github.com/Doggo785/ListFM/commit/218d0daf19d94d769e4e94f81a83d21b8e0ec43a))
* **playlist:** send a playlist to a streaming app and download its cover ([#141](https://github.com/Doggo785/ListFM/issues/141)) ([c702380](https://github.com/Doggo785/ListFM/commit/c702380b60811d8f9147757e5f111002afa5ff16))
* **privacy:** add the privacy page and legal notice ([#155](https://github.com/Doggo785/ListFM/issues/155)) ([b352c41](https://github.com/Doggo785/ListFM/commit/b352c41809ae9f182d2df4ebf9137e553e299d96))
* **runs:** show runs at work, scheduled ones included ([#152](https://github.com/Doggo785/ListFM/issues/152)) ([c4261ff](https://github.com/Doggo785/ListFM/commit/c4261ff403c18dbf4a862f7dff72474ba837f4c7))
* **ui:** show the thread at work during a sync and a tag pass ([#151](https://github.com/Doggo785/ListFM/issues/151)) ([d3a8dff](https://github.com/Doggo785/ListFM/commit/d3a8dff9ab05f677481013d29fe9038eac419077))


### Bug Fixes

* **ui:** make the Dashboard flame's work animations smooth ([#153](https://github.com/Doggo785/ListFM/issues/153)) ([e1f9c34](https://github.com/Doggo785/ListFM/commit/e1f9c3478c2b2627b040538d296136881dd5b137))

## [0.6.0](https://github.com/Doggo785/ListFM/compare/v0.5.0...v0.6.0) (2026-11-06)


### Features

* **account:** rebuild sign-in and add Settings ([#139](https://github.com/Doggo785/ListFM/issues/139)) ([e8c47d5](https://github.com/Doggo785/ListFM/commit/e8c47d51d7b1191292f4d6aaf23d46f30a334762))
* **dashboard:** rebuild the Dashboard as a poster and a year in flight ([#138](https://github.com/Doggo785/ListFM/issues/138)) ([6bef184](https://github.com/Doggo785/ListFM/commit/6bef184a41d3b2e72d8f1f533f55c5e3b74929ce))
* **ui:** make history the heart of an automation's page ([#136](https://github.com/Doggo785/ListFM/issues/136)) ([85b80ae](https://github.com/Doggo785/ListFM/commit/85b80ae143f0c2b8a5254076c2db22364403ced2))


### Bug Fixes

* **ui:** show the pointer cursor on every button ([#140](https://github.com/Doggo785/ListFM/issues/140)) ([9334d91](https://github.com/Doggo785/ListFM/commit/9334d91c1e6aac6a96d5ad1d10a4b61196c4bbf6))

## [0.5.0](https://github.com/Doggo785/ListFM/compare/v0.4.0...v0.5.0) (2026-11-05)


### Features

* **ui:** cut playlist covers with the site's ribbon ([#134](https://github.com/Doggo785/ListFM/issues/134)) ([4f89fc0](https://github.com/Doggo785/ListFM/commit/4f89fc09508990a2d6ea6b907f039f92a0dbda94))
* **ui:** show playlists on shelves and open them full screen ([#132](https://github.com/Doggo785/ListFM/issues/132)) ([203ca39](https://github.com/Doggo785/ListFM/commit/203ca39b786e080eeb0f3797489f1ac2367e704d))


### Bug Fixes

* **ui:** clear the Codacy findings and follow Codacy again ([#135](https://github.com/Doggo785/ListFM/issues/135)) ([0e90afa](https://github.com/Doggo785/ListFM/commit/0e90afa289646aee057865cf8fe4aea64d7740a4))

## [0.4.0](https://github.com/Doggo785/ListFM/compare/v0.3.0...v0.4.0) (2026-11-05)


### Features

* **creator:** finish the screen after its critique ([#131](https://github.com/Doggo785/ListFM/issues/131)) ([2f4e59d](https://github.com/Doggo785/ListFM/commit/2f4e59d8a72acfae5f8f1f0f41437edf26232e5d))
* **creator:** rebuild the creator as one page with a live preview ([#129](https://github.com/Doggo785/ListFM/issues/129)) ([ff48b0e](https://github.com/Doggo785/ListFM/commit/ff48b0ef055ca635a1cdfa1d1e29a67fb067f3d1))
* **ui:** lay the foundation of the pixel Braise identity ([#121](https://github.com/Doggo785/ListFM/issues/121)) ([61811c4](https://github.com/Doggo785/ListFM/commit/61811c436bcf6517a613d0e90e1ca5671988d9ab))
* **ui:** rebuild the base components on the Braise tokens ([#125](https://github.com/Doggo785/ListFM/issues/125)) ([7257281](https://github.com/Doggo785/ListFM/commit/72572817504d4bcff9fb99d33d13fee90ed36b08))
* **ui:** replace the page loader with a transformation into the page ([#124](https://github.com/Doggo785/ListFM/issues/124)) ([2598c53](https://github.com/Doggo785/ListFM/commit/2598c53d74fe7fcc0f43cceadcb3eb7e8bbbf9ca))
* **ui:** replace the sync banner with a background task indicator ([#126](https://github.com/Doggo785/ListFM/issues/126)) ([dd6b525](https://github.com/Doggo785/ListFM/commit/dd6b525eb8f5a9b9908c3f9705227feae7149b23))
* **ui:** set Tiny5 and Jersey 20 as the site's fonts ([#123](https://github.com/Doggo785/ListFM/issues/123)) ([39640d2](https://github.com/Doggo785/ListFM/commit/39640d2f6823006ae9cdee0a3a5baf3caa25e163))


### Bug Fixes

* **automations:** run weekly schedules on the day they show ([#130](https://github.com/Doggo785/ListFM/issues/130)) ([154ab75](https://github.com/Doggo785/ListFM/commit/154ab759f9f9d3b9f56e482cb667b7bd75e45333))
* **dashboard:** make the totals finish counting quickly ([#127](https://github.com/Doggo785/ListFM/issues/127)) ([80c97f4](https://github.com/Doggo785/ListFM/commit/80c97f433374fda2e483e336476c013082be35fa))

## [0.3.0](https://github.com/Doggo785/ListFM/compare/v0.2.1...v0.3.0) (2026-11-04)


### Features

* **automations:** add a listening moment filter and let the sort count it ([#113](https://github.com/Doggo785/ListFM/issues/113)) ([fc78185](https://github.com/Doggo785/ListFM/commit/fc7818535b56b67c335ac9d9b6825109dd012796))
* **automations:** add a retry route that keeps the scheduled date ([#115](https://github.com/Doggo785/ListFM/issues/115)) ([e82ad24](https://github.com/Doggo785/ListFM/commit/e82ad24afb34955354c78a4c895b47b561b506e2))
* **automations:** add first listen and artist rank filters and playlist limits ([#111](https://github.com/Doggo785/ListFM/issues/111)) ([e30d5ec](https://github.com/Doggo785/ListFM/commit/e30d5ec5303c790dde1c296dc4883a859e86f468))
* **automations:** read listens through a window and a sort ([#109](https://github.com/Doggo785/ListFM/issues/109)) ([c1e88b7](https://github.com/Doggo785/ListFM/commit/c1e88b70442c4849c7004c79085b3a3f37b6e378))
* **automations:** report stage counts, known tags and tag progress ([#114](https://github.com/Doggo785/ListFM/issues/114)) ([4b9cd62](https://github.com/Doggo785/ListFM/commit/4b9cd622f7d1cee08e7fc6848a4659d11539c007))
* **logs:** print one readable console line per step of the app's work ([#120](https://github.com/Doggo785/ListFM/issues/120)) ([9836ef8](https://github.com/Doggo785/ListFM/commit/9836ef802e44097b59e02ebc90f6da8f7fb6453b))
* **sync:** fill a shared artist tag catalogue in the background ([#110](https://github.com/Doggo785/ListFM/issues/110)) ([8099240](https://github.com/Doggo785/ListFM/commit/8099240f25614acf1c9ab048854860975ced9525))
* **sync:** keep each track's album and add a limit per album ([#112](https://github.com/Doggo785/ListFM/issues/112)) ([2a90caf](https://github.com/Doggo785/ListFM/commit/2a90caf8ad91f2c661efa8a2b12cc6a0ebd9823b))
* **sync:** store each user's full listening history locally ([#107](https://github.com/Doggo785/ListFM/issues/107)) ([2313008](https://github.com/Doggo785/ListFM/commit/23130080f98de1ec86ae1906fa82341d4530416f))


### Bug Fixes

* **automations:** count an album's reissues as one album in the limit ([#119](https://github.com/Doggo785/ListFM/issues/119)) ([8ac3026](https://github.com/Doggo785/ListFM/commit/8ac30269d481621fb8ccadf57646e8cbe8241419))
* **automations:** make Run honest during the first load and with unsaved changes ([#117](https://github.com/Doggo785/ListFM/issues/117)) ([1b879f7](https://github.com/Doggo785/ListFM/commit/1b879f76ae1de55ce3a55315572855cc701f1f40))
* **dashboard:** show the stored totals and send the logo to the dashboard ([#118](https://github.com/Doggo785/ListFM/issues/118)) ([13bd00d](https://github.com/Doggo785/ListFM/commit/13bd00dba7b1595a24a73aca8bd4ad3f99ad9218))
* **filters:** make the filter screen and the preview tell the truth ([#116](https://github.com/Doggo785/ListFM/issues/116)) ([b95ed1e](https://github.com/Doggo785/ListFM/commit/b95ed1ede62a757faa62ae64f7cf2351ad3bded5))

## [0.2.1](https://github.com/Doggo785/ListFM/compare/v0.2.0...v0.2.1) (2026-11-03)


### Performance Improvements

* **enrich:** reuse known artist and album tags across tracks ([#102](https://github.com/Doggo785/ListFM/issues/102)) ([5f98c28](https://github.com/Doggo785/ListFM/commit/5f98c287b07d3290ac636f419f2775e65afa3135))
* **profile:** fetch the Last.fm profile once per page load ([#103](https://github.com/Doggo785/ListFM/issues/103)) ([2c4d887](https://github.com/Doggo785/ListFM/commit/2c4d88797cc2344b53d9b812c68160e29f494246))

## [0.2.0](https://github.com/Doggo785/ListFM/compare/v0.1.1...v0.2.0) (2026-11-03)


### Features

* **automations:** run cron schedules in the user's timezone ([#92](https://github.com/Doggo785/ListFM/issues/92)) ([f433b18](https://github.com/Doggo785/ListFM/commit/f433b185e0d08290c20ce02da8ab62790992bc02))


### Bug Fixes

* **auth:** move automations and drop personal cache when relinking Last.fm ([#90](https://github.com/Doggo785/ListFM/issues/90)) ([8798578](https://github.com/Doggo785/ListFM/commit/87985785f8cd2237b63086beac2bbe4efeb2defb))
* **auth:** send the user back to login when the session expires ([#96](https://github.com/Doggo785/ListFM/issues/96)) ([c4f85d9](https://github.com/Doggo785/ListFM/commit/c4f85d94434da23e384ded51f95461df3bd5f0f9))
* **auth:** stop logging out two tabs that refresh at the same time ([#94](https://github.com/Doggo785/ListFM/issues/94)) ([4d6be53](https://github.com/Doggo785/ListFM/commit/4d6be53c99c583f350f9793d6cdee013a9acfe93))
* **dashboard:** always fetch recent tracks live ([#93](https://github.com/Doggo785/ListFM/issues/93)) ([e4fc3ff](https://github.com/Doggo785/ListFM/commit/e4fc3ff3556302b6e5d8d0d421a2e44f73efbabf))
* **runner:** show a generic run error instead of the exception text ([#95](https://github.com/Doggo785/ListFM/issues/95)) ([044fa0e](https://github.com/Doggo785/ListFM/commit/044fa0ea33747defa84ee8b86b5ed426ba711a65))
* **sources:** stop passing the worldwide count as your plays for top artists ([#97](https://github.com/Doggo785/ListFM/issues/97)) ([f19b1c4](https://github.com/Doggo785/ListFM/commit/f19b1c4fdfbf8b653a54dccf5c4f1bfaecee3047))

## [0.1.1](https://github.com/Doggo785/ListFM/compare/v0.1.0...v0.1.1) (2026-11-03)


### Bug Fixes

* **auth:** link an OAuth login to a local account only when both emails are verified ([#87](https://github.com/Doggo785/ListFM/issues/87)) ([944f032](https://github.com/Doggo785/ListFM/commit/944f0329eec59cb5d86a6afccdd9d349c39d1c3e))
* **enrich:** never cache defaults left by a failed Last.fm call ([#83](https://github.com/Doggo785/ListFM/issues/83)) ([d2dbdbb](https://github.com/Doggo785/ListFM/commit/d2dbdbbf270ac5ed2a9a324fe12cca732223aec6))
* **logging:** keep the Last.fm API key out of httpx request logs ([#86](https://github.com/Doggo785/ListFM/issues/86)) ([54c76e7](https://github.com/Doggo785/ListFM/commit/54c76e794254cff58a22db93cb91e14e0a60baed))
* **runner:** bump last_run on failed runs so the sweep stops rerunning them ([#82](https://github.com/Doggo785/ListFM/issues/82)) ([49ad064](https://github.com/Doggo785/ListFM/commit/49ad06418f9ec0f3889794237724f75429b311f2))


### Performance Improvements

* **enrich:** fetch track fields with one track.getInfo call ([#88](https://github.com/Doggo785/ListFM/issues/88)) ([d72d4a7](https://github.com/Doggo785/ListFM/commit/d72d4a735b909ac801864bf5aacc318f047f3661))

## 0.1.0 (2026-11-03)


### Features

* **automations:** skip enrich when filters need nothing ([#42](https://github.com/Doggo785/ListFM/issues/42)) ([f1a5eca](https://github.com/Doggo785/ListFM/commit/f1a5ecae034958ec2749aee90a126cc9e160db41))
* **cache:** differentiated freshness kills the 24h cliff (4b) ([#47](https://github.com/Doggo785/ListFM/issues/47)) ([ad54cd8](https://github.com/Doggo785/ListFM/commit/ad54cd8669c957b697d8fc7894f26cc53a75b78f))
* **cache:** explicit per-group tags freshness (4a) ([#46](https://github.com/Doggo785/ListFM/issues/46)) ([cdebea5](https://github.com/Doggo785/ListFM/commit/cdebea56c953710a2943e061cd5c2b48c064cef7))
* **lastfm:** faster cadence, extended recents, rate-limit backoff ([#45](https://github.com/Doggo785/ListFM/issues/45)) ([f57fabb](https://github.com/Doggo785/ListFM/commit/f57fabb5895cd308e4c8fdcc810ee7a2a6aa7eec))
* **progress:** live counter and bar for runs and previews ([#43](https://github.com/Doggo785/ListFM/issues/43)) ([f821a7e](https://github.com/Doggo785/ListFM/commit/f821a7eace1acd0d104fe08c914c9a570a7cd8c6))
* **sweep:** isolate per-automation commits, harden pool, return JSON DB errors ([#39](https://github.com/Doggo785/ListFM/issues/39)) ([9b13ac6](https://github.com/Doggo785/ListFM/commit/9b13ac632f5a6da20f32243d2dd0de422a587705))


### Bug Fixes

* **deps:** bump undici and zod to clear osv-scanner high findings ([#61](https://github.com/Doggo785/ListFM/issues/61)) ([3235409](https://github.com/Doggo785/ListFM/commit/3235409fd50750346c43d4aa17ed833c5ee799d6))
* **deps:** clear osv-scanner High findings, certifi 2026.10.19 + vite 8.3.5 ([#53](https://github.com/Doggo785/ListFM/issues/53)) ([f4ed000](https://github.com/Doggo785/ListFM/commit/f4ed000971140b5644364d58634b8c0e124474f8))
* **p1:** pin remaining deps and label dashboard recents as partial preview ([#41](https://github.com/Doggo785/ListFM/issues/41)) ([ce0827e](https://github.com/Doggo785/ListFM/commit/ce0827e6c49ea90a989ea4dd1519a1daf97d0a79))
