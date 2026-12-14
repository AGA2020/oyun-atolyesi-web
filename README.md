# Oyun Atölyesi – web yayını

Bu depo yalnızca herkese açık uygulama dosyalarını içerir. Kullanıcıların oyunları tarayıcılarında saklanır ve bu depoya yüklenmez.

## Oyunları bulma ve tekrar

- Ana sayfadaki ve düzenleyicideki **Oyunlarım** listeleri ada ve türe göre birlikte süzülür. Süzme yalnız görünümü değiştirir; kaydetme, yedekleme ve aktarım biçimi aynı kalır.
- Çoktan seçmeli ve Doğru / Yanlış oyunlarının sonuç ekranında yanlış sorular ayrı bir turda yeniden çözülebilir. Bu tur soru setini değiştirip kaydetmez.

## Bağlantıyla paylaşma

Kayıtlı oyunlarda **Paylaş**, düzenleyicide **Diğer → Bağlantıyla paylaş**. Oyun bağlantının son bölümüne eklenir; sunucuya, depoya veya alıcının oyun kayıtlarına yazılmaz. Bağlantı soruları ve cevapları içerir; hassas içerik için kullanmayın. Çok büyük oyunlarda **Oyunu indir** ile JSON paylaşın.

## Oyun içi iyileştirmeler

- Köstebek Vurmaca: Köstebekler delikten yükselir ve vuruş olmadığında geri çekilir; dokunma alanı sabittir. Rahat, Normal ve Hızlı tempolar ve süreyi koruyan duraklatma eklenmiştir. Sekme gizlenirse oyun duraklar.
- Karışık Cümle: Dokunarak bir kelimeyi seç, oklarla taşı veya havuza geri gönder. Masaüstünde sürükleme ve ok tuşları da çalışır.
- Gruplara Ayır: Sonuç ekranında sadece yanlış öğeleri tekrar çöz. Özgün içerik ve bütün grup seçenekleri korunur.

## Köstebek sahneleri

- **Uzay / Ay Üssü** ve **Yılbaşı / Kış Şenliği** iki ayrı sahnedir. Köstebek Vurmaca’yı açıp başlangıç ekranındaki **Sahne seç** kartlarından göz atılabilir. Başka bir tema seçmek kayıtlı oyunun varsayılanını değiştirmez; kalıcı seçim düzenleyicide yapılır.
- Yeni temalar sayacı, tempo ayarlarını, puanlamayı ve dokunma alanını değiştirmez. Tema oyunla kaydedilir ve paylaşım bağlantısında korunur.

## Tek hedefli Köstebek turu

Bir turda tek yönerge gösterilir; doğru ve yanlış köstebekler ortak havuzdan seçilir. Aynı anda en fazla üç köstebek çıkabilir. Doğru hedef bir puan, yanlış hedef sıfır puandır. Süresiz tur havuz bitince sona erer. 45 saniyelik turda havuz yeniden karılır ve tur yalnızca sayaç sona erince biter.

Düzenleyicide her satıra aynı hedefi yaz: örneğin `Meyveleri vur! | Elma | Havuç` ve `Meyveleri vur! | Armut | Soğan`. Farklı sorularla yazılmış eski oyunlar kayıt değiştirilmeden eski düzeninde çalışır.

Köstebekler 3–4–3 yerleşimde kısa dalgalarla çıkar. Çıkışlar örtüşebilir; dalgaların arasında kısa bir boşluk vardır. **Can** (Sınırsız / 3 can) ve **Süre** (45 sn / Süresiz) ayrı ayarlardır; oyunu yalnızca **Başla** açar. 3 can seçildiğinde yanlış vuruş veya kaçan doğru bir can götürür; hızlı doğru vuruş iki puan kazandırır. Normal 45 saniyelik turda can sınırı yoktur.

Normal ve süresiz turda yanlış köstebeğe vurunca saha çekilir ve yeni çıkışlar 5,5 saniye bekler. 45 saniye sayacı bu sırada durmaz. 3 can seçildiğinde bekleme yerine bir can gider.

Yılbaşı sahnesinde kar tünelinin ön kenarı karakterin önüne gelir; doğru vuruşun puanı ve kar pufu hedefte çıkar. Yanlış vuruş beklemesi hedefin yanında görünür. Telefon ekranında oyun açıkken sayfa başlığı gizlenir, geri dönme ve tur kontrolleri kalır.

Köstebek Vurmaca’nın üstündeki **Telefon / Akıllı tahta** seçimi sadece görünümü değiştirir. Akıllı tahta küçük ekranda yatay oynanır; tarayıcı tam ekrana ve yön kilidine izin vermezse bir yönlendirme gösterilir. Telefonu yana çevirince bekleyen Başla/Devam et isteği çalışır. Tur sırasında dikey konuma dönülürse puan ve kalan süre korunarak tur duraklar.

Ay Üssü sahnesinde delikler kaya krateri, cevap levhaları uzay göstergesi olarak çizildi. Vuruş ay tozu ve bulunduğu delikte puanla, yanlış vuruş da kraterin yanında geri sayımla gösterilir. Kış Şenliği kendi kar ve ahşap görsellerini korur.

Köstebek’in süre, can, dalga, yanlış vuruş ve yatay görünüm kontrolleri: `node --test tests/mole.test.mjs`.

Köstebek’in tek hedefli turlarında sonuç ekranı puanı, doğru vuruşu, yanlış vuruşu ve kaçan doğru hedefleri ayrı gösterir. Yanlış vurulan veya kaçan öğeler tur sonunda incelenebilir; bu döküm tarayıcıda turla birlikte tutulur, kaydedilmez veya gönderilmez.

Yeni tek hedefli Köstebek oyununda düzenleyici **Hedef**, **Doğru köstebekler** ve **Yanlış köstebekler** alanlarını ayrı açar. Her köstebek bir satırdır; liste boyları farklı olabilir. Saklama ve paylaşım biçimi aynı kalır. Eski çok sorulu içerik satır düzeninde açılır; kendiliğinden dönüştürülmez.
