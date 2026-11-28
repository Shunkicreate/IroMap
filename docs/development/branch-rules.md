# Branch Rules

IroMap のブランチ運用ルールを定義する。

## 1. ブランチ種別

- 永続ブランチは `main` のみ
- 作業ブランチは `feature/*` のみ
- 例: `feature/slice-hsl-plane`, `feature/inspector-ui`

## 2. 作業フロー

1. リポジトリルートで `pnpm run worktree:add feature/<task-name>` を実行する
2. 実装・テスト・ドキュメント更新（コード・docsの両方）を `.worktree/feature/*` で行う
3. `feature/* -> main` の Pull Request で統合する

`pnpm run worktree:add` は worktree 作成、`main` 基点の同期、新規 branch 作成、`pnpm` セットアップをまとめて実行する。

Codexアプリの管理worktreeも使用できる。配置パスによらず、Git worktreeとして作成された `feature/*` の作業ツリーであることを条件にする。

## 3. 禁止事項

- リポジトリルート（`/Users/shunki.tada/VSCode/IroMap`）での直接修正
- Git worktree以外での commit / push
- `main` ブランチでの修正（commit / push）
- `main` への直接 push
- `feature/*` 以外の命名での恒常運用

## 4. 品質ゲート

- ローカル: `pre-commit` で format + lint fix を実行
- ローカル: `pre-push` で lint と format:check を必須化
- ローカル: `pnpm run lint:md` を実行してドキュメント品質を確認する
- ローカル・CI: `pnpm run check:information` / `pnpm run test:information` で文書と検査処理の整合を確認する
- CI: `pnpm run check:information:implementation` の差分を参考情報として残す。設計先行の差分は許容し、実装完了時に担当範囲を解消する
- ローカル: `pre-commit` / `pre-push` で `feature/*` 以外のブランチを拒否
- GitHub Actions:
  - `quality-gate`: markdown lint / lint / format:check
  - `quality-gate`: e2e (Playwright)
  - `branch-name`: `feature/*` または `main` を検証

ブラウザーを使う `e2e` と `performance` は `ubuntu-24.04` に固定する。
Playwright 1.51.1 が対応しない Ubuntu 26.04 へ `ubuntu-latest` が更新されたため、
ブラウザー導入前に失敗しないようにする。OSの更新はPlaywrightの対応確認と併せて行う。

UIを含むPRは作成・更新前に、ローカルのPlaywrightで [画面別E2E](device-e2e.md) を実行し、4構成の結果をPR本文に記載する。
画面別の4構成はCIやGit hooksの追加ゲートにせず、PRを作成・更新する際のローカル確認として運用する。
PR本文の「画面別E2E（必須）」には実行日時・確認コミット・構成ごとの結果・実機確認の有無を必ず記入する。
各構成のスクリーンショットもPR本文へ画像として貼り付ける。開閉・選択などで表示が変わる場合は、変更箇所の確認に必要な各状態を掲載する。
UIに影響しないPRでも対象外の理由を記載し、この欄を省略しない。
iPhoneとMacのWebKit自動確認は実機確認と区別し、未実行の構成と理由も明示する。

## 5. GitHub 推奨設定

- Branch protection 対象: `main`
- Required status checks:
  - `lint-and-format` (workflow: `quality-gate`)
  - `e2e` (workflow: `quality-gate`)
  - `validate-branch-name` (workflow: `branch-name`)
- Require pull request reviews before merging:
  - チーム開発: 有効化（`required_approving_review_count >= 1`）
  - 単独開発: 任意（セルフ運用時は `required_approving_review_count = 0`）
- Include administrators を有効化

## 6. 初期セットアップ

```bash
./scripts/setup-git-hooks.sh
```

上記で `core.hooksPath` を `.githooks` に固定する。
