/* ======================================================================
   Template catalogue — the one place that decides how templates are
   grouped, named and described in the library.
   id: [category, English name, Arabic name, English line, Arabic line]
   ====================================================================== */
const CATS=[['cuts','Fast cuts','قطع سريع'],['trans','Transitions','انتقالات'],['paper','Paper & collage','ورق وكولاج'],['wall','Grids & galleries','شبكات ومعارض'],['edit','Editorial & film','تحريري وسينمائي'],['brand','Brand stories','قصص الهوية'],['date','Calendars & cards','تقاويم وبطاقات']];
const CATALOG={
 ctCut:['cuts','Centre Cuts','قطع المركز','Photos flash in the centre, then slow down on each one.','صورك تومض في المنتصف ثم تتمهّل عند كل صورة.'],
 flash:['cuts','Flash Cuts','لقطات خاطفة','Eight quick shots in 3:4 with a headline and brand cards.','ثمان لقطات سريعة 3:4 مع عنوان وبطاقات الهوية.'],
 cut:['cuts','Glitch Showreel','شوريل جليتش','Rapid shots with glitch touches and an end card.','لقطات متلاحقة بلمسات جليتش وبطاقة ختام.'],
 pieces:['cuts','Headline Cuts','قطع بعنوان ثابت','Photos change behind a headline that never moves.','الصور تتبدّل خلف سطر عنوان ثابت.'],
 psFrame:['cuts','Night Poster','بوستر الليل','Fast cuts, a slow push-in, then a framed poster on the wall.','قطع سريع ثم اقتراب بطيء ينتهي ببوستر على الجدار.'],

 slFlap:['trans','Split Flap','قلّاب أفقي','A horizontal cut: one half turns, the other follows.','قطع أفقي: نصف يتبدّل ثم يلحقه الآخر.'],
 slDoor:['trans','Split Door','باب منقسم','A vertical cut opens on the next photo like a door.','قطع عمودي ينفتح على الصورة التالية كالباب.'],
 slSlats:['trans','Glass Slats','شرائح زجاجية','Glass strips change one after another.','شرائح زجاجية تتبدّل واحدة بعد الأخرى.'],
 blinds:['trans','Blinds','ستارة الشرائح','Horizontal blinds turn to reveal the next photo.','شرائح أفقية تنقلب لتكشف الصورة التالية.'],
 slWeave:['trans','Weave','نسيج المربعات','A checkerboard sweeps from photo to photo.','رقعة مربعات تعبر من صورة إلى أخرى.'],
 slTorn:['trans','Torn Edge','حافة ممزقة','The next photo enters along a torn paper edge.','الصورة التالية تدخل بحافة ورق ممزق.'],
 slPaper:['trans','Paper Slide','انزلاق ورقي','Photos slide in on a soft paper texture.','الصور تنزلق على ملمس ورقي ناعم.'],
 slStamp:['trans','Stamp Slide','انزلاق الطابع','Photos slide inside a postage stamp.','الصور تنزلق داخل طابع بريد.'],
 diptych:['trans','Diptych','لوحتان','Two photos fill the frame edge to edge, then lock into one picture.','صورتان تملآن الإطار بلا هوامش ثم تلتحمان في صورة واحدة.'],

 tiles:['paper','Vellum Print','طبعة الورق الشفاف','A print hides under vellum; the sheets curl away.','طبعة تحت ورق شفاف ينطوي ليكشف صورك.'],
 svSplit:['trans','Glass Split','اللوحة الزجاجية','One picture across two panels and a glass strip.','صورة على لوحتين وشريط زجاجي.'],
 svDeck:['wall','Card Wheel','عجلة البطاقات','Seven cards turn on an upright wheel.','سبع بطاقات تدور على عجلة رأسية.'],
 svBar:['edit','Word Bar','شريط الكلمات','Photos and flashes behind a fixed bar of words.','صور وومضات خلف شريط كلمات ثابت.'],
 svWave:['cuts','Word Wave','موجة الكلمة','A rolling word column, then rapid cuts.','كلمة تتموّج ثم قطع سريع.'],
 rvCurve:['wall','Curved Row','الصف المنحني','A row of photos opens like a lens towards both edges and glides one photo at a time.','صف صور ينفتح كالعدسة نحو الحافتين وينزلق صورة بعد صورة.'],
 rvHall:['wall','Photo Corridor','ممر الصور','The camera walks between two walls of photos over a glossy floor.','الكاميرا تمشي بين جدارين من الصور فوق أرضية لامعة.'],
 rvArc:['wall','Card Arc','قوس البطاقات','Photo cards ride the rim of a large wheel, one crisp step at a time.','بطاقات صور على حافة عجلة كبيرة تتقدم خطوة حادة في كل مرة.'],
 rvNews:['cuts','Bulletin','النشرة','Sliding rows, growing discs and stepped bars in one strong colour, at news pace.','صفوف منزلقة ودوائر تتسع وأشرطة متدرجة بلون واحد قوي وإيقاع إخباري.'],
 rvPlates:['paper','Diagonal Deck','الرزمة المائلة','Cards rise from the lower corner to the front, then fall in line behind on the other side.','بطاقات تصعد من الزاوية السفلى إلى المقدمة ثم تصطف خلفها في الجهة الأخرى.'],
 rvTrip:['edit','Journey','الرحلة','One scene opens into three bands, then full scenes, and ends in a wall of memories.','مشهد ينقسم إلى ثلاثة أشرطة ثم مشاهد كاملة، وينتهي بجدار ذكريات.'],
 rvEscape:['edit','Getaway','مشاهد السفر','Bands swap one by one with soft edges, then a tilted wall of photos.','أشرطة تتبدّل واحداً بعد الآخر بحواف ناعمة، ثم جدار صور مائل.'],
 rvRecap:['cuts','Recap Grid','شبكة الحصاد','A black frame fills cell by cell, turns into bands, then full scenes with burst cuts.','إطار أسود يمتلئ خانة بعد خانة ثم يصبح أشرطة ثم مشاهد كاملة بانتقالات اندفاعية.'],
 rvStory:['cuts','Story Grid','شبكة الحكاية','Scenes light up here and there on black, then play full frame in steady cuts.','مشاهد تضيء هنا وهناك على السواد ثم تُعرض كاملة بقطع منتظم.'],
 rvIssue:['edit','The Issue','العدد','A magazine in motion, photos only: a wall, whip pans, a three-photo page and a final pile.','مجلة تتحرك بالصور فقط: جدار صور وحركات خاطفة وصفحة من ثلاث صور ورزمة ختامية.'],
 rxBeat:['brand','Brand Beat','إيقاع الهوية','Graphic pages of colour, discs and diamonds cut around the photos at brand-film pace.','صفحات لونية بدوائر ومعيّنات تتبدّل حول الصور بإيقاع أفلام الهويات.'],
 rxPeel:['paper','Paper Reveal','كشف الورقة','A label and two vellum halves peel off the photo, then a collage builds, prints pile up and halves flip.','ملصق ونصفا ورق شفاف تتقشّر عن الصورة، ثم كولاج يُبنى ورزمة تتراكم وأنصاف تتقلّب.'],
 rxLetter:['paper','Clear Envelope','الظرف الشفاف','Two photo cards rise slowly out of a translucent envelope.','بطاقتا صور ترتفعان بهدوء من ظرف شفاف.'],
 rxSway:['wall','Swaying Cards','بطاقات متمايلة','Eleven photo cards rock gently on a plain ground, each at its own pace.','إحدى عشرة بطاقة صور تتمايل بهدوء، كل واحدة بإيقاعها.'],
 sfFolder:['brand','Glass Folder','المجلد الزجاجي','A glass folder opens and its photos jump out one by one.','مجلد زجاجي ينفتح وتقفز صوره واحدة تلو الأخرى.'],
 gxLens:['trans','Glass Lens','العدسة الزجاجية','A glass lens glides over the photo and opens the next.','عدسة زجاجية تعبر الصورة وتفتح التالية.'],
 gxFlute:['trans','Fluted Glass','الزجاج المضلّع','A ribbed glass slab slides across and changes the photo.','لوح زجاج مضلّع ينزلق فيبدّل الصورة.'],
 gxCaps:['wall','Glass Capsules','كبسولات زجاجية','Four glass capsules open one after the other.','أربع كبسولات زجاجية تنفتح بالتتابع.'],
 gxStack:['wall','Glass Plates','ألواح زجاجية','Thick frosted plates, one photo in each, lift off in turn.','ألواح زجاج سميكة ترتفع واحدة بعد الأخرى.'],
 gxFlow:['wall','Glass Flow','انسياب زجاجي','Photo cards land on a pile, then each photo pours into the next while the glass behind takes its colour.','بطاقات صور تتراكم، ثم تنساب كل صورة في التالية ويأخذ الزجاج خلفها لونها.'],
 vgGrid:['paper','Vellum Grid','شبكة الورق الشفاف','Vellum lifts and photos build a square grid.','ينطوي الورق الشفاف وتبني الصور شبكة مربعة.'],
 stack:['paper','Card Stack','كروت متراكبة','Cards land on each other in a quick rhythm.','كروت تنزل فوق بعضها بإيقاع سريع.'],
 mkStack:['paper','Poster Stack','رزمة بوسترات','A folded poster lands on the pile every beat.','بوستر مطوي يستقر فوق الرزمة مع كل نبضة.'],
 pile:['paper','Strips & Prints','شرائط ومطبوعات','Strips, a pile of prints, then a pinned board.','شرائط ثم مطبوعات تتراكم ثم لوحة بدبابيس.'],
 collage:['paper','Print Collage','كولاج مطبوعات','Prints fall one by one into a layered collage.','مطبوعات تسقط واحدة تلو الأخرى وتبني كولاجاً.'],
 scCollage:['paper','Taped Collage','كولاج مُلصق','Taped photo cards build up on navy cloth.','بطاقات صور بشريط لاصق تتراكم على قماش كحلي.'],
 scrap:['paper','Scrapbook','دفتر قصاصات','Vellum, collage, notebook and a photo on a shelf.','ورق شفاف وكولاج ودفتر سلكي وصورة على رف.'],
 polaroid:['paper','Instant Photos','صور فورية','Instant photos drop on the table and develop.','صور فورية تسقط على الطاولة وتتحمّض.'],
 envelope:['paper','Card Envelope','ظرف البطاقة','A photo card and an offer card leave an envelope.','بطاقة صورة وبطاقة عرض تخرجان من ظرف.'],
 mkGlassine:['paper','Glassine Envelope','ظرف شفاف','Four photos drop into a see-through envelope.','أربع صور تسقط داخل ظرف شفاف.'],
 mkString:['paper','String Envelope','ظرف الخيط','The string unwinds and your photos come out.','ينفك الخيط وتخرج صورك من الظرف.'],
 mkFolder:['paper','Folder Window','نافذة الملف','Photos pass behind the window of a kraft folder.','صورك تمر خلف نافذة ملف كرتوني.'],
 slRing:['paper','Ring Binder','ملف الحلقات','Pages turn on four rings, one photo per page.','صفحات تُقلب على أربع حلقات، صورة لكل صفحة.'],
 slSpiral:['paper','Spiral Pad','دفتر سلك','A spiral-bound poster flips in two halves.','بوستر بسلك حلزوني يتقلّب نصفاه.'],
 mkJigsaw:['paper','Jigsaw','أحجية','Puzzle pieces complete a single photo.','قطع أحجية تكتمل لتصبح صورة واحدة.'],

 mkPins:['wall','Pinned Grid','شبكة الدبابيس','Nine pinned photos build a 3×3 grid.','تسع صور بدبابيس تبني شبكة ٣×٣.'],
 gdFlick:['wall','Grid Flicker','شبكة الوميض','The squares of a 3×3 grid keep changing.','مربعات شبكة ٣×٣ تتبدّل ثم تختفي.'],
 rfGrid:['wall','Grid Reveal','كشف الشبكة','A black and white wall gains colour, then goes full screen.','جدار أبيض وأسود يتلوّن ثم يملأ الشاشة.'],
 mosaic:['wall','Mosaic','فسيفساء','Each scene is laid tile by tile with your name on top.','كل مشهد يُركّب قطعة قطعة مع اسمك فوقه.'],
 gallery:['wall','Framed Gallery','معرض مؤطّر','The camera walks past framed photos on a lit wall.','الكاميرا تمر على لوحات مؤطّرة فوق جدار مضاء.'],
 contact:['wall','Contact Sheet','ورقة التحميض','A red pencil picks the shot and the lens dives in.','قلم أحمر يختار اللقطة والعدسة تغوص فيها.'],
 imStack:['wall','Message Photos','صور الرسائل','Swipe through your photos inside a chat.','سحب متتابع لصورك داخل محادثة.'],
 mood:['wall','Moodboard','لوحة إلهام','A moodboard forms, then an accelerating montage.','لوحة إلهام تتكوّن ثم مونتاج يتسارع.'],

 cover:['edit','Magazine Cover','غلاف مجلة','A cover changes with the beat while headlines type on.','غلاف يتبدّل مع الإيقاع وعناوين تُكتب عليه.'],
 slik:['edit','Monochrome','تحريري أحادي','Black and white photos between Swiss-style pages.','صور أبيض وأسود بين صفحات تحريرية سويسرية.'],
 kcEdit:['edit','Editorial Grid','شبكة تحريرية','Paper pages with big words, brackets and scattered photos.','صفحات ورقية بكلمات كبيرة وصور متناثرة.'],
 window:['edit','Type Window','نافذة الحروف','Photos live inside the letters, then fill the screen.','الصور داخل الحروف ثم تعبر إلى كامل الشاشة.'],
 cinema:['edit','Cinema','سينمائي','Title card, widescreen shots, captions and an ending.','بطاقة عنوان ولقطات عريضة وترجمة ونهاية.'],
 kcMint:['edit','Mint Film','فيلم النعناع','Mint film grade with before and after shots.','تلوين سينمائي بالنعناع مع لقطات قبل وبعد.'],
 brandfolio:['edit','Portfolio','ملف الأعمال','A title, then each project with its name and photos.','عنوان ثم كل مشروع باسمه وصوره.'],

 rfMono:['brand','Mono Match Cut','قطع مطابق','A still logo while a black and white world cuts behind.','شعار ثابت والعالم خلفه يتبدّل بالأبيض والأسود.'],
 llLock:['brand','Logo Lock','قفل الشعار','The logo holds while photos, posters and screens change.','الشعار ثابت والصور والبوسترات والشاشات تتبدّل.'],
 rfShield:['brand','Brand Flash','فلاش الهوية','Sixty cuts in seven seconds across the whole identity.','ستون قطعاً في سبع ثوانٍ تغطي الهوية كاملة.'],
 lkLens:['brand','Eyewear Story','قصة النظارات','Portraits and product shots with a locked logo.','بورتريه ولقطات منتج مع شعار ثابت.'],
 lkHoney:['brand','Honey Perfume','عطر العسل','Amber perfume shots, sketches and a partner card.','لقطات عطر كهرمانية ورسوم وبطاقة شراكة.'],
 lkDune:['brand','Desert Perfume','عطر الكثبان','Dunes, dancers and a ring built from your name.','كثبان وراقصون وحلقة من حروف اسمك.'],
 lkSound:['brand','Copper Audio','سماعات نحاسية','Audio product shots with copper textures.','لقطات سماعات بخامات نحاسية.'],
 lkChrome:['brand','Chrome Negative','كروم سالب','Every shot twice: positive, then negative.','كل لقطة مرتين: موجب ثم سالب.'],
 lkFlow:['brand','Lifestyle Product','منتج يومي','Product, lifestyle and interface around one icon.','منتج وحياة يومية وواجهة حول أيقونة واحدة.'],
 lkPack:['brand','Pack Identity','هوية العبوة','A packaging identity in fast cuts: die lines, specs, duotone photos, one fixed logo.','هوية تغليف بقطع سريع: خطوط قصّ ومواصفات وصور بلونين وشعار ثابت.'],
 lkDigi:['brand','Digital Identity','هوية رقمية','Phone, app icon, prompt bar, code and colours behind one fixed logo.','جوال وأيقونة وشريط كتابة وكود وألوان خلف شعار ثابت.'],
 lkOrb:['brand','Chrome Orb','كرة الكروم','A 3D chrome logo floats through glossy worlds.','شعار كروم ثلاثي الأبعاد يطفو بين عوالم لامعة.'],

 rfWall:['date','Wall Calendar','تقويم جداري','A clipped calendar flips month after month.','تقويم بمشبك يقلب شهراً بعد شهر.'],
 rfPad:['date','Sliced Year','سنة مقطّعة','A giant year is sliced and fills month by month.','رقم السنة يُقطع ثم يمتلئ شهراً بعد شهر.'],
 caYear:['date','Year in Projects','سنة المشاريع','Six calendar slots filled with project cards.','ست خانات تقويم تمتلئ ببطاقات المشاريع.']};
/* the moment shown on a card when the template's own preview frame says little */
const CARDPV={rfMono:.75,slik:.75,cover:.62,mkJigsaw:.45,mood:.62,lkPack:.9,lkDigi:.47};
/* templates merged into a near-identical one: old projects open in it */
const MERGED={brandbook:'brandfolio',iris:'gxLens',rfColor:'gxFlow',split:'slFlap',pins:'mkPins',mkPile:'mkStack'};
{for(const id in CATALOG){const c=CATALOG[id];TN[id]={en:[c[1],c[3]],ar:[c[2],c[4]]}}}
const catOf=id=>CATALOG[id]?CATALOG[id][0]:'mine';
const inCat=k=>Object.keys(CATALOG).filter(id=>CATALOG[id][0]===k&&TPL[id]);
const tplAlias=id=>TPL[id]?id:(MERGED[id]||'stack');
Object.assign(L.en,{tSearch:'Search templates',cAll:'All',cMine:'Mine',tNone:'No template matches your search.',tPhotos:'{n} photos',tPhoto1:'1 photo',tScene:'Own scenes',t_comp:'Layout',
  medHelp:'Tap a photo to crop, zoom and adjust it. ↻ replaces it and keeps the frame, the ratio and the motion.',g_wordmark:'Brand name',g_format:'Video',g_mb:'Motion blur',f_batch:'Sizes',
  g_batch:'Several sizes at once',tedX:'Move left / right',tedY:'Move up / down',f_ratioT:'Frame ratio'});
Object.assign(L.ar,{tSearch:'ابحث في القوالب',cAll:'الكل',cMine:'قوالبي',tNone:'لا يوجد قالب يطابق بحثك.',tPhotos:'{n} صور',tPhoto1:'صورة واحدة',tScene:'مشاهد جاهزة',
  medHelp:'اضغط على أي صورة لقصّها وتكبيرها وضبطها. زر ↻ يستبدلها مع بقاء الإطار والنسبة والحركة كما هي.',g_wordmark:'اسم العلامة',g_format:'إعدادات الفيديو',g_mb:'تمويه الحركة',f_batch:'المقاسات',
  g_batch:'عدة مقاسات دفعة واحدة',tedX:'تحريك يمين / يسار',tedY:'تحريك أعلى / أسفل',f_ratioT:'مقاس الإطار'});
/* frames that hold only words or a logo, per template (measured on every frame); left out while words are off */
{const SKIP={brandfolio:[[0,59],[74,87],[102,115],[131,143],[159,171],[187,199],[215,227],[243,255],[271,283],[299,311],[327,339]],llLock:[[5,15],[20,22],[39,50],[57,62],[65,74],[78,80],[94,105],[120,124],[135,140],[145,148],[161,176],[185,190],[195,200],[210,215],[219,224],[231,237]],lkDigi:[[0,2],[5,12],[17,25],[30,47],[54,59],[68,84],[107,150],[168,239]],lkPack:[[3,17],[19,26],[41,49],[67,91],[112,135],[192,224]],lkFlow:[[6,17],[36,41],[64,77],[109,119],[172,200]],lkSound:[[121,140],[213,221],[268,294]],lkOrb:[[69,71],[198,215],[438,456]],lkChrome:[[0,8],[15,21],[87,93],[103,107],[123,129]],rfMono:[[0,5],[7,9],[27,30],[34,42],[46,56],[65,86],[93,106],[149,154],[165,191]],rfShield:[[21,23],[78,83],[102,104],[153,155]],kcEdit:[[17,17],[32,59],[102,132],[214,225]],kcMint:[[288,296],[363,367]],slik:[[32,37],[112,119],[187,192]],cinema:[[0,41],[264,299]],cut:[[27,28],[33,34],[67,68],[117,118],[125,152]],imStack:[[582,829]],mood:[[32,50],[74,89],[113,125],[151,162],[189,202],[315,356]],lkHoney:[[46,51],[76,81],[112,117]],lkDune:[[46,63],[99,105],[118,123],[166,171],[178,183],[190,213],[238,279]]};
for(const k in SKIP)if(TPL[k])TPL[k].skip=SKIP[k]}
