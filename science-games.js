const activity=(grade,title,theme,goal,yes,no)=>({
 id:'fen-'+grade,title,type:'mole',theme,rows:yes.map((answer,i)=>[goal,answer,no[i]])
});
export const scienceGames={
 5:activity(5,'Güneş, Dünya ve Ay','space','Güneş, Dünya ve Ay’ı vur!',
  ['[görsel:güneş]','[görsel:dünya]','[görsel:ay]'],['[görsel:mars]','[görsel:satürn]','[görsel:jüpiter]']),
 6:activity(6,'Elektrik iletkenleri','night','Elektrik iletkenlerini vur!',
  ['Bakır tel','Alüminyum folyo','Demir çivi','Çelik kaşık'],['Plastik cetvel','Kuru tahta','Cam bardak','Kauçuk silgi']),
 7:activity(7,'Kuvvet ve iş','sun','Uygulanan kuvvetin fiziksel iş yaptığı örnekleri vur!',
  ['Kutuyu ileri itip ilerletmek','Çantayı yerden kaldırmak','Kızağı çekip ilerletmek','Yayı iterek sıkıştırmak'],['Duvarı itip oynatamamak','Çantayı hareketsiz tutmak','Sabit direği çekmek','Ağırlığı kaldırmaya çalışıp kaldıramamak']),
 8:activity(8,'Basit makineler','forest','Basit makine örneklerini vur!',
  ['Sabit makara','Vida','Eğik düzlem','Kaldıraç'],['Pil','Mıknatıs','Ampul','Yalıtkan kablo'])
};

// Progressive coverage: only show units and topics that have a playable activity.
const topic=(id,game)=>({id,game});
const unit=(id,label,...topics)=>({id,label,topics});
export const scienceUnits={
 5:[
  unit('gokyuzu','Gökyüzündeki Komşularımız ve Biz',
   topic('gok-cisimleri',scienceGames[5]),
   topic('ay-evreleri',activity('5-ay','Ay’ın ana evreleri','space','Ay’ın ana evrelerini vur!',
    ['Yeni ay','İlk dördün','Dolunay','Son dördün'],['Hilâl','Şişkin ay','Güneş tutulması','Ay tutulması']))),
  unit('kuvvet','Kuvveti Tanıyalım',
   topic('surtunme',activity('5-surtunme','Sürtünmeyi azaltma','forest','Sürtünmeyi azaltan uygulamaları vur!',
    ['Dişliyi yağlamak','Rulman kullanmak','Yüzeyi pürüzsüzleştirmek','Taşıma arabasına tekerlek takmak'],['Yola kum dökmek','Ayakkabı tabanını tırtıklı yapmak','Rampa yüzeyini pürüzlendirmek','Kaygan zemine kauçuk paspas koymak'])))
 ],
 6:[
  unit('elektrik','Elektriğin İletimi ve Direnç',
   topic('iletkenler',scienceGames[6]),
   topic('yalitkanlar',activity('6-yalitkan','Elektrik yalıtkanları','night','Elektrik yalıtkanlarını vur!',
    ['Cam bardak','Kauçuk silgi','Plastik cetvel','Kuru tahta'],['Bakır tel','Çelik kaşık','Demir çivi','Alüminyum folyo'])),
   topic('devreler',activity('6-devre','Ampul hangi devrede yanar? · Görselli','night','Ampulün yanacağı devreleri vur!',
    ['[görsel:devre-üst-kapalı]','[görsel:devre-sol-kapalı]','[görsel:devre-alt-kapalı]','[görsel:devre-sağ-sağlam]'],
    ['[görsel:devre-üst-açık]','[görsel:devre-sol-açık]','[görsel:devre-alt-açık]','[görsel:devre-sağ-kopuk]']))),
  unit('yansima','Işığın Yansıması ve Renkler',
   topic('duzgun-yansima',activity('6-yansima','Düzgün yansıma','ocean','Düzgün yansımanın baskın olduğu yüzeyleri vur!',
    ['Düz ayna','Durgun su yüzeyi','Cilalı metal yüzey'],['Mat kâğıt','Pürüzlü taş','Kumaş yüzeyi'])))
 ],
 7:[
  unit('enerji','Kuvvet ve Enerjiyi Keşfedelim',
   topic('is',scienceGames[7]),
   topic('kinetik',activity('7-kinetik','Hareket enerjisi','sun','Yere göre hareket enerjisi olanları vur!',
    ['Yuvarlanan top','Uçan kuş','İlerleyen bisiklet','Akan su'],['Raftaki kitap','Park etmiş bisiklet','Yerde duran taş','Masadaki bardak']))),
  unit('kirilma','Işığın Kırılması ve Mercekler',
   topic('isik-kirilmasi',activity('7-kirilma','Işığın kırılması','ocean','Işığın kırılmasıyla ilgili örnekleri vur!',
    ['Sudaki kalemin kırık görünmesi','Havuzun olduğundan sığ görünmesi','Büyütecin yazıyı büyük göstermesi'],['Düz aynada yüzünü görmek','Duvara gölge düşmesi','Siyah bezin ışığı soğurması'])))
 ],
 8:[
  unit('basit-makineler','Basit Makineler',
   topic('makineler',scienceGames[8]),
   topic('kaldiraclar',activity('8-kaldirac','Kaldıraç örnekleri','forest','Kaldıraç örneklerini vur!',
    ['Tahterevalli','Levye','Kerpeten','Makas'],['Vida','Sabit makara','Eğik düzlem','Dişli çark'])),
   topic('cizimli-kaldiraclar',activity('8-cizimli-kaldirac','Kaldıraçları tanı · Görselli','forest','Çizimlerdeki kaldıraçları vur!',
    ['[görsel:tahterevalli]','[görsel:levye]','[görsel:makas]'],['[görsel:vida]','[görsel:sabit makara]','[görsel:eğik düzlem]']))),
  unit('iklim','Mevsimler ve İklim',
   topic('hava-olaylari',activity('8-hava','Hava olayları ve iklim','winter','Günlük hava durumunu anlatan ifadeleri vur!',
    ['Bugün Trabzon’da yağmur var','Yarın Ankara’da kar bekleniyor','Şu anda İzmir’de kuvvetli rüzgâr var'],['Akdeniz’de yazlar genellikle sıcak ve kurak geçer','Doğu Anadolu’da kış ortalamaları düşüktür','Karadeniz kıyıları yıl boyunca görece yağışlıdır'])))
 ]
};
export function selectScience(grade,unitId,topicId){
 const units=Object.hasOwn(scienceUnits,grade)?scienceUnits[grade]:scienceUnits[5];
 const selectedUnit=units.find(x=>x.id===unitId)??units[0];
 const selectedTopic=selectedUnit.topics.find(x=>x.id===topicId)??selectedUnit.topics[0];
 return {units,unit:selectedUnit,topic:selectedTopic};
}

// Public catalogue links contain only identifiers, never the answer list.
export function readScienceLink(search){
 const params=new URLSearchParams(search);
 const grade=params.get('sinif'),unitId=params.get('unite'),topicId=params.get('konu');
 if(!Object.hasOwn(scienceUnits,grade))return null;
 const selected=selectScience(grade,unitId,topicId);
 if(selected.unit.id!==unitId||selected.topic.id!==topicId)return null;
 return {grade,...selected};
}
export function createScienceLink(base,grade,unitId,topicId){
 const url=new URL(base);
 if(url.protocol!=='https:'&&url.protocol!=='http:')throw Error('Paylaşmak için siteyi web adresinden aç.');
 url.search=new URLSearchParams({sinif:grade,unite:unitId,konu:topicId}).toString();
 url.hash='';
 if(!readScienceLink(url.search))throw Error('Paylaşılabilir bir Fen konusu seç.');
 return url.href;
}
