# Pull Request

## Summary

-

## Related Docs

- [ ] `docs/specs/*/spec.md`
- [ ] `docs/specs/*/design.md`
- [ ] `docs/specs/*/tasks.md`
- [ ] `docs/specs/*/test-cases.md`
- [ ] ADR (if needed)

## Branch Rules

- [ ] Source branch follows `feature/*`
- [ ] Target branch is `main`

## Local Quality Gate

- [ ] `git hooks` are enabled (`git config core.hooksPath .githooks`)
- [ ] `pnpm run lint:md` passed
- [ ] `pnpm run check:information` / `pnpm run test:information` passed
- [ ] `pnpm run check:information:implementation` was reviewed (design-first differences may remain; describe them below)
- [ ] `pnpm --dir web run lint` passed
- [ ] `pnpm --dir web run format:check` passed

## 画面別E2E（必須）

すべてのPRで記入する。UI変更を含む場合は、作成・更新前にローカルで実行し、4構成の成功を確認する。
UIに影響しない場合も、この欄を省略せず「対象外」と理由を記載する。

- 実行コマンド: `pnpm --dir web run test:e2e:devices`
- 実行日時・確認したコミット:

| 構成 | ローカル実行結果（成功／失敗／未実行と理由／対象外と理由） |
| --- | --- |
| iPhone縦・WebKit（390×664） | |
| iPhone横・WebKit（750×342） | |
| PC 16:9・Chromium（1920×1080） | |
| Mac相当・WebKit（1440×900） | |

- 実機確認（iPhone／macOS Safari）: 実施済み／未実施（WebKit自動確認と区別する）
- 変更した操作の追加確認・結果:
- 未実行や対象外の理由・残っている確認:
