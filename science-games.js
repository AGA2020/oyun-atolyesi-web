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
