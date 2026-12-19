# デートプラン選択サイト

## ファイル構成
| ファイル | 役割 |
|---|---|
| index.html | パスワード入力画面（相手に送るURLはここ） |
| main.html | プラン選択ページ（直リンクはGoogleへ飛ばす） |
| config.js | パスワードのハッシュ値・記録先URL・見出し |
| plans.js | お店の一覧（ここを差し替える） |
| auth.js / style.css | 認証処理・デザイン |
| gas/Code.gs | スプレッドシート記録用（GitHubには上げなくてもOK） |

## 1. パスワードを変える
パスワードの変更方法：
ブラウザのコンソール（F12）で次を実行し、出てきた文字列を config.js の `passwordHash` に貼る。
```js
crypto.subtle.digest("SHA-256", new TextEncoder().encode("新しいパスワード")).then(b => console.log([...new Uint8Array(b)].map(x => x.toString(16).padStart(2,"0")).join("")))
```

## 2. スプレッドシートに記録する
1. Googleスプレッドシートを新規作成
2. 「拡張機能」→「Apps Script」を開き、gas/Code.gs の中身を貼って保存
3. 「デプロイ」→「新しいデプロイ」→ 種類「ウェブアプリ」
   - 次のユーザーとして実行：自分
   - アクセスできるユーザー：全員
4. 発行された `https://script.google.com/macros/s/.../exec` を config.js の `gasUrl` に貼る

※ Code.gs を後で直したら「デプロイを管理」→ 編集 →「新バージョン」で更新（URLは変わらない）

## 3. GitHub Pages に公開
1. GitHubでリポジトリ作成（例：date-plan、Public）
2. このフォルダの中身をアップロード
3. Settings → Pages → Branch を main / (root) にして Save
4. 数分後 `https://<ユーザー名>.github.io/date-plan/` で公開

## 質問の追加・編集（スプレッドシート「質問」シート）
| 列 | 内容 |
|---|---|
| 番号 | 1, 2, 3…（表示順。回答の記録にも使うので、一度出した質問の番号は変えない） |
| 形式 | 選択 / 複数選択 / スライダー / 記述 |
| 質問 | 質問文 |
| 選択肢 | ｜で区切る。スライダーは「左のラベル｜右のラベル」 |
| 補足 | 質問の下に小さく出る一文（任意） |
| ひとこと欄 | あり にすると「ひとこと添える（任意）」が出る |

- お店選びはサイト側で必ず最初に出る（Question 1）
- 「全○問」の数は config.js の totalQuestions（お店選び＋質問シートの数）

## 仕様メモ
- ログイン成功時に sessionStorage へ保存。タブを閉じると自動でログアウト
- URLを転送されてもログイン状態は引き継がれない
- パスワードはハッシュ値のみ置いているので、ソースを見ても平文は分からない
- リポジトリが公開のため、GitHub上で main.html の中身自体は見られる（今回の用途ならOKの想定）
