// ===== サイト設定 =====
// ここだけ書き換えればOK
window.SITE_CONFIG = {
  // パスワードのSHA-256ハッシュ値（平文は置かない）
  // サンプルのパスワードは「bleu-nuit」。変更方法は README.md を参照
  passwordHash: "518e42f4b4aa5788f66bf4882f28134f54ae5cc0316f7657b8446baacfe1af8e",

  // Google Apps Script のウェブアプリURL（README.md の手順で発行）
  // 空のままだと送信はテストモード（記録されない）
  gasUrl: "",

  // 直リンクされたときの飛ばし先
  fallbackUrl: "https://www.google.com/",

  // メインページの見出し
  title: "Un soir bleu",
  subtitle: "今度の夜、どこで過ごしたい？"
};
