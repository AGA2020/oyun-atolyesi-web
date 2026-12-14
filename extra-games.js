export const examples = {
 quiz:[['Türkiye’nin başkenti?','Ankara','İzmir','Bursa'],['Bir hafta kaç gün?','7','5','9']],
 flash:[['Fotosentez','Bitkilerin ışık enerjisiyle besin üretmesi.'],['Buharlaşma','Sıvının gaz hâline geçmesi.']],
 match:[['Ankara','Türkiye'],['Paris','Fransa'],['Roma','İtalya']],
 wheel:[['Bir hayvan söyle'],['Bir şehir söyle'],['Bir meyve söyle']],
 box:[['En sevdiğin kitabı bir cümleyle anlat.'],['Bir arkadaşına sormak istediğin soruyu seç.'],['Bir hayvanın hareketini taklit et.']],
 order:[['Bugün sınıfta yeni bir oyun oynadık.'],['Kedim pencerenin önünde uyuyor.']],
 sort:[['Elma','Meyve'],['Armut','Meyve'],['Havuç','Sebze'],['Salatalık','Sebze']],
 mole:[['Meyveleri vur!','Elma','Havuç','Patates'],['Meyveleri vur!','Armut','Soğan'],['Meyveleri vur!','Muz','Salatalık'],
        ['Meyveleri vur!','Çilek','Biber'],['Meyveleri vur!','Üzüm','Marul'],['Meyveleri vur!','Kiraz','Lahana']],
 tf:[['Dünya Güneş’in etrafında döner.','Doğru'],['Bir hafta sekiz gündür.','Yanlış']]
};
export function modeHelp(type) {
 return {
  mole:'Hedef | Doğru köstebek | Yanlış köstebek(ler). Tek tur için her satırda aynı hedefi yaz.',
  wheel:'Her satıra bir seçenek.',
  box:'Her satıra bir soru veya görev.',
  order:'Her satıra doğru sırayla bir cümle.',
  sort:'Öğe | Grup adı',
  tf:'İfade | Doğru veya Yanlış',
  quiz:'Soru | Doğru cevap | Yanlış seçenek(ler)',
  flash:'Ön yüz | Arka yüz',
  match:'Sol öğe | Sağ öğe'
 }[type];
}
