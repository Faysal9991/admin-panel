# Source and worktree evidence

Snapshot: 2026-12-07 (Asia/Dhaka). Paths below are local and refer to the audited working tree. Backend edits already present at the start are included in findings; HEAD alone does not reproduce this state. Hashes identify the exact document content inspected. Older phase text is historical; current code/contracts and later specific decisions take precedence.

## Repository baseline

| Repository | Directory | Branch | HEAD | Initial status |
| --- | --- | --- | --- | --- |
| frontend | `/Users/neoscoder/shadcn-admin` | `main` | `de00d9aecf83d50a2aba9770fdf25c4811b39281` | 0 porcelain entries |
| backend | `/Users/neoscoder/Projects/biho-live-backend` | `main` | `5b77997517b6d3f0ebceb1f7c0982d5bb4985521` | 43 porcelain entries |

## Existing backend changes preserved

```text
 M cmd/api/main.go
 M database/queries/delivery/delivery.sql
 M database/queries/realtime/realtime.sql
 M internal/modules/access/postgres/accesssql/models.go
 M internal/modules/agency/postgres/agencysql/models.go
 M internal/modules/delivery/delivery.go
 M internal/modules/delivery/postgres/deliverysql/delivery.sql.go
 M internal/modules/delivery/postgres/deliverysql/models.go
 M internal/modules/delivery/postgres/media.go
 M internal/modules/delivery/postgres/worker.go
 M internal/modules/delivery/providers/objectstore/s3.go
 M internal/modules/delivery/providers/objectstore/s3_test.go
 M internal/modules/identity/postgres/identitysql/models.go
 M internal/modules/live/postgres/livesql/models.go
 M internal/modules/packages/postgres/packagessql/models.go
 M internal/modules/profiles/postgres/profilessql/models.go
 M internal/modules/realtime/gateway.go
 M internal/modules/realtime/postgres/realtimesql/models.go
 M internal/modules/realtime/postgres/realtimesql/realtime.sql.go
 M internal/modules/realtime/postgres/store.go
 M internal/modules/realtime/realtime.go
 M internal/modules/social/postgres/socialsql/models.go
 M internal/modules/social/postgres/store.go
 M internal/modules/wallet/postgres/walletsql/models.go
 M internal/platform/postgres/integration_test.go
 M internal/platform/postgres/package_visuals_integration_test.go
 M internal/platform/postgres/realtime_integration_test.go
 M internal/platform/postgres/room_media_integration_test.go
 M internal/platform/postgres/social_integration_test.go
 M sqlc.yaml
?? database/migrations/00022_messenger.sql
?? database/queries/messenger/messenger.sql
?? docs/architecture/MESSENGER_PLAN.md
?? internal/modules/messenger/httpapi/handler.go
?? internal/modules/messenger/httpapi/handler_test.go
?? internal/modules/messenger/messenger.go
?? internal/modules/messenger/messenger_test.go
?? internal/modules/messenger/postgres/messengersql/db.go
?? internal/modules/messenger/postgres/messengersql/messenger.sql.go
?? internal/modules/messenger/postgres/messengersql/models.go
?? internal/modules/messenger/postgres/store.go
?? internal/platform/postgres/messenger_integration_test.go
?? tests/integration/messenger_test.go
```

Frontend initial status was clean. No stash, reset, checkout, commit, push or backend write was performed. The audit takes no ownership of the backend changes.

## Project documents and instructions

| Source | Lines | SHA-256 |
| --- | --- | --- |
| [backend/README.md](/Users/neoscoder/Projects/biho-live-backend/README.md) | 41 | `ef82fa414586cf8f6a2f9938bf9ce8a036191b8592c9dbba12edbb4d46ca5f10` |
| [backend/AGENTS.md](/Users/neoscoder/Projects/biho-live-backend/AGENTS.md) | 144 | `edda5ef385bb5d8bb0de46c3cf400d124ea43dde11b0c25e95e3478405054225` |
| [backend/CLAUDE.md](/Users/neoscoder/Projects/biho-live-backend/CLAUDE.md) | 5 | `ad1cfd04ca675bd497a3435cdcaad18e572e5d56ea8208887e754d1ed7ea1bef` |
| [backend/docs/IMPLEMENTATION_ROADMAP.md](/Users/neoscoder/Projects/biho-live-backend/docs/IMPLEMENTATION_ROADMAP.md) | 329 | `580aaf02cff0f226efa1e691720311d0507283ccd184555e5c34cadfade1aeca` |
| [backend/docs/api/API_STANDARDS.md](/Users/neoscoder/Projects/biho-live-backend/docs/api/API_STANDARDS.md) | 107 | `3dbc1bc0fbcbc97cf3b54fb863893d9b62706f42ee025f0ccd268e9e28b333bb` |
| [backend/docs/api/ERROR_CODES.md](/Users/neoscoder/Projects/biho-live-backend/docs/api/ERROR_CODES.md) | 79 | `b7a638371c2a75b3f2ef256b124c9c3194c8bbcbc56f93ab002139b31e8a05e3` |
| [backend/docs/architecture/AGENCY_ACTIVITY.md](/Users/neoscoder/Projects/biho-live-backend/docs/architecture/AGENCY_ACTIVITY.md) | 73 | `074bef7c01872f13f60eb051b7b501f0bda0efc70c13d139c9266ab572d2d2bd` |
| [backend/docs/architecture/API_RESPONSE_ENGINE.md](/Users/neoscoder/Projects/biho-live-backend/docs/architecture/API_RESPONSE_ENGINE.md) | 37 | `6667c4085065a742ff7ed66b27c668c8dfa3376a289c690a9ffacbdfea69d8b0` |
| [backend/docs/architecture/AUTHORIZATION_LOCK_PHASE1.md](/Users/neoscoder/Projects/biho-live-backend/docs/architecture/AUTHORIZATION_LOCK_PHASE1.md) | 190 | `70d13a091492449968a6e0354f0a249cce80c9f20866af0fcac3f5c4a54bc3a9` |
| [backend/docs/architecture/AUTHORIZATION_SOURCE_REVIEW.md](/Users/neoscoder/Projects/biho-live-backend/docs/architecture/AUTHORIZATION_SOURCE_REVIEW.md) | 222 | `3fd0d41cbd265c4163b53b25b018935f3b3dfc5f0b99548a3d2ea2ebaad98abb` |
| [backend/docs/architecture/CONSOLIDATED_BATCH_PLAN.md](/Users/neoscoder/Projects/biho-live-backend/docs/architecture/CONSOLIDATED_BATCH_PLAN.md) | 14 | `26f2025c2cc33a1a4a60790f7f27866a20ca1ebc20b9f6c023b8e4ddc9939322` |
| [backend/docs/architecture/CONSOLIDATED_BATCH_VERIFICATION.md](/Users/neoscoder/Projects/biho-live-backend/docs/architecture/CONSOLIDATED_BATCH_VERIFICATION.md) | 76 | `87bba5ed6eaeb2fc127732af94ae6179aede641be105b9c18770c676106e50e0` |
| [backend/docs/architecture/DATABASE_DESIGN.md](/Users/neoscoder/Projects/biho-live-backend/docs/architecture/DATABASE_DESIGN.md) | 144 | `793314023ef85b997192cea0c1c045add722bfce7165aa7419d2e65e4058e267` |
| [backend/docs/architecture/DELIVERY_BATCH.md](/Users/neoscoder/Projects/biho-live-backend/docs/architecture/DELIVERY_BATCH.md) | 49 | `a077e8b350d8524e2c300a5fe79bd6c06491c54847e6ffd2e3605aec6da8b8cf` |
| [backend/docs/architecture/DELIVERY_BATCH_PLAN.md](/Users/neoscoder/Projects/biho-live-backend/docs/architecture/DELIVERY_BATCH_PLAN.md) | 12 | `6831430339399fab6e9a07d790baf5d8cd6b143389bea9b238039b187c875741` |
| [backend/docs/architecture/DELIVERY_BATCH_VERIFICATION.md](/Users/neoscoder/Projects/biho-live-backend/docs/architecture/DELIVERY_BATCH_VERIFICATION.md) | 63 | `4f3b9ede23bb32ca18c75c00c0e8461704dde56a6edd81ee72c6f302e546f20b` |
| [backend/docs/architecture/FINANCIAL_ENGINE.md](/Users/neoscoder/Projects/biho-live-backend/docs/architecture/FINANCIAL_ENGINE.md) | 51 | `a855e698c18974f6d7007e807f447c25a588faee66f1dedc9384c76c8db3e083` |
| [backend/docs/architecture/FINANCIAL_VERIFICATION.md](/Users/neoscoder/Projects/biho-live-backend/docs/architecture/FINANCIAL_VERIFICATION.md) | 64 | `9a8761a831099a84cab94b3d0e9454b85b0a9ba70e68b4d650ebd48f1d6e4e99` |
| [backend/docs/architecture/FOUNDATION_VERIFICATION.md](/Users/neoscoder/Projects/biho-live-backend/docs/architecture/FOUNDATION_VERIFICATION.md) | 580 | `3d41a81d35f5033282d62c110cf7c1f5fa4d2195f7faecab6c148fe4fe3325d6` |
| [backend/docs/architecture/HEALTH_READINESS.md](/Users/neoscoder/Projects/biho-live-backend/docs/architecture/HEALTH_READINESS.md) | 32 | `b0aa561422d1f61a8feae757d992031ebc1fd4a1900bf36e9d8bfdbb10ea586b` |
| [backend/docs/architecture/HTTP_SERVER.md](/Users/neoscoder/Projects/biho-live-backend/docs/architecture/HTTP_SERVER.md) | 59 | `f861e498be66eddaa98dcea4fbb09305aff1a0a79caa9906a7475ff37317ecb1` |
| [backend/docs/architecture/IDENTITY_AUTH.md](/Users/neoscoder/Projects/biho-live-backend/docs/architecture/IDENTITY_AUTH.md) | 49 | `1f90381b707b4f98eed377efe24e846bf6902af9a3b1d5dcf2a708bb023718bc` |
| [backend/docs/architecture/LIVE_AGENCY.md](/Users/neoscoder/Projects/biho-live-backend/docs/architecture/LIVE_AGENCY.md) | 45 | `d529706c209e9b1261e3e528df5ac1ed9187cd2e26192de28b423a03d0446df9` |
| [backend/docs/architecture/LIVE_AGENCY_IMPLEMENTATION_PLAN.md](/Users/neoscoder/Projects/biho-live-backend/docs/architecture/LIVE_AGENCY_IMPLEMENTATION_PLAN.md) | 12 | `58abab91b9ad31ee978c6394fcf566358cb692e656b9d19e5893e9ae622414ec` |
| [backend/docs/architecture/LIVE_AGENCY_VERIFICATION.md](/Users/neoscoder/Projects/biho-live-backend/docs/architecture/LIVE_AGENCY_VERIFICATION.md) | 74 | `a5143114a2b971935e015ddf4c696a4259cf3d710ddf42f47bf9e03b63597b53` |
| [backend/docs/architecture/MESSENGER_CALL_EXTENSION_POINTS.md](/Users/neoscoder/Projects/biho-live-backend/docs/architecture/MESSENGER_CALL_EXTENSION_POINTS.md) | 26 | `7a73ab4202e8a3dfbdc19d768e92a2a45442b61bdf755c23c2a6d48e760ce056` |
| [backend/docs/architecture/MESSENGER_PLAN.md](/Users/neoscoder/Projects/biho-live-backend/docs/architecture/MESSENGER_PLAN.md) | 8 | `c5e93aa073e9871839ff10e06308ff19c65421b6ceca36cfa93080529b14f5fb` |
| [backend/docs/architecture/MIDDLEWARE.md](/Users/neoscoder/Projects/biho-live-backend/docs/architecture/MIDDLEWARE.md) | 47 | `9e9dc5a5dd170eb79bbe978dd20e9515d72b6a9134a1f381d1b3949f9cd8dcf3` |
| [backend/docs/architecture/PACKAGE_VISUALS_PLAN.md](/Users/neoscoder/Projects/biho-live-backend/docs/architecture/PACKAGE_VISUALS_PLAN.md) | 68 | `e984615e6910ae6e07e1493a355e5d76c02c6d2e199aac6418ebfc7b18604cd5` |
| [backend/docs/architecture/PACKAGE_VISUALS_VERIFICATION.md](/Users/neoscoder/Projects/biho-live-backend/docs/architecture/PACKAGE_VISUALS_VERIFICATION.md) | 271 | `f5fa26a5ff05a082a20868ff7704cc62e81f8af7eb273162540bfb512f1816e4` |
| [backend/docs/architecture/POSTGRESQL_FOUNDATION.md](/Users/neoscoder/Projects/biho-live-backend/docs/architecture/POSTGRESQL_FOUNDATION.md) | 91 | `f07e49fd42bd902b5ceae8ffb90d1f323e1718910bf2cb56e3acc6f9f5c41192` |
| [backend/docs/architecture/PROFILES_AUTHORIZATION.md](/Users/neoscoder/Projects/biho-live-backend/docs/architecture/PROFILES_AUTHORIZATION.md) | 58 | `e76811173475abf1c6ca44975af1759eccb43fc67848127b2894fee9167e9ac6` |
| [backend/docs/architecture/REDIS_CACHE.md](/Users/neoscoder/Projects/biho-live-backend/docs/architecture/REDIS_CACHE.md) | 80 | `c9aafe30b5d6c3759d78e049f101efb3a79f203dc936f183995c2d272f560a81` |
| [backend/docs/architecture/ROOM_COMMENTS_PLAN.md](/Users/neoscoder/Projects/biho-live-backend/docs/architecture/ROOM_COMMENTS_PLAN.md) | 70 | `2e5fda70a71cb4606cea20154235eb97ee256e3ac97d49947007b6bf169d26bb` |
| [backend/docs/architecture/ROOM_COMMENTS_VERIFICATION.md](/Users/neoscoder/Projects/biho-live-backend/docs/architecture/ROOM_COMMENTS_VERIFICATION.md) | 126 | `72a3ac9b1936e174aa02f3e7b80f2dc9f537c06cc77e17d9d714062c43083c02` |
| [backend/docs/architecture/ROOM_LOCK_MEDIA_PLAN.md](/Users/neoscoder/Projects/biho-live-backend/docs/architecture/ROOM_LOCK_MEDIA_PLAN.md) | 48 | `b5a3596623614a51a70bb7dd1233f553f9ca739047972f47a1a5ac7cdc9f2dc7` |
| [backend/docs/architecture/ROOM_LOCK_MEDIA_VERIFICATION.md](/Users/neoscoder/Projects/biho-live-backend/docs/architecture/ROOM_LOCK_MEDIA_VERIFICATION.md) | 289 | `2e6005b197934ab787e95c08fc3acc25a02f4d4d55491fe77b84ef0c31dcb6c4` |
| [backend/docs/architecture/RUNTIME_CONFIGURATION.md](/Users/neoscoder/Projects/biho-live-backend/docs/architecture/RUNTIME_CONFIGURATION.md) | 109 | `9b4d23b137925ab717956eb73ded842e1dcdd534f7fde0eb443af7518ccfc989` |
| [backend/docs/architecture/SOCIAL_PLAN.md](/Users/neoscoder/Projects/biho-live-backend/docs/architecture/SOCIAL_PLAN.md) | 10 | `bcda24812d0d657c1a70331e420b5abf109aebac5c66fbdd6baaf7e87bca6fd4` |
| [backend/docs/architecture/SOCIAL_VERIFICATION.md](/Users/neoscoder/Projects/biho-live-backend/docs/architecture/SOCIAL_VERIFICATION.md) | 64 | `bc34e51970c001523375363a7dd6e7c439cb18a77f74f5427fc030724d1a6ea6` |
| [backend/docs/architecture/STEP8_VERIFICATION.md](/Users/neoscoder/Projects/biho-live-backend/docs/architecture/STEP8_VERIFICATION.md) | 78 | `c11682090f27bfb0072786479c7d0fd417c21fb73033fad4e404fd30c851e545` |
| [backend/docs/architecture/STEP9_VERIFICATION.md](/Users/neoscoder/Projects/biho-live-backend/docs/architecture/STEP9_VERIFICATION.md) | 83 | `133dd1cf310b0f2f04f882c7c2febb654b71138892b72c0e6edcad78239719bf` |
| [backend/docs/architecture/STRUCTURED_LOGGING.md](/Users/neoscoder/Projects/biho-live-backend/docs/architecture/STRUCTURED_LOGGING.md) | 71 | `dcd243efc0b7afc51871e395b6736ef763111872c319309088f0da424bb95e84` |
| [backend/docs/architecture/SYSTEM_ARCHITECTURE.md](/Users/neoscoder/Projects/biho-live-backend/docs/architecture/SYSTEM_ARCHITECTURE.md) | 156 | `bbd0cac7d84496f264c41278475d82359c6bb65035d9d1017373c5e4e5678f4f` |
| [backend/docs/architecture/WEBSOCKET_NOTIFICATIONS_PLAN.md](/Users/neoscoder/Projects/biho-live-backend/docs/architecture/WEBSOCKET_NOTIFICATIONS_PLAN.md) | 56 | `bc66246775e961a3163bda0bffca0a097c96312c8043edacddc3ef2278b53979` |
| [backend/docs/architecture/WEBSOCKET_NOTIFICATIONS_VERIFICATION.md](/Users/neoscoder/Projects/biho-live-backend/docs/architecture/WEBSOCKET_NOTIFICATIONS_VERIFICATION.md) | 54 | `cc8c9ac145ffe61eeacfd64889ab74d79489a49b332306e26d52948fbd738582` |
| [backend/docs/architecture/WITHDRAWAL_METHODS_PLAN.md](/Users/neoscoder/Projects/biho-live-backend/docs/architecture/WITHDRAWAL_METHODS_PLAN.md) | 20 | `2ea7018e1648160061542622eae1773d56abfe30c09f470b7c9cfe32a42308e5` |
| [backend/docs/architecture/WITHDRAWAL_METHODS_VERIFICATION.md](/Users/neoscoder/Projects/biho-live-backend/docs/architecture/WITHDRAWAL_METHODS_VERIFICATION.md) | 54 | `1daf478914202183b097e516b45065c24c91486df6e2c3354ad348ff5da2c021` |
| [backend/docs/business/BUSINESS_RULES.md](/Users/neoscoder/Projects/biho-live-backend/docs/business/BUSINESS_RULES.md) | 130 | `b16845f19e08696f937298c4c395dc320b3b2c923d576babd645a2146d761808` |
| [backend/docs/business/FEATURE_COVERAGE_MATRIX.md](/Users/neoscoder/Projects/biho-live-backend/docs/business/FEATURE_COVERAGE_MATRIX.md) | 194 | `272c7c8a107c7e984748f368463b8d294d8b056177c49b957489ab39106d382f` |
| [backend/docs/business/PERMISSION_MATRIX.md](/Users/neoscoder/Projects/biho-live-backend/docs/business/PERMISSION_MATRIX.md) | 179 | `87564dc5e45d57852ce307acea48a43c837740a116ee4cf8ad063283f62e4491` |
| [backend/docs/business/REFERENCE_ANALYSIS.md](/Users/neoscoder/Projects/biho-live-backend/docs/business/REFERENCE_ANALYSIS.md) | 7 | `9f04601f7c9c2faa3b964641176eeb63503697ad7406a31fbddc00dd4cf419ae` |
| [backend/docs/decisions/0001-greenfield-system-boundary.md](/Users/neoscoder/Projects/biho-live-backend/docs/decisions/0001-greenfield-system-boundary.md) | 19 | `2e3693be4268d1eb682b3289241ee6346c2ee85166dcab55da2e523e21d181c9` |
| [backend/docs/decisions/0002-logging-attribute-policy.md](/Users/neoscoder/Projects/biho-live-backend/docs/decisions/0002-logging-attribute-policy.md) | 23 | `337f0e72876643a3ad28eed772f52abe55395b94e4f7144986fb793236fc975e` |
| [backend/docs/decisions/0003-http-lifecycle-and-middleware.md](/Users/neoscoder/Projects/biho-live-backend/docs/decisions/0003-http-lifecycle-and-middleware.md) | 23 | `5b0ed8ffceaee6ecb04e2ef76c30ed5ce027f289946e0c77df73ca4d713b3235` |
| [backend/docs/decisions/0004-api-response-error-validation.md](/Users/neoscoder/Projects/biho-live-backend/docs/decisions/0004-api-response-error-validation.md) | 15 | `d8b8d1ee85d42a0a378039c3cec1a104eff411909b5819f7dbbccba4d400d44e` |
| [backend/docs/decisions/0005-health-and-readiness.md](/Users/neoscoder/Projects/biho-live-backend/docs/decisions/0005-health-and-readiness.md) | 9 | `e9fe25941d3ab11e512dda72edbd5be778fb08d852982986eb2ceb585902ea71` |
| [backend/docs/decisions/0006-postgresql-pool-migrations.md](/Users/neoscoder/Projects/biho-live-backend/docs/decisions/0006-postgresql-pool-migrations.md) | 15 | `9f4e0766ef983f22b9ae6453f0d5349a719aa1e27151e3ef337c4471b0291a83` |
| [backend/docs/decisions/0007-optional-redis-cache.md](/Users/neoscoder/Projects/biho-live-backend/docs/decisions/0007-optional-redis-cache.md) | 13 | `a76cbfca2b8e98078ff199fd0822667112e43763d42aa9be1bd7f24d6e1e3fbd` |
| [backend/docs/decisions/0008-identity-authentication.md](/Users/neoscoder/Projects/biho-live-backend/docs/decisions/0008-identity-authentication.md) | 11 | `b54719213af4e3cdf3146014aa138a8d84946aa504a3c1875614176067d77d43` |
| [backend/docs/decisions/0009-profiles-scoped-authorization.md](/Users/neoscoder/Projects/biho-live-backend/docs/decisions/0009-profiles-scoped-authorization.md) | 7 | `139a22f580546462996e52bad13737840b1a76b24abccd49412af2f66dc64e5b` |
| [backend/docs/decisions/0010-single-wallet-economy.md](/Users/neoscoder/Projects/biho-live-backend/docs/decisions/0010-single-wallet-economy.md) | 9 | `d6294d7a66b7a9efdc37cdc5598530f261fd559654dc4df29ca147ef6f44eb60` |
| [backend/docs/decisions/0011-current-month-agency-withdrawal.md](/Users/neoscoder/Projects/biho-live-backend/docs/decisions/0011-current-month-agency-withdrawal.md) | 15 | `a8332382cceadca42bcff18b7faf4d979cf2cc055359b454cc667800fddcd17a` |
| [backend/docs/decisions/0012-livekit-agency-verified-activity.md](/Users/neoscoder/Projects/biho-live-backend/docs/decisions/0012-livekit-agency-verified-activity.md) | 37 | `212c39cc9ded58ac2451cc2f994ac089b7d211ceda9a6eee878f37d267d8cd5d` |
| [backend/docs/decisions/0013-agency-leave-active-context.md](/Users/neoscoder/Projects/biho-live-backend/docs/decisions/0013-agency-leave-active-context.md) | 15 | `43cd070e1668983de7b0603f80159ca2fa4992d42c02d659c17b737a48dd9b11` |
| [backend/docs/decisions/0014-gifting-media-push-delivery.md](/Users/neoscoder/Projects/biho-live-backend/docs/decisions/0014-gifting-media-push-delivery.md) | 19 | `085e019548cab809efd9aeb7589d5eab53b4a0e9653e1e2a64af527763847f01` |
| [backend/docs/decisions/0015-dynamic-capabilities-packages.md](/Users/neoscoder/Projects/biho-live-backend/docs/decisions/0015-dynamic-capabilities-packages.md) | 37 | `df524d4036b507d628868c9fd3f661140cd65521b2235029da72ddab37e1505f` |
| [backend/docs/decisions/0016-shared-authorization-reads.md](/Users/neoscoder/Projects/biho-live-backend/docs/decisions/0016-shared-authorization-reads.md) | 11 | `fd6ad3a73092cf67f7c9aac9187b2ed27d05ff43b718a94a049dfe95b64022fa` |
| [backend/docs/decisions/0017-room-lock-agency-media.md](/Users/neoscoder/Projects/biho-live-backend/docs/decisions/0017-room-lock-agency-media.md) | 110 | `b57d483678b53f025882415d5af4e9a0872c590ebca9a9eb5250943ae12fbc10` |
| [backend/docs/decisions/0018-package-visuals-admin-grants.md](/Users/neoscoder/Projects/biho-live-backend/docs/decisions/0018-package-visuals-admin-grants.md) | 139 | `0c1767009d39d4bb0819ced95739b97592e56c0f8cd69c04c656b5cac5f3c283` |
| [backend/docs/decisions/0019-svga-bitmap-profile.md](/Users/neoscoder/Projects/biho-live-backend/docs/decisions/0019-svga-bitmap-profile.md) | 81 | `ebadbdcff7bac0540c32271323ca5052eca225fa5e09eb9632a44b2fc653f68f` |
| [backend/docs/decisions/0020-live-room-comments.md](/Users/neoscoder/Projects/biho-live-backend/docs/decisions/0020-live-room-comments.md) | 99 | `b35657046a7f535d888815bb6c4b9ba9ecdb16f91ff1de5e9b184d0fd4bebbd4` |
| [backend/docs/decisions/0021-personal-realtime-authentication.md](/Users/neoscoder/Projects/biho-live-backend/docs/decisions/0021-personal-realtime-authentication.md) | 71 | `7a252c4f6d5b7bca22e1ffe8b86dd7f7e8b14d2b5a3e0f9d63c511f1a08cf380` |
| [backend/docs/decisions/0022-dynamic-withdrawal-methods.md](/Users/neoscoder/Projects/biho-live-backend/docs/decisions/0022-dynamic-withdrawal-methods.md) | 67 | `d1a9896736a3c611df2cc9d870951deb7a79fbbc2296ea782271024ae32dce89` |
| [backend/docs/decisions/0023-social-relationships-privacy.md](/Users/neoscoder/Projects/biho-live-backend/docs/decisions/0023-social-relationships-privacy.md) | 50 | `021ce4b51acfd4e9dd3b5cdfecbb47c991fe7999e83727d6656103940698c61f` |
| [backend/docs/decisions/0024-private-messenger-phase1.md](/Users/neoscoder/Projects/biho-live-backend/docs/decisions/0024-private-messenger-phase1.md) | 95 | `ffdcf30fad1b85944a72030db2f690fc8df9a3af4d6294d0443d69abfb5c4641` |
| [backend/docs/migration/EXISTING_SYSTEM_AUDIT.md](/Users/neoscoder/Projects/biho-live-backend/docs/migration/EXISTING_SYSTEM_AUDIT.md) | 30 | `37d6a077f13317f4006b58697b7202e0b8b439e03a4410db0733b3ecbc00a643` |
| [backend/docs/migration/FEATURE_PARITY_MATRIX.md](/Users/neoscoder/Projects/biho-live-backend/docs/migration/FEATURE_PARITY_MATRIX.md) | 25 | `5759e700f2d311761a3e238db6895b6dedfeb96c16dca26de46e4e6784049621` |
| [backend/docs/migration/IMPLEMENTATION_ROADMAP.md](/Users/neoscoder/Projects/biho-live-backend/docs/migration/IMPLEMENTATION_ROADMAP.md) | 31 | `8aa648687e630dd31b8ca6574da4f69614e9cb5867506739f13d8ba2c5e348b1` |
| [backend/docs/testing/TESTING_STRATEGY.md](/Users/neoscoder/Projects/biho-live-backend/docs/testing/TESTING_STRATEGY.md) | 125 | `76d23ab5c801f54f69cc277468b3be333695337da0cd487d3b47fe3a6e430c54` |
| [backend/contracts/openapi/README.md](/Users/neoscoder/Projects/biho-live-backend/contracts/openapi/README.md) | 136 | `aea49e8bebf15ac721c051a49986e761a4ff7b750b87b3c9ffc78da4e78e78a0` |
| [frontend/README.md](/Users/neoscoder/shadcn-admin/README.md) | 131 | `5cb8dba6b805d8ca7b44ecb5a0c440ebc0f0ef06f8795a606db18a83a0b30b2f` |
| [frontend/CHANGELOG.md](/Users/neoscoder/shadcn-admin/CHANGELOG.md) | 331 | `74412c8b7f6a25394263e91f551619c7b61c14d924cc1e75020723b8fb4125be` |
| [frontend/.github/CONTRIBUTING.md](/Users/neoscoder/shadcn-admin/.github/CONTRIBUTING.md) | 101 | `f07bfdfbb784664daf9917c2dafaaa1953a021f6e9cd245eef8b93497474c103` |
| [frontend/.github/CODE_OF_CONDUCT.md](/Users/neoscoder/shadcn-admin/.github/CODE_OF_CONDUCT.md) | 128 | `88504558eb3470566208af69870487d373e6687575e8c9b9863f517f16309d81` |
| [frontend/.github/PULL_REQUEST_TEMPLATE.md](/Users/neoscoder/shadcn-admin/.github/PULL_REQUEST_TEMPLATE.md) | 29 | `9c1e237042cf1db3c7fdb99f864013b7726be79f5cb102163ee865da5905acb6` |
| [backend/contracts/openapi/capabilities.openapi.json](/Users/neoscoder/Projects/biho-live-backend/contracts/openapi/capabilities.openapi.json) | 6335 | `6f01cf31271b18e940716c74dd97749b1c46c4ec5b55260b87622cf224a1bd5f` |
| [backend/contracts/openapi/common.openapi.json](/Users/neoscoder/Projects/biho-live-backend/contracts/openapi/common.openapi.json) | 700 | `f28bdbcbd0e9f8285bf8cd078f3155f1cc5c320edee81ae6067769d7f7f89273` |
| [backend/contracts/openapi/delivery.openapi.json](/Users/neoscoder/Projects/biho-live-backend/contracts/openapi/delivery.openapi.json) | 5432 | `f76684ac0b107826ae227f5c9d56608651c2411248771c24aaa733e8e9b1f55a` |
| [backend/contracts/openapi/identity.openapi.json](/Users/neoscoder/Projects/biho-live-backend/contracts/openapi/identity.openapi.json) | 2189 | `a2a3170834685bb1686a8f24013557995771e24a98c4f4aed56796367f3afedb` |
| [backend/contracts/openapi/live.openapi.json](/Users/neoscoder/Projects/biho-live-backend/contracts/openapi/live.openapi.json) | 14164 | `b36668d50d20d6b366866e1e44491fc6f478ad07b5e39a0bed11233c111b0c8b` |
| [backend/contracts/openapi/messenger.openapi.json](/Users/neoscoder/Projects/biho-live-backend/contracts/openapi/messenger.openapi.json) | 2149 | `b3e917b61074082a88ebe0f6d8a6ced197efc8e09711b9f71bb2e8082b691f8c` |
| [backend/contracts/openapi/operational.openapi.json](/Users/neoscoder/Projects/biho-live-backend/contracts/openapi/operational.openapi.json) | 699 | `60f8819ce40860303213ccaf48ba876e977386867f9f551196d7b3d695874c51` |
| [backend/contracts/openapi/profiles.openapi.json](/Users/neoscoder/Projects/biho-live-backend/contracts/openapi/profiles.openapi.json) | 5663 | `4ec7647f25ff6cdc5373465bdff1b68c506501d2707a9491a3ddfe7b8a5b770d` |
| [backend/contracts/openapi/realtime.openapi.json](/Users/neoscoder/Projects/biho-live-backend/contracts/openapi/realtime.openapi.json) | 505 | `fdba13ebefa8d1d924cfad35a17141f8bb48766edc31b009db7495445b05217e` |
| [backend/contracts/openapi/social.openapi.json](/Users/neoscoder/Projects/biho-live-backend/contracts/openapi/social.openapi.json) | 2033 | `156ea50fea2c70d2c7a421abb33c0d6660f29924a2b9e86b8285e3a6c9f60fe8` |
| [backend/contracts/openapi/wallet.openapi.json](/Users/neoscoder/Projects/biho-live-backend/contracts/openapi/wallet.openapi.json) | 10289 | `ffd274340f90f4601d9dc9b3537e24d52f4a7af2d48b6f9eb59881f165b9aa90` |

## Verification method

The local audit extracts HTTP method/path registrations from each module’s existing `Mount` method and the health/gateway registrations; it expands package route maps and social/messenger list loops. It normalizes placeholder names for route comparisons, resolves contract `servers` prefixes, parses JSON, and follows every local `$ref` JSON pointer. These checks are narrower than executable contract validation. Authorization conclusions additionally use the application/repository guards and current ADRs.

Concurrent external changes: Messenger OpenAPI/fixtures/validator appeared and delivery/realtime contracts changed after initial inspection. Those files were read, never written by this audit. The latest inventory includes them. Final observations are recorded in VERIFICATION.json.

No prior frontend Step 01 deliverable specification exists in this repository or the supplied conversation. This audit uses the explicit checklist in the current request and records the resulting acceptance checklist in README.md. It does not claim to reproduce an unavailable earlier plan.
