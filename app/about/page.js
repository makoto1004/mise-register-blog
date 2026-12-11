import { SITE, CONSULT_AVAILABLE } from '@/lib/site';

// AI無料POSレジ診断の名前。受付を始めるまでは、押すと「準備中」になるのでリンクにしない
function ConsultName() {
  return CONSULT_AVAILABLE ? <a href="/consult">AI無料POSレジ診断</a> : <>AI無料POSレジ診断</>;
}

export const metadata = {
  title: '運営者情報・プライバシーポリシー',
  alternates: { canonical: '/about' },
};

// 運営者情報（プロフィール）・プライバシーポリシー・免責事項
export default function AboutPage() {
  return (
    <article className="article post-body">
      <h1>運営者情報・プライバシーポリシー</h1>

      <h2>運営者情報</h2>
      <ul>
        <li>サイト名：{SITE.name}</li>
        <li>運営者：まこと｜開店レジ担当</li>
        <li>
          お問い合わせ：<a href="/contact">お問い合わせ・ご意見フォーム</a>
        </li>
      </ul>

      <h2 id="profile">プロフィール</h2>
      <p>
        {SITE.name} の運営者「まこと｜開店レジ担当」です。POSレジ・周辺機器・ネットワーク機器の検証と、ヘルプデスク（お問い合わせ対応）の仕事をしてきました（1年）。まだ半人前ですが、これからもスキルを伸ばしていきます。将来は、クラウドエンジニア・AI・アプリ開発にも挑戦していきます。
      </p>
      <ul>
        <li>経験：POSレジ・周辺機器（プリンター・スキャナーなど）・ネットワークの検証、ヘルプデスク</li>
        <li>資格：AWS 認定クラウドプラクティショナー、AWS 認定ソリューションアーキテクト – アソシエイト（AWS SAA）、LPIC-1</li>
      </ul>
      {/* 資格のデジタルバッジ（画像だけ。名前や認定番号が出ないよう、証明書のページへのリンクはつけない） */}
      <div className="badge-list">
        {/* eslint-disable-next-line @next/next/no-img-element -- Static Export のため next/image の最適化は使わない */}
        <img src="/images/badges/aws-cloud-practitioner.png" width="96" height="96" alt="AWS Certified Cloud Practitioner のバッジ" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/badges/aws-solutions-architect-associate.png" width="96" height="96" alt="AWS Certified Solutions Architect – Associate のバッジ" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/badges/lpic-1.png" width="100" height="96" alt="LPIC-1 Linux Administrator のバッジ" />
      </div>
      <p>
        仕事で身につけた、機器のつなぎ方やトラブルの原因の切り分け方をもとに、小さなお店のレジ選びと、困ったときの対処をわかりやすくまとめています。製品の仕様や料金は、メーカー・サービスの公式情報を確かめてから書いています。
      </p>
      <p>
        <ConsultName />{!CONSULT_AVAILABLE && '（現在は準備中です）'}では、AI アシスタントの「レジまる」（プリンター・スキャナーなどの担当）と「ポスタ」（POSレジ・決済端末・ネットワークなどの担当）が回答の下書きを作り、まことが内容を確かめてからお送りしています。
      </p>

      <h2>広告について</h2>
      <p>
        当サイトは、Amazon.co.jpを宣伝しリンクすることによってサイトが紹介料を獲得できる手段を提供することを目的に設定されたアフィリエイトプログラムである、Amazonアソシエイト・プログラムの参加者です。
      </p>
      <p>Amazonのアソシエイトとして、当サイトは適格販売により収入を得ています。</p>
      <p>
        また、当サイトは楽天アフィリエイト・A8.net・もしもアフィリエイト・バリューコマース（NAINS AFFILIATE）などのアフィリエイトサービスを利用し、商品や、POSレジ・決済サービス・会計ソフト・保険などのサービスを紹介しています。
      </p>
      <p>
        記事内のリンクの一部はアフィリエイトリンクです。リンク経由で購入・申し込みをされた場合、当サイトに紹介料が支払われることがありますが、購入者・申込者の支払額は変わりません。Amazon へのリンクは、バリューコマースを通じた Amazon アソシエイト・プログラムのリンクです。
      </p>

      <h3>Google AdSense について</h3>
      <p>
        当サイトでは、Google LLC が提供する広告配信サービス「Google AdSense」を利用しています。Google などの第三者配信事業者は、Cookie（クッキー）を使って、ユーザーが当サイトやほかのサイトを過去に訪れたときの情報にもとづいて広告を配信します。
      </p>
      <p>
        Google は広告 Cookie を使うことで、ユーザーが当サイトやインターネット上のほかのサイトを訪れたときの情報にもとづいて、Google やそのパートナーが適切な広告を表示できるようにしています。
      </p>
      <p>
        ユーザーは、
        <a href="https://www.google.com/settings/ads" target="_blank" rel="noopener noreferrer">
          Google の広告設定
        </a>
        で、パーソナライズ広告（閲覧の記録にもとづく広告）を無効にできます。また、
        <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener noreferrer">
          www.aboutads.info
        </a>
        で、第三者配信事業者の Cookie によるパーソナライズ広告を無効にできます。
      </p>
      <p>
        Google による Cookie の使い方について、くわしくは
        <a href="https://policies.google.com/technologies/ads?hl=ja" target="_blank" rel="noopener noreferrer">
          広告 – ポリシーと規約 – Google
        </a>
        をご覧ください。
      </p>

      <h2>アクセス解析について</h2>
      <p>
        当サイトでは、Google LLC が提供するアクセス解析ツール「Google アナリティクス」を利用しています。Google
        アナリティクスは、Cookie（クッキー）を使って、閲覧されたページ・滞在時間・おおよその地域・利用している端末やブラウザの種類などの情報を収集します。これらの情報は個人を特定するものではありません。
      </p>
      <p>
        収集した情報は、サイトの利用状況を把握し、記事やサイトの使いやすさを改善するために使います。情報は Google
        のプライバシーポリシーにもとづいて管理されます。
      </p>
      <ul>
        <li>
          Google によるデータの使用について：
          <a href="https://policies.google.com/technologies/partner-sites?hl=ja" target="_blank" rel="noopener noreferrer">
            Google のサービスを使用するサイトやアプリから収集した情報の Google による使用
          </a>
        </li>
        <li>
          Google のプライバシーポリシー：
          <a href="https://policies.google.com/privacy?hl=ja" target="_blank" rel="noopener noreferrer">
            https://policies.google.com/privacy
          </a>
        </li>
      </ul>
      <p>
        Cookie はブラウザの設定で無効にできます。また、
        <a href="https://tools.google.com/dlpage/gaoptout?hl=ja" target="_blank" rel="noopener noreferrer">
          Google アナリティクス オプトアウト アドオン
        </a>
        を使うと、Google アナリティクスによる情報の収集を止めることができます。
      </p>
      <p>
        なお、当サイトで利用しているアフィリエイトサービス（Amazon アソシエイト・楽天アフィリエイト・A8.net
        など）も、成果を計測するために Cookie を使うことがあります。
      </p>

      <h2>かんたんアンケートについて</h2>
      <p>
        記事の最後の「かんたんアンケート」の回答は、記事の改善のために Google アナリティクスで集計します。お名前・連絡先などの個人情報は集めません。
      </p>
      <p>
        また、記事の中の広告リンクが押されたときは、どの記事のどの広告が押されたか（広告の名前・広告の会社・記事のページ）を、記事の改善のために Google アナリティクスで集計します。押した方を特定する情報は集めません。
      </p>
      <p>
        運営者の販売ページ（BOOTH・ココナラなど）や、運営者のアプリ（mise &amp; ひとふでノート）へのリンクが押されたときも、どの記事のどのリンクが押されたか（リンク先のサイトとページ・リンクの文字・記事のページ）を、同じように集計します。押した方を特定する情報は集めません。
      </p>

      <h2>お問い合わせフォームについて</h2>
      <p>
        お問い合わせ・ご意見フォームには、Google LLC が提供する「Google フォーム」を使っています。送信された内容は、返信と記事の改善のためだけに使い、法令にもとづく場合を除いて、ご本人の同意なく第三者に提供しません。
      </p>

      <h2>AI無料POSレジ診断（無料）について</h2>
      <p>
        <ConsultName />のフォームには、Google LLC が提供する「Google フォーム」を使っています。送信されたメールアドレス・お店の種類・相談内容は、回答をお送りするためだけに使います。
      </p>
      <p>
        回答の下書きを作るため、お店の種類と相談内容を、Anthropic, PBC が提供する AI サービス「Claude」の API に送ります（メールアドレスは送りません）。下書きは運営者が確認してからお送りします。相談内容には、氏名・住所・電話番号・クレジットカード番号・パスワードなどを書かないでください。
      </p>
      <p>法令にもとづく場合を除いて、ご本人の同意なく、上記以外の第三者に提供しません。</p>

      <h2>作業代行（有料）について</h2>
      <p>
        <a href="/services">レジまわりの作業代行</a>の見積もり依頼フォームには、Google LLC が提供する「Google フォーム」を使っています。送信されたメールアドレス・お店の名前・依頼の内容と、ご依頼のあとにお預かりするデータ・お振込の名義は、見積もり・作業・納品・お支払いの確認のためだけに使います。
      </p>
      <p>
        作業の一部（データの変換、集計表やマニュアルの下書きなど）には、Anthropic, PBC が提供する AI サービス「Claude」を使い、依頼の内容とお預かりしたデータを送ることがあります（メールアドレスとお振込の名義は送りません）。送った内容が AI の学習に使われない設定で使い、できあがったものは運営者が確認してからお渡しします。
      </p>
      <p>
        メニュー表のご依頼では、デザインを作るために、メニューの文字とお店からお預かりした料理の写真を、Canva Pty Ltd が提供するデザインサービス「Canva」に送ります。それ以外のご依頼のデータは Canva に送りません。
      </p>
      <p>
        お預かりしたデータは、納品から30日たったら削除します。お支払いの記録は、税金の手続きのために法令で決められた期間保管します。法令にもとづく場合を除いて、ご本人の同意なく、上記以外の第三者に提供しません。
      </p>

      <h2>開業準備チェックリストについて</h2>
      <p>
        開業準備チェックリストのチェックの状態・開業予定日・初期費用シミュレーターに入れた金額は、お使いのブラウザの中（ローカルストレージ）だけに保存します。当サイトのサーバーや第三者には送りません。ブラウザのデータを消すと、保存した内容も消えます。
      </p>
      <p>
        「引き継ぎ用のURL」には、これらの内容を URL の「#」の後ろに入れています。「#」の後ろはブラウザからサーバーへ送られないため、URL を開いても当サイトのサーバーには届きません。URL を知っている人は内容を読めるので、ほかの人には送らないでください。
      </p>
      <p>
        「かんたん診断」は、お使いのブラウザの中だけで計算しています（AI には送りません）。「相談文をコピー」で作った文は、ご自身で AI無料POSレジ診断のフォームに貼り付けて送ったときだけ、上の「AI無料POSレジ診断（無料）について」のとおりに扱います。
      </p>

      <h2>X（旧 Twitter）の埋め込みについて</h2>
      <p>
        トップページでは、X Corp. が提供するタイムラインの埋め込みを使って、当サイトの X アカウントの投稿を表示しています。埋め込みを表示すると、X
        が Cookie などで閲覧の情報を収集することがあります。当サイトでは、X の追跡を控える設定（データの利用を制限する設定）を指定しています。詳しくは X
        のプライバシーポリシーをご確認ください。
      </p>

      <h2>免責事項</h2>
      <p>
        掲載内容は執筆時点の情報に基づいています。価格・仕様・POSアプリとの対応状況は変更されることがあるため、購入前にメーカー公式サイト等で最新情報をご確認ください。当サイトの情報を利用したことで生じた損害について、当サイトは責任を負いかねます。
      </p>
    </article>
  );
}
