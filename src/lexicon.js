/* Qalam lexicon: words the handwriting recognizer can snap to, with transliteration and meaning.
   Unvocalized spellings; vocalized forms for the tashkīl view live in app.js (DICT). */
window.QalamLexicon = [
  // everyday words
  ['كتاب', 'kitāb', 'book'], ['قلم', 'qalam', 'pen, the reed pen'], ['باب', 'bāb', 'door'], ['بيت', 'bayt', 'home, house'],
  ['ماء', 'māʾ', 'water'], ['نار', 'nār', 'fire'], ['شمس', 'shams', 'sun'], ['قمر', 'qamar', 'moon'], ['نجم', 'najm', 'star'],
  ['سماء', 'samāʾ', 'sky'], ['أرض', 'arḍ', 'earth, land'], ['بحر', 'baḥr', 'sea'], ['جبل', 'jabal', 'mountain'], ['نهر', 'nahr', 'river'],
  ['شجرة', 'shajara', 'tree'], ['وردة', 'warda', 'a rose'], ['ورد', 'ward', 'roses'], ['زهرة', 'zahra', 'flower'], ['طائر', 'ṭāʾir', 'bird'],
  ['قطة', 'qiṭṭa', 'cat'], ['كلب', 'kalb', 'dog'], ['حصان', 'ḥiṣān', 'horse'], ['أسد', 'asad', 'lion'], ['جمل', 'jamal', 'camel'],
  ['ولد', 'walad', 'boy'], ['بنت', 'bint', 'girl, daughter'], ['رجل', 'rajul', 'man'], ['امرأة', 'imraʾa', 'woman'],
  ['أم', 'umm', 'mother'], ['أب', 'ab', 'father'], ['أخ', 'akh', 'brother'], ['أخت', 'ukht', 'sister'], ['عائلة', 'ʿāʾila', 'family'],
  ['صديق', 'ṣadīq', 'friend'], ['حب', 'ḥubb', 'love'], ['قلب', 'qalb', 'heart'], ['روح', 'rūḥ', 'soul, spirit'], ['عين', 'ʿayn', 'eye; spring'],
  ['يد', 'yad', 'hand'], ['رأس', 'raʾs', 'head'], ['وجه', 'wajh', 'face'], ['لغة', 'lugha', 'language'], ['عربي', 'ʿarabī', 'Arabic'],
  ['العربية', 'al-ʿarabiyya', 'Arabic (the language)'], ['كلمة', 'kalima', 'word'], ['حرف', 'ḥarf', 'letter'], ['خط', 'khaṭṭ', 'line; handwriting'],
  ['الخط', 'al-khaṭṭ', 'calligraphy; the line'], ['حبر', 'ḥibr', 'ink'], ['ورق', 'waraq', 'paper'], ['لون', 'lawn', 'colour'],
  ['أحمر', 'aḥmar', 'red'], ['أزرق', 'azraq', 'blue'], ['أخضر', 'akhḍar', 'green'], ['أبيض', 'abyaḍ', 'white'], ['أسود', 'aswad', 'black'],
  ['ذهب', 'dhahab', 'gold'], ['فضة', 'fiḍḍa', 'silver'], ['يوم', 'yawm', 'day'], ['ليل', 'layl', 'night'], ['صباح', 'ṣabāḥ', 'morning'],
  ['مساء', 'masāʾ', 'evening'], ['سنة', 'sana', 'year'], ['شهر', 'shahr', 'month'], ['ساعة', 'sāʿa', 'hour; clock'], ['وقت', 'waqt', 'time'],
  ['زمن', 'zaman', 'time'], ['عالم', 'ʿālam', 'world'], ['حياة', 'ḥayāt', 'life'], ['سلام', 'salām', 'peace'], ['حق', 'ḥaqq', 'truth, right'],
  ['عدل', 'ʿadl', 'justice'], ['خير', 'khayr', 'good'], ['جميل', 'jamīl', 'beautiful'], ['جمال', 'jamāl', 'beauty'], ['كبير', 'kabīr', 'big'],
  ['صغير', 'ṣaghīr', 'small'], ['جديد', 'jadīd', 'new'], ['قديم', 'qadīm', 'old'], ['سعيد', 'saʿīd', 'happy'], ['حزين', 'ḥazīn', 'sad'],
  ['شكرا', 'shukran', 'thank you'], ['نعم', 'naʿam', 'yes'], ['لا', 'lā', 'no'], ['مرحبا', 'marḥaban', 'hello, welcome'], ['أهلا', 'ahlan', 'welcome'],
  ['صبر', 'ṣabr', 'patience'], ['أمل', 'amal', 'hope'], ['فرح', 'faraḥ', 'joy'], ['علم', 'ʿilm', 'knowledge'], ['عمل', 'ʿamal', 'work'],
  ['نور', 'nūr', 'light'], ['حكمة', 'ḥikma', 'wisdom'], ['رحمة', 'raḥma', 'mercy'], ['حرية', 'ḥurriyya', 'freedom'], ['كرم', 'karam', 'generosity'],
  ['سكون', 'sukūn', 'stillness'], ['عشق', 'ʿishq', 'passionate love'], ['شوق', 'shawq', 'longing'], ['حلم', 'ḥulm', 'dream'], ['فن', 'fann', 'art'],
  ['مدرسة', 'madrasa', 'school'], ['جامعة', 'jāmiʿa', 'university'], ['طريق', 'ṭarīq', 'path, road'], ['مدينة', 'madīna', 'city'],
  ['وطن', 'waṭan', 'homeland'], ['سفر', 'safar', 'travel'], ['بركة', 'baraka', 'blessing'], ['قهوة', 'qahwa', 'coffee'], ['شاي', 'shāy', 'tea'],
  ['خبز', 'khubz', 'bread'], ['تمر', 'tamr', 'dates (fruit)'], ['عسل', 'ʿasal', 'honey'], ['ملح', 'milḥ', 'salt'], ['اقرأ', 'iqraʾ', 'read!'],
  // numbers
  ['واحد', 'wāḥid', 'one'], ['اثنان', 'ithnān', 'two'], ['ثلاثة', 'thalātha', 'three'], ['أربعة', 'arbaʿa', 'four'], ['خمسة', 'khamsa', 'five'],
  ['ستة', 'sitta', 'six'], ['سبعة', 'sabʿa', 'seven'], ['ثمانية', 'thamāniya', 'eight'], ['تسعة', 'tisʿa', 'nine'], ['عشرة', 'ʿashara', 'ten'],
  // names
  ['الله', 'allāh', 'God'], ['محمد', 'muḥammad', 'Muhammad (name)'], ['أحمد', 'aḥmad', 'Ahmad (name)'], ['علي', 'ʿalī', 'Ali (name)'],
  ['عمر', 'ʿumar', 'Omar (name)'], ['فاطمة', 'fāṭima', 'Fatima (name)'], ['مريم', 'maryam', 'Maryam (name)'], ['يوسف', 'yūsuf', 'Yusuf (name)'],
  ['خالد', 'khālid', 'Khalid (name)'], ['سارة', 'sāra', 'Sara (name)'], ['ليلى', 'laylā', 'Layla (name)'], ['عبدالله', 'ʿabdullāh', 'Abdullah (name)'],
  ['حسن', 'ḥasan', 'Hasan (name); good'], ['حسين', 'ḥusayn', 'Husayn (name)'], ['إبراهيم', 'ibrāhīm', 'Ibrahim (name)'], ['موسى', 'mūsā', 'Musa (name)'],
  ['عيسى', 'ʿīsā', 'Isa (name)'], ['آدم', 'ādam', 'Adam (name)'], ['نوح', 'nūḥ', 'Nuh (name)'], ['زينب', 'zaynab', 'Zaynab (name)'],
  ['عائشة', 'ʿāʾisha', 'Aisha (name)'], ['خديجة', 'khadīja', 'Khadija (name)'], ['هدى', 'hudā', 'Huda (name)'], ['سلمى', 'salmā', 'Salma (name)'],
  ['ريم', 'rīm', 'Reem (name)'], ['مصطفى', 'muṣṭafā', 'Mustafa (name)'], ['محمود', 'maḥmūd', 'Mahmoud (name)'], ['كريم', 'karīm', 'Karim (name); generous'],
  ['طارق', 'ṭāriq', 'Tariq (name)'], ['ياسين', 'yāsīn', 'Yasin (name)'], ['فيصل', 'fayṣal', 'Faisal (name)'], ['نادية', 'nādiya', 'Nadia (name)'],
  ['أمين', 'amīn', 'Amin (name); trustworthy'], ['زيد', 'zayd', 'Zayd (name)'], ['سامي', 'sāmī', 'Sami (name)'], ['رامي', 'rāmī', 'Rami (name)'],
  ['يحيى', 'yaḥyā', 'Yahya (name)'], ['سليمان', 'sulaymān', 'Sulayman (name)'], ['هند', 'hind', 'Hind (name)'], ['نورة', 'nūra', 'Noura (name)'],
  ['أنس', 'anas', 'Anas (name)'], ['بلال', 'bilāl', 'Bilal (name)'], ['حمزة', 'ḥamza', 'Hamza (name)'], ['جعفر', 'jaʿfar', 'Jafar (name)'],
  // places
  ['مصر', 'miṣr', 'Egypt'], ['القاهرة', 'al-qāhira', 'Cairo'], ['مكة', 'makka', 'Mecca'], ['بغداد', 'baghdād', 'Baghdad'], ['دمشق', 'dimashq', 'Damascus'],
  ['بيروت', 'bayrūt', 'Beirut'], ['الرياض', 'ar-riyāḍ', 'Riyadh'], ['دبي', 'dubayy', 'Dubai'], ['تونس', 'tūnis', 'Tunisia; Tunis'], ['المغرب', 'al-maghrib', 'Morocco'],
  ['فلسطين', 'filasṭīn', 'Palestine'], ['القدس', 'al-quds', 'Jerusalem'], ['السعودية', 'as-saʿūdiyya', 'Saudi Arabia'], ['الأردن', 'al-urdun', 'Jordan'],
  ['العراق', 'al-ʿirāq', 'Iraq'], ['سوريا', 'sūriyā', 'Syria'], ['لبنان', 'lubnān', 'Lebanon'], ['اليمن', 'al-yaman', 'Yemen'], ['الكويت', 'al-kuwayt', 'Kuwait'],
  ['قطر', 'qaṭar', 'Qatar'], ['الجزائر', 'al-jazāʾir', 'Algeria'], ['السودان', 'as-sūdān', 'Sudan'], ['ليبيا', 'lībiyā', 'Libya'], ['الأندلس', 'al-andalus', 'al-Andalus'],
  // phrases
  ['بسم الله', 'bismillāh', 'in the name of God'], ['الحمد لله', 'al-ḥamdu lillāh', 'praise be to God'], ['سبحان الله', 'subḥāna llāh', 'glory be to God'],
  ['الله أكبر', 'allāhu akbar', 'God is greatest'], ['ما شاء الله', 'mā shāʾa llāh', 'what God has willed'], ['إن شاء الله', 'in shāʾa llāh', 'if God wills'],
  ['السلام عليكم', 'as-salāmu ʿalaykum', 'peace be upon you'], ['صباح الخير', 'ṣabāḥ al-khayr', 'good morning'], ['مساء الخير', 'masāʾ al-khayr', 'good evening'],
  ['أهلا وسهلا', 'ahlan wa-sahlan', 'welcome'], ['يا رب', 'yā rabb', 'O Lord'], ['أحبك', 'uḥibbuk', 'I love you']
];
window.QalamLetters = [
  ['ا', 'alif'], ['ب', 'bāʾ'], ['ت', 'tāʾ'], ['ث', 'thāʾ'], ['ج', 'jīm'], ['ح', 'ḥāʾ'], ['خ', 'khāʾ'], ['د', 'dāl'], ['ذ', 'dhāl'], ['ر', 'rāʾ'],
  ['ز', 'zāy'], ['س', 'sīn'], ['ش', 'shīn'], ['ص', 'ṣād'], ['ض', 'ḍād'], ['ط', 'ṭāʾ'], ['ظ', 'ẓāʾ'], ['ع', 'ʿayn'], ['غ', 'ghayn'], ['ف', 'fāʾ'],
  ['ق', 'qāf'], ['ك', 'kāf'], ['ل', 'lām'], ['م', 'mīm'], ['ن', 'nūn'], ['ه', 'hāʾ'], ['و', 'wāw'], ['ي', 'yāʾ']
];
