// ===== サイト設定 =====
// ここだけ書き換えればOK
window.SITE_CONFIG = {
  // パスワードのSHA-256ハッシュ値（平文は置かない）
  // 変更方法は README.md を参照
  passwordHash: "179af2219973a3a896b50ff14f2ec35fd3b34af72d0a8b8c620bdf34ba8c173f",

  // Google Apps Script のウェブアプリURL（README.md の手順で発行）
  // 空のままだと送信はテストモード（記録されない）
  gasUrl: "https://script.google.com/macros/s/AKfycbysQ90NiaKcOps2o3ZoExIV9R0g2IwaPXXi-BaGX7ShDauJIvpQn6cXL59m3AtLBNORLA/exec",

  // 直リンクされたときの飛ばし先
  fallbackUrl: "https://www.google.com/",

  // メインページの見出し
  title: "Un soir bleu",
  subtitle: "今度の夜、どこで過ごしたい？"
};
