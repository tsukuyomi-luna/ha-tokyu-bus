# AGENTS.md

Home Assistant のカスタム統合（Python）と、その値を表示する Lovelace カード（TypeScript + Lit）。機能と利用者向けの制限は README を参照する。

## 開発

ツールのバージョンは `mise.toml` で固定している。

```sh
mise install
pnpm install --frozen-lockfile
uv sync --locked --group dev
```

```sh
pnpm build          # src/ から custom_components/tokyu_bus/frontend/ にカードを生成する
pnpm format         # oxfmt。CI 向けの検査は pnpm format:check
pnpm lint           # oxlint（type-aware）。レイヤーの依存方向も検査する
pnpm typecheck
pnpm knip           # 未使用のファイル・export・依存を検出する
pnpm test           # Vitest。ui はブラウザーモードで Chromium を使う
pnpm storybook      # カードの各状態を Storybook（http://localhost:6006）で確認する
uv run ruff format .
uv run ruff check .
uv run pytest
```

`pnpm test` の前に、Chromium を一度 `pnpm exec playwright install --only-shell chromium` で入れておく。CI（`CI=true`）では、GitHub Actions のランナーに入っている Google Chrome を使う。

## ディレクトリ構成

| ディレクトリ                            | 置くもの                                                                                                                       |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `custom_components/tokyu_bus/`          | 統合。`api.py` が非公式 API との通信、`model.py` が応答の検証と整形、`coordinator.py` が定期取得、`sensor.py` がセンサーの定義 |
| `custom_components/tokyu_bus/frontend/` | `pnpm build` が生成するカード。統合が配信するためコミットするが、手で編集しない。CI の diff-check が再生成との差分を検出する   |
| `src/`                                  | カードのソース                                                                                                                 |
| `tests/`                                | 統合の pytest。HA を入れずに読み込める `api.py`・`model.py` だけを対象にする                                                   |
| `examples/`                             | 利用者がコピーして使う HA の設定例。`tests/test_morning.py` が朝の表示の前提を検査する                                         |

`src/` はレイヤーで分ける。各レイヤーは自分より右のレイヤーにだけ依存でき、逆向きの import は `pnpm lint` がエラーにする。

```
entrypoints → ui → domain
```

| ディレクトリ   | 置くもの                                                                                                   |
| -------------- | ---------------------------------------------------------------------------------------------------------- |
| `domain/`      | カード設定・エンティティ属性の valibot スキーマと、表示内容を組み立てる純粋な関数。DOM と Lit に依存しない |
| `ui/`          | Lit のカード要素とスタイル                                                                                 |
| `entrypoints/` | カード要素の登録だけを持つ                                                                                 |

## 設計

- 非公式 API の応答は `model.py` で検証し、形が想定と違えば `InvalidResponseError` にする。推測で補った値をセンサーに出さない。
- 位置（tracking）と時刻表は接近情報と独立した補足情報なので、取得に失敗しても接近情報の更新は止めない。この2つ以外の失敗は `UpdateFailed` にする。
- Arrival estimate センサーの属性（`sensor.py` の `_arrival_attributes`）は、カードの `src/domain/bus-entity.ts` のスキーマと対になっている。片方を変えるときは両方を同じ変更で直す。どちらのテストも相手側の形を検査しないため、ずれは型チェックでもテストでも見つからない。
- 非公式 API への負荷を増やす変更（更新間隔の下限を下げる、再試行を足す）はしない。HTTP の失敗は再試行せず、`api.py` のバックオフに任せる。

## 依存

- npm の依存は pnpm CLI で追加・更新する。`pnpm-workspace.yaml` の `minimumReleaseAge` により、公開から7日未満の版は入らない。
- Python の依存は uv で更新する。`pyproject.toml` で取得元を Takumi Guard にし、公開から1週間未満の版を除外している。
- カードに同梱する実行時依存（lit・valibot）を増やしたら、`tsdown.config.ts` の `deps` にも加える。

## GitHub Actions

`uses:` はタグで書き、SHA は `.github/workflows/actions.lock` で固定する。`uses:` を変えたら `gh-actions-lock`（mise で入る）でロックファイルを更新し、`gh-actions-lock --no-fix` で検証する。

## コミット

Conventional Commits の `type: 日本語の件名` 形式で書き、1コミットに1つの目的を持たせる。
