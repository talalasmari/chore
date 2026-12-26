'use strict';
// ---------- languages ----------
// tr('English text', {vars}) gives the text in the chosen language. The English text is the key.
// To add another language, add a block like AR and a button for it in UI.settings.
const AR = {
  // title
  'Chore': 'مهام', 'Overboard': 'في عرض البحر', 'One leaky submarine. Far too many jobs.': 'غواصة مثقوبة ومهام لا تنتهي.',
  'Take turns': 'بالتناوب', 'One works,<br>the rest haunt': 'واحد يعمل<br>والبقية يشاغبون', 'Scramble': 'السباق', 'Everyone at once,<br>first to finish': 'الجميع معًا<br>والفوز للأسرع',
  'Time trial': 'ضد الساعة', 'Just you<br>and the clock': 'أنت والوقت<br>فقط', 'Practice': 'تدريب', 'Settings': 'الإعدادات',
  // crew list
  'Back': 'رجوع', 'Sign the crew list': 'اختر الطاقم', 'One chore per shift. Rivals haunt the gadgets.': 'مهمة واحدة في كل نوبة، والمنافسون يتحكمون بالفخاخ.', 'All aboard at once. Ring a bell to cause trouble.': 'الجميع يلعبون معًا. اقرع الجرس لإثارة المتاعب.',
  'Previous critter': 'الشخصية السابقة', 'Next critter': 'الشخصية التالية', 'Berth {n} is played by {who}. Change': 'المكان {n}: {who}. تغيير',
  'Touch': 'لمس', 'Keyboard': 'لوحة المفاتيح', 'Computer': 'الكمبيوتر', 'Empty': 'فارغ', 'Gamepad {n}': 'يد تحكم {n}',
  'Use the buttons<br>on the screen': 'استخدم الأزرار<br>على الشاشة', 'Stick to move,<br>A to jump, B to act': 'العصا للحركة،<br>A للقفز وB للتنفيذ', 'Plays by itself': 'يلعب وحده', 'Press Empty to<br>add someone': 'اضغط «فارغ»<br>لإضافة لاعب',
  'Left': 'يسار', 'Right': 'يمين', 'Jump': 'اقفز', 'Act': 'نفّذ', 'left': 'يسار', 'right': 'يمين', 'Space': 'مسافة', 'Num {n}': 'رقم {n}',
  'Boat': 'الغواصة', 'Chores to finish': 'عدد المهام', 'Computers are': 'مستوى الكمبيوتر', 'Dozy': 'نعسان', 'Awake': 'منتبه', 'Wired': 'خارق', 'Computers do chores': 'الكمبيوتر ينجز المهام', 'Yes': 'نعم', 'Only haunt': 'يشاغب فقط', 'Add a rival': 'أضف منافسًا', 'Dive!': 'انطلق!',
  // critters and boats
  'Tansy': 'تانسي', 'Gulliver': 'غوليفر', 'Noodle': 'نودل', 'Crust': 'كراست', 'Dot': 'دوت', 'Old Moss': 'العجوز موس',
  'Otter': 'ثعلب ماء', 'Puffin': 'طائر البفن', 'Axolotl': 'سمندل الماء', 'Hermit crab': 'سلطعون ناسك', 'Pufferfish': 'سمكة منتفخة', 'Turtle': 'سلحفاة',
  'Marigold': 'ماريغولد', 'Wobble': 'ووبل', 'Pip': 'بيب', 'Inky': 'إنكي', 'Fern': 'فيرن', 'Biscuit': 'بسكوت', 'Lance': 'لانس', 'Admiral': 'الأميرال', 'Goldfish': 'سمكة ذهبية', 'Jellyfish': 'قنديل البحر', 'Starfish': 'نجمة البحر', 'Octopus': 'أخطبوط', 'Seahorse': 'حصان البحر', 'Shark': 'قرش', 'Narwhal': 'حوت النروال', 'Walrus': 'فظ', 'Pick a critter': 'اختر شخصيتك',
  'Soggy Crumpet': 'الكعكة المبللة', 'Rusty Kettle': 'الغلاية الصدئة', 'GERALD': 'جيرالد',
  // chores
  'Brew the cocoa': 'تحضير الكاكاو', 'Fill the mug': 'املأ الكوب', 'Set it by the helm': 'ضعه قرب الدفة', 'Water the kelp': 'سقي الأعشاب البحرية', 'Fill the can': 'املأ المرشّة',
  'Sort the bottle post': 'فرز بريد الزجاجات', 'Grab the bottle': 'خذ الزجاجة', 'Stamp it': 'اختمها', 'Brush Gerald’s teeth': 'تنظيف أسنان جيرالد', 'Find the toothbrush': 'خذ فرشاة الأسنان', 'Brush. Carefully.': 'نظّفها بحذر',
  'Polish the periscope': 'تلميع المنظار', 'Grab a clean rag': 'خذ قماشة نظيفة', 'Polish the lens': 'لمّع العدسة', 'Stoke the engine': 'تغذية المحرك', 'Shovel some coal': 'اجرف الفحم', 'Feed the engine': 'ضعه في المحرك',
  'Wind the ship’s clock': 'تعبئة ساعة الغواصة', 'Wind it up': 'أدر المفتاح', 'Plug the leak': 'سدّ التسرّب', 'Find a cork': 'خذ سدادة', 'Plug it': 'سدّ الثقب',
  'Hang up the socks': 'نشر الجوارب', 'Unload the socks': 'أخرج الجوارب', 'Peg them up': 'علّقها على الحبل', 'Feed Gerald': 'إطعام جيرالد', 'Make a sandwich': 'حضّر شطيرة', 'Mind your fingers': 'انتبه لأصابعك',
  // boats
  'Previous boat': 'الغواصة السابقة', 'Next boat': 'الغواصة التالية', 'Surprise boat': 'غواصة مفاجئة', 'A different one every game.': 'واحدة مختلفة في كل لعبة.', 'Chore spots': 'أماكن المهام', 'Usual': 'المعتادة', 'Mixed up': 'مخلوطة', 'Chore spots mixed up': 'أماكن المهام مخلوطة', 'Hold on!': 'تماسك!',
  'Two tall bubble tubes. A good first voyage.': 'أنبوبان طويلان. بداية مناسبة.', 'One way up, two ways down. Plan your route.': 'مصعد واحد ومنزلان. خطّط لطريقك.',
  'Frozen Pickle': 'المخلل المتجمد', 'Icy floors. You can’t stop where you’d like.': 'أرض جليدية يصعب التوقف عليها.', 'Dim Sardine': 'السردينة المعتمة', 'The lights keep failing. Watch for glowing traps.': 'الأضواء تنطفئ. انتبه للفخاخ المتوهجة.', 'Dizzy Whelk': 'الحلزون الدائخ', 'A funfair in a storm. Hold on when it rolls!': 'مدينة ألعاب في عاصفة. تماسك عندما تميل!',
  // chores with three stops
  'Plot a course': 'رسم المسار', 'Spot the lighthouse': 'ابحث عن المنارة', 'Mark the chart': 'حدّدها على الخريطة', 'Turn the wheel': 'أدر الدفة', 'Wash the uniforms': 'غسل الزي', 'Grab the uniforms': 'خذ الزي', 'Wash them': 'اغسله',
  'Send a parcel': 'إرسال طرد', 'Find a box': 'خذ صندوقًا', 'Pack some buns': 'ضع فيه الكعك', 'Post it': 'أرسله', 'Grease the works': 'تزييت الآلات', 'Fill the oil can': 'املأ المزيتة', 'Oil the clock': 'زيّت الساعة', 'Oil the engine': 'زيّت المحرك',
  // the Frozen Pickle
  'Cheer up the snowman': 'تزيين رجل الثلج', 'Borrow a scarf': 'خذ وشاحًا', 'Pick a carrot': 'خذ جزرة', 'Dress him up': 'زيّنه', 'Catch supper': 'صيد العشاء', 'Hook a fish': 'اصطد سمكة', 'Fry it': 'اقلِها', 'Serve the captain': 'قدّمها للقبطان',
  'Dry the boots': 'تجفيف الأحذية', 'Collect the wet boots': 'خذ الأحذية المبللة', 'Toast them': 'جفّفها', 'Put them away': 'أعدها إلى الخزانة', 'Call home': 'الاتصال بالبيت', 'Find a fuse': 'خذ فيوزًا', 'Fix the dish': 'أصلح الصحن',
  'Heat the sauna': 'تسخين الساونا', 'Feed the stove': 'ضعه في الموقد', 'Ice the drinks': 'تبريد المشروبات', 'Chip some ice': 'اكسر الثلج', 'Fill the glasses': 'املأ الأكواب', 'Wax the sled': 'تلميع الزلاجة', 'Find the wax': 'خذ الشمع', 'Shine the runners': 'لمّع الزلاجة',
  'Thaw the pump': 'إذابة جليد المضخة', 'Fill a hot bottle': 'املأ قارورة ساخنة', 'Warm the pump': 'سخّن المضخة',
  // the Dim Sardine
  'Mix a glow potion': 'خلط الجرعة المضيئة', 'Pick a mushroom': 'اقطف فطرًا', 'Stir it in': 'اخلطه', 'Pour it in': 'اسكبها في المحرك', 'Find the lost map': 'البحث عن الخريطة', 'Find the old book': 'خذ الكتاب القديم', 'Open the vault': 'افتح الخزنة', 'Copy the map': 'انسخ الخريطة',
  'Answer the sonar': 'الرد على السونار', 'Write down the ping': 'سجّل الإشارة', 'Decode it': 'فك الشيفرة', 'Ping back': 'أرسل الرد', 'Mend the fuse box': 'إصلاح صندوق الكهرباء', 'Swap the fuse': 'بدّل الفيوز', 'Feed the glow-worms': 'إطعام الديدان المضيئة', 'Drop it in': 'ضعه في المرطبان',
  'Light the lantern': 'إضاءة الفانوس', 'Borrow a glow-worm': 'خذ دودة مضيئة', 'Hang it up': 'علّقها', 'Return the library book': 'إعادة الكتاب', 'Grab the book': 'خذ الكتاب', 'Shelve it': 'ضعه على الرف', 'Hide a midnight snack': 'إخفاء وجبة الليل', 'Lock it away': 'خبّئها في الخزنة',
  // the Dizzy Whelk
  'Mend the wooden horse': 'إصلاح الحصان الخشبي', 'Find a spring': 'خذ نابضًا', 'Fit the spring': 'ركّب النابض', 'Start the music': 'شغّل الموسيقى', 'Put on a show': 'تقديم العرض', 'Grab the costume': 'خذ زي العرض', 'Try it on': 'جرّبه أمام المرآة', 'Take a bow': 'حيِّ الجمهور',
  'Restock the prizes': 'تجهيز الجوائز', 'Find the teddy': 'خذ الدبدوب', 'Wash the teddy': 'اغسل الدبدوب', 'Put it on the shelf': 'ضعه على الرف', 'Serve the popcorn': 'تقديم الفشار', 'Fill a bag': 'املأ كيسًا', 'Serve the queue': 'قدّمه للزبائن',
  'Decorate the stage': 'تزيين المسرح', 'Fill a balloon': 'انفخ بالونًا', 'Tie it on': 'اربطه', 'Clean the funny mirror': 'تنظيف المرآة المضحكة', 'Wipe it down': 'امسحها', 'Tune the organ': 'ضبط الأرغن', 'Find the tuning fork': 'خذ الشوكة الرنانة', 'Tune it': 'اضبطه',
  'Change the light bulbs': 'تبديل المصابيح', 'Find a bulb': 'خذ مصباحًا', 'Swap the bulb': 'بدّل المصباح',
  // time trial
  'Five chores, same every time. The gadgets run on a steady rhythm you can learn. Every bump adds {n} seconds.': 'خمس مهام ثابتة، وفخاخ تعمل بإيقاع منتظم يمكنك حفظه. كل صدمة تضيف ثانيتين.',
  'Critter': 'الشخصية', 'Your best': 'أفضل وقت لك', 'Not set yet': 'لا يوجد بعد', 'Gold': 'ذهبية', 'Silver': 'فضية', 'Bronze': 'برونزية', 'under {t}': 'أقل من {t}', 'Start the clock': 'ابدأ',
  // settings
  'Language': 'اللغة', 'Sounds': 'الأصوات', 'Music': 'الموسيقى', 'Screen shake': 'اهتزاز الشاشة', 'On': 'تشغيل', 'Off': 'إيقاف', 'Take turns rules': 'قواعد اللعب بالتناوب', 'Shift timer': 'مؤقّت النوبة', 'Seconds per shift': 'ثواني النوبة',
  'Hearts': 'القلوب', 'Three tries': 'ثلاث محاولات', 'One hit and out': 'خطأ واحد', 'Changes to these rules start with the next shift.': 'تُطبَّق هذه التغييرات من النوبة التالية.', 'Player {n}': 'لاعب {n}', 'Player {n} {what}: {key}. Change key': 'لاعب {n}، {what}: {key}. تغيير الزر',
  'Done': 'تم', 'Reset keys': 'إعادة الأزرار', 'Full screen': 'ملء الشاشة', 'Press…': 'اضغط…',
  'Difficulty': 'الصعوبة', 'Calm': 'هادئ', 'Breezy': 'نسيم', 'Choppy': 'أمواج', 'Stormy': 'عاصفة', 'Abyss': 'الهاوية',
  'Auto-switch': 'تبديل تلقائي', 'Auto-switch traps': 'تبديل الفخاخ تلقائيًا', 'Pick the players whose gremlin should jump to the best trap by itself.': 'اختر اللاعبين الذين ينتقل مشاغبهم تلقائيًا إلى أفضل فخ.', 'A new difficulty starts with the next game.': 'تبدأ الصعوبة الجديدة مع اللعبة التالية.',
  // playing
  'Scramble!': 'انطلقوا!', 'First to finish {n} chores wins': 'الفوز لأول من ينهي قائمته. عدد المهام: {n}', 'Get set': 'استعد', 'Five chores against the clock': 'خمس مهام ضد الساعة',
  'Paused': 'إيقاف مؤقت', 'Pause': 'إيقاف مؤقت', 'Keep going': 'متابعة', 'Start over': 'البدء من جديد', 'Leave the boat': 'مغادرة الغواصة',
  '{who} is up': 'دور {who}', 'Gremlins: pick a gadget with left and right, Act fires, Jump bluffs': 'أيها المشاغبون: اختاروا فخًا باليمين واليسار، «نفّذ» للتشغيل و«اقفز» للخداع', 'Finish one chore. Everyone else haunts the gadgets.': 'أنجز مهمة واحدة، والبقية يتحكمون بالفخاخ.',
  'List finished!': 'اكتملت القائمة!', 'Good shift!': 'أحسنت!', 'Washed out!': 'انتهت المحاولات!', 'Shift over!': 'انتهى الوقت!', '{who} did every chore in {t}': 'اكتملت كل مهام {who} في {t}', '{a} of {b} chores done': 'المهام المنجزة: {a} من {b}',
  'Ring for trouble': 'اقرع الجرس', 'Chore done!': 'أُنجزت المهمة!', 'Trouble!': 'متاعب!', 'Dropped it!': 'سقط منك!', '+{n}s': '\u200e+{n}\u200e ث', '{n}s': '{n} ث',
  '{who}’s chores': 'مهام {who}', 'Chores': 'المهام', 'On shift': 'في النوبة', 'Haunting': 'يشاغب', 'Haunting, +{n}s saved': 'رصيد إضافي \u200e+{n}\u200e ث', 'Nice one!': 'أحسنت!',
  // practice
  'Run with {l} and {r}.': 'اركض بالزرين {l} و{r}.', 'Jump with {j}. Tap for a hop, hold for a big leap. Do three.': 'اقفز بالزر {j}. ضغطة سريعة لقفزة صغيرة، ومطوّلة لقفزة عالية. اقفز ثلاث مرات.',
  'Hold {a} to duck. Press it while running to <b>slide</b>.': 'اضغط {a} باستمرار لتنحني، واضغطه أثناء الركض <b>لتنزلق</b>.', 'Stand in a <b>bubble tube</b> and hold {j} to float up a deck.': 'قف داخل <b>أنبوب الفقاعات</b> واضغط {j} باستمرار لتصعد إلى الطابق الأعلى.',
  'Going down? Stand on the tube hatch and hold {a}.': 'تريد النزول؟ قف على فتحة الأنبوب واضغط {a} باستمرار.', 'Now a chore. Follow the arrow, then stand still and hold {a} at each stop.': 'والآن إلى مهمة: اتبع السهم، ثم قف واضغط {a} باستمرار في كل محطة.',
  'Your turn to be a <b>gremlin</b>. {l} {r} picks a gadget, {a} sets it off, {j} bluffs. Catch the sailor twice.': 'حان دورك في <b>المشاغبة</b>! {l} و{r} لاختيار الفخ، {a} لتشغيله، {j} للخداع. أوقع بالبحّار مرتين.',
  // online
  'Play online': 'العب عبر الإنترنت', 'Friends on their<br>own devices': 'أصدقاؤك على<br>أجهزتهم', 'Everyone plays on their own phone or computer, up to four together.': 'كل لاعب على هاتفه أو حاسوبه، حتى أربعة لاعبين معًا.', 'Your name': 'اسمك', 'Join a friend': 'انضم إلى صديق', 'Game code': 'رمز اللعبة', 'Join game': 'انضم', 'Start a game': 'ابدأ لعبة', 'You get a link and a code to send to your friends.': 'ستحصل على رابط ورمز ترسلهما إلى أصدقائك.', 'Host a game': 'استضف لعبة',
  'A game code has 5 letters or numbers.': 'يتكوّن الرمز من 5 أحرف أو أرقام.', 'Joining {code}…': 'جارٍ الانضمام إلى {code}…', 'Opening your game…': 'جارٍ فتح لعبتك…', 'Still looking. Your friend needs the game open on their screen.': 'ما زلنا نبحث. يجب أن تكون اللعبة مفتوحة على شاشة صديقك.', 'This can take a few seconds.': 'قد يستغرق هذا بضع ثوانٍ.', 'Cancel': 'إلغاء', 'Reconnecting…': 'جارٍ إعادة الاتصال…', 'The link to the host dropped. Your place is being held.': 'انقطع الاتصال بالمضيف. مكانك محفوظ.', 'Leave the game': 'غادر اللعبة',
  'No game with that code. Check the letters, and that your friend’s game is still open.': 'لا توجد لعبة بهذا الرمز. تأكد من الأحرف ومن أن لعبة صديقك ما زالت مفتوحة.', 'Could not reach the matchmaking server. Check your internet and try again.': 'تعذّر الوصول إلى خادم الربط. تحقق من الإنترنت وحاول مجددًا.', 'Found the game, but could not connect to it. Try another network, such as a phone hotspot.': 'وجدنا اللعبة لكن تعذّر الاتصال بها. جرّب شبكة أخرى، مثل نقطة اتصال الهاتف.', 'That game is full.': 'هذه اللعبة مكتملة.', 'You and the host have different versions. Both refresh the page and try again.': 'نسختك تختلف عن نسخة المضيف. حدّثا الصفحة ثم حاولا مجددًا.', 'The host removed you from the game.': 'أخرجك المضيف من اللعبة.', 'Online play could not load. Check your internet and try again.': 'تعذّر تحميل اللعب عبر الإنترنت. تحقق من الإنترنت وحاول مجددًا.', 'The host closed the game.': 'أغلق المضيف اللعبة.', 'The connection to the host was lost.': 'انقطع الاتصال بالمضيف.',
  '{who} lost connection. The computer takes over.': 'انقطع اتصال {who}. سيلعب الكمبيوتر مكانه.', '{who} is back': 'عاد {who}', '{who} joined': 'انضم {who}', 'The host': 'المضيف', 'You': 'أنت', 'Free berth': 'مكان شاغر', 'Open to a friend': 'متاح لصديق', 'Open': 'متاح', 'A friend can join here,<br>or press Open to change': 'يمكن لصديق الانضمام هنا،<br>أو اضغط «متاح» للتغيير', 'Change key': 'غيّر المفتاح', 'Press a key': 'اضغط مفتاحًا', 'Ready': 'جاهز', 'Getting ready': 'يستعد', 'Remove': 'إخراج',
  'Difficulty': 'الصعوبة', 'Chores: {n}': 'المهام: {n}', '{n}s shifts': 'النوبة: {n} ث', 'No timer': 'بلا مؤقّت', 'Leave': 'مغادرة', 'Your game': 'لعبتك', 'You’re aboard': 'أنت على متن الغواصة', 'A game is under way. You’re in the next one.': 'هناك لعبة جارية. ستشارك في التالية.', 'The host starts the game.': 'المضيف هو من يبدأ اللعبة.', 'Copy link': 'انسخ الرابط', 'Copied': 'تم النسخ', 'Send link': 'أرسل الرابط', 'Put the game on a website first, so the link opens for your friends.': 'ضع اللعبة على موقع أولًا كي يفتح الرابط عند أصدقائك.', 'Send your friend the link, or the code to type under Play online.': 'أرسل الرابط إلى صديقك، أو الرمز ليكتبه في «العب عبر الإنترنت».', 'Join my game! Code: {code}': 'انضم إلى لعبتي! الرمز: {code}',
  'Game': 'اللعبة', 'Waiting for a friend': 'بانتظار صديق', 'I’m ready': 'أنا جاهز', 'Ready ✓': 'جاهز ✓', '{who} paused the game.': 'أوقف {who} اللعبة مؤقتًا.', 'The game is paused for everyone.': 'اللعبة متوقفة مؤقتًا للجميع.', 'Back to the crew list': 'العودة إلى قائمة الطاقم', 'Close the game': 'أغلق اللعبة', 'You win!': 'فزت!', 'Waiting for the host to start again.': 'بانتظار المضيف ليبدأ من جديد.', 'Your shift!': 'نوبتك!', 'The host picks the rules, boat and difficulty.': 'المضيف يختار القواعد والغواصة والصعوبة.', 'Good link, {n} ms': 'اتصال جيد، {n} م.ث', 'Fair link, {n} ms': 'اتصال متوسط، {n} م.ث', 'Slow link, {n} ms': 'اتصال بطيء، {n} م.ث',
  // voice
  'Microphone on': 'الميكروفون يعمل', 'Microphone off': 'الميكروفون مغلق', 'Microphone is on. Turn it off': 'الميكروفون يعمل. أغلقه', 'Microphone is off. Turn it on': 'الميكروفون مغلق. شغّله', 'Your microphone is on. Everyone in the game can hear you.': 'الميكروفون يعمل، والجميع في اللعبة يسمعك.', 'Your microphone is off.': 'أُغلق الميكروفون.',
  'This browser can’t use a microphone here.': 'لا يمكن لهذا المتصفح استخدام الميكروفون هنا.', 'No microphone found.': 'لم نعثر على ميكروفون.', 'The microphone is blocked. Allow it for this page in your browser’s settings.': 'الميكروفون محظور. اسمح به لهذه الصفحة من إعدادات المتصفح.', 'The microphone could not start. Another app may be using it.': 'تعذّر تشغيل الميكروفون. قد يكون تطبيق آخر يستخدمه.', 'Friends’ voices': 'أصوات الأصدقاء',
  // results
  'You’re ready to dive': 'أنت جاهز للغوص', 'That’s everything: run, slide, ride the tubes, do chores, and make a nuisance of yourself.': 'هذا كل شيء: اركض وانزلق واصعد الأنابيب وأنجز المهام، ولا تنسَ المشاغبة.',
  'Gold medal!': 'ميدالية ذهبية!', 'Silver medal!': 'ميدالية فضية!', 'Bronze medal!': 'ميدالية برونزية!', 'All done': 'انتهيت', 'That’s your best at this difficulty.': 'هذا أفضل وقت لك في هذا المستوى.', 'That’s your best at this difficulty, beating {t}.': 'رقم جديد لك في هذا المستوى! السابق {t}.', 'Your best is still {t}.': 'ما زال أفضل وقت لك {t}.',
  'Bumps cost you {n} seconds.': 'ثوانٍ أضافتها الصدمات: {n}.', 'Not a single bump!': 'ولا صدمة واحدة!', '{who} wins!': 'الفوز من نصيب {who}!', 'Hits on rivals: {a}. Bumped: {b}.': 'إصابة المنافسين: {a}، الصدمات: {b}', '{a} of {b}': '{a} من {b}', 'Play again': 'العب مجددًا', 'Main menu': 'القائمة الرئيسية',
};
const isAr = () => save.lang === 'ar';
const missing = new Set(); // anything without a translation, for testing
function tr(s, v) {
  let o = s; if (isAr()) { o = AR[s]; if (o === undefined) { missing.add(s); o = s; } }
  return v ? o.replace(/\{(\w+)\}/g, (m, k) => k in v ? v[k] : m) : o;
}
const nameOf = c => c.nick || c.name || tr(KINDS[c.kind].name), boatName = b => tr(b.name.replace('The ', ''));
function applyLang() {
  const h = document.documentElement; h.lang = isAr() ? 'ar' : 'en'; h.dir = isAr() ? 'rtl' : 'ltr';
  document.querySelectorAll('#touch button').forEach(b => { const s = { l: 'Left', r: 'Right', a: 'Act', j: 'Jump' }[b.dataset.t]; b.setAttribute('aria-label', tr(s)); if (/[aj]/.test(b.dataset.t)) b.textContent = tr(s); });
  const redraw = () => { Render.built = null; Render.buildBoat(G.boat); }; // the name plate is part of the boat picture
  if (isAr() && document.fonts) Promise.all(['26px Lalezar', '700 19px Tajawal'].map(f => document.fonts.load(f, 'مهام'))).then(redraw, redraw); else redraw();
  if (G.running) UI.buildHud();
}
