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
サンプルのパスワードは `bleu-nuit`。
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

## 仕様メモ
- ログイン成功時に sessionStorage へ保存。タブを閉じると自動でログアウト
- URLを転送されてもログイン状態は引き継がれない
- パスワードはハッシュ値のみ置いているので、ソースを見ても平文は分からない
- リポジトリが公開のため、GitHub上で main.html の中身自体は見られる（今回の用途ならOKの想定）
