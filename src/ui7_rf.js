/* ================= seven reference templates (rf*) — names, fields, strings ================= */
Object.assign(TN,{
  rfMono:{en:['Mono Match Cut','Your logo holds still in the centre while a black & white world cuts around it on the beat — cards, bags, buildings, posters, brand sheets — ending on your name.'],ar:['قطع مطابق أبيض وأسود','شعارك ثابت في المنتصف والعالم حوله يتبدّل بالأبيض والأسود مع الإيقاع — بطاقات، حقائب، مبانٍ، ملصقات وصفحات هوية — وينتهي باسمك.']},
  rfGrid:{en:['Grid Reveal','A 3×3 wall of your photos fills in black & white, turns to colour tile by tile, then breaks into full-screen cuts on the beat.'],ar:['كشف الشبكة','جدار 3×3 من صورك يمتلئ بالأبيض والأسود، ثم يتلوّن مربعاً مربعاً، ثم ينطلق بلقطات كاملة الشاشة مع الإيقاع.']},
  rfWall:{en:['Wall Calendar','A clipped wall calendar flips month by month over the street — your photo on top, the month below, in pop colours.'],ar:['تقويم جداري','تقويم مثبّت بمشبك يقلب شهراً بعد شهر فوق مشهد الشارع — صورتك في الأعلى والشهر في الأسفل بألوان بوب.']},
  rfPad:{en:['Slice Your Year','A poster calendar on black — the giant year is sliced away and filled back month by month.'],ar:['اقطع سنتك','ملصق تقويم على خلفية سوداء — رقم السنة الكبير يُقطع ويعود ليمتلئ شهراً بعد شهر.']},
  rfColor:{en:['Colour of the Year','Colour chips count up the years, the new colour fills in like liquid, then takes over your photos.'],ar:['لون السنة','بطاقات الألوان تعدّ السنوات، ثم يمتلئ اللون الجديد كالسائل ويغمر صورك.']}});
['rfMono','rfGrid','rfWall','rfPad','rfColor'].forEach(k=>{TN[k.toLowerCase()]={en:[TN[k].en[0],''],ar:[TN[k].ar[0],'']}});
LIB.push({k:'rfmono',n:'Mono Cut'},{k:'rfgrid',n:'City Rush'},{k:'rfwall',n:'Street Pop'},{k:'rfpad',n:'Lo-fi Pages'},{k:'rfcolor',n:'Aqua House'});
FS.push(
 ['brand','editorial','rmTag','text','rfMono'],['brand','editorial','rmWord','text','rfMono'],['brand','editorial','rmInfo','text','rfMono'],['brand','editorial','rmUrl','text','rfMono'],['brand','colour','rmCol','color','rfMono'],['brand','colour','rmBg','color','rfMono'],
 ['brand','colour','rgMono','check','rfGrid'],
 ['brand','editorial','rwYear','text','rfWall'],['brand','editorial','rwMonths','text','rfWall'],['brand','editorial','rwDays','text','rfWall'],['brand','editorial','rwBrand','text','rfWall'],['brand','colour','rwPop','check','rfWall'],['brand','slots','rwS1','slot','rfWall'],['brand','slots','rwS2','slot','rfWall'],['brand','slots','rwS3','slot','rfWall'],
 ['brand','editorial','rpYear','text','rfPad'],['brand','editorial','rpW1','text','rfPad'],['brand','editorial','rpW2','text','rfPad'],['brand','editorial','rpMonths','text','rfPad'],['brand','editorial','rpDays','text','rfPad'],['brand','editorial','rpF1','text','rfPad'],['brand','editorial','rpF2','text','rfPad'],
 ['brand','colour','rpPaper','color','rfPad'],['brand','colour','rpInk','color','rfPad'],['brand','colour','rpBg','color','rfPad'],
 ['brand','editorial','rcoHead','text','rfColor'],['brand','editorial','rcoYears','text','rfColor'],['brand','editorial','rcoChip','text','rfColor'],['brand','editorial','rcoNew','text','rfColor'],['brand','editorial','rcoName','text','rfColor'],['brand','editorial','rcoSoon','text','rfColor'],['brand','editorial','rcoCaps','text','rfColor'],['brand','editorial','rcoMarq','text','rfColor'],['brand','editorial','rcoEnd','text','rfColor'],['brand','editorial','rcoSub','text','rfColor'],['brand','editorial','rcoUrl','text','rfColor'],
 ['brand','colour','rcoHex','color','rfColor'],['brand','colour','rcoBg','color','rfColor']);
Object.assign(L.en,{
 f_rmTag:'Here: tagline under the name (end card)',f_rmWord:'Here: big word on the black book',f_rmInfo:'Here: small info line ( · between items)',f_rmUrl:'Here: website (browser bar & sheets)',f_rmCol:'Logo colour',f_rmBg:'Dark scenes background',
 f_rgMono:'Start in black & white, then colour',
 f_rwYear:'Here: calendar year',f_rwMonths:'Here: month names ( / between months)',f_rwDays:'Here: weekday letters (space between)',f_rwBrand:'Here: small brand at the bottom of each page',f_rwPop:'Pop-art print on the photos',f_rwS1:'Street background 1',f_rwS2:'Street background 2',f_rwS3:'Street background 3',
 f_rpYear:'Here: the giant year',f_rpW1:'Here: cover word on the left',f_rpW2:'Here: cover word on the right',f_rpMonths:'Here: month names ( / between months)',f_rpDays:'Here: weekday letters (space between)',f_rpF1:'Here: credit on the left (under the poster)',f_rpF2:'Here: credit on the right',
 f_rpPaper:'Poster paper',f_rpInk:'Poster ink',f_rpBg:'Background',
 f_rcoHead:'Here: small title above the year',f_rcoYears:'Here: years list — year · name · #hex ( / between)',f_rcoChip:'Here: brand on every chip',f_rcoNew:'Here: the new year',f_rcoName:'Here: the new colour name',f_rcoSoon:'Here: text on the “?” chip',f_rcoCaps:'Here: captions under the chip ( / between)',f_rcoMarq:'Here: scrolling big text',f_rcoEnd:'Here: end title',f_rcoSub:'Here: end question',f_rcoUrl:'Here: website at the bottom',
 f_rcoHex:'The new colour',f_rcoBg:'Paper background'});
Object.assign(L.ar,{
 f_rmTag:'هنا الشعار اللفظي تحت الاسم (الخاتمة)',f_rmWord:'هنا الكلمة الكبيرة على الكتاب الأسود',f_rmInfo:'هنا سطر المعلومات الصغير ( · بين العناصر)',f_rmUrl:'هنا الموقع (شريط المتصفح والصفحات)',f_rmCol:'لون الشعار',f_rmBg:'خلفية اللقطات الداكنة',
 f_rgMono:'ابدأ بالأبيض والأسود ثم لوّن',
 f_rwYear:'هنا سنة التقويم',f_rwMonths:'هنا أسماء الأشهر ( / بين الأشهر)',f_rwDays:'هنا حروف أيام الأسبوع (مسافة بينها)',f_rwBrand:'هنا اسم العلامة الصغير أسفل كل صفحة',f_rwPop:'طباعة بوب آرت على الصور',f_rwS1:'خلفية الشارع 1',f_rwS2:'خلفية الشارع 2',f_rwS3:'خلفية الشارع 3',
 f_rpYear:'هنا رقم السنة الكبير',f_rpW1:'هنا كلمة الغلاف يساراً',f_rpW2:'هنا كلمة الغلاف يميناً',f_rpMonths:'هنا أسماء الأشهر ( / بين الأشهر)',f_rpDays:'هنا حروف أيام الأسبوع (مسافة بينها)',f_rpF1:'هنا التوقيع يساراً (تحت الملصق)',f_rpF2:'هنا التوقيع يميناً',
 f_rpPaper:'ورق الملصق',f_rpInk:'حبر الملصق',f_rpBg:'الخلفية',
 f_rcoHead:'هنا العنوان الصغير فوق السنة',f_rcoYears:'هنا قائمة السنوات — السنة · الاسم · ‎#اللون ( / بينها)',f_rcoChip:'هنا اسم العلامة على كل بطاقة لون',f_rcoNew:'هنا السنة الجديدة',f_rcoName:'هنا اسم اللون الجديد',f_rcoSoon:'هنا النص على بطاقة «؟»',f_rcoCaps:'هنا العبارات تحت البطاقة ( / بينها)',f_rcoMarq:'هنا النص الكبير المتحرك',f_rcoEnd:'هنا عنوان الخاتمة',f_rcoSub:'هنا سؤال الخاتمة',f_rcoUrl:'هنا الموقع في الأسفل',
 f_rcoHex:'اللون الجديد',f_rcoBg:'خلفية الورق'});
BKMAP.bkA.push('rmCol');
rfLoad();
/* ================= rfShield — Brand Flash ================= */
TN.rfShield={en:['Brand Flash','Sixty hard cuts in seven seconds: posters, stage screen, stats, boxes, cards, phone, app icon and the logo grid — your logo, name, copy and photos in the same type and the same layout.'],ar:['فلاش الهوية','ستون قطعاً سريعاً في سبع ثوانٍ: ملصقات، شاشة مسرح، أرقام، علب، بطاقات، جوال، أيقونة تطبيق وشبكة الشعار — بشعارك واسمك ونصوصك وصورك بنفس الخط ونفس التوزيع.']};
TN.rfshield={en:['Brand Flash',''],ar:['فلاش الهوية','']};
LIB.push({k:'rfshield',n:'Flash Cut'});
FS.push(['brand','editorial','shHead','text','rfShield'],['brand','editorial','shEvent','text','rfShield'],['brand','editorial','shBy','text','rfShield'],['brand','editorial','shTag','text','rfShield'],['brand','editorial','shWeb','text','rfShield'],['brand','editorial','shHandle','text','rfShield'],['brand','editorial','shProof','text','rfShield'],
 ['brand','editorial','shS1','text','rfShield'],['brand','editorial','shC1','text','rfShield'],['brand','editorial','shC1b','text','rfShield'],['brand','editorial','shS2','text','rfShield'],['brand','editorial','shC2','text','rfShield'],['brand','editorial','shC2b','text','rfShield'],['brand','editorial','shS3','text','rfShield'],['brand','editorial','shC3','text','rfShield'],
 ['brand','editorial','shApp','text','rfShield'],['brand','editorial','shRate','text','rfShield'],['brand','editorial','shPerson','text','rfShield'],['brand','editorial','shVert','text','rfShield'],
 ['brand','colour','shRed','color','rfShield'],['brand','colour','shCream','color','rfShield'],['brand','colour','shDark','color','rfShield'],['brand','colour','shLime','color','rfShield']);
Object.assign(L.en,{f_shHead:'Here: poster headline ( / between lines)',f_shEvent:'Here: talk title on the stage screen ( / between lines)',f_shBy:'Here: presenter ( / between lines)',f_shTag:'Here: small slogan',f_shWeb:'Here: website / email',f_shHandle:'Here: social handle',f_shProof:'Here: small corner text ( / between lines)',
 f_shS1:'Here: stat 1 (black band)',f_shC1:'Here: stat 1 caption left',f_shC1b:'Here: stat 1 caption right',f_shS2:'Here: stat 2 (red wall)',f_shC2:'Here: stat 2 caption',f_shC2b:'Here: stat 2 small line',f_shS3:'Here: stat 3 (white card)',f_shC3:'Here: stat 3 caption',
 f_shApp:'Here: app subtitle',f_shRate:'Here: rating / age / chart',f_shPerson:'Here: name / title on the cards',f_shVert:'Here: vertical text pairs (· between, / between rows)',f_shRed:'Brand colour',f_shCream:'Light ink',f_shDark:'Dark band',f_shLime:'Second poster colour'});
Object.assign(L.ar,{f_shHead:'هنا عنوان الملصق ( / بين السطور)',f_shEvent:'هنا عنوان الجلسة على شاشة المسرح ( / بين السطور)',f_shBy:'هنا اسم المقدّم ( / بين السطور)',f_shTag:'هنا الشعار اللفظي الصغير',f_shWeb:'هنا الموقع / البريد',f_shHandle:'هنا حساب التواصل',f_shProof:'هنا نص الزاوية الصغير ( / بين السطور)',
 f_shS1:'هنا الرقم 1 (الشريط الأسود)',f_shC1:'هنا وصف الرقم 1 يساراً',f_shC1b:'هنا وصف الرقم 1 يميناً',f_shS2:'هنا الرقم 2 (الجدار الأحمر)',f_shC2:'هنا وصف الرقم 2',f_shC2b:'هنا السطر الصغير للرقم 2',f_shS3:'هنا الرقم 3 (البطاقة البيضاء)',f_shC3:'هنا وصف الرقم 3',
 f_shApp:'هنا وصف التطبيق',f_shRate:'هنا التقييم / العمر / الترتيب',f_shPerson:'هنا الاسم / المسمى على البطاقات',f_shVert:'هنا أزواج النص العمودي ( · بينها و / بين الصفوف)',f_shRed:'لون العلامة',f_shCream:'الحبر الفاتح',f_shDark:'الشريط الداكن',f_shLime:'لون الملصق الثاني'});
BKMAP.bkP.push('shRed');BKMAP.bkL.push('shCream');BKMAP.bkD.push('shDark');
/* ================= Logo-Lock set (lk*) ================= */
Object.assign(TN,{
 lkLens:{en:['Lens Lock','Your logo locked on the face while the frames flick between positive and negative — portraits, product hanging, monitor, glass card.'],ar:['قفل العدسة','شعارك ثابت على الوجه والإطارات تتبدّل بين الموجب والسالب — بورتريه، منتج معلّق، شاشة وبطاقة زجاجية.']},
 lkHoney:{en:['Honey Drip','Fast fragrance cuts around a locked logo — sketch, macro drops, colour-system slide, box, spread and partner card.'],ar:['قطرة العسل','قطعات عطرية سريعة حول شعار ثابت — رسم تخطيطي، قطرات مكبّرة، شريحة نظام الألوان، علبة، صفحة مجلة وبطاقة الشراكة.']},
 lkDune:{en:['Dune Ring','A ring mark built from your name: dancers, dunes, waves, collage cluster, editorial pages and a flying-cards finale.'],ar:['حلقة الكثبان','علامة دائرية من حروف اسمك: راقصون، كثبان، أمواج، كولاج، صفحات تحريرية وختام ببطاقات متطايرة.']},
 lkSound:{en:['Copper Sound','A framed portrait grows, a photo strip slides, colour and type slides, then the logo locks over product, texture and portrait cuts.'],ar:['الصوت النحاسي','بورتريه يكبر داخل إطار، شريط صور ينزلق، شرائح الألوان والخط، ثم يثبت الشعار فوق لقطات المنتج والملمس والبورتريه.']},
 lkChrome:{en:['Chrome Negative','Every shot twice — positive then negative — with a small locked logo, grid lines, plate, poster, glass card and orbit.'],ar:['الكروم السالب','كل لقطة مرتين — موجب ثم سالب — بشعار صغير ثابت، خطوط شبكة، لوحة، ملصق، بطاقة زجاجية ومدار.']},
 lkFlow:{en:['Flow Cup','Product, lifestyle and UI cuts around a locked icon — big wordmark, browser bar, poster on tiles and plate in hand.'],ar:['كوب الانسياب','لقطات منتج وحياة وواجهة حول أيقونة ثابتة — اسم كبير، شريط متصفح، ملصق على البلاط ولوحة في اليد.']},
 lkOrb:{en:['Orb Worlds','A chrome 3D logo floats through glossy worlds — bubbles, balloons, rocks, light, devices — ending on an open hand.'],ar:['عوالم الكرة','شعار كروم ثلاثي الأبعاد يطفو عبر عوالم لامعة — فقاعات، بالونات، صخور، ضوء وأجهزة — وينتهي على كف مفتوحة.']}});
['lkLens','lkHoney','lkDune','lkSound','lkChrome','lkFlow','lkOrb'].forEach(k=>{TN[k.toLowerCase()]={en:[TN[k].en[0],''],ar:[TN[k].ar[0],'']}});
LIB.push({k:'lklens',n:'Lens Lock'},{k:'lkhoney',n:'Honey Beat'},{k:'lkdune',n:'Dune Air'},{k:'lksound',n:'Copper Sub'},{k:'lkchrome',n:'Chrome Tech'},{k:'lkflow',n:'Flow Splash'},{k:'lkorb',n:'Orb Shimmer'});
{const A=['lkLens','lkHoney','lkDune','lkSound','lkChrome','lkFlow','lkOrb'];[['lkTag','text'],['lkInfo','text'],['lkTag2','text'],['lkUrl','text'],['lkPart','text'],['lkLtr','text']].forEach(([k,t])=>FS.push(['brand','editorial',k,t,A.join(' ')]));['lkC1','lkC2','lkC3','lkC4'].forEach(k=>FS.push(['brand','colour',k,'color','lkHoney lkSound lkChrome']))}
Object.assign(L.en,{f_lkTag:'Here: short tagline next to the logo',f_lkInfo:'Here: small text block ( / between lines)',f_lkTag2:'Here: poster headline ( / between lines)',f_lkUrl:'Here: website (browser bar)',f_lkPart:'Here: partner name (partner card)',f_lkLtr:'Here: letters around the ring (empty = brand name)',f_lkC1:'Palette 1 / accent',f_lkC2:'Palette 2',f_lkC3:'Palette 3',f_lkC4:'Palette 4'});
Object.assign(L.ar,{f_lkTag:'هنا الشعار اللفظي القصير بجانب الشعار',f_lkInfo:'هنا كتلة النص الصغير ( / بين السطور)',f_lkTag2:'هنا عنوان الملصق ( / بين السطور)',f_lkUrl:'هنا الموقع (شريط المتصفح)',f_lkPart:'هنا اسم الشريك (بطاقة الشراكة)',f_lkLtr:'هنا الحروف حول الحلقة (فارغ = اسم العلامة)',f_lkC1:'لون 1 / مميز',f_lkC2:'لون 2',f_lkC3:'لون 3',f_lkC4:'لون 4'});
BKMAP.bkA.push('lkC1');

/* ---- per-image replace panel for Logo-Lock templates ---- */
{
Object.assign(L.en,{lkImgsTitle:'Template images — tap one to replace',lkImgsHint:'Numbered in order of appearance. Highlighted frame = your image.',lkImgsReset:'Restore all',lkImgsAria:'Replace image'});
Object.assign(L.ar,{lkImgsTitle:'صور القالب — اضغط على أي صورة لاستبدالها',lkImgsHint:'مرقّمة حسب ترتيب ظهورها. الإطار المميَّز = صورتك.',lkImgsReset:'استعادة الكل',lkImgsAria:'استبدال الصورة'})}
FS.push(['brand','wordmark','lkMat','sel','lkLens lkHoney lkDune lkSound lkChrome lkFlow lkOrb','flat,engrave,chrome,glass']);
Object.assign(L.en,{f_lkMat:'Logo material',o_lkMat_flat:'Flat',o_lkMat_engrave:'Engraved',o_lkMat_chrome:'Chrome',o_lkMat_glass:'Glass'});
Object.assign(L.ar,{f_lkMat:'خامة الشعار',o_lkMat_flat:'عادي',o_lkMat_engrave:'منقوش',o_lkMat_chrome:'كروم',o_lkMat_glass:'زجاج'});
