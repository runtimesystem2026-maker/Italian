// ===== サイト設定 =====
// ここだけ書き換えればOK
window.SITE_CONFIG = {
  // パスワードのSHA-256ハッシュ値（平文は置かない）
  // 変更方法は README.md を参照
  passwordHash: "179af2219973a3a896b50ff14f2ec35fd3b34af72d0a8b8c620bdf34ba8c173f",

  // Google Apps Script のウェブアプリURL（README.md の手順で発行）
  // 空のままだと送信はテストモード（記録されない）
  gasUrl: "https://script.google.com/macros/s/AKfycbytTxeWv5Fh483Jjk9YgKFBNFTAMNj8ugtaM6eVkHoK48NOshGI863ENmUypKEQ46DylQ/exec",

  // 扉を開けたあとに出すページ
  //   questions.html … 黒×青の質問ページ（質問シートの質問が、公開日時になったものから1問ずつ出る。答えそびれた質問は繰り越される）
  //   plan.html  … お店の紹介＋質問シートの質問がぜんぶ出るページ
  afterDoor: "questions.html",

  // 直リンクされたときの飛ばし先
  fallbackUrl: "https://www.google.com/",

  // メインページの見出し
  title: "Un soir bleu",
  subtitle: "12月28日の夜のこと、少しずつ一緒に決めよう",

  // 会う日（カウントダウン用）
  meetDate: "2026-12-28",

  // 画面に出す「全○問」の数（質問シートの数）
  // 質問が確定したらここを書き換える。0 にすると自動で数える
  totalQuestions: 3
};
