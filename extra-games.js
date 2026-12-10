export const examples = {
 quiz:[['Türkiye’nin başkenti?','Ankara','İzmir','Bursa'],['Bir hafta kaç gün?','7','5','9']],
 flash:[['Fotosentez','Bitkilerin ışık enerjisiyle besin üretmesi.'],['Buharlaşma','Sıvının gaz hâline geçmesi.']],
 match:[['Ankara','Türkiye'],['Paris','Fransa'],['Roma','İtalya']],
 wheel:[['Bir hayvan söyle'],['Bir şehir söyle'],['Bir meyve söyle']],
 box:[['En sevdiğin kitabı bir cümleyle anlat.'],['Bir arkadaşına sormak istediğin soruyu seç.'],['Bir hayvanın hareketini taklit et.']],
 order:[['Bugün sınıfta yeni bir oyun oynadık.'],['Kedim pencerenin önünde uyuyor.']],
 sort:[['Elma','Meyve'],['Armut','Meyve'],['Havuç','Sebze'],['Salatalık','Sebze']],
 mole:[['Hangisi bir meyve?','Elma','Havuç','Patates'],['Hangisi bir gezegen?','Mars','Ay','Güneş'],['Hangisi bir taşıt?','Tren','Bulut','Ağaç']],
 tf:[['Dünya Güneş’in etrafında döner.','Doğru'],['Bir hafta sekiz gündür.','Yanlış']]
};
export function modeHelp(type) {
 return {
  mole:'Her satır: Soru | Doğru köstebek | Yanlış köstebek | İsteğe bağlı diğer yanlış cevaplar.',
  wheel:'Her satıra çarkta çıkmasını istediğin bir öğe yaz.',
  box:'Her satıra bir kutunun içeriğini yaz: soru, ipucu veya konuşma konusu olabilir.',
  order:'Her satıra doğru sırayla bir cümle yaz. Oyuncu kelimeleri yeniden dizer.',
  sort:'Her satır: Öğe | Grup adı. Aynı gruptaki öğelere aynı adı ver.',
  tf:'Her satır: İfade | Doğru veya Yanlış.',
  quiz:'Her satır: Soru | Doğru cevap | Yanlış seçenek | İsteğe bağlı diğer seçenekler',
  flash:'Her satır: Ön yüz | Arka yüz.',
  match:'Her satır: Sol öğe | Eşleşen sağ öğe.'
 }[type];
}
