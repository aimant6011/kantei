/* =========================================================
   salon de aimant — 陰陽五行・イヤーカフ鑑定書作成ツール
   計算は calc.js（AimantCalc）、風景画は scene-book.js（AimantSceneBook）
   ========================================================= */
(function () {
  'use strict';

  var C = window.AimantCalc;
  var STEMS = C.STEMS;
  var BRANCHES = C.BRANCHES;
  var ELEMENTS = C.ELEMENTS;
  var STARS = C.STARS;
  var TWELVE = C.TWELVE;
  var STEM_READING = ['きのえ', 'きのと', 'ひのえ', 'ひのと', 'つちのえ', 'つちのと', 'かのえ', 'かのと', 'みずのえ', 'みずのと'];
  var LEVELS = ['身弱', 'やや身弱', 'やや身強', '身強'];

  /* ---------------------------------------------------------
     鑑定文のデータ（自然の事象にたとえる）
     --------------------------------------------------------- */
  var DAY_STEM = [
    { image: '大樹', subject: 'まっすぐ伸びる大樹', presence: '天に向かってまっすぐ立つ一本の大樹',
      text: '太い幹と深い根で空へ伸びていく大樹のように、誠実で向上心にあふれ、決めたことをやり遂げる芯の強さをお持ちです。' },
    { image: '草花', subject: 'やさしく咲く草花', presence: '風にそよぎながら可憐に咲く草花',
      text: '風にしなやかに揺れながらも、踏まれてまた起き上がる草花のように、柔らかな協調性と粘り強さを併せ持つ方です。' },
    { image: '太陽', subject: '空に輝く太陽', presence: '空いっぱいに光を放つ太陽',
      text: 'すべてのものに分けへだてなく光を届ける太陽のように、朗らかで情熱的。そこにいるだけで場がぱっと明るくなる方です。' },
    { image: '灯火', subject: 'あたたかく灯る灯火', presence: '夜をやさしく照らす灯火',
      text: '暗闇でこそ光が際立つ灯火のように、繊細で思いやり深く、大切な人の心をそっと照らし温める力をお持ちです。' },
    { image: '山', subject: '雄大にそびえる山', presence: 'どっしりと雄大にそびえる山',
      text: '季節が移ろっても動じずにそこにある山のように、包容力と安定感にあふれ、周りに「この人がいれば大丈夫」と思わせる方です。' },
    { image: '田園の大地', subject: '作物を育む田園の大地', presence: '豊かな実りを育む田園の大地',
      text: '種を受け入れ、じっくり実らせる田畑の土のように、きめ細やかで人を育てる力に長けた、穏やかで温かな方です。' },
    { image: '岩・鉱石', subject: 'どっしりと構える岩', presence: '大地に力強く構える岩',
      text: '風雨にさらされても形を変えない岩のように、正義感と決断力があり、さっぱりとした行動力で道を切り開く方です。' },
    { image: '宝石', subject: 'きらめく宝石', presence: '光を受けてきらめく宝石',
      text: '磨かれるほど輝きを増す宝石のように、上品で美意識が高く、凛とした佇まいでご自身らしい美しさを大切にされる方です。' },
    { image: '大海・大河', subject: 'ゆったりと流れる大海', presence: 'ゆったりと広がる大海',
      text: 'あらゆる流れを受け入れて動き続ける大海のように、自由でスケールが大きく、柔軟な発想と懐の深さをお持ちです。' },
    { image: '雨露', subject: '大地を潤す恵みの雨', presence: '大地をしっとりと潤す恵みの雨',
      text: '静かに降りそそいで草木を潤す雨露のように、清らかで感受性豊か。控えめながら深い優しさで人を癒やす方です。' }
  ];

  // 日干の五行 × 生まれた季節（調候の考え方）
  var CHOKOU = [
    ['芽吹きの春は、木がいちばん伸びやかな季節。勢いのままに枝を広げていける生まれです。',
      '強い日差しの夏、木は水を求めます。心と体のうるおいを意識すると、青々とした葉を保てます。',
      '実りの秋は、木が身を引き締める季節。研ぎ澄まされた判断力が育つ一方、疲れをためやすい面も。',
      '凍える冬、木は春を待ちながら根に力を蓄えます。陽だまりのような温もりが何よりの支えです。'],
    ['春の木々に支えられ、火が明るく燃え広がる季節。周りの応援を力に変えていけます。',
      '真夏の火は最も眩しく輝きます。熱くなりすぎたときは、水のような静けさで心を整えて。',
      '日が短くなる秋、火は内に秘めた情熱を静かに燃やし続けます。',
      '冬の夜に灯る火は、ひときわ温かく尊いもの。支えとなる人や居場所が、その炎を守ってくれます。'],
    ['春の土は、草木の根を受け止めて育む大地。人を育てる力が自然と発揮されます。',
      '夏の日差しを浴びた土は乾きやすいもの。うるおいを補うと、豊かな実りにつながります。',
      '実りの秋、土は収穫を抱く豊かな大地に。積み重ねたものが形になりやすい生まれです。',
      '冬の山は雪をいただき、凛と静まります。凍えやすい季節の生まれだからこそ、温かな人とのつながりや、心に火を灯す目標が支えになります。'],
    ['春の金は、まだ磨かれる前の原石。経験を重ねるほど輝きを増していきます。',
      '夏の強い火にさらされる金は、鍛えられて強さを得ます。無理をしすぎず、ほどよく休むことを大切に。',
      '秋は金が最も冴えわたる季節。凛とした判断力と美意識が際立ちます。',
      '冬の金は冷たく澄みわたります。温かさを添えると、その輝きがやわらかく人に届きます。'],
    ['春の水は、芽吹く草木を潤す雪解け水。人を育て、生かす力があります。',
      '夏の水は日差しで干上がりやすいもの。こまめに心身を潤すことが、豊かな流れを保つ鍵です。',
      '秋の水は金に生かされ、澄んだ清流に。知性と洞察が冴える生まれです。',
      '冬の水は満ちあふれ、時に凍てつきます。太陽の温もりが加わると、のびやかに流れ出します。']
  ];

  var STAR_INFO = [
    { key: '自立・マイペース', text: '自分の足で立ち、納得したやり方を大切にする人。対等な関係を築くのが上手で、ひとりでも芯を失いません。',
      luck: '自分のペースを取り戻し、足元を固める流れ。誰かに合わせるより、ご自身の軸を確かめるほど物事が整います。', year: '自分の軸を整え、足元を固める年。' },
    { key: '行動力・仲間意識', text: '思い立ったらすぐ動ける行動派。身近な人との結びつきが強く、仲間のためなら一歩も引かない頼もしさがあります。',
      luck: '人とのつながりが動きやすい流れ。協力し合う場面が増えるぶん、お金や約束ごとは丁寧に扱うと安心です。', year: '人との協力で物事が動く年。約束ごとは丁寧に。' },
    { key: 'おおらかさ・楽しむ力', text: '日々の小さな楽しみを見つけるのが上手な人。心地よいものを大切にし、そのおおらかさが周りを和ませます。',
      luck: 'ゆとりと楽しみが広がる流れ。好きなことや趣味の時間が、心と体を満たしてくれます。', year: '楽しみとゆとりが広がる年。好きなことに時間を。' },
    { key: '感性・独創性', text: '繊細な感性と鋭い美意識の持ち主。人が見過ごすことに気づき、ご自身ならではの表現で形にする力があります。',
      luck: '感性が冴えわたる流れ。言葉や表現に力が宿るので、伝えるときはやわらかさを添えて。', year: '感性が冴える年。表現にやわらかさを添えて。' },
    { key: '社交性・広がり', text: '人づきあいの幅が広く、場を明るく動かせる人。チャンスをつかむ勘がよく、ご縁を次々とつないでいきます。',
      luck: 'ご縁と出会いが広がる流れ。誘いには軽やかに乗ってみると、思わぬ実りにつながります。', year: 'ご縁と出会いが広がる年。誘いには軽やかに。' },
    { key: '誠実・堅実', text: '約束を守り、こつこつと積み重ねていく誠実な人。手にしたものを丁寧に育て、まわりから深い信頼を寄せられます。',
      luck: '積み重ねが形になる流れ。暮らしや役割を丁寧に整えるほど、安定した実りが育ちます。', year: 'こつこつ積み上げたものが実る年。' },
    { key: '行動力・正義感', text: '困っている人を放っておけない、正義感と行動力の人。いざというときの決断が早く、頼りにされる存在です。',
      luck: '動きの多い流れ。挑戦の機会が訪れやすいので、休息もセットにすると力を発揮できます。', year: '挑戦の機会が増える年。休息とのバランスを。' },
    { key: '品格・責任感', text: 'きちんとした姿勢と品のある振る舞いが魅力の人。任されたことを誠実に果たし、自然と信頼される立場に立ちます。',
      luck: '信頼と評価が集まる流れ。役割や立場が整いやすく、筋を通すことが良い結果につながります。', year: '信頼と評価が集まる年。筋を通すことが吉。' },
    { key: '直感・ひらめき', text: 'ひらめきと好奇心に満ちた人。興味の向くままに知恵を集め、思いがけない発想で新しい道を見つけます。',
      luck: '新しい学びやひらめきに縁がある流れ。気になることを小さく試すと、次の扉が開きます。', year: '新しい学びやひらめきに縁がある年。' },
    { key: '知性・学び', text: '学ぶことが好きで、物事を深く理解しようとする人。落ち着いた知性と思いやりで、人に安心を与えます。',
      luck: '学びと成長に恵まれる流れ。本や講座、目上の方からの助言が心強い支えになります。', year: '学びと成長に恵まれる年。助言を素直に受け取って。' }
  ];

  var TWELVE_TEXT = [
    '素直さと順応力の持ち主。新しい環境にもすっと溶け込めます。',
    '好奇心と、変化を楽しむ心の持ち主。揺れやすい繊細さも魅力です。',
    '向上心と華やかさの持ち主。自分を磨くほど輝きが増します。',
    '自立心と安定感の持ち主。自分の力で暮らしを築いていけます。',
    '力強さと存在感の持ち主。頼られるリーダー気質です。',
    '落ち着きと円熟味の持ち主。穏やかに物事を見守れます。',
    '想像力と思いやりの持ち主。人の痛みにそっと寄り添えます。',
    '集中力と探究心の持ち主。ひとつのことを深く極められます。',
    '堅実さと蓄える力の持ち主。大切なものを守り育てていけます。',
    'しがらみにとらわれない自由さの持ち主。ひらめきで道を開きます。',
    '新しい芽を宿す力の持ち主。関係も夢も、時間をかけて育てていくタイプです。',
    'おっとりとした温かさの持ち主。愛され、守られながら力を伸ばします。'
  ];

  // 十二運のひとこと（命式の見かた用。名前の字面で不安にならないよう、持ち味として表す）
  var TWELVE_KW = ['素直に伸びる力', '自由な感性', '華やかさと向上心', '自立心と安定', '力強いリーダー性', '落ち着きと円熟',
    '豊かな想像力と思いやり', 'ひとつを極める探究心', '大切なものを蓄え守る力', 'しがらみのないひらめき', '新しい可能性を育てる力', '周りから愛され育つ力'];

  var STRENGTH_TEXT = [
    'まわりの人や環境から力を受け取り、しなやかに輝くタイプです。人の気持ちに敏感なぶん疲れをためやすいので、ご自身を満たす時間を意識して持ちましょう。',
    '風を受け流す若竹のように、柔らかさの中に芯を持つタイプです。支えてくれる人や安心できる居場所を大切にするほど、本来の力がのびやかに育ちます。',
    '自分の力で立ちながら、周りとも調和できるタイプです。持っている力を人や仕事へほどよく注ぐと、いっそう魅力が輝きます。',
    'エネルギーにあふれ、自分の力で道を切り開いていけるタイプです。頑張りすぎて力が入りやすいので、意識して力を抜き、外へ巡らせることを大切に。'
  ];

  var ELEMENT_NATURE = ['芽吹く緑の木々', 'あたたかな太陽の光', 'しっかりと支える大地', '澄んだ鉱石の輝き', 'うるおいをもたらす清らかな水'];

  var ELEMENT_INFO = [
    {
      name: '木', nature: '成長・やさしさ・伸びやかさ', barColor: '#9cbf9a', organ: '肝（かん）',
      body: '木の気は体の中では「肝」とつながり、のびやかな巡りを支えるといわれます。',
      colors: [{ name: 'グリーン', hex: '#8fb996' }, { name: 'ミントグリーン', hex: '#bfe3cf' }],
      stone: { name: 'アベンチュリン', text: '穏やかさと前向きな成長を運ぶ「幸運の石」。新しい一歩をやさしく後押しします。' },
      care: '朝の光の中での軽いストレッチや、緑の多い場所のお散歩で、木の気がのびやかに巡ります。'
    },
    {
      name: '火', nature: '情熱・明るさ・ときめき', barColor: '#e7a5a0', organ: '心（しん）',
      body: '火の気は体の中では「心」とつながり、心の明るさや血の巡りを支えるといわれます。',
      colors: [{ name: 'ピンク', hex: '#f2b8c0' }, { name: 'コーラル', hex: '#f3a690' }],
      stone: { name: 'ローズクォーツ', text: '愛と美の石。自分を慈しむ気持ちを育み、表情にやわらかな華やぎを添えます。' },
      care: '日の光を浴びる時間や、好きな音楽・香りなど心がときめくものに触れる時間を意識してつくりましょう。'
    },
    {
      name: '土', nature: '安定・包容・やすらぎ', barColor: '#d9bf8c', organ: '脾（ひ）',
      body: '土の気は体の中では「脾」とつながり、消化や体のうるおいの巡りを支えるといわれます。',
      colors: [{ name: 'ベージュ', hex: '#e6d3bd' }, { name: 'テラコッタ', hex: '#c98d6d' }],
      stone: { name: 'シトリン', text: '太陽のような黄金色が、心に安定と豊かさを運ぶ石。自信と明るさのお守りに。' },
      care: '食事の時間を整え、よく噛んでゆっくり味わいましょう。かぼちゃやさつまいもなど自然な甘みの食材が土の気を満たします。'
    },
    {
      name: '金', nature: '凛とした美しさ・浄化・決断', barColor: '#cdb98f', organ: '肺（はい）',
      body: '金の気は体の中では「肺」とつながり、呼吸や肌のうるおいを支えるといわれます。',
      colors: [{ name: 'ホワイト', hex: '#f7f4ef' }, { name: 'シャンパンゴールド', hex: '#e3cfa6' }],
      stone: { name: 'パール', text: '海に育まれた癒やしの宝石。内面の美しさを引き出し、気品を高めてくれます。' },
      care: '深い呼吸を意識し、お部屋の空気を入れ替えて身の回りをすっきり整えましょう。'
    },
    {
      name: '水', nature: '知性・柔軟さ・うるおい', barColor: '#9fb7d3', organ: '腎（じん）',
      body: '水の気は体の中では「腎」とつながり、体を温める力や生命力のもとを支えるといわれます。',
      colors: [{ name: 'ブルー', hex: '#9fbbe0' }, { name: 'アクアブルー', hex: '#a9dbe3' }],
      stone: { name: 'ブルークォーツ', text: '穏やかな青が心を鎮め、深いリラックスへ導く石。言葉に優しさを添えます。' },
      care: 'こまめな水分補給と、ぬるめのお湯での入浴で体を芯から温めましょう。'
    }
  ];

  // イヤーカフに選べる天然石（五行ごと）。color はイヤーカフの文章で「〇〇系の」に使う
  var STONES = [
    { name: 'アベンチュリン', el: 0, color: 'グリーン', text: '穏やかさと前向きな成長を運ぶ「幸運の石」。新しい一歩をやさしく後押しします。' },
    { name: 'ペリドット', el: 0, color: '黄緑', text: '太陽の石とも呼ばれる明るい黄緑の石。前向きな気持ちと、心の晴れやかさを運びます。' },
    { name: 'マラカイト', el: 0, color: '深緑', text: '孔雀の羽のような縞模様の緑の石。心を守り、穏やかな落ち着きを添えるお守りに。' },
    { name: '翡翠（ジェイド）', el: 0, color: 'グリーン', text: '東洋で古くから大切にされてきた緑の石。調和と健やかな成長を願うお守りです。' },
    { name: 'ターコイズ', el: 0, color: 'ターコイズブルー', text: '空と大地の色をうつした、旅のお守りとして親しまれてきた石。新しい一歩を守り、前へ進む力を添えます。' },
    { name: 'エメラルド', el: 0, color: 'エメラルドグリーン', text: '深く澄んだ緑に輝く宝石。穏やかな愛情と、心の成長をやさしく育みます。' },
    { name: 'ローズクォーツ', el: 1, color: 'ピンク', text: '愛と美の石。自分を慈しむ気持ちを育み、表情にやわらかな華やぎを添えます。' },
    { name: 'ガーネット', el: 1, color: '深紅', text: '深い赤に実りの力を宿す石。情熱と、ひたむきな努力を支えてくれます。' },
    { name: 'カーネリアン', el: 1, color: 'オレンジ', text: '夕陽のようなオレンジ色の石。前へ進む勇気と、明るい活力を届けます。' },
    { name: 'インカローズ', el: 1, color: 'ローズピンク', text: 'バラ色の縞模様が美しい石。ときめく気持ちと、自分を愛する心を育みます。' },
    { name: 'チェリークォーツ', el: 1, color: 'チェリーピンク', text: 'さくらんぼのような甘い赤色が愛らしい石。明るい笑顔と、ときめく気持ちを運びます。' },
    { name: 'シトリン', el: 2, color: 'イエロー', text: '太陽のような黄金色が、心に安定と豊かさを運ぶ石。自信と明るさのお守りに。' },
    { name: 'タイガーアイ', el: 2, color: '金茶', text: '虎の目のように光が走る黄金色の石。確かな判断力と、ぶれない芯を支えます。' },
    { name: 'スモーキークォーツ', el: 2, color: 'ブラウン', text: '落ち着いた茶色の水晶。心をしっかりと大地につなぎ、安心感を与えます。' },
    { name: 'パール', el: 3, color: 'ホワイト', text: '海に育まれた癒やしの宝石。内面の美しさを引き出し、気品を高めてくれます。' },
    { name: '水晶（クリスタル）', el: 3, color: 'クリア', text: '透明な輝きで、心をすっきりと整える石。どんな願いにもそっと寄り添います。' },
    { name: 'ムーンストーン', el: 3, color: 'ミルキーホワイト', text: '月の光のようなやさしい輝きの石。女性らしさと、穏やかな心を育むお守りに。' },
    { name: 'ルチルクォーツ', el: 3, color: 'ゴールド', text: '水晶の中に金色の針が輝く石。豊かさと、チャンスをつかむ力を呼び込みます。' },
    { name: 'ブルークォーツ', el: 4, color: 'ブルー', text: '穏やかな青が心を鎮め、深いリラックスへ導く石。言葉に優しさを添えます。' },
    { name: 'アクアマリン', el: 4, color: '水色', text: '澄んだ海の色をした石。心をやわらかくほどき、穏やかな人間関係を育みます。' },
    { name: 'ラピスラズリ', el: 4, color: '群青', text: '夜空のような深い青に金色が散る石。直感を磨き、幸運へ導くお守りとされます。' },
    { name: 'ヘマタイト', el: 4, color: 'メタリックブラック', text: '金属のような深い輝きを持つ石。気持ちを落ち着かせ、ぶれない強さを支えるお守りに。' },
    { name: 'アメジスト', el: 4, color: 'パープル', text: '気品ある紫の石。心を静かに整え、穏やかな落ち着きを添えます。' },
    // 五行に入れない特別な石（el: null）
    { name: 'テラヘルツ', el: null, color: 'シルバー', text: '高純度のケイ素から生み出された特別な鉱石。テラヘルツ波（1秒間に約1兆回の振動数）を放つとされ、健康・美容分野で注目されています。心と体のコンディションを整えたいときのお守りとして愛されています。' }
  ];
  function findStone(name) {
    for (var i = 0; i < STONES.length; i++) if (STONES[i].name === name) return STONES[i];
    return null;
  }

  var GREETING = [
    'この度は、数あるショップの中から salon de aimant をお選びいただき、心より感謝申し上げます。',
    'フランス語で「磁石」や「愛おしい存在」を意味する店名のように、あなたが本来持つ美しさと幸運をそっと引き寄せられるよう、さとう式リンパケアの理論と陰陽五行の知恵を掛け合わせて、世界にひとつだけのイヤーカフをお仕立ていたしました。'
  ];

  var MONTH_SEASON = [3, 3, 0, 0, 0, 1, 1, 1, 2, 2, 2, 3];
  var MONTH_WORD = ['真冬', '晩冬', '早春', '春', '晩春', '初夏', '盛夏', '晩夏', '初秋', '秋', '晩秋', '初冬'];
  var HOUR_WORD = ['真夜中', '夜明け前', '夜明け', '早朝', '朝', '昼前', '真昼', '昼下がり', '夕方', '夕暮れ', '宵', '夜更け'];

  /* ---------------------------------------------------------
     鑑定書データの組み立て
     --------------------------------------------------------- */
  function gz(p) { return STEMS[p.stem] + BRANCHES[p.branch]; }

  // 入力の天然石（最大3つ）を、鑑定書に載せる石の一覧にする
  // 詳しい鑑定書の「自動」の石：生まれた季節（月支）で選ぶ  [季節][五行]
  // 春＝芽吹きを育てる明るくみずみずしい色、夏＝暑さを鎮める涼やかな色、
  // 秋＝実りの深みのある色、冬＝冷えをあたためるぬくもりのある色
  var SEASON_STONE = [
    ['アベンチュリン', 'インカローズ', 'シトリン', '水晶（クリスタル）', 'ブルークォーツ'],
    ['翡翠（ジェイド）', 'ローズクォーツ', 'スモーキークォーツ', 'ムーンストーン', 'アクアマリン'],
    ['エメラルド', 'ガーネット', 'タイガーアイ', 'パール', 'ラピスラズリ'],
    ['ペリドット', 'カーネリアン', 'シトリン', 'ルチルクォーツ', 'アメジスト']
  ];
  var SEASON_STONE_WHY = [
    '芽吹きの季節をのびやかに育てる、明るくみずみずしい色の石',
    '夏の熱気をしっとりと鎮める、涼やかでやさしい色の石',
    '実りの季節にふさわしい、深みのある色の石',
    '冷えた季節をあたためる、ぬくもりのある色の石'
  ];

  // season（0春〜3冬）を渡すと（詳しい鑑定書）、「自動」は季節に合う石を選ぶ。
  // 渡さないとき（イヤーカフ鑑定書）は各五行の代表の石。
  function resolveStones(list, kiyou, name, season) {
    var out = [];
    (list || [{ mode: 'auto' }, { mode: 'auto' }]).forEach(function (x, i) {
      var st = null;
      if (x.mode === 'auto' && i < 2) {
        var e = kiyou[i];
        var base = findStone(ELEMENT_INFO[e].stone.name);
        if (season != null) base = findStone(SEASON_STONE[season][e]);
        st = { name: base.name, el: e, color: base.color, text: base.text, auto: true };
      } else if (x.mode === 'catalog') {
        var c = findStone(x.name);
        if (c) st = { name: c.name, el: c.el, color: c.color, text: c.text };
      } else if (x.mode === 'custom' && x.name) {
        st = { name: x.name, el: null, color: '', text: x.text || name + 'のためにお選びした、大切なお守りの石です。' };
      }
      if (st && !out.some(function (o) { return o.name === st.name; })) out.push(st);
    });
    if (!out.length) return resolveStones(null, kiyou, name, season);
    return out;
  }

  function stonePhrase(stones) {
    if (stones.length === 1) return (stones[0].color ? stones[0].color + '系の' : '') + stones[0].name;
    var names = stones.map(function (st) { return st.name; });
    return names.slice(0, -1).join('、') + 'と' + names[names.length - 1];
  }

  function stoneWish(stones, kiyou) {
    var els = [];
    stones.forEach(function (st) { if (st.el !== null && kiyou.indexOf(st.el) !== -1 && els.indexOf(st.el) === -1) els.push(st.el); });
    if (!els.length) return '石のお守りの力をいつでも身近に感じていただけます。';
    return '補いたい' + els.map(function (e) { return '「' + ELEMENTS[e] + '」'; }).join('と') + 'の気をいつでも感じていただけます。';
  }

  function buildReport(input, now) {
    var k = C.calculate(input, now);
    var p = k.pillars;
    var st = DAY_STEM[k.dayStem];
    var dmEl = ELEMENTS[k.dayElement];
    var name = input.name + ' 様';
    var season = MONTH_SEASON[p.month.branch];
    // 命式の景色（季節・五行・象意）：表紙の絵と景色の名前は、両方の鑑定書で同じものを使う
    var layout = window.AimantSceneBook.compose({
      dayStem: k.dayStem,
      stems: [p.year.stem, p.month.stem, p.day.stem].concat(p.hour ? [p.hour.stem] : []),
      branches: [p.year.branch, p.month.branch, p.day.branch].concat(p.hour ? [p.hour.branch] : []),
      monthBranch: p.month.branch,
      hourBranch: p.hour ? p.hour.branch : null,
      count: k.count
    });
    var title = landscapeTitle(layout, p.hour ? p.hour.branch : null);
    var k1 = ELEMENT_INFO[k.kiyou[0]];
    var k2 = ELEMENT_INFO[k.kiyou[1]];

    // 1. 生まれ持った気質
    var s1 = [];
    s1.push(name + 'を自然にたとえると、「' + title + '」。日干の「' + STEMS[k.dayStem] + '（' + STEM_READING[k.dayStem] + '）」は' +
      (k.dayStem % 2 ? '陰' : '陽') + 'の' + dmEl + 'で、' + st.image + 'を表します。' + st.text + CHOKOU[k.dayElement][season]);
    var main = STAR_INFO[k.mainStar];
    var t2 = '命式でいちばん力を持つ星は「' + STARS[k.mainStar] + '」（' + main.key + '）。' + main.text;
    if (k.subStar !== null) t2 += '次いで「' + STARS[k.subStar] + '」（' + STAR_INFO[k.subStar].key + '）も目立ち、二つの持ち味があなたらしさを形づくっています。';
    t2 += '素顔やパートナーシップを表す日支の十二運は「' + TWELVE[k.detail.day.stage] + '」。' + TWELVE_TEXT[k.detail.day.stage];
    s1.push(t2);

    // 2. 日干の強さ・補うと良い五行・開運カラー
    var s2 = [];
    s2.push((k.tokurei ? '生まれ月の季節の後押しを受け、' : '生まれ月の季節の気は直接には受けておらず、') + '日干の強さは「' + LEVELS[k.level] + '」。' + STRENGTH_TEXT[k.level]);
    var t = name + 'に取り入れたい五行（喜用五行）は「' + k1.name + '」と「' + k2.name + '」――' + ELEMENT_NATURE[k.kiyou[0]] + 'と' + ELEMENT_NATURE[k.kiyou[1]] +
      'です。反対に「' + ELEMENTS[k.imu] + '」の気が強まりすぎたと感じるときは、少し控えめに整えるとバランスが保てます。';
    var zero = [0, 1, 2, 3, 4].filter(function (e) { return k.count[e] === 0; });
    var hiddenOnly = zero.filter(function (e) { return k.hiddenEl[e]; });
    if (hiddenOnly.length) {
      t += '数の上では0の「' + hiddenOnly.map(function (e) { return ELEMENTS[e]; }).join('」「') + '」も、地支の奥（蔵干）に静かに息づいています。';
    }
    s2.push(t);

    // 3. 天然石（入力で選んだ石。「自動」は喜用五行のおすすめ）
    var stones = resolveStones(input.stones, k.kiyou, name);
    var stoneEls = [];
    stones.forEach(function (st) { if (st.el !== null && stoneEls.indexOf(st.el) === -1) stoneEls.push(st.el); });
    // 五行のない石（特別な石・その他の石）は判定に含めない
    var allKiyou = stoneEls.length > 0 && stones.every(function (st) { return st.el === null || k.kiyou.indexOf(st.el) !== -1; });
    var s3 = allKiyou
      ? stoneEls.map(function (e) { return '「' + ELEMENTS[e] + '」'; }).join('と') + 'の気を補い、' + name + 'にそっと寄り添う天然石です。'
      : name + 'のイヤーカフにあしらう天然石です。それぞれの石が持つ力が、毎日をやさしく支えてくれます。';

    // 4. セルフケア・イヤーカフ（さとう式リンパケア：翳風）
    var s4 = k1.care;
    var earcuff = 'さとう式リンパケアでは、力を入れずにやさしく触れることを大切にしています。' +
      'イヤーカフの玉を耳の後ろの翳風（えいふう）という美容効果の高いツボにフィットさせることで、お顔まわりや首まわりの筋肉の緊張がふわっとゆるみ、巡りをサポートするという考え方です。' +
      stonePhrase(stones) + 'をあしらったイヤーカフを身につけると、' + stoneWish(stones, k.kiyou);

    return {
      name: name,
      input: input,
      k: k,
      title: title,
      layout: layout,
      season: season,
      kiyou: [k1, k2],
      stones: stones,
      sections: { s1: s1, s2: s2, s3: s3, s4: s4, earcuff: earcuff },
      closing: name + 'の景色が、やさしい光と豊かな巡りに満たされますように。',
      date: now || new Date()
    };
  }


  /* ---------------------------------------------------------
     表示（HTML）とコピー用テキスト
     --------------------------------------------------------- */
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function formatDate(d) { return d.getFullYear() + '年' + (d.getMonth() + 1) + '月' + d.getDate() + '日'; }
  function formatTime(h, m) { return (h < 12 ? '午前' : '午後') + (h % 12) + '時' + (m < 10 ? '0' : '') + m + '分'; }
  function formatHour(x) {
    var h = Math.floor(x);
    var m = Math.floor((x - h) * 60 + 1e-6);
    return h + '時' + (m < 10 ? '0' : '') + m + '分';
  }

  function birthText(r) {
    var i = r.input;
    var t = i.year + '年' + i.month + '月' + i.day + '日';
    if (r.k.hasTime) t += ' ' + formatTime(i.hour, i.minute);
    t += '生まれ';
    if (i.place) t += '　' + i.place + '出身';
    if (i.gender) t += '　' + i.gender;
    return t;
  }

  function chartHtml(r) {
    var k = r.k;
    var cols = ['hour', 'day', 'month', 'year'];
    function row(label, fn, cls) {
      return '<tr class="' + (cls || '') + '"><th>' + label + '</th>' + cols.map(function (c) {
        var d = k.detail[c];
        return '<td' + (c === 'day' ? ' class="is-day"' : '') + '>' + (d ? fn(d, c) : '―') + '</td>';
      }).join('') + '</tr>';
    }
    var table = '<table class="pillars" aria-label="命式">' +
      '<thead><tr><th></th><th>時柱</th><th>日柱</th><th>月柱</th><th>年柱</th></tr></thead><tbody>' +
      row('天干通変星', function (d, c) { return c === 'day' ? '日主' : STARS[d.stemStar]; }, 'r-star') +
      row('天干', function (d) { return STEMS[d.stem]; }, 'r-gz') +
      row('地支', function (d) { return BRANCHES[d.branch]; }, 'r-gz') +
      row('蔵干', function (d) { return d.hidden.map(function (h) { return STEMS[h]; }).join(''); }, 'r-small') +
      row('蔵干通変星', function (d) { return STARS[d.branchStar]; }, 'r-star') +
      row('十二運', function (d) { return TWELVE[d.stage]; }, 'r-star') +
      '</tbody></table>';

    var max = Math.max.apply(null, k.count.concat([1]));
    var bars = ELEMENTS.map(function (el, i) {
      var cls = k.kiyou.indexOf(i) !== -1 ? ' class="is-need"' : '';
      return '<li' + cls + '><span class="el">' + el + '</span><span class="bar"><span style="width:' + Math.max((k.count[i] / max) * 100, 3) +
        '%;background:' + ELEMENT_INFO[i].barColor + '"></span></span><span class="pct">' + k.count[i] + '</span></li>';
    }).join('');

    var summary = '<dl class="judge">' +
      '<div><dt>日干の強さ</dt><dd>' + LEVELS[k.level] + '（約' + k.supportPct + '%）</dd></div>' +
      '<div><dt>喜用五行</dt><dd>' + r.kiyou[0].name + '・' + r.kiyou[1].name + '</dd></div>' +
      '<div><dt>控えたい五行</dt><dd>' + ELEMENTS[k.imu] + '</dd></div>' +
      '<div><dt>空亡</dt><dd>' + k.kuubou.map(function (b) { return BRANCHES[b]; }).join('') + '</dd></div></dl>';

    // 命式の見かた：この命式に出ている通変星・十二運だけを、短い説明つきで並べる
    var starSeen = [], stageSeen = [];
    cols.forEach(function (c) {
      var d = k.detail[c];
      if (!d) return;
      [c === 'day' ? null : d.stemStar, d.branchStar].forEach(function (n) { if (n !== null && starSeen.indexOf(n) === -1) starSeen.push(n); });
      if (stageSeen.indexOf(d.stage) === -1) stageSeen.push(d.stage);
    });
    var legend = '<div class="chart-legend">' +
      '<p><b>通変星</b>性格の傾向や得意なこと。' +
        starSeen.map(function (n) { return STARS[n] + '＝' + STAR_INFO[n].key; }).join('、') + '</p>' +
      '<p><b>十二運</b>エネルギーの強さや特徴。名前は人の一生の歩みにたとえたもので、良い・悪いを表すものではありません。' +
        stageSeen.map(function (n) { return TWELVE[n] + '＝' + TWELVE_KW[n]; }).join('、') + '</p>' +
      '</div>';

    return { table: table, bars: '<ul class="balance" aria-label="五行の数">' + bars + '</ul>', summary: summary, legend: legend };
  }

  function renderCertificate(r) {
    var s = r.sections;
    var ch = chartHtml(r);
    var colors = [];
    r.kiyou.forEach(function (e) { e.colors.forEach(function (c) { colors.push('<li><i style="background:' + c.hex + '"></i>' + c.name + '</li>'); }); });
    var stones = r.stones.map(function (st) {
      return '<li><b>' + esc(st.name) + '</b>' + (st.el !== null ? '（' + ELEMENTS[st.el] + '）' : '') + '　' + esc(st.text) + '</li>';
    }).join('');

    var i = r.input;
    var birthLines = [i.year + '年' + i.month + '月' + i.day + '日' + (r.k.hasTime ? ' ' + formatTime(i.hour, i.minute) : '') + '生まれ'];
    var sub = [];
    if (i.place) sub.push(i.place + '出身');
    if (i.gender) sub.push(i.gender);
    if (sub.length) birthLines.push(sub.join('　'));

    // 表紙（1ページ目）
    var cover = '' +
      '<div class="cert-page pg-1 cover"><div class="cert-frame">' +
        '<header class="cert-header">' +
          '<p class="cert-brand">salon de aimant</p>' +
          '<h2 class="cert-title">陰陽五行・<wbr>イヤーカフ鑑定書</h2>' +
          '<p class="cert-sub">FIVE ELEMENTS &amp; EAR CUFF READING</p>' +
        '</header>' +
        '<figure class="cert-scene book-scene">' +
          '<div class="scene-frame"><div class="scene-art">' +
            window.AimantSceneBook.draw({ layout: r.layout, seed: i.year * 10000 + i.month * 100 + i.day + (r.k.pillars.hour ? r.k.pillars.hour.branch * 7 : 0), label: esc(r.title) }) +
          '</div></div>' +
          '<figcaption><span>思い描いた景色は……</span><b>' + esc(r.title) + '</b></figcaption>' +
        '</figure>' +
        '<div class="cover-who">' +
          '<p class="cert-name">' + esc(i.name) + '<small>様</small></p>' +
          birthLines.map(function (x) { return '<p class="cert-meta">' + esc(x) + '</p>'; }).join('') +
          '<p class="cert-meta">鑑定日　' + formatDate(r.date) + '</p>' +
        '</div>' +
      '</div></div>';

    // 2ページ目：ごあいさつと命式
    var page2 = '' +
      '<div class="cert-page pg-2"><div class="cert-frame">' +
        '<section class="cert-greeting">' +
          '<h3>ごあいさつ</h3>' +
          GREETING.map(function (x) { return '<p>' + esc(x) + '</p>'; }).join('') +
        '</section>' +
        '<section class="cert-section">' +
          '<h3>あなたの命式</h3>' +
          '<div class="cert-data">' +
            '<div class="cert-chart">' + ch.table + '</div>' +
            '<div class="cert-side">' + ch.bars + ch.summary + '</div>' +
          '</div>' +
          ch.legend +
        '</section>' +
      '</div></div>';

    // 3ページ目：気質とバランス
    var page3 = '' +
      '<div class="cert-page pg-3"><div class="cert-frame">' +
        '<section class="cert-section">' +
          '<h3><span class="num">1</span>生まれ持った気質 ―<wbr> あなたの中の自然</h3>' +
          s.s1.map(function (x) { return '<p>' + esc(x) + '</p>'; }).join('') +
        '</section>' +
        '<section class="cert-section">' +
          '<h3><span class="num">2</span>エネルギーバランスと<wbr>補うと良い五行・<wbr>開運カラー</h3>' +
          s.s2.map(function (x) { return '<p>' + esc(x) + '</p>'; }).join('') +
          '<ul class="color-chips" aria-label="開運カラー">' + colors.join('') + '</ul>' +
        '</section>' +
      '</div></div>';

    // 4ページ目（裏表紙）：天然石・イヤーカフ・結び
    var page4 = '' +
      '<div class="cert-page pg-4"><div class="cert-frame">' +
        '<section class="cert-section">' +
          '<h3><span class="num">3</span>あなたに寄り添う<wbr>おすすめの天然石</h3>' +
          '<p>' + esc(s.s3) + '</p>' +
          '<ul class="stones">' + stones + '</ul>' +
        '</section>' +
        '<section class="cert-section">' +
          '<h3><span class="num">4</span>巡りを整えるセルフケアと<wbr>イヤーカフ活用のワンポイント</h3>' +
          '<p>' + esc(s.s4) + '</p>' +
          '<p class="earcuff">' + esc(s.earcuff) + '</p>' +
        '</section>' +
        '<p class="cert-closing">' + esc(r.closing) + '</p>' +
        '<footer class="cert-footer">' +
          '<p class="cert-brand">salon de aimant</p>' +
          '<p class="kana">サロン・ドゥ・エマン</p>' +
          '<p class="cert-note">※本鑑定書は四柱推命・陰陽五行の考え方にもとづくもので、運命を決めつけたり、医療的な効果を保証したりするものではありません。</p>' +
        '</footer>' +
      '</div></div>';

    // A4を2つ折りにする冊子の面付け：外側 [4｜1]、内側 [2｜3]（画面ではページ順に並べる）
    return '<div class="sheet">' + page4 + cover + '</div>' +
      '<div class="sheet">' + page2 + page3 + '</div>';
  }

  function buildPlainText(r) {
    var k = r.k;
    var s = r.sections;
    var cols = ['hour', 'day', 'month', 'year'];
    var label = { hour: '時柱', day: '日柱', month: '月柱', year: '年柱' };
    var L = [];
    L.push('✦ salon de aimant ✦');
    L.push('陰陽五行・イヤーカフ鑑定書');
    L.push('');
    L.push(r.name);
    L.push(birthText(r));
    L.push('鑑定日：' + formatDate(r.date));
    L.push('');
    L.push('【ごあいさつ】');
    GREETING.forEach(function (x) { L.push(x); });
    L.push('');
    L.push('【あなたの命式の風景】' + r.title);
    L.push('【命式】' + cols.map(function (c) { var d = k.detail[c]; return label[c] + ' ' + (d ? STEMS[d.stem] + BRANCHES[d.branch] : '―'); }).join('／'));
    L.push('【五行の数】' + ELEMENTS.map(function (e, i) { return e + k.count[i]; }).join('・'));
    L.push('【日干の強さ】' + LEVELS[k.level] + '（約' + k.supportPct + '%）　【喜用五行】' + r.kiyou[0].name + '・' + r.kiyou[1].name + '　【控えたい五行】' + ELEMENTS[k.imu]);
    L.push('');
    L.push('■1. 生まれ持った気質 ― あなたの中の自然');
    s.s1.forEach(function (x) { L.push(x); });
    L.push('');
    L.push('■2. エネルギーバランスと補うと良い五行・開運カラー');
    s.s2.forEach(function (x) { L.push(x); });
    var colors = [];
    r.kiyou.forEach(function (e) { e.colors.forEach(function (c) { colors.push(c.name); }); });
    L.push('開運カラー：' + colors.join('・'));
    L.push('');
    L.push('■3. あなたに寄り添うおすすめの天然石');
    L.push(s.s3);
    r.stones.forEach(function (st) { L.push('◆' + st.name + (st.el !== null ? '（' + ELEMENTS[st.el] + '）' : '') + '：' + st.text); });
    L.push('');
    L.push('■4. 巡りを整えるセルフケアとイヤーカフ活用のワンポイント');
    L.push(s.s4);
    L.push(s.earcuff);
    L.push('');
    L.push(r.closing);
    L.push('');
    L.push('salon de aimant（サロン・ドゥ・エマン）');
    L.push('※本鑑定書は四柱推命・陰陽五行の考え方にもとづくもので、運命を決めつけたり、医療的な効果を保証したりするものではありません。');
    return L.join('\n');
  }

  /* 命式の景色（愛新覚羅ゆうはん先生の3ステップ：季節 → 五行バランス → 象意） */
  var STEM_IMG = ['大木', '草花', '太陽', '灯火', '山', '田畑', '岩', '宝石', '大河', '雨'];
  var BRANCH_IMG = ['冷たい水', '凍てつく湿った土', '芽吹く若木', '若葉の草花', '湿った春の土', 'あたたかな火',
    '真夏の強い火', '乾いた夏の土', 'ひんやりした鉱石', '冷たく澄んだ金', '乾いた秋の土', '冷たい水'];
  var MONTH_SCENE = [
    '一年でもっとも寒さの厳しい真冬。', '大地が凍てつき、春を待つ晩冬。', '寒さの残る中、草木が芽吹きはじめる早春。',
    '若葉が伸び、花がほころぶ春のさかり。', '春の終わり、雨に湿った土が次の季節を準備する頃。', '日差しが強まり、緑が濃くなる初夏。',
    '太陽がもっとも高く、暑さの盛りの真夏。', '暑さが残り、大地が乾きやすい晩夏。', '残暑の中に秋の気配が混じる初秋。',
    '空気が澄み、実りが熟す秋のさかり。', '木々が色づき、乾いた風が吹く晩秋。', '冷たい雨が降り、冬の入り口に立つ初冬。'
  ];
  var MANY_TEXT = ['木々が生い茂ります', '明るい日差しがたっぷり注ぎます', '山や大地がどっしりと広がります', '岩や鉱石があちこちにのぞきます', '川や水辺がうるおいをもたらします'];
  var ZERO_NOUN = ['木々', '日差し', '土の地面', '岩', '水辺'];

  function landscapeTitle(L, hourBranch) {
    var s = L.season;
    var c = L.count;
    var ds = L.dayStem;
    var T = hourBranch === null ? '日' : HOUR_WORD[hourBranch];
    var climate;
    if (s === 3) climate = L.sun !== 'none' && !L.snow ? '冬晴れの' + T : (L.snow ? '雪の舞う' + T : '凍てつく冬の' + T);
    else if (s === 1) climate = c[4] === 0 ? '日差し照りつける夏の' + T : '緑あふれる夏の' + T;
    else if (s === 2) climate = c[3] >= 2 ? '澄みわたる秋の' + T : '実りの秋の' + T;
    else climate = c[4] >= 2 ? '春雨にうるおう' + T : '芽吹きの春の' + T;
    if (L.rain && ds !== 9 && s !== 3) climate = '小雨の' + T;

    var base = { field: '田畑', rocky: '岩場', dry: '乾いた大地', waterside: '水辺', meadow: L.forest ? '森' : '野原' }[L.ground];
    if (L.water === 'sea' && L.ground !== 'waterside') base = '海辺';
    if (ds === 5 && base === '田畑') base = '里';
    if (ds === 6 && base === '岩場') base = '大地';
    if (ds === 8) base = L.ground === 'field' ? '田畑' : (L.forest ? '森' : '大地');
    if (ds === 0 && base === '森') base = '森';

    var waterMod = '';
    if (ds !== 8 && L.ground !== 'waterside' && base !== '海辺') {
      waterMod = { river: ['川に潤い', '川に潤う'], pond: ['池をたたえ', '池のある'], sea: ['海に面し', '海に面した'], none: ['', ''] }[L.water];
    }
    var mount = L.mountain === 'big' && ds !== 4;
    var place;
    if (waterMod && waterMod[0] && mount) place = waterMod[0] + '山に抱かれた' + base;
    else if (waterMod && waterMod[1]) place = waterMod[1] + base;
    else if (mount) place = '山に抱かれた' + base;
    else place = base;

    var subject = [
      L.forest ? place + 'でひときわ高くそびえる大木' : place + 'にまっすぐ立つ大木',
      place + 'に咲く草花',
      place + 'を照らす太陽',
      place + 'をあたためる灯火',
      place + 'を見守る雄大な山',
      place + 'に広がる田畑',
      place + 'にどっしりと構える岩',
      place + 'できらめく宝石',
      L.water === 'sea' ? place + 'の先に広がる大海原' : place + 'を流れる大河',
      place + 'に降りそそぐ恵みの雨'
    ][ds];
    return climate + '、' + subject;
  }

  function landscapeSteps(k, L) {
    var p = k.pillars;
    var c = k.count;
    var step1 = '月支は「' + BRANCHES[p.month.branch] + '」。' + MONTH_SCENE[p.month.branch];

    var t = ELEMENTS.map(function (e, i) { return e + c[i]; }).join('・') + '。';
    var many = [0, 1, 2, 3, 4].filter(function (i) { return c[i] >= 3; });
    many.forEach(function (i) { t += ELEMENTS[i] + 'が多く、' + MANY_TEXT[i] + '。'; });
    var zero = [0, 1, 2, 3, 4].filter(function (i) { return c[i] === 0; });
    if (zero.length) {
      t += (many.length ? '一方、' : '') + zero.map(function (i) { return ELEMENTS[i]; }).join('・') + 'がないため、' +
        zero.map(function (i) { return ZERO_NOUN[i]; }).join('や') + 'の見当たらない景色です。';
    }
    if (L.season === 3) t += c[1] >= 2 ? '寒い季節ですが、火が冬の日差しとなって景色をあたためています。' : (c[1] === 1 ? '寒い季節に火はわずかで、雪の中にかすかな日差しがさします。' : '寒い季節に火がなく、雪の舞う冷えた景色です。');
    else if (L.season === 1) t += c[4] === 0 ? '暑い季節に水がなく、からりと乾いた景色です。' : '暑い季節ですが水があり、景色にうるおいがあります。';
    else if (c[4] >= 2 && c[2] >= 2) t += '水が土を潤し、実り豊かな大地になっています。';

    var cols = [['年', 'year'], ['月', 'month'], ['日', 'day'], ['時', 'hour']];
    var chips = cols.filter(function (x) { return p[x[1]]; }).map(function (x) {
      var q = p[x[1]];
      return { pillar: x[0], stem: STEMS[q.stem], stemImg: STEM_IMG[q.stem], branch: BRANCHES[q.branch], branchImg: BRANCH_IMG[q.branch] };
    });
    return { season: step1, balance: t, chips: chips };
  }


  /* =========================================================
     詳しい鑑定書（イヤーカフに限定しない総合鑑定・A5冊子4ページ）
     計算：住まいの気学（sumai-kigaku.com）の方法
     命式の景色：愛新覚羅ゆうはん先生の3ステップ（季節 → 五行 → 象意）
     ========================================================= */
  var DETAIL_GREETING = [
    'この度は、数あるショップの中から salon de aimant をお選びいただき、心より感謝申し上げます。',
    'フランス語で「磁石」や「愛おしい存在」を意味する店名のように、あなたが本来持つ美しさと幸運をそっと引き寄せられるよう、四柱推命と陰陽五行の知恵で、あなたの命式をひもときました。この一冊が、毎日をあなたらしく輝かせるお守りとなりますように。'
  ];

  // 日支（パートナーの場所）にある星で見る、恋愛・結婚の傾向
  var LOVE_TEXT = [
    '対等で、友だちのような関係が心地よいタイプ。互いの時間と考えを尊重し合える相手と、長く穏やかな絆を育てます。',
    '情が深く、好きな人にはとことん尽くすタイプ。勢いで決めず、価値観やお金の感覚が合うかを確かめると安心です。',
    'おおらかで、一緒にいて楽しい人。食事や趣味を分かち合える相手と、笑顔の多いあたたかな家庭を築けます。',
    '感受性が豊かで、気持ちの通い合いを何より大切にするタイプ。言葉が鋭くなりそうなときは、ひと呼吸おいて伝えると関係が深まります。',
    '社交的で、出会いのチャンスに恵まれやすいタイプ。楽しさだけでなく、誠実さを見せてくれる相手が長続きの鍵です。',
    '誠実で家庭的。一度結んだご縁を大切に守り育てるタイプです。安定した暮らしを一緒に築ける相手と幸せになれます。',
    '頼りがいのある相手や、刺激をくれる相手に惹かれやすいタイプ。ぶつかり合っても、正直に話し合うことで絆が強まります。',
    'きちんとした関係を好み、信頼できる相手と誠実なおつきあいを重ねるタイプ。けじめを大切にするほど、穏やかな幸せが続きます。',
    '自由な関係や、ほどよい距離感を好むタイプ。ひとりの時間を尊重してくれる相手と、心地よいパートナーシップを築けます。',
    '相手を深く理解しようとする、思いやりのあるタイプ。知的な会話や学び合いのできる相手と、心が満たされる関係になります。'
  ];

  // 日干の強さで見る、人との関わり方
  var RELATION_TEXT = [
    '人間関係では、まわりの人に支えられて力を発揮するタイプ。頼ることは弱さではありません。感謝を言葉にするほど、ご縁が広がります。',
    '人間関係では、聞き上手で場をやわらげる存在。無理に合わせすぎず、心地よい距離を保てる相手を大切にしましょう。',
    '人間関係では、周りと調和しながら自分の意見も伝えられる人。頼り頼られる、バランスのよいつながりを築けます。',
    '人間関係では、頼られる側になりやすいリーダータイプ。ときには人に任せることで、関係がよりなめらかになります。'
  ];

  // 命式の星の数（天干＋地支の本気。日干は除く）
  function countStars(k) {
    var n = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    ['year', 'month', 'day', 'hour'].forEach(function (c) {
      var d = k.detail[c];
      if (!d) return;
      if (c !== 'day') n[d.stemStar]++;
      n[d.branchStar]++;
    });
    return n;
  }

  function moneyText(k, stars) {
    var zai = stars[4] + stars[5];
    if (zai === 0) return '金運：お金そのものより、やりがいや心の豊かさを大切にするタイプ。好きなことや得意なことを磨くほど、あとから豊かさがついてきます。';
    if (k.level <= 1 && zai >= 2) return '金運：お金のめぐりは活発ですが、出入りも大きくなりやすい生まれ。貯める仕組みを先に作り、大きな決断は信頼できる人に相談すると安心です。';
    var t = '金運：お金とのご縁がある生まれです。';
    if (stars[5] && !stars[4]) return t + 'こつこつ貯めて、堅実に増やしていくのが得意です。';
    if (stars[4] && !stars[5]) return t + '人とのご縁やチャンスからお金が巡ってくるタイプ。動いた分だけ豊かさが広がります。';
    return t + '堅実さと行動力の両方で、お金を育てていけます。';
  }

  function partnerText(input, stars) {
    var idx = input.gender === '女性' ? [6, 7] : (input.gender === '男性' ? [4, 5] : null);
    if (!idx) return '';
    var n = stars[idx[0]] + stars[idx[1]];
    if (n === 0) return 'パートナーを表す星は命式の表には出ていませんが、自然体のご縁を大切にするほど、良い出会いにつながります。';
    if (n === 1) return 'パートナーを表す「' + STARS[stars[idx[0]] ? idx[0] : idx[1]] + '」の星が命式にあり、ご縁を形にしやすい生まれです。';
    return 'パートナーを表す星が複数あり、出会いに恵まれる生まれです。そのぶん、ご自身の気持ちを大切に選ぶことが幸せへの近道です。';
  }

  function buildDetailed(input, now) {
    var r = buildReport(input, now);
    var k = r.k;
    var p = k.pillars;
    var layout = r.layout;
    var title = r.title;
    var stars = countStars(k);
    // 開運アドバイスの石：「自動」は喜用五行の中から、生まれた季節に合う石を選ぶ
    var season = MONTH_SEASON[p.month.branch];
    r.stones = resolveStones(input.stones, k.kiyou, r.name, season);
    var stoneNote = r.stones.some(function (x) { return x.auto; })
      ? MONTH_WORD[p.month.branch] + '生まれの' + r.name + 'には、喜用五行の中から、' + SEASON_STONE_WHY[season] + 'を選びました。'
      : '';

    var D = window.AimantDetailData;
    var sd = D.STEM_DEEP[k.dayStem];
    var yin = k.dayStem % 2;
    var det = k.detail;

    // 1. 本質（いちばん詳しく）
    var mainS = STAR_INFO[k.mainStar];
    var motive = '命式でいちばん力を持つ星は「' + STARS[k.mainStar] + '」（' + mainS.key + '）。' + D.STAR_DEEP[k.mainStar];
    if (k.subStar !== null) motive += '次いで「' + STARS[k.subStar] + '」（' + STAR_INFO[k.subStar].key + '）も目立ちます。' + STAR_INFO[k.subStar].text;
    var face = '社会での顔を表す月干の星は「' + STARS[det.month.stemStar] + '」。外からは、' + D.SOCIAL[det.month.stemStar] + 'として映ることが多いでしょう。' +
      '一方、素顔を表す日支の十二運は「' + TWELVE[det.day.stage] + '」。' + TWELVE_TEXT[det.day.stage] + D.TWELVE_DEEP[det.day.stage];
    var key1 = function (n) { return STAR_INFO[n].key.split('・')[0]; };
    var roots = ['年柱（ルーツ・若い頃の環境）の天干通変星は「' + STARS[det.year.stemStar] + '」（' + STAR_INFO[det.year.stemStar].key + '）' +
      (det.hour
        ? '、時柱（晩年・心の奥の願い）の天干通変星は「' + STARS[det.hour.stemStar] + '」（' + STAR_INFO[det.hour.stemStar].key + '）。若い頃は' + key1(det.year.stemStar) +
          'を土台に歩み、年齢を重ねるほど' + key1(det.hour.stemStar) + 'の持ち味が表に出てきます。'
        : '。若い頃に育まれた' + key1(det.year.stemStar) + 'が、あなたの土台になっています。')];
    // 年柱・時柱の蔵干通変星：受け継いだものと、心の奥の本音
    var hid = '年柱の蔵干通変星は「' + STARS[det.year.branchStar] + '」（' + STAR_INFO[det.year.branchStar].key + '）。ご家族や育った環境から、' +
      D.INHERIT[det.year.branchStar] + 'を受け継いでいます。';
    if (det.hour) {
      hid += '時柱の蔵干通変星は「' + STARS[det.hour.branchStar] + '」（' + STAR_INFO[det.hour.branchStar].key + '）。心の奥には「' +
        D.HEART[det.hour.branchStar] + '」という思いがあり、年齢を重ねるほど、その思いが暮らしの支えになっていきます。';
    }
    roots.push(hid);
    var kb = k.kuubou;
    var kbName = BRANCHES[kb[0]] + BRANCHES[kb[1]];
    var refY = k.ryuunen[0].year;
    var brOf = function (y) { return ((y - 4) % 12 + 12) % 12; };
    // 今まさに空亡の2年間にいれば、その2年を、そうでなければ次の2年を示す
    var startY = brOf(refY) === kb[1] ? refY - 1 : refY;
    while (brOf(startY) !== kb[0]) startY++;
    var nowIn = startY <= refY;
    var kuu = '空亡（天中殺）は「' + kbName + '」。' + D.KUUBOU[kb[0] / 2] +
      '空亡は、12年のうち2年ずつ、誰にでも巡ってくる時期です。「悪いことが起こる時期」と言われることもありますが、本来の四柱推命では、次の運気に向けて土台を整える「準備の時期」と考えます。' +
      'この2年間は、身の回りや人間関係の整理、これまでの歩みの振り返り、学びや資格の勉強、心と体を休めることに向いています。' +
      '転機や変化が訪れることもありますが、避けようとするより「どう向き合い、どう生かすか」を考えて丁寧に進めれば、次のステージへの大切な一歩になります。' +
      (nowIn ? '今は' + startY + '年・' + (startY + 1) + '年のこの時期にあたります。' : '次は' + startY + '年・' + (startY + 1) + '年です。');
    var essence = {
      lead: r.name + 'の命式から思い描いた景色は、「' + title + '」。その主役である日干は「' + STEMS[k.dayStem] + '（' + STEM_READING[k.dayStem] + '）」、' +
        (yin ? '陰' : '陽') + 'の' + ELEMENTS[k.dayElement] + 'です。',
      core: sd.core,
      nature: [D.YINYANG[yin], CHOKOU[k.dayElement][season]],
      good: sd.good,
      care: sd.care,
      shine: sd.shine,
      motive: motive,
      face: face,
      roots: roots,
      kuubou: kuu
    };

    // 2. 恋愛・結婚・人間関係
    var love = [D.LOVE_CHARM[k.dayStem],
      '日支（パートナーの場所）の星は「' + STARS[det.day.branchStar] + '」。' + LOVE_TEXT[det.day.branchStar] + partnerText(input, stars),
      D.LOVE_ADVICE[det.day.branchStar]];
    var relation = [RELATION_TEXT[k.level], D.FRIEND_STYLE[det.month.stemStar],
      '相性のよい相手：日干が「' + ELEMENTS[k.kiyou[0]] + '」や「' + ELEMENTS[k.kiyou[1]] + '」の人――' + D.ELEMENT_PEOPLE[k.kiyou[0]] + '人や、' +
        D.ELEMENT_PEOPLE[k.kiyou[1]] + '人――は、あなたに必要な気を運んでくれる存在です。一緒にいると自然と元気が湧き、心が整っていくでしょう。'];

    // 3. 仕事・適職・金運
    var wd = D.WORK_DEEP[k.mainStar];
    var work = {
      style: 'いちばん力を持つ「' + STARS[k.mainStar] + '」の星から見ると、' + wd.style,
      env: wd.env,
      jobs: wd.jobs,
      tip: wd.tip,
      money: [moneyText(k, stars), '金運を育てるヒント：' + D.MONEY_TIP[k.kiyou[0]]]
    };

    // 4. 開運アドバイス
    var care = [r.kiyou[0].care];
    if (r.kiyou[1].care !== r.kiyou[0].care) care.push(r.kiyou[1].care);

    // 5. これからの運気（今の大運と次の大運）
    var daiun = [];
    if (k.daiun && k.daiun.current >= 0) {
      var cur = k.daiun.list[k.daiun.current];
      daiun.push(fmtAge(cur.from) + '歳〜' + fmtAge(cur.to) + '歳ごろは「' + gz(cur) + '」の大運（10年の流れ）。テーマの星は「' + STARS[cur.star] + '」、勢いを表す十二運は「' +
        TWELVE[cur.stage] + '」です。' + STAR_INFO[cur.star].luck);
      var nx = k.daiun.list[k.daiun.current + 1];
      if (nx) daiun.push('次の' + fmtAge(nx.from) + '歳〜' + fmtAge(nx.to) + '歳ごろは「' + gz(nx) + '」の大運。テーマの星は「' + STARS[nx.star] + '」で、' + STAR_INFO[nx.star].year);
    } else if (k.daiun) {
      var first = k.daiun.list[0];
      daiun.push(fmtAge(first.from) + '歳ごろから「' + gz(first) + '」の大運が始まります。テーマの星は「' + STARS[first.star] + '」。' + STAR_INFO[first.star].luck);
    } else {
      daiun.push('性別を入力すると、10年ごとの運気（大運）も鑑定します。');
    }
    var years = k.ryuunen.map(function (y) {
      return { label: y.year + '年（' + gz(y) + '・' + STARS[y.star] + '）', text: STAR_INFO[y.star].year };
    });

    r.kind = 'detail';
    r.landscapeTitle = title;
    r.layout = layout;
    r.steps = landscapeSteps(k, layout);
    r.detail = { essence: essence, love: love, relation: relation, work: work, care: care, daiun: daiun, years: years, stoneNote: stoneNote };
    return r;
  }

  function fmtAge(a) { return (Math.round(a * 10) / 10).toFixed(1).replace(/\.0$/, ''); }

  function paras(list, cls) {
    return list.map(function (x) { return '<p' + (cls ? ' class="' + cls + '"' : '') + '>' + esc(x) + '</p>'; }).join('');
  }

  function renderDetailed(r) {
    var i = r.input;
    var d = r.detail;
    var ch = chartHtml(r);
    var st = r.steps;
    var colors = [];
    r.kiyou.forEach(function (e) { e.colors.forEach(function (c) { colors.push('<li><i style="background:' + c.hex + '"></i>' + c.name + '</li>'); }); });
    var stones = r.stones.map(function (x) {
      return '<li><b>' + esc(x.name) + '</b>' + (x.el !== null ? '（' + ELEMENTS[x.el] + '）' : '') + '　' + esc(x.text) + '</li>';
    }).join('');
    var birth = [i.year + '年' + i.month + '月' + i.day + '日' + (r.k.hasTime ? ' ' + formatTime(i.hour, i.minute) : '') + '生まれ'];
    var sub = [];
    if (i.place) sub.push(i.place + '出身');
    if (i.gender) sub.push(i.gender);
    if (sub.length) birth.push(sub.join('　'));
    var seed = i.year * 10000 + i.month * 100 + i.day + (r.k.pillars.hour ? r.k.pillars.hour.branch * 7 : 0);
    var chips = st.chips.map(function (c) {
      return '<li><span class="pl">' + c.pillar + '</span><b>' + c.stem + '</b>' + esc(c.stemImg) + '<i>／</i><b>' + c.branch + '</b>' + esc(c.branchImg) + '</li>';
    }).join('');

    var cover = '' +
      '<div class="cert-page pg-1 cover detail-cover"><div class="cert-frame">' +
        '<header class="cert-header">' +
          '<p class="cert-brand">salon de aimant</p>' +
          '<h2 class="cert-title">四柱推命・<wbr>陰陽五行 鑑定書</h2>' +
          '<p class="cert-sub">FOUR PILLARS &amp; FIVE ELEMENTS READING</p>' +
        '</header>' +
        '<figure class="cert-scene book-scene">' +
          '<div class="scene-frame"><div class="scene-art">' + window.AimantSceneBook.draw({ layout: r.layout, seed: seed, label: esc(r.landscapeTitle) }) + '</div></div>' +
          '<figcaption><span>思い描いた景色は……</span><b>' + esc(r.landscapeTitle) + '</b></figcaption>' +
        '</figure>' +
        '<div class="cover-who">' +
          '<p class="cert-name">' + esc(i.name) + '<small>様</small></p>' +
          birth.map(function (x) { return '<p class="cert-meta">' + esc(x) + '</p>'; }).join('') +
          '<p class="cert-meta">鑑定日　' + formatDate(r.date) + '</p>' +
        '</div>' +
      '</div></div>';

    // 2〜7ページ目：鑑定文を小さなまとまり（ブロック）に分け、印刷前に順番に流し込む
    var e = d.essence;
    var subH = function (t) { return '<h4 class="sub-h">' + t + '</h4>'; };
    var p = function (t, cls) { return '<p' + (cls ? ' class="' + cls + '"' : '') + '>' + esc(t) + '</p>'; };
    var h3 = function (n, t) { return '<h3>' + (n ? '<span class="num">' + n + '</span>' : '') + t + '</h3>'; };
    var B = [];
    var add = function (html, kind) { B.push('<div class="flow-block cert-section' + (kind ? ' ' + kind : '') + '">' + html + '</div>'); };

    B.push('<div class="flow-block"><section class="cert-greeting"><h3>ごあいさつ</h3>' + paras(DETAIL_GREETING) + '</section></div>');
    add(h3('', 'あなたの命式') +
      '<div class="cert-data"><div class="cert-chart">' + ch.table + '</div><div class="cert-side">' + ch.bars + ch.summary + '</div></div>' + ch.legend, 'head');
    add(h3('', '命式の景色を読む') +
      '<div class="scene-reading"><dl>' +
        '<div><dt>① 季節</dt><dd>' + esc(st.season) + '</dd></div>' +
        '<div><dt>② 五行</dt><dd>' + esc(st.balance) + '</dd></div>' +
        '<div><dt>③ 象意</dt><dd><ul class="chips">' + chips + '</ul></dd></div>' +
      '</dl></div>', 'head');

    // 1. 本質
    add(h3(1, 'あなたの本質 ―<wbr> 命式の中の自然') + p(e.lead, 'lead'), 'head');
    add(p(e.core), 'cont');
    add(subH('陰陽と、生まれた季節') + p(e.nature[0]));
    add(p(e.nature[1]), 'cont');
    add(subH('あなたの長所') + '<ul class="points">' + e.good.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>');
    add(subH('気をつけたいところ') + p(e.care));
    add(subH('あなたが輝くために') + p(e.shine));
    add(subH('心の原動力') + p(e.motive));
    add(subH('社会での顔と、素顔') + p(e.face));
    add(subH('ルーツと、これからの持ち味') + p(e.roots[0]));
    add(p(e.roots[1]), 'cont');
    add(subH('空亡（天中殺）') + p(e.kuubou));

    // 2. 恋愛・結婚・人間関係
    add(h3(2, '恋愛・結婚・<wbr>人間関係') + subH('恋愛と結婚') + p(d.love[0]), 'head');
    d.love.slice(1).forEach(function (x) { add(p(x), 'cont'); });
    add(subH('人間関係と相性') + p(d.relation[0]));
    d.relation.slice(1).forEach(function (x) { add(p(x), 'cont'); });

    // 3. 仕事・適職・金運
    add(h3(3, '仕事・適職・<wbr>金運') + subH('仕事での力の生かし方') + p(d.work.style), 'head');
    add('<dl class="work-list">' +
        '<div><dt>向いている環境</dt><dd>' + esc(d.work.env) + '</dd></div>' +
        '<div><dt>適職の例</dt><dd>' + esc(d.work.jobs) + '</dd></div>' +
      '</dl>', 'cont');
    add(subH('仕事運を上げるには') + p(d.work.tip));
    add(subH('金運') + p(d.work.money[0]));
    add(p(d.work.money[1]), 'cont');

    // 4. エネルギーバランスと開運アドバイス
    var s2 = r.sections.s2;
    add(h3(4, 'エネルギーバランスと<wbr>開運アドバイス') + p(s2[0]), 'head');
    s2.slice(1).forEach(function (x) { add(p(x), 'cont'); });
    add('<ul class="color-chips" aria-label="開運カラー">' + colors.join('') + '</ul>', 'cont');
    add(subH('開運の石') + (d.stoneNote ? '<p class="stone-note">' + esc(d.stoneNote) + '</p>' : '') + '<ul class="stones">' + stones + '</ul>');
    add(subH('毎日の開運アクション') + paras(d.care, 'earcuff'));

    // 5. これからの運気
    add(h3(5, 'これからの運気') + p(d.daiun[0]), 'head');
    d.daiun.slice(1).forEach(function (x) { add(p(x), 'cont'); });
    add('<ul class="years">' + d.years.map(function (y) { return '<li><b>' + y.label + '</b>　' + y.text + '</li>'; }).join('') + '</ul>', 'cont');

    B.push('<div class="flow-block"><p class="cert-closing">' + esc(r.closing) + '</p>' +
      '<footer class="cert-footer">' +
        '<p class="cert-brand">salon de aimant</p>' +
        '<p class="kana">サロン・ドゥ・エマン</p>' +
        '<p class="cert-note">※本鑑定書は四柱推命・陰陽五行の考え方にもとづくもので、運命を決めつけたり、医療的な効果を保証したりするものではありません。</p>' +
      '</footer></div>');
    r.flowBlocks = B;

    // 中のページ（2〜7）には、枠の外の下にページ番号を入れる
    var inner = function (n) { return '<div class="cert-page pg-' + n + ' has-num" data-num="' + n + '"><div class="cert-frame flow-page" data-page="' + n + '"></div></div>'; };

    // 8ページ目（裏表紙）：文章は入れず、サロン名だけ
    var back = '' +
      '<div class="cert-page pg-8 back-cover"><div class="cert-frame">' +
        '<div class="back-brand"><p class="cert-brand">salon de aimant</p><p class="kana">サロン・ドゥ・エマン</p></div>' +
      '</div></div>';

    // 中とじの面付け（A4用紙2枚）：1枚目 表[8|1] 裏[2|7]、2枚目 表[6|3] 裏[4|5]
    return '<div class="sheet">' + back + cover + '</div><div class="sheet">' + inner(2) + inner(7) + '</div>' +
      '<div class="sheet">' + inner(6) + inner(3) + '</div><div class="sheet">' + inner(4) + inner(5) + '</div>';
  }

  // ページの中身が枠に収まっていなければ true。
  // 印刷するブラウザやプリンターで文字の高さが少し変わってもはみ出さないよう、下にゆとりを残す
  function overfull(page) {
    if (page.scrollHeight > page.clientHeight) return true;
    var last = page.lastElementChild;
    if (!last) return false;
    var pad = parseFloat(getComputedStyle(page).paddingBottom) || 0;
    var bottom = last.getBoundingClientRect().bottom - page.getBoundingClientRect().top;
    var slack = Math.max(6, page.clientHeight * 0.03);
    return bottom > page.clientHeight - pad - slack;
  }

  // ブロックを2〜7ページ目へ順に流し込む。全部入れば true
  function flowInto(root, blocks) {
    var pages = [];
    for (var n = 2; n <= 7; n++) {
      var f = root.querySelector('.flow-page[data-page="' + n + '"]');
      f.innerHTML = '';
      pages.push(f);
    }
    var pi = 0;
    var tmp = document.createElement('div');
    for (var b = 0; b < blocks.length; b++) {
      tmp.innerHTML = blocks[b];
      var el = tmp.firstChild;
      pages[pi].appendChild(el);
      // 印刷するブラウザやプリンターによって文字の高さが少し変わっても枠からはみ出ないよう、
      // 下に1行分ほどのゆとりを残して流し込む
      while (overfull(pages[pi])) {
        if (pages[pi].children.length === 1 || pi === pages.length - 1) return false;
        pages[pi].removeChild(el);
        pi++;
        pages[pi].appendChild(el);
      }
    }
    return true;
  }

  function buildPlainTextDetailed(r) {
    var k = r.k;
    var d = r.detail;
    var cols = ['hour', 'day', 'month', 'year'];
    var label = { hour: '時柱', day: '日柱', month: '月柱', year: '年柱' };
    var L = [];
    L.push('✦ salon de aimant ✦');
    L.push('四柱推命・陰陽五行 鑑定書');
    L.push('');
    L.push(r.name);
    L.push(birthText(r));
    L.push('鑑定日：' + formatDate(r.date));
    L.push('');
    L.push('【ごあいさつ】');
    DETAIL_GREETING.forEach(function (x) { L.push(x); });
    L.push('');
    L.push('【命式】' + cols.map(function (c) { var x = k.detail[c]; return label[c] + ' ' + (x ? STEMS[x.stem] + BRANCHES[x.branch] : '―'); }).join('／'));
    L.push('【五行の数】' + ELEMENTS.map(function (e, i) { return e + k.count[i]; }).join('・'));
    L.push('【日干の強さ】' + LEVELS[k.level] + '（約' + k.supportPct + '%）　【喜用五行】' + r.kiyou[0].name + '・' + r.kiyou[1].name + '　【控えたい五行】' + ELEMENTS[k.imu]);
    L.push('');
    L.push('【命式の景色を読む】');
    L.push('① 季節：' + r.steps.season);
    L.push('② 五行：' + r.steps.balance);
    L.push('③ 象意：' + r.steps.chips.map(function (c) { return c.pillar + '柱 ' + c.stem + '＝' + c.stemImg + '・' + c.branch + '＝' + c.branchImg; }).join('／'));
    L.push('思い描いた景色は……「' + r.landscapeTitle + '」');
    L.push('');
    var e = d.essence;
    L.push('■1. あなたの本質 ― 命式の中の自然');
    L.push(e.lead);
    L.push(e.core);
    L.push('【陰陽と、生まれた季節】');
    e.nature.forEach(function (x) { L.push(x); });
    L.push('【あなたの長所】');
    e.good.forEach(function (x) { L.push('・' + x); });
    L.push('【気をつけたいところ】');
    L.push(e.care);
    L.push('【あなたが輝くために】');
    L.push(e.shine);
    L.push('【心の原動力】');
    L.push(e.motive);
    L.push('【社会での顔と、素顔】');
    L.push(e.face);
    L.push('【ルーツと、これからの持ち味】');
    e.roots.forEach(function (x) { L.push(x); });
    L.push('【空亡（天中殺）】');
    L.push(e.kuubou);
    L.push('');
    L.push('■2. 恋愛・結婚・人間関係');
    L.push('【恋愛と結婚】');
    d.love.forEach(function (x) { L.push(x); });
    L.push('【人間関係と相性】');
    d.relation.forEach(function (x) { L.push(x); });
    L.push('');
    L.push('■3. 仕事・適職・金運');
    L.push(d.work.style);
    L.push('向いている環境：' + d.work.env);
    L.push('適職の例：' + d.work.jobs);
    L.push('仕事運を上げるには：' + d.work.tip);
    d.work.money.forEach(function (x) { L.push(x); });
    L.push('');
    L.push('■4. エネルギーバランスと開運アドバイス');
    r.sections.s2.forEach(function (x) { L.push(x); });
    var colors = [];
    r.kiyou.forEach(function (e) { e.colors.forEach(function (c) { colors.push(c.name); }); });
    L.push('開運カラー：' + colors.join('・'));
    if (d.stoneNote) L.push(d.stoneNote);
    r.stones.forEach(function (x) { L.push('◆' + x.name + (x.el !== null ? '（' + ELEMENTS[x.el] + '）' : '') + '：' + x.text); });
    d.care.forEach(function (x) { L.push(x); });
    L.push('');
    L.push('■5. これからの運気');
    d.daiun.forEach(function (x) { L.push(x); });
    d.years.forEach(function (y) { L.push('・' + y.label + '：' + y.text); });
    L.push('');
    L.push(r.closing);
    L.push('');
    L.push('salon de aimant（サロン・ドゥ・エマン）');
    L.push('※本鑑定書は四柱推命・陰陽五行の考え方にもとづくもので、運命を決めつけたり、医療的な効果を保証したりするものではありません。');
    return L.join('\n');
  }

  // 画面だけに出す計算メモ（印刷されない）
  function calcNoteHtml(r) {
    var k = r.k;
    var i = r.input;
    var notes = [];
    if (k.hasTime) {
      var t = '時刻 ' + formatTime(i.hour, i.minute);
      if (k.dst) t += '（サマータイム期間のため1時間戻して計算）';
      if (k.longitude !== null) {
        t += '。' + i.place + '（東経' + k.longitude.toFixed(1) + '度）の経度差 ' + sign(k.lonMin) + '分と均時差 ' + sign(k.eotMin) + '分で補正し、真太陽時 ' +
          formatHour(k.localHour) + 'で時柱「' + gz(k.pillars.hour) + '」を出しました。';
      } else {
        t += '（出生地が不明のため補正なし）で時柱「' + gz(k.pillars.hour) + '」を出しました。';
      }
      notes.push(t);
      if (k.boundary) notes.push('生まれた時刻が節入りの前後15分以内のため、年柱・月柱が入れ替わる可能性があります。');
    } else {
      notes.push('生まれた時刻が不明のため、時柱なし（年柱・月柱・日柱の三柱）で鑑定しています。');
      if (k.boundary) notes.push('この日は節入り日のため、お生まれの時刻によっては月柱・年柱が変わる場合があります（正午で計算しています）。');
    }
    return notes.map(function (n) { return '<p>' + esc(n) + '</p>'; }).join('');
  }

  function sign(v) { var r = Math.round(v * 10) / 10; return (r >= 0 ? '+' : '−') + Math.abs(r).toFixed(1); }

  /* ---------------------------------------------------------
     画面の操作
     --------------------------------------------------------- */
  var form = document.getElementById('kantei-form');
  var nameInput = document.getElementById('name');
  var ySel = document.getElementById('birth-year');
  var mSel = document.getElementById('birth-month');
  var dSel = document.getElementById('birth-day');
  var hSel = document.getElementById('birth-hour');
  var minSel = document.getElementById('birth-minute');
  var placeSel = document.getElementById('birth-place');
  var errorEl = document.getElementById('form-error');
  var cert = document.getElementById('certificate');
  var copyBtn = document.getElementById('copy-btn');
  var printBtn = document.getElementById('print-btn');
  var toast = document.getElementById('toast');
  var calcNote = document.getElementById('calc-note');

  var current = null;
  var toastTimer = null;

  function option(value, label, selected) {
    var o = document.createElement('option');
    o.value = value;
    o.textContent = label;
    if (selected) o.selected = true;
    return o;
  }

  function fillSelects() {
    var thisYear = new Date().getFullYear();
    ySel.appendChild(option('', '----'));
    for (var y = thisYear; y >= 1920; y--) ySel.appendChild(option(y, y, y === 1985));
    mSel.appendChild(option('', '--'));
    for (var m = 1; m <= 12; m++) mSel.appendChild(option(m, m));
    updateDays();

    hSel.appendChild(option('', 'わからない'));
    for (var h = 0; h < 24; h++) hSel.appendChild(option(h, (h < 12 ? '午前' : '午後') + (h % 12) + '時'));
    for (var mi = 0; mi < 60; mi++) minSel.appendChild(option(mi, (mi < 10 ? '0' : '') + mi + '分'));

    [1, 2, 3].forEach(function (n) {
      var sel = document.getElementById('stone-' + n);
      if (n < 3) sel.appendChild(option('auto', '自動（喜用五行のおすすめ）', true));
      sel.appendChild(option('none', 'なし', n === 3));
      ELEMENTS.forEach(function (el, e) {
        var og = document.createElement('optgroup');
        og.label = el + 'の石';
        STONES.forEach(function (st) { if (st.el === e) og.appendChild(option('c:' + st.name, st.name)); });
        sel.appendChild(og);
      });
      var sp = document.createElement('optgroup');
      sp.label = '特別な石（五行に入れない）';
      STONES.forEach(function (st) { if (st.el === null) sp.appendChild(option('c:' + st.name, st.name)); });
      sel.appendChild(sp);
      sel.appendChild(option('custom', 'その他（自由に入力）'));
      sel.addEventListener('change', function () {
        document.getElementById('stone-' + n + '-custom').hidden = sel.value !== 'custom';
      });
    });

    placeSel.appendChild(option('', 'わからない・海外'));
    C.PLACES.forEach(function (g) {
      var og = document.createElement('optgroup');
      og.label = g[0];
      g[1].forEach(function (p) { og.appendChild(option(p[0], p[0])); });
      placeSel.appendChild(og);
    });
  }

  function updateDays() {
    var y = parseInt(ySel.value, 10) || 2000;
    var m = parseInt(mSel.value, 10) || 1;
    var max = new Date(y, m, 0).getDate();
    var prev = dSel.value;
    dSel.innerHTML = '';
    dSel.appendChild(option('', '--'));
    for (var d = 1; d <= max; d++) dSel.appendChild(option(d, d, String(d) === prev));
  }

  function showError(msg) {
    errorEl.textContent = msg;
    errorEl.hidden = !msg;
  }

  function showToast(msg) {
    toast.textContent = msg;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.textContent = ''; }, 3000);
  }

  function readInput() {
    var g = form.querySelector('input[name="gender"]:checked');
    var hour = hSel.value === '' ? null : parseInt(hSel.value, 10);
    return {
      name: nameInput.value.trim(),
      year: parseInt(ySel.value, 10),
      month: parseInt(mSel.value, 10),
      day: parseInt(dSel.value, 10),
      hour: hour,
      minute: hour === null ? null : parseInt(minSel.value, 10) || 0,
      place: placeSel.value,
      gender: g ? g.value : '',
      kind: (form.querySelector('input[name="kind"]:checked') || {}).value || 'earcuff',
      stones: [1, 2, 3].map(function (n) {
        var v = document.getElementById('stone-' + n).value;
        if (v === 'custom') {
          return { mode: 'custom', name: document.getElementById('stone-' + n + '-name').value.trim(), text: document.getElementById('stone-' + n + '-text').value.trim() };
        }
        if (v.indexOf('c:') === 0) return { mode: 'catalog', name: v.slice(2) };
        return { mode: v };
      })
    };
  }

  function generate() {
    var input = readInput();
    if (!input.name) { showError('お客様のお名前を入力してください。'); nameInput.focus(); return; }
    if (!input.year || !input.month || !input.day) { showError('生年月日を選択してください。'); return; }
    for (var n = 0; n < 3; n++) {
      if (input.stones[n].mode === 'custom' && !input.stones[n].name) {
        showError('天然石 ' + (n + 1) + ' の名前を入力してください。');
        document.getElementById('stone-' + (n + 1) + '-name').focus();
        return;
      }
    }
    showError('');

    if (input.kind === 'detail') {
      current = buildDetailed(input);
      cert.innerHTML = renderDetailed(current);
    } else {
      current = buildReport(input);
      cert.innerHTML = renderCertificate(current);
    }
    fitPrintSize();
    // 鑑定書の文字に使うフォントは、必要な文字の分だけあとから読み込まれる。
    // 読み込みが終わると文字の高さが変わるので、そのたびにページ割りと文字の大きさを測り直す
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () { if (current) fitPrintSize(); });
    }

    calcNote.innerHTML = calcNoteHtml(current);
    calcNote.hidden = false;
    copyBtn.disabled = false;
    printBtn.disabled = false;

    if (window.matchMedia('(max-width: 959px)').matches) {
      document.getElementById('preview-title').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  /**
   * 印刷時にA4・1枚へ収まる文字サイズを求める。
   * 画面外にA4と同じ寸法の複製を作り、はみ出さない最大の文字サイズを探す。
   */
  function fitPrintSize() {
    var box = document.createElement('div');
    box.className = 'print-measure';
    box.setAttribute('aria-hidden', 'true');
    var clone = cert.cloneNode(true);
    clone.removeAttribute('id');
    box.appendChild(clone);
    document.body.appendChild(box);
    var frames = clone.querySelectorAll('.cert-frame');
    var blocks = current && current.kind === 'detail' ? current.flowBlocks : null;
    var fits = function () {
      if (blocks && !flowInto(clone, blocks)) return false;
      return Array.prototype.every.call(frames, function (f) { return f.scrollHeight <= f.clientHeight; });
    };

    // 表面・裏面とも同じ文字の大きさで、すべてのページに収まるいちばん大きいサイズ（最大13pt）
    var size = 13;
    for (; size > 7; size -= 0.25) {
      clone.style.setProperty('--print-size', size + 'pt');
      if (fits()) break;
    }
    // 詳しい鑑定書：印刷サイズで決まったページ割りを、そのまま本物の鑑定書に写す
    if (blocks) {
      for (var n = 2; n <= 7; n++) {
        cert.querySelector('.flow-page[data-page="' + n + '"]').innerHTML = clone.querySelector('.flow-page[data-page="' + n + '"]').innerHTML;
      }
    }
    document.body.removeChild(box);
    cert.style.setProperty('--print-size', size + 'pt');
  }

  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, text.length);
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  function copyText() {
    if (!current) return;
    var text = current.kind === 'detail' ? buildPlainTextDetailed(current) : buildPlainText(current);
    var done = function () { showToast('鑑定書の文章をコピーしました ✦'); };
    var fail = function () {
      if (fallbackCopy(text)) done();
      else showToast('コピーできませんでした。お手数ですが手動で選択してください。');
    };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done, fail);
    } else {
      fail();
    }
  }

  ySel.addEventListener('change', updateDays);
  mSel.addEventListener('change', updateDays);
  hSel.addEventListener('change', function () { minSel.disabled = hSel.value === ''; });
  form.addEventListener('submit', function (e) { e.preventDefault(); generate(); });
  copyBtn.addEventListener('click', copyText);
  printBtn.addEventListener('click', function () {
    if (!current) return;
    // フォントの読み込みが終わってから測り直して印刷する（はみ出し防止）
    var go = function () { fitPrintSize(); window.print(); };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(go, go);
    else go();
  });

  fillSelects();

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { if (current) fitPrintSize(); });
    if (document.fonts.addEventListener) {
      document.fonts.addEventListener('loadingdone', function () { if (current) fitPrintSize(); });
    }
  }
  window.addEventListener('beforeprint', function () { if (current) fitPrintSize(); });

  window.AimantKantei = {
    calculate: C.calculate,
    buildReport: buildReport,
    buildPlainText: buildPlainText,
    buildDetailed: buildDetailed,
    buildPlainTextDetailed: buildPlainTextDetailed
  };
})();
