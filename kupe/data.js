// Facts come from the cafés' own pages and public listings, checked 25 December 2026.
// Hours are [open, close] in 24h local time, Sunday first. null = closed.
const every = h => Array(7).fill(h);
// Photos: only with the café's permission. Put the file in photos/ and add to its entry:
//   photo:{src:'photos/kumo.jpg', by:'Photographer or café', url:'https://...'}
// Without one, the café keeps its drawing and shows its example photo from STOCK below.
const CAFES = [
  {id:'pristine-pour', name:'Pristine Pour', color:'var(--c1)', lat:42.6554017, lng:21.1515211,
   addr:'Icon Tower, Rr. Tirana', hours:every([7,23]), ig:'pristinepour_', roasts:true,
   serves:['espresso','filter','coldbrew','decaf','plant','breakfast'],
   has:['wifi','laptop','kids','vegan','dogs','outdoor','cards','stepfree'],
   line:['Roasts its own beans and keeps the longest hours here.','I pjek vetë kokrrat dhe rri hapur më gjatë se të tjerat.'],
   about:['A roastery and coffee bar at Icon Tower. The team shares the origin of each coffee it serves, and visitors often mention how helpful the staff are when you are choosing one.','Pjektari dhe kafe-bar te Icon Tower. Ekipi tregon origjinën e secilës kafe që shërben dhe vizitorët shpesh përmendin sa shumë ndihmon stafi kur zgjedh.'],
   src:[['European Coffee Trip','https://europeancoffeetrip.com/cafe/pristinepour-pristina/'],['Extract','https://extract.coffee/cafe/pristinepour-pristina'],['prishtina.com','https://prishtina.com/eat-drink/pristine-pour']]},
  {id:'fakafe', name:'Fakafë', color:'var(--c2)', lat:42.6647, lng:21.1591,
   addr:'Rr. Fehmi Agani 20', hours:[[9.5,17],[7,18],[7,18],[7,18],[7,18],[7,18],[9.5,18]], ig:'fakafe_pr',
   serves:['espresso','filter','coldbrew','nitro','decaf','plant'],
   has:['wifi','laptop','kids','dogs','outdoor','cards'],
   line:['The only one here listed with nitro coffee.','E vetmja këtu që listohet me kafe nitro.'],
   about:['A daytime coffee bar on Fehmi Agani, with seats outside. It starts at seven on weekdays, so it works for a cup before the office.','Kafe-bar i ditës në Fehmi Agani, me ulëse jashtë. Gjatë javës hapet në shtatë, prandaj është e mirë për një kafe para punës.'],
   src:[['European Coffee Trip','https://europeancoffeetrip.com/cafe/fakafe-pristina/']]},
  {id:'newborn-brew', name:'Newborn Brew', color:'var(--c3)', lat:42.6588125, lng:21.1598125,
   addr:'Rr. Johan V. Hahn 16', hours:[null,...Array(6).fill([8,22])], ig:'newbornbrew',
   serves:['espresso','filter','coldbrew','decaf','plant','lunch'],
   has:['wifi','laptop','games','kids','vegan','dogs','cards','stepfree'],
   line:['Board games, a quiet study corner and late evenings.','Lojëra tavoline, kënd i qetë për mësim dhe mbrëmje të gjata.'],
   about:['A central coffee shop popular with students and people working remotely. Reviewers single out the board games and say it is one of the few cafés in the city without smoking indoors.','Kafene në qendër, e preferuar nga studentët dhe ata që punojnë nga distanca. Vizitorët veçojnë lojërat e tavolinës dhe thonë se është ndër të paktat kafene në qytet ku nuk pihet duhan brenda.'],
   warn:['Listings disagree on closing time: 22:00 on coffee guides, 20:00 (17:00 on Wednesday) on Wanderlog. Check before a late visit.','Burimet nuk pajtohen për mbylljen: 22:00 te udhërrëfyesit e kafesë, 20:00 (17:00 të mërkurën) te Wanderlog. Kontrollo para një vizite të vonë.'],
   src:[['European Coffee Trip','https://europeancoffeetrip.com/cafe/newbornbrew-pristina/'],['Extract','https://extract.coffee/cafe/newbornbrew-pristina'],['Wanderlog','https://wanderlog.com/place/details/3281631/newborn-brew']]},
  {id:'tartine', name:'Tartine', color:'var(--c4)', lat:42.6647436, lng:21.1589354,
   addr:'Rr. Fehmi Agani 87', hours:[[8,17],null,...Array(5).fill([8,17])], ig:'tartinedeli', tel:'+383 44 151 000', web:'https://tartinedeli.com/',
   serves:['espresso','filter','chemex','coldbrew','decaf','plant','breakfast','lunch'],
   has:['wifi','laptop','kids','vegan','outdoor','cards'],
   line:['Chemex, a garden and the best reason to have breakfast.','Chemex, kopsht dhe arsyeja më e mirë për mëngjes.'],
   about:['A bakery and deli with a garden, cooking with seasonal and mostly local ingredients. Extract lists its roaster as Coffee Profi. Its own menu offers Chemex in a small or large glass, at 3.5, and a lemon tart at the same price.','Furrë dhe deli me kopsht, që gatuan me përbërës sezonalë e kryesisht vendorë. Extract e liston Coffee Profi si pjekës. Menyja e saj ofron Chemex në gotë të vogël ose të madhe, 3.5, dhe tartë limoni me të njëjtin çmim.'],
   src:[['Tartine','https://tartinedeli.com/'],['European Coffee Trip','https://europeancoffeetrip.com/cafe/tartine-pristina/'],['Extract','https://extract.coffee/cafe/tartine-pristina']]},
  {id:'seven-sundays', name:'Seven Sundays', color:'var(--c5)', lat:42.6554356, lng:21.1516712,
   addr:'Icon Tower, Rr. Tirana', hours:[[8.5,22],...Array(5).fill([7,22]),[8.5,22]], ig:'sevensundays.ks', tel:'+383 45 511 994',
   serves:['espresso','matcha','breakfast','lunch'],
   has:['laptop','outdoor','veggie'],
   line:['Slow brunch, Spanish lattes and murals, in the same tower as Pristine Pour.','Brunch pa nxitim, latte spanjolle dhe murale, në të njëjtën kullë me Pristine Pour.'],
   about:['A brunch café at Icon Tower. Reviewers write about blueberry pancakes, Turkish eggs, local eggs and sourdough, and drinks such as Spanish latte and strawberry matcha.','Kafene për brunch te Icon Tower. Vizitorët shkruajnë për petulla me boronica, vezë turke, vezë vendore e bukë me brumë të thartë, si dhe për latte spanjolle e matcha me dredhëza.'],
   warn:['We have not found who roasts its coffee. Ask at the bar, and tell us through the suggestion page.','Nuk kemi gjetur kush e pjek kafen e saj. Pyet në bar dhe na trego te faqja e sugjerimeve.'],
   src:[['prishtina.com','https://prishtina.com/eat-drink/seven-sundays'],['Localoria','https://seven-sundays.localoria.com/'],['Ka\' Po Dalim','https://kapodalim.com/en/ks/prishtine/places/seven-sundays']]},
  {id:'kumo', name:'Kumo', color:'var(--c8)', lat:42.6595, lng:21.15636, addr:'Rr. Ukshin Hoti 6', hours:[null,...Array(6).fill([8,19])], ig:'thekumoclub', gmap:'https://share.google/v1oPqcyvUo6a0m1qf',
   serves:['espresso','filter','matcha','smoothie'], has:['takeaway'],
   line:['A small bar that puts the drink before the decor.','Bar i vogël ku pija vjen para dekorit.'],
   about:['A new specialty coffee bar, written up by Prive in October 2026. It pours espresso and filter from selected coffees, a Brazilian one among them, next to matcha and fresh fruit smoothies.','Bar i ri i kafesë speciale, për të cilin shkroi Prive në tetor 2026. Shërben espreso dhe filter nga kafe të zgjedhura, mes tyre një braziliane, si dhe matcha e smoothie me fruta të freskëta.'],
   warn:['The address comes from one open map listing that we could not check elsewhere. The Directions button opens its Google listing.','Adresa vjen nga një listim i vetëm në hartë, që nuk mundëm ta verifikonim diku tjetër. Butoni Udhëzimet e hap faqen e tij në Google.'],
   src:[['Prive','https://privebruto.com/destinacioni-i-ri-i-kafese-ne-prishtine-qe-po-merr-gjithe-vemendjen/'],['Overture Maps','https://overturemaps.org/']]},
  {id:'yuzu', name:'Yuzu', color:'var(--c6)', hours:null, ig:'yuzu.prishtina',
   serves:['matcha'], has:[],
   line:['A matcha spot people in the city are talking about.','Vend për matcha për të cilin po flitet në qytet.'],
   about:['A matcha bar that locals film and share. One TikTok review calls it the matcha spot Kosovo deserved. Its own Instagram is the best place for the menu.','Bar për matcha që vendasit e filmojnë dhe e shpërndajnë. Një video në TikTok e quan vendi për matcha që e meritonte Kosova. Menynë shikoje në Instagramin e tij.'],
   warn:['We have not confirmed its address, hours or full menu. Check its Instagram first.','Nuk i kemi konfirmuar adresën, orarin dhe menynë e plotë. Shiko së pari Instagramin.'],
   src:[['TikTok, @arlindxa','https://www.tiktok.com/@arlindxa/video/7675783125456276769']]},
  {id:'maca', name:'MAÇA', color:'var(--c7)', far:true,
   addr:'Prishtina Mall, Food Court', hours:every([9,23]), tt:'macaa_ks',
   serves:['matcha'], has:['takeaway'],
   line:['Matcha in the middle of a shopping day.','Matcha në mes të një dite me blerje.'],
   about:['A matcha counter in the food court of Prishtina Mall, on the M2 road towards Ferizaj. It is well outside the centre, so it is not part of the coffee walks.','Banak për matcha në food court të Prishtina Mall, në rrugën M2 drejt Ferizajt. Është larg qendrës, prandaj nuk hyn në shëtitjet me kafe.'],
   warn:['The hours shown are those of the mall. The counter may close earlier.','Orari i shfaqur është i qendrës tregtare. Banaku mund të mbyllet më herët.'],
   src:[['TikTok, @macaa_ks','https://www.tiktok.com/@macaa_ks/video/7631892365409635604'],['Wanderlog, mall hours','https://wanderlog.com/place/details/6823210/prishtina-mall']]},
  {id:'kafeine', name:'Kafeinë', color:'var(--c9)', lat:42.661787, lng:21.159703,
   addr:'Rr. Luan Haradinaj 92', hours:every([7.5,22.5]), tt:'kafeine.ks',
   serves:['espresso','tonic','matcha'], has:['takeaway'],
   line:['Espresso tonic, tiramisu lattes and matcha, late into the evening.','Espresso tonic, latte tiramisu dhe matcha deri vonë.'],
   about:['A coffee company with a playful menu. On Wolt a Spanish latte is 2.20 €, an espresso tonic 2.70 € and a matcha latte 3.80 €.','Kompani kafeje me meny lozonjare. Në Wolt, latte spanjolle kushton 2.20 €, espresso tonic 2.70 € dhe matcha latte 3.80 €.'],
   warn:['The hours shown are its delivery hours on Wolt. The café itself may differ.','Orari i shfaqur është ai i dërgesave në Wolt. Kafeneja mund të ketë orar tjetër.'],
   src:[['Wolt','https://wolt.com/en/xkx/pristina/restaurant/kafein'],['Nomadable','https://nomadable.net/kosovo-pristina']]},
  {id:'lunariaa', name:'Lunariaa', color:'var(--c10)', lat:42.664887, lng:21.158109,
   addr:'Rr. Fehmi Agani', hours:every([10,22]), tel:'+383 48 542 541',
   serves:['espresso','matcha','decaf','plant'], has:['flowers','wifi','takeaway'],
   line:['A flower shop with a long matcha menu.','Dyqan lulesh me meny të gjatë matcha.'],
   about:['Coffee and iced matcha among dried flowers. The Wolt menu lists matcha plain, or iced with caramel, vanilla, chocolate, pistachio or strawberry, from 3.20 €.','Kafe dhe matcha me akull mes luleve të thata. Menyja në Wolt e ka matchan të thjeshtë, ose me akull e karamel, vanilje, çokollatë, fëstëk a dredhëz, nga 3.20 €.'],
   warn:['Sources give 09:00 to 22:00 and 10:00 to 23:00. We show the hours both agree on.','Burimet japin 09:00 deri 22:00 dhe 10:00 deri 23:00. Tregojmë orët ku pajtohen të dyja.'],
   src:[['Wolt','https://wolt.com/en/xkx/pristina/restaurant/lunariaa-flower-cafe'],['Nomadable','https://nomadable.net/kosovo-pristina']]}
];
// Example photos of the kind of thing each café serves, NOT taken there. All CC0, from the WordPress Photo Directory.
const STOCK = {
  'pristine-pour':{by:"Binod Gurung", url:'https://wordpress.org/photos/photo/8616a1516d/', t:["Filter coffee, ready to pour", "Kafe filter, gati për t’u shërbyer"]},
  'fakafe':{by:"Uttkrista Chhetri", url:'https://wordpress.org/photos/photo/89169f61d9/', t:["Iced black coffee", "Kafe e zezë me akull"]},
  'newborn-brew':{by:"appealdahal", url:'https://wordpress.org/photos/photo/500696ecee/', t:["A chess board", "Fushë shahu"]},
  'tartine':{by:"Utsav Singh Rathour", url:'https://wordpress.org/photos/photo/1616aacf59/', t:["Cappuccino", "Kapuçino"]},
  'seven-sundays':{by:"diegolopez97", url:'https://wordpress.org/photos/photo/3536a5583c/', t:["Pancakes and coffee", "Petulla dhe kafe"]},
  'kumo':{by:"Bigul Malayi", url:'https://wordpress.org/photos/photo/28568efbed/', t:["A coffee to take away", "Kafe me vete"]},
  'yuzu':{by:"Gabriella Hawkins", url:'https://wordpress.org/photos/photo/45669caef8/', t:["Matcha latte, from above", "Matcha latte, nga lart"]},
  'maca':{by:"Manjil Aryal", url:'https://wordpress.org/photos/photo/1869c75f6a/', t:["Iced matcha lattes", "Matcha latte me akull"]},
  'kafeine':{by:"Manjil Aryal", url:'https://wordpress.org/photos/photo/7916a230fa/', t:["Iced coffee with milk", "Kafe me akull e qumësht"]},
  'lunariaa':{by:"Louie Sonugan", url:'https://wordpress.org/photos/photo/24661c2123/', t:["Hot matcha latte", "Matcha latte e nxehtë"]}
};
const LIBRARY = {lat:42.65722, lng:21.16222};

const TAGS = {
  espresso:['Espresso drinks','Pije me espreso'], filter:['Filter coffee','Kafe filter'], chemex:['Chemex','Chemex'],
  coldbrew:['Cold brew','Cold brew'], nitro:['Nitro coffee','Kafe nitro'], decaf:['Decaf','Pa kafeinë'], plant:['Plant milk','Qumësht bimor'],
  matcha:['Matcha','Matcha'], smoothie:['Smoothies','Smoothie'], tonic:['Espresso tonic','Espresso tonic'], takeaway:['Takeaway','Me vete'], flowers:['Flower shop inside','Dyqan lulesh brenda'], veggie:['Vegetarian options','Opsione vegjetariane'],
  breakfast:['Breakfast','Mëngjes'], lunch:['Lunch','Drekë'], wifi:['Free Wi-Fi','Wi-Fi falas'], laptop:['Laptop friendly','I mirë për laptop'],
  kids:['Kids welcome','Fëmijët të mirëseardhur'], vegan:['Vegan options','Opsione vegane'], dogs:['Dog friendly','Qentë lejohen'],
  outdoor:['Seats outside','Ulëse jashtë'], cards:['Takes cards','Pranon karta'], stepfree:['Wheelchair access','Qasje me karrocë'], games:['Board games','Lojëra tavoline'], roasts:['Roasts its own','I pjek vetë']
};
const FILTERS = ['matcha','filter','roasts','breakfast','lunch','vegan','outdoor','dogs','games','stepfree','chemex','nitro'];

const FLAVOURS = {
  fruit:['Berries','Manaferra','#e0245e'], citrus:['Citrus','Agrume','#ff9d00'], floral:['Floral','Lulesh','#c58bff'],
  choc:['Chocolate','Çokollatë','#8a4426'], nut:['Nuts','Arra','#c98a4b'], caramel:['Caramel','Karamel','#e08a1e'], spice:['Spice','Erëza','#a83f22'], clean:['Clean, tea-like','E pastër, si çaj','#7fb8d8']
};

// [English, Albanian phrase, spoken help, needs]
const DRINKS = {
  macchiato:['Macchiato','makiato','mah-kee-AH-toh','espresso'], espresso:['Espresso','espreso','es-PREH-soh','espresso'],
  cappuccino:['Cappuccino','kapuçino','kah-poo-CHEE-noh','espresso'], flat:['Flat white','flat white','flat white','espresso'],
  filter:['Filter coffee','kafe filter','KAH-feh FIL-ter','filter'], chemex:['Chemex','kafe në Chemex','KAH-feh nuh KEM-eks','chemex'],
  coldbrew:['Cold brew','cold brew','cold brew','coldbrew'], nitro:['Nitro coffee','kafe nitro','KAH-feh NEE-troh','nitro'],
  tonic:['Espresso tonic','espresso tonic','es-PREH-soh TOH-nik','tonic'],
  matcha:['Matcha latte','matcha latte','MAH-chah LAH-teh','matcha']
};

const QUIZ = [
  {q:['How do you like it?','Si e pi kafenë?'], o:[
    ['milk',['With milk','Me qumësht'],['seven-sundays','pristine-pour','fakafe','newborn-brew','tartine','kafeine','lunariaa'],['makes espresso drinks with milk','bën pije espreso me qumësht']],
    ['black',['Black and clear','E zezë dhe e kthjellët'],['pristine-pour','tartine','kumo'],['takes filter coffee seriously','e merr seriozisht kafen filter']],
    ['short',['Short and strong','E shkurtër dhe e fortë'],['pristine-pour'],['pulls espresso from beans it roasts','bën espreso nga kokrrat që i pjek vetë']],
    ['matcha',['Actually, matcha','Në fakt, matcha'],['yuzu','maca','lunariaa','kumo','kafeine','seven-sundays'],['has matcha on the menu','ka matcha në meny']],
    ['cold',['Cold','E ftohtë'],['fakafe'],['has both cold brew and nitro','ka edhe cold brew edhe nitro']]]},
  {q:['When do you usually go?','Kur del zakonisht?'], o:[
    ['early',['Before eight','Para tetës'],['pristine-pour','fakafe','seven-sundays'],['opens at 07:00 on weekdays','hapet në 07:00 gjatë javës']],
    ['mid',['Around midday','Rreth mesditës'],['pristine-pour','fakafe','newborn-brew','tartine','seven-sundays','kumo','maca','kafeine','lunariaa'],['is open at midday','është e hapur në mesditë']],
    ['late',['In the evening','Në mbrëmje'],['pristine-pour','newborn-brew','seven-sundays','kafeine','lunariaa','maca'],['is listed as open in the evening','listohet e hapur në mbrëmje']],
    ['sun',['Slow Sundays','Të dielave pa nxitim'],['pristine-pour','fakafe','tartine','seven-sundays','kafeine','lunariaa','maca'],['opens on Sunday','hapet të dielën']]]},
  {q:['Who is coming along?','Kush vjen me ty?'], o:[
    ['work',['Me and my laptop','Unë dhe laptopi'],['newborn-brew'],['has a quiet corner for work','ka kënd të qetë për punë']],
    ['friends',['Friends','Shoqëria'],['newborn-brew'],['has board games on hand','ka lojëra tavoline']],
    ['dog',['My dog','Qeni im'],['pristine-pour','fakafe','newborn-brew'],['welcomes dogs','i mirëpret qentë']],
    ['sunseat',['Whoever finds a seat outside','Kush gjen ulëse jashtë'],['pristine-pour','fakafe','tartine','seven-sundays'],['has seats outside','ka ulëse jashtë']]]},
  {q:['Anything to eat?','Diçka për të ngrënë?'], o:[
    ['none',['Just the coffee','Vetëm kafe'],['fakafe','pristine-pour','kumo','yuzu','maca'],['is all about the drink','është krejt për pijen']],
    ['breakfast',['Breakfast','Mëngjes'],['pristine-pour','tartine','seven-sundays'],['serves breakfast','shërben mëngjes']],
    ['lunch',['Lunch','Drekë'],['newborn-brew','tartine'],['serves lunch','shërben drekë']],
    ['vegan',['Something vegan','Diçka vegane'],['pristine-pour','newborn-brew','tartine'],['has vegan options','ka opsione vegane']]]},
  {q:['Which smell stops you in the street?','Cila aromë të ndal në rrugë?'], flavour:true, o:[
    ['fruit',['Ripe berries','Manaferra të pjekura']],['floral',['Jasmine at night','Jasemini natën']],['choc',['Melted chocolate','Çokollata e shkrirë']],['nut',['Roasted hazelnuts','Lajthitë e pjekura']]]}
];
const ASK = {
  matcha:['Ask for it whisked fresh, and try it once without syrup. Good matcha tastes green and a little sweet by itself, and oat or almond milk lets more of it through.','Kërkoje të rrahur në çast dhe provoje një herë pa shurup. Matcha e mirë ka shije të gjelbër e pak të ëmbël vetvetiu, e qumështi i tërshërës ose i bajames e lë të ndihet më shumë.'],
  fruit:['Ask for a natural-process coffee. Drying the bean inside the fruit tends to bring out berry notes, and Ethiopian naturals are the classic example.','Kërko kafe me përpunim natyral. Tharja e kokrrës brenda frutit zakonisht nxjerr nota manaferrash dhe natyralet etiopiane janë shembulli klasik.'],
  floral:['Ask for a washed Ethiopian as filter. It is the usual starting point for jasmine and tea-like cups.','Kërko një etiopiane të larë si filter. Është fillimi i zakonshëm për nota jasemini dhe çaji.'],
  choc:['Ask for a Brazilian or a house espresso. Natural Brazils often lean towards chocolate and low acidity.','Kërko një braziliane ose espreson e shtëpisë. Brazilianet shpesh anojnë kah çokollata, me aciditet të ulët.'],
  nut:['Ask for a medium roast from Brazil or Colombia. Hazelnut and caramel are common there.','Kërko pjekje mesatare nga Brazili ose Kolumbia. Aty lajthia dhe karameli janë të shpeshta.']
};

const BREWS = {
  v60:{n:'V60', dose:15, ratio:16, grind:['Medium-fine, like table salt','Mesatarisht e imët, si kripa e tryezës'], temp:'93 °C', steps:[
    [45,.19,['Bloom: wet all the grounds','Lagia: njom krejt kafenë']],[75,.6,['Pour in slow circles','Derdh ngadalë në rrathë']],[105,1,['Pour the rest','Derdh pjesën tjetër']],[180,1,['Let it drain','Lëre të kullojë']]]},
  chemex:{n:'Chemex', dose:30, ratio:16, grind:['Medium-coarse, like sea salt','Mesatarisht e trashë, si kripa e detit'], temp:'94 °C', steps:[
    [45,.15,['Bloom: wet all the grounds','Lagia: njom krejt kafenë']],[100,.55,['First long pour','Derdhja e parë e gjatë']],[150,1,['Second pour to the top weight','Derdhja e dytë deri në peshën e plotë']],[270,1,['Let it drain','Lëre të kullojë']]]},
  aeropress:{n:'AeroPress', dose:14, ratio:14, grind:['Fine-medium','E imët deri mesatare'], temp:'88 °C', steps:[
    [15,1,['Pour all the water','Derdh krejt ujin']],[25,1,['Stir gently, fit the cap','Përzieje lehtë, vëre kapakun']],[90,1,['Leave it to steep','Lëre të qëndrojë']],[120,1,['Press slowly','Shtype ngadalë']]]},
  xhezve:{n:'Xhezve', dose:8, ratio:10, grind:['As fine as flour','E imët si mielli'], temp:['Start cold','Nis ftohtë'], steps:[
    [20,1,['Water and coffee in, stir once','Uji dhe kafeja brenda, përzieje një herë']],[150,1,['Low heat, do not stir','Zjarr i ulët, mos e përziej']],[170,1,['Foam rises: take it off','Ngrihet shkuma: hiqe nga zjarri']],[240,1,['Rest until the grounds settle','Lëre derisa të bjerë llumi']]]}
};

const TALK = [
  ['What are you excited about on the bar this week?','Çka të pëlqen më së shumti në bar këtë javë?'],
  ['Which coffee would you give someone who only drinks macchiato?','Cilën kafe ia jep dikujt që pi vetëm makiato?'],
  ['Who roasted this, and when?','Kush e ka pjekur këtë dhe kur?'],
  ['What changes if I have the same bean as filter?','Çka ndryshon nëse e pi të njëjtën kokërr si filter?'],
  ['What did you drink growing up, coffee or tea?','Çka pije kur ishe fëmijë, kafe apo çaj?'],
  ['What is the most common order at eight in the morning?','Cila është porosia më e shpeshtë në tetë të mëngjesit?'],
  ['Where do you go for coffee on your day off?','Ku shkon për kafe kur e ke pushim?'],
  ['Which cup changed your mind about coffee?','Cili filxhan ta ndërroi mendimin për kafenë?']
];

const STORIES = [
  {id:'matcha-run', type:'guide', color:'var(--c6)', art:'yuzu', t:['The matcha run','Rruga e matchas'],
   d:['Where to go green in Prishtina, and how to order it well.','Ku të pish matcha në Prishtinë dhe si ta porositësh mirë.'],
   b:[['Matcha is green tea ground to a powder, so you drink the whole leaf instead of an infusion. That is why freshness shows. It should look bright green, not khaki.','Matcha është çaj i gjelbër i bluar në pluhur, prandaj e pi krejt gjethen dhe jo vetëm lëngun e saj. Pikërisht prandaj freskia vërehet. Duhet të jetë e gjelbër e ndezur, jo kaki.'],
      ['For range, go to Lunariaa on Fehmi Agani, where the menu runs from a plain matcha latte to iced pistachio and strawberry. For matcha next to serious coffee, try Kumo.','Për zgjedhje, shko te Lunariaa në Fehmi Agani, ku menyja shkon nga matcha latte e thjeshtë deri te ajo me akull e fëstëk ose dredhëz. Për matcha pranë kafesë së mirëfilltë, provo Kumo.'],
      ['Yuzu is the one people film. MAÇA is the one to remember when you are at Prishtina Mall. Seven Sundays pours it with brunch, and Kafeinë keeps it on until late.','Yuzu është ai që e filmojnë të gjithë. MAÇA mbaje mend kur je në Prishtina Mall. Seven Sundays e shërben me brunch, ndërsa te Kafeinë e gjen deri vonë.'],
      ['Order the first one plain. Syrup hides a tired powder, and a good one does not need it.','Të parën porosite pa shtesa. Shurupi e fsheh pluhurin e vjetruar, e i miri nuk ka nevojë për të.']],
   src:[['Lunariaa on Wolt','https://wolt.com/en/xkx/pristina/restaurant/lunariaa-flower-cafe'],['Prive on Kumo','https://privebruto.com/destinacioni-i-ri-i-kafese-ne-prishtine-qe-po-merr-gjithe-vemendjen/']], cta:'cafes'},
  {id:'four-stops', type:'guide', color:'var(--c2)', art:'fakafe', t:['Four stops, one slow day','Katër ndalesa, një ditë pa nxitim'],
   d:['Breakfast on Fehmi Agani, a filter in the centre, a last cup at Icon Tower.','Mëngjes në Fehmi Agani, filter në qendër, filxhani i fundit te Icon Tower.'],
   b:[['Start on Fehmi Agani, because Tartine and Fakafë sit on the same street. Tartine opens at 08:00 from Tuesday to Sunday. Take the garden if the weather allows, order breakfast and share a Chemex.','Nise në Fehmi Agani, sepse Tartine dhe Fakafë janë në të njëjtën rrugë. Tartine hapet në 08:00 nga e marta në të diel. Ulu në kopsht nëse e lejon moti, porosit mëngjes dhe ndaje një Chemex.'],
      ['Fakafë is a very short walk away. Keep it to one drink here. It is the only café here listed with nitro coffee, so that is the one to try.','Fakafë është fare afër. Këtu merr vetëm një pije. Është e vetmja e listuar me kafe nitro, prandaj provoje atë.'],
      ['Newborn Brew comes next, further south in the centre. This is the long stop: a board game, a book or an hour of work. It is closed on Sunday.','Pastaj Newborn Brew, më në jug, në qendër. Kjo është ndalesa e gjatë: një lojë tavoline, një libër ose një orë punë. Të dielën është mbyllur.'],
      ['Finish at Pristine Pour, which is listed as open until 23:00 every day. They roast their own beans, so ask what came out of the roaster last. If you would rather eat, Seven Sundays is in the same tower. By now decaf is a respectable choice.','Përfundo te Pristine Pour, që listohet e hapur deri në 23:00 çdo ditë. I pjekin vetë kokrrat, prandaj pyet çka doli e fundit nga pjekësi. Nëse ke uri, Seven Sundays është në të njëjtën kullë. Në këtë orë, kafeja pa kafeinë është zgjedhje e mençur.']], cta:'route'},
  {id:'macchiato-first', type:'feature', color:'var(--c1)', art:'pristine-pour', t:['The macchiato came first','Makiatoja erdhi e para'],
   d:['Specialty coffee landed in a city that already had strong opinions.','Kafeja speciale zbarkoi në një qytet që tashmë kishte mendime të forta.'],
   b:[['Ask for coffee in Prishtina and you will probably be handed a macchiato: an espresso with a small cap of foam. AFP called it the signature drink of the city in 2025 and counted dozens of places serving much the same cup.','Kërko kafe në Prishtinë dhe ka gjasë të ta sjellin një makiato: espreso me pak shkumë sipër. AFP e quajti pijen karakteristike të qytetit në vitin 2025 dhe foli për dhjetëra vende që e shërbejnë pothuajse njësoj.'],
      ['It was not always so. Western-style cafés multiplied after the 1998 to 1999 war, and only two traditional teahouses are left downtown, according to the same report.','Nuk ka qenë gjithmonë kështu. Kafenetë e stilit perëndimor u shtuan pas luftës së viteve 1998-1999 dhe, sipas të njëjtit raport, në qendër kanë mbetur vetëm dy çajtore tradicionale.'],
      ['That makes the macchiato a good way in. Order one at a specialty bar, then ask for the same bean as filter. The milk goes, and what is left is the part the barista has been trying to tell you about.','Prandaj makiatoja është hyrje e mirë. Porosite një në një bar të kafesë speciale, pastaj kërko të njëjtën kokërr si filter. Qumështi largohet dhe mbetet pikërisht ajo për të cilën baristi po mundohej të të tregonte.']],
   src:[['AFP, via Arab News','https://www.arabnews.com/node/2615901/offbeat']], cta:'order'},
  {id:'ninety-nine-domes', type:'feature', color:'var(--c4)', art:'domes', t:['Ninety-nine domes','Nëntëdhjetë e nëntë kupola'],
   d:['Why this app looks like the National Library.','Pse ky aplikacion i ngjan Bibliotekës Kombëtare.'],
   b:[['The National Library of Kosovo opened in November 1982. Andrija Mutnjaković designed it with 99 domes of different sizes and wrapped the whole building in a metal net.','Biblioteka Kombëtare e Kosovës u hap në nëntor të vitit 1982. Andrija Mutnjaković e projektoi me 99 kupola të madhësive të ndryshme dhe e mbështolli krejt ndërtesën me një rrjetë metalike.'],
      ['Visitors rarely agree on whether they like it, which is a fine quality in a building and in a coffee.','Vizitorët rrallë pajtohen nëse u pëlqen, gjë që është cilësi e mirë për një ndërtesë dhe për një kafe.'],
      ['Turn a dome over and you have a cup. In Albanian the two words even sit close together: kupolë and kupë. That is why this app is called Kupë, and why the two dots in its logo are a dome and a cup.','Ktheje një kupolë përmbys dhe ke një kupë. Edhe fjalët rrinë afër: kupolë dhe kupë. Prandaj ky aplikacion quhet Kupë dhe dy pikat në logon e tij janë një kupolë dhe një kupë.']],
   src:[['Wikipedia','https://en.wikipedia.org/wiki/National_Library_of_Kosovo']], cta:'cafes'},
  {id:'read-the-bag', type:'guide', color:'var(--c3)', art:'bag', t:['How to read a coffee bag','Si lexohet qesja e kafesë'],
   d:['Five lines tell you nearly everything.','Pesë rreshta të tregojnë pothuajse gjithçka.'],
   b:[['Roast date matters more than best-before. For filter, many people like beans from about one to five weeks after roasting. Espresso usually wants a little longer to rest.','Data e pjekjes vlen më shumë se afati. Për filter, shumëkush i preferon kokrrat rreth një deri në pesë javë pas pjekjes. Espresoja zakonisht do pak më shumë pushim.'],
      ['Origin should be specific. A country is a start, a region is better, and a farm or washing station means someone kept track.','Origjina duhet të jetë e saktë. Shteti është fillim, rajoni është më mirë, ndërsa emri i fermës tregon se dikush e ka ndjekur rrugën e saj.'],
      ['Process tells you what to expect. Washed coffees tend to taste clean and bright. Naturals tend to taste of fruit.','Përpunimi të tregon çka të presësh. Kafetë e lara zakonisht janë të pastra e të gjalla. Natyralet anojnë kah frutat.'],
      ['Tasting notes are comparisons, not ingredients. Nobody put blueberries in there. If the bag has no notes, no date and no origin, ask why.','Notat e shijes janë krahasime, jo përbërës. Askush nuk ka futur boronica brenda. Nëse qesja nuk ka as nota, as datë, as origjinë, pyet pse.']], cta:'brew'}
];
