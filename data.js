/**
 * ==========================================================================
 * HAYOTIY FAN — MA’LUMOTLAR BAZASI (data.js)
 * ==========================================================================
 * 8 ta fan × 6 ta hayotiy hudud = jami 48 ta amaliy RPG kvest:
 * Matematika, Fizika, Kimyo, Biologiya, Informatika va AI,
 * Iqtisod va Moliya, Geografiya va Ekologiya, Mantiq va Psixologiya.
 */

const APP_DATA = Object.freeze({
  /* ------------------------------------------------------------------------
   * 1. AVATARLAR (RO‘YXATDAN O‘TISH VA O‘YIN PERSONAJI)
   * ------------------------------------------------------------------------ */
  avatars: [
    { id: 'student', emoji: '🧑‍🎓', label: 'Talaba', color: '#10b981' },
    { id: 'dev', emoji: '👩‍💻', label: 'Dasturchi', color: '#6366f1' },
    { id: 'scientist', emoji: '🧑‍🔬', label: 'Olim', color: '#06b6d4' },
    { id: 'chef', emoji: '👨‍🍳', label: 'Oshpaz', color: '#f59e0b' },
    { id: 'builder', emoji: '👷', label: 'Muhandis', color: '#f97316' },
    { id: 'doctor', emoji: '👩‍⚕️', label: 'Shifokor', color: '#ec4899' },
    { id: 'business', emoji: '🧑‍💼', label: 'Tadbirkor', color: '#eab308' },
    { id: 'hero', emoji: '🦸', label: 'Ekspert', color: '#a855f7' }
  ],

  /* ------------------------------------------------------------------------
   * 2. DARAJALAR TIZIMI (GAMIFIKATSIYA — 48 TA KVESTGA MOSLANGAN)
   * ------------------------------------------------------------------------ */
  levels: [
    {
      level: 1,
      name: 'Kuzatuvchi',
      icon: '👀',
      minXp: 0,
      maxXp: 119,
      desc: 'Hayotiy Shaharchaga ilk qadam. Har bir NPC bilan suhbat sizga yangi ko‘nikma beradi.'
    },
    {
      level: 2,
      name: 'Aqlli Xaridor',
      icon: '🛒',
      minXp: 120,
      maxXp: 279,
      desc: 'Chegirma, qadoq, budjet va kundalik hisob-kitoblarda endi osongina aldanmaysiz.'
    },
    {
      level: 3,
      name: 'Shaharcha Tadqiqotchisi',
      icon: '🧭',
      minXp: 280,
      maxXp: 479,
      desc: 'Uy ta’miri, elektr sarfi, sog‘liq va AI masalalarini ishonchli hal qilasiz.'
    },
    {
      level: 4,
      name: 'Hayotiy Mantiq Ustasi',
      icon: '🧠',
      minXp: 480,
      maxXp: 719,
      desc: 'Iqtisod, ekologiya va psixologik tuzoqlarni bir qarashda seza olasiz.'
    },
    {
      level: 5,
      name: 'Fan Eksperti',
      icon: '🎓',
      minXp: 720,
      maxXp: 919,
      desc: 'Sakkizta fan kuchini real hayotda mukammal qo‘llay oladigan chinakam ekspert!'
    },
    {
      level: 6,
      name: 'Shaharcha Akademigi',
      icon: '👑',
      minXp: 920,
      maxXp: Infinity,
      desc: 'Hayotiy Shaharchaning oliy unvoni — barcha hudud va laboratoriyalar zabt etildi!'
    }
  ],

  /* ------------------------------------------------------------------------
   * 3. YUTUQ NISHONLARI (BADGES — 10 TA)
   * ------------------------------------------------------------------------ */
  badges: [
    {
      id: 'first_talk',
      icon: '💬',
      title: 'Ilk suhbat',
      desc: 'Istalgan NPC yoki kvest savolini birinchi marta yakunlash'
    },
    {
      id: 'market_king',
      icon: '👑',
      title: 'Bozor qiroli',
      desc: '«Bozor» hududidagi barcha 8 ta kvestni to‘g‘ri yechish'
    },
    {
      id: 'discount_hunter',
      icon: '🏷️',
      title: 'Chegirma ovchisi',
      desc: 'Qo‘shaloq chegirma kvestini yechish yoki Moliya simulyatoridan foydalanish'
    },
    {
      id: 'flawless_streak',
      icon: '🔥',
      title: 'Xatosiz seriya',
      desc: 'Ketma-ket kamida 3 ta savolga xatosiz to‘g‘ri javob berish'
    },
    {
      id: 'curious_learner',
      icon: '💡',
      title: 'Ilm izlovchi',
      desc: '«Bilmayman, menga o‘rgating» 3 bosqichli darsidan kamida 1 marta foydalanish'
    },
    {
      id: 'lab_master',
      icon: '🔬',
      title: 'Laboratoriya ustozi',
      desc: '4 ta jonli Canvas laboratoriyasining barchasini sinab ko‘rish'
    },
    {
      id: 'town_explorer',
      icon: '🗺️',
      title: 'Shaharcha sayyohi',
      desc: '2.5D xaritada 6 ta hududning barcha NPC’lari bilan suhbatlashish'
    },
    {
      id: 'eight_subjects',
      icon: '🌟',
      title: 'Sakkiz fan qahramoni',
      desc: '8 ta fanning har birida kamida 1 ta hayotiy kvest yechish'
    },
    {
      id: 'finance_shield',
      icon: '🛡️',
      title: 'Moliya himoyachisi',
      desc: '«Bank va Moliya» hududidagi barcha 8 ta kvestni to‘g‘ri topish'
    },
    {
      id: 'grand_expert',
      icon: '🏆',
      title: 'HayotiyFan Afsonasi',
      desc: 'Kamida 32 ta kvestni yechish yoki 5-darajaga ko‘tarilish'
    }
  ],

  /* ------------------------------------------------------------------------
   * 4. 6 TA JONLI HUDUD (2.5D XARITA + NPC MA’LUMOTLARI)
   * mapX / mapY — 12×12 izometrik panjaradagi bino joylashuvi
   * ------------------------------------------------------------------------ */
  environments: [
    {
      id: 'bozor',
      label: 'Bozor',
      fullName: 'Bozor va Savdo rastalari',
      icon: '🛒',
      npcName: 'Dilshod aka',
      npcRole: 'Sotuvchi va kassir',
      npcEmoji: '🧑‍💼',
      npcImage: '',
      buildingColor: '#10b981',
      roofColor: '#059669',
      accentColor: '#34d399',
      mapX: 2.3,
      mapY: 2.4,
      desc: 'Chegirmalar, qadoqlar, tarozi, narx psixologiyasi va aqlli xaridlar markazi.'
    },
    {
      id: 'oshxona',
      label: 'Oshxona',
      fullName: 'Zamonaviy Oshxona',
      icon: '🍳',
      npcName: 'Shahnoza opa',
      npcRole: 'Bosh oshpaz',
      npcEmoji: '👩‍🍳',
      npcImage: '',
      buildingColor: '#f59e0b',
      roofColor: '#d97706',
      accentColor: '#fbbf24',
      mapX: 6.0,
      mapY: 2.0,
      desc: 'Retsept nisbatlari, issiqlik qonunlari, quyqa, vitaminlar va oziq-ovqat tannarxi.'
    },
    {
      id: 'tamir',
      label: 'Ta’mir',
      fullName: 'Qurilish va Ta’mir maydoni',
      icon: '🛠️',
      npcName: 'Rustam usta',
      npcRole: 'Muhandis-usta',
      npcEmoji: '👷',
      npcImage: '',
      buildingColor: '#f97316',
      roofColor: '#c2410c',
      accentColor: '#fb923c',
      mapX: 9.6,
      mapY: 2.5,
      desc: 'Oboy va kafel hisobi, kabel xavfsizligi, zanglashdan himoya va aqlli uy izolyatsiyasi.'
    },
    {
      id: 'salomatlik',
      label: 'Salomatlik',
      fullName: 'Shifoxona va Bio-Laboratoriya',
      icon: '🩺',
      npcName: 'Dr. Malika',
      npcRole: 'Bosh shifokor',
      npcEmoji: '👩‍⚕️',
      npcImage: '',
      buildingColor: '#ec4899',
      roofColor: '#be185d',
      accentColor: '#f472b6',
      mapX: 2.2,
      mapY: 8.8,
      desc: 'Dori dozalari, tana harorati, xavfsiz kimyo, antibiotiklar va tibbiy AI.'
    },
    {
      id: 'moliya',
      label: 'Moliya',
      fullName: 'Bank va Biznes markazi',
      icon: '🏦',
      npcName: 'Sardor aka',
      npcRole: 'Moliyaviy maslahatchi',
      npcEmoji: '🧑‍💻',
      npcImage: '',
      buildingColor: '#6366f1',
      roofColor: '#4338ca',
      accentColor: '#818cf8',
      mapX: 6.0,
      mapY: 9.2,
      desc: 'Kredit, inflyatsiya, murakkab foiz, kiberxavfsizlik va moliyaviy qarorlar.'
    },
    {
      id: 'avto',
      label: 'Avto va Yo‘l',
      fullName: 'Avto-servis va Yo‘l harakati',
      icon: '🚗',
      npcName: 'Aziz usta',
      npcRole: 'Bosh mexanik',
      npcEmoji: '👨‍🔧',
      npcImage: '',
      buildingColor: '#06b6d4',
      roofColor: '#0e7490',
      accentColor: '#22d3ee',
      mapX: 9.7,
      mapY: 8.7,
      desc: 'Yoqilg‘i sarfi, tormoz masofasi, antifriz, navigator va ekologik haydash.'
    }
  ],

  /* ------------------------------------------------------------------------
   * 5. «NIMAGA KERAK?» BO‘LIMI: KASBLAR VA HAYOTIY ROLLAR
   * ------------------------------------------------------------------------ */
  professions: [
    {
      id: 'entrepreneur',
      title: 'Tadbirkor',
      emoji: '💼',
      roleTag: 'Savdo va biznes',
      subjects: ['Matematika', 'Iqtisod va Moliya', 'Mantiq va Psixologiya'],
      summary:
        'Biznesda har bir qaror raqamlarga va mijoz psixologiyasiga tayanadi. Foyda bilan aylanma pulni ajrata olmagan do‘kon tezda zararga kiradi.',
      realLifeCases: [
        'Chegirma aksiyalarida do‘kon zararga kirmasligi uchun marjani to‘g‘ri belgilash',
        'Inflyatsiya va kredit foizini solishtirib xavfsiz qadam tashlash',
        'Narx psixologiyasi va mijoz xatti-harakatini ma’lumotlar orqali tushunish'
      ],
      miniExample: {
        situation:
          'Do‘konchi 100 000 so‘mlik tovarga 20% ustama qo‘yib 120 000 so‘mga sotmoqchi. Keyin mijozga «20% chegirma» qilib berdi. U foyda qildimi yoki zarar?',
        insight:
          'Zarar! Chunki 120 000 ning 20% i — 24 000 so‘m. Chegirmadan keyin narx 96 000 so‘mga tushadi va har bir donada 4 000 so‘m yo‘qotiladi.'
      }
    },
    {
      id: 'developer',
      title: 'Dasturchi & AI',
      emoji: '💻',
      roleTag: 'Kod, o‘yinlar va AI',
      subjects: ['Informatika va AI', 'Matematika', 'Fizika', 'Mantiq va Psixologiya'],
      summary:
        'Mobil ilovalar, sun’iy intellekt va 2.5D/3D o‘yinlarning barchasi aniq algoritmlar, koordinatalar va mantiqiy qoidalar ustiga qurilgan.',
      realLifeCases: [
        'Navigator va yetkazib berish ilovalarida eng tez yo‘lni graf algoritmlari bilan topish',
        'O‘yinlarda izometrik xarita, to‘qnashuv va fizika harakatini tabiiy render qilish',
        'AI javoblarini tekshirib, noto‘g‘ri ma’lumot (gallyutsinatsiya) va fishingni aniqlash'
      ],
      miniExample: {
        situation:
          'Taksi ilovasida 10 ta haydovchidan mijozga eng yaqinini 0.1 soniyada topish kerak.',
        insight:
          'Oddiy koordinata masofasi va mantiqiy saralash tufayli mashina sizning oldingizga 15 daqiqa emas, 3 daqiqada yetib keladi.'
      }
    },
    {
      id: 'doctor',
      title: 'Shifokor',
      emoji: '🩺',
      roleTag: 'Tibbiyot va salomatlik',
      subjects: ['Biologiya', 'Kimyo', 'Matematika', 'Informatika va AI'],
      summary:
        'Tibbiyotda birgina vergul yoki milligrammdagi xato inson salomatligiga ta’sir qiladi. Aniq o‘lchov va dalillarga asoslangan mantiq — bosh qurol.',
      realLifeCases: [
        'Bolaning tana vazniga qarab dori dozasini milligrammgacha aniq belgilash',
        'Antibiotik rezistentligi va xlor kabi xavfli moddalardan bemorlarni ogohlantirish',
        'AI tahlillarini yordamchi vosita sifatida ishlatib, yakuniy tashxisni klinik tasdiqlash'
      ],
      miniExample: {
        situation:
          'Shifokor 20 kg vaznli bolaga har 1 kg uchun 15 mg dan dori yozdi. Suyuqlikda esa 5 ml ichida 150 mg dori bor.',
        insight:
          '20 × 15 = 300 mg kerak. Demak, ota-onaga aynan 2 choy qoshiq (10 ml) berish xavfsiz va to‘g‘ri ekanini darhol aniqlaydi.'
      }
    },
    {
      id: 'chef',
      title: 'Oshpaz',
      emoji: '👨‍🍳',
      roleTag: 'Oshxona va gastronomiya',
      subjects: ['Matematika', 'Kimyo', 'Biologiya', 'Geografiya va Ekologiya'],
      summary:
        'Mazali va foydali taom — bu tasodif emas, balki proporsiya, issiqlik reaksiyasi, vitaminlarni asrash va mavsumiy mahsulot tanlash san’atidir.',
      realLifeCases: [
        '4 kishilik retseptni 30 kishilik ziyofatga proporsiya bilan moslash',
        'Qopqoq yopib pishirish va Vitamin C ni saqlab qolish texnikasi',
        'Mahalliy va mavsumiy mahsulotlar orqali ham pul, ham tabiat resursini tejash'
      ],
      miniExample: {
        situation:
          'Pishiriq tayyorlashda un, shakar va sariyog‘ 3 : 2 : 1 nisbatda olinadi. Uyda faqat 150 g sariyog‘ bor.',
        insight:
          'Proporsiya tufayli oshpaz darhol 450 g un va 300 g shakar olish kerakligini biladi — xamir na qattiq, na suyuq bo‘lib ketadi.'
      }
    },
    {
      id: 'shopper',
      title: 'Aqlli fuqaro',
      emoji: '🛒',
      roleTag: 'Kundalik hayot',
      subjects: ['Barcha 8 ta fan'],
      summary:
        'Bozor, bank, yo‘l va internetda har kuni duch keladigan yashirin hiyla, kiberfiribgarlik va ortiqcha xarajatlardan himoyalanish uchun kerak.',
      realLifeCases: [
        'Ketma-ket chegirma, shrinkflyatsiya va «99 000 so‘m» psixologik tuzog‘ini sezish',
        'Inflyatsiya, murakkab foiz va muddatli to‘lovning haqiqiy narxini bilish',
        'Chiqindini saralash, energiya tejash va ekologik ongli qarorlar qabul qilish'
      ],
      miniExample: {
        situation:
          'Muddatli to‘lovda 6 million so‘mlik telefon «oyiga atigi 650 mingdan, 12 oyga» deb taklif qilinmoqda.',
        insight:
          '12 × 650 ming = 7 800 000 so‘m! Ya’ni siz telefon ustiga 1.8 million so‘m (30%) ortiqcha to‘layotganingizni darhol ko‘rasiz.'
      }
    }
  ],

  /* ------------------------------------------------------------------------
   * 6. FANLAR KATALOGI (8 TA TO‘LIQ FAOL FAN)
   * ------------------------------------------------------------------------ */
  subjects: [
    {
      id: 'math',
      name: 'Matematika',
      icon: '📐',
      status: 'active',
      accentColor: '#10b981',
      description:
        'Chegirma hiylalari, oshxona proporsiyasi, uy ta’miri, yoqilg‘i sarfi, dori dozasi va muddatli to‘lov hisobi.',
      topics: [
        'Ketma-ket chegirmalar siri',
        'Retsept proporsiyasi va oboy o‘lchovi',
        'Yoqilg‘i sarfi va bola dorisi dozasi',
        'Kredit va muddatli to‘lov ustamasi'
      ],
      questsKey: 'math'
    },
    {
      id: 'physics',
      name: 'Fizika',
      icon: '⚡',
      status: 'active',
      accentColor: '#6366f1',
      description:
        'Elektr tejamkorligi, bosimli qozon, rozetka quvvati, tormoz masofasi va energiya qoplash muddati.',
      topics: [
        'LED va cho‘g‘lanma lampa farqi',
        'Qozon qopqog‘i va bug‘lanish',
        'Kabel qizishi va tormoz masofasi',
        'Tejamkor texnika o‘zini qachon oqlaydi?'
      ],
      questsKey: 'physics'
    },
    {
      id: 'chemistry',
      name: 'Kimyo',
      icon: '🧪',
      status: 'active',
      accentColor: '#f59e0b',
      description:
        'Qattiq suv, choynak quyqasi, zanglashga qarshi himoya, antifriz va uydagi xavfli aralashmalar.',
      topics: [
        'Qattiq suv va sovun reaksiyasi',
        'Quyqa tozalash va zangdan himoya',
        'Antifriz va yo‘lga tuz sepish',
        'Xlor va sirkani aralashtirish xavfi'
      ],
      questsKey: 'chemistry'
    },
    {
      id: 'biology',
      name: 'Biologiya',
      icon: '🧬',
      status: 'active',
      accentColor: '#ec4899',
      description:
        'Meva shakari, vitaminlarni saqlash, xona mog‘ori, kofein ta’siri, antibiotik va «detoks» miflari.',
      topics: [
        'Sharbat vs butun meva farqi',
        'Vitamin C ni pishirishda asrash',
        'Xona mog‘ori va kofein haqiqati',
        'Antibiotik rezistentligi va jigar roli'
      ],
      questsKey: 'biology'
    },
    {
      id: 'cs_ai',
      name: 'Informatika va AI',
      icon: '🤖',
      status: 'active',
      accentColor: '#06b6d4',
      description:
        'Tavsiya algoritmlari, aqlli uy, navigator marshrutlari, tibbiy AI, fishing va kuchli parollar.',
      topics: [
        'Do‘kon ilovalari nimani tavsiya qiladi?',
        'Smart-taymer va energiya avtomatikasi',
        'GPS eng tez yo‘lni qanday topadi?',
        'Fishing, SMS-kod va AI gallyutsinatsiyasi'
      ],
      questsKey: 'cs_ai'
    },
    {
      id: 'economics',
      name: 'Iqtisod va Moliya',
      icon: '📈',
      status: 'active',
      accentColor: '#eab308',
      description:
        'Inflyatsiya, tannarx va foyda, muqobil xarajat, mashina amortizatsiyasi, sug‘urta va murakkab foiz.',
      topics: [
        'Shrinkflyatsiya va real xarid quvvati',
        'Taom tannarxi va doimiy xarajatlar',
        'Murakkab foiz va 72 qoidasi',
        'Profilaktika va sug‘urta tejamkorligi'
      ],
      questsKey: 'economics'
    },
    {
      id: 'geography',
      name: 'Geografiya va Ekologiya',
      icon: '🌍',
      status: 'active',
      accentColor: '#22c55e',
      description:
        'Uglerod izi, suvni asrash, issiqlik izolyatsiyasi, ekologik haydash va chiqindini qayta ishlash.',
      topics: [
        'Mahalliy va import mahsulot izi',
        'Virtual suv: 1 kg go‘sht vs sabzavot',
        'Quyosh yo‘nalishi va uy izolyatsiyasi',
        'Ekologik transport va yashil moliya'
      ],
      questsKey: 'geography'
    },
    {
      id: 'logic',
      name: 'Mantiq va Psixologiya',
      icon: '🧠',
      status: 'active',
      accentColor: '#a855f7',
      description:
        'Marketing tuzoqlari, «yangi yondashuv» xatosi, tasdiqlash moyilligi, hissiy xarid va tanqidiy fikrlash.',
      topics: [
        '«99 000 so‘m» va langar effekti',
        'Sarflangan xarajat (Sunk cost) xatosi',
        'Platsebo va sog‘liq miflari',
        'FOMO va moliyaviy firibgarlik'
      ],
      questsKey: 'logic'
    }
  ],

  /* ------------------------------------------------------------------------
   * 7. INTERAKTIV «HAYOTIY KVEST» — 8 TA FAN × 6 TA HUDUD = 48 TA SAVOL
   * ------------------------------------------------------------------------ */
  questsBySubject: {
    /* ======================== 1. MATEMATIKA (6 TA) ======================== */
    math: [
      {
        id: 'math-bozor-discount',
        subject: 'math',
        env: 'bozor',
        envLabel: 'Bozor',
        shortLabel: 'Chegirma',
        emoji: '🧥',
        npcName: 'Dilshod aka',
        npcRole: 'Sotuvchi va kassir',
        npcEmoji: '🧑‍💼',
        place: 'Bozor · Kiyim-kechak do‘koni',
        title: 'Qo‘shaloq chegirma hiylasi',
        scenario:
          'Do‘kon peshtaxtasida 400 000 so‘mlik kurtka turibdi. Unga «25% chegirma» berilgan. Kassada esa doimiy mijoz kartangiz orqali tushirilgan narxdan yana 10% chegirma qo‘shildi.',
        question: 'Kassada kurtka uchun necha so‘m to‘laysiz?',
        options: ['260 000 so‘m', '270 000 so‘m', '280 000 so‘m', '300 000 so‘m'],
        correctIndex: 1,
        successMessage:
          'Ofarin! Ko‘pchilik «25% + 10% = 35%» deb 260 000 so‘m chiqarib adashadi, siz esa ketma-ket chegirma qoidasini zo‘r tushundingiz.',
        funFact:
          'Do‘konlardagi «25% + 10%» aksiyasi aslida 35% emas, bor-yo‘g‘i 32.5% chegirmaga teng. Chunki ikkinchi foiz boshlang‘ich narxdan emas, kamaygan summadan olinadi!',
        steps: [
          {
            title: '1-bosqich: Birinchi 25% chegirmani ayiramiz',
            text: '25% — bu narxning teng choragi (4 dan 1 qismi). 400 000 so‘mni 4 ga bo‘lsak, 100 000 so‘m tushadi. Kurtka narxi 300 000 so‘m bo‘lib qoladi.'
          },
          {
            title: '2-bosqich: Qolgan summadan 10% topamiz',
            text: 'Endi 10% chegirma 400 mingdan emas, qolgan 300 000 so‘mdan hisoblanadi. Sonning 10% ini topish uchun oxirgi nolni olib tashlaymiz: 30 000 so‘m.'
          },
          {
            title: '3-bosqich: Yakuniy narxni chiqaramiz',
            text: '300 000 so‘mdan 30 000 so‘mni ayiramiz = 270 000 so‘m. To‘g‘ri javob: 270 000 so‘m!'
          }
        ]
      },
      {
        id: 'math-oshxona-recipe',
        subject: 'math',
        env: 'oshxona',
        envLabel: 'Oshxona',
        shortLabel: 'Palov',
        emoji: '🥕',
        npcName: 'Shahnoza opa',
        npcRole: 'Bosh oshpaz',
        npcEmoji: '👩‍🍳',
        place: 'Oshxona · Mehmon kutish',
        title: 'Mehmonlar uchun retseptni moslash',
        scenario:
          'Retseptda 4 kishi uchun 600 gramm sabzi solish kerakligi yozilgan. Ammo bugun oshxonaga jami 6 kishi keladigan bo‘ldi.',
        question: 'Palovning ta’mi maromida chiqishi uchun necha gramm sabzi kerak?',
        options: ['800 gramm', '850 gramm', '900 gramm', '1 000 gramm'],
        correctIndex: 2,
        successMessage:
          'Zo‘r natija! 1 kishiga 150 grammdan tushishini hisoblab, 6 kishi uchun 900 gramm sabzi kerakligini topdingiz.',
        funFact:
          'Katta oshpazlar «bir porsiya qoidasi»dan foydalanishadi: avval masalliqni 1 kishiga bo‘lib olishsa, keyin 6 kishiga ham, 100 kishilik to‘yga ham adashmay hisob chiqarishadi!',
        steps: [
          {
            title: '1-bosqich: 1 kishiga qancha sabzi kerakligini topamiz',
            text: '4 kishi uchun 600 gramm kerak bo‘lsa, 600 ni 4 ga bo‘lamiz = har bir kishi uchun 150 gramm.'
          },
          {
            title: '2-bosqich: Qo‘shilgan 2 mehmon uchun hisoblaymiz',
            text: '4 kishi o‘rniga 6 kishi bo‘ldi — demak, yana 2 kishi qo‘shildi. 2 × 150 = qo‘shimcha 300 gramm kerak.'
          },
          {
            title: '3-bosqich: Boshlang‘ich miqdorga qo‘shamiz',
            text: '600 + 300 = 900 gramm sabzi to‘g‘rasangiz, palov ayni muddao bo‘ladi!'
          }
        ]
      },
      {
        id: 'math-tamir-wallpaper',
        subject: 'math',
        env: 'tamir',
        envLabel: 'Ta’mir',
        shortLabel: 'Oboy',
        emoji: '🧱',
        npcName: 'Rustam usta',
        npcRole: 'Muhandis-usta',
        npcEmoji: '👷',
        place: 'Qurilish va Ta’mir · Xona devori',
        title: 'Devor uchun oboy ruloni hisobi',
        scenario:
          'Xonangizdagi bitta tekis devorga gulqog‘oz (oboy) yopishtirmoqchisiz. Devorning eni 4 metr, balandligi 2.5 metr. Do‘kondagi bitta oboy ruloni 5 kvadrat metr (m²) joyni qoplaydi.',
        question: 'Ortiqcha xarajat qilmay, devorni to‘liq yopish uchun kamida nechta rulon oboy olish kerak?',
        options: ['1 ta rulon', '2 ta rulon', '3 ta rulon', '4 ta rulon'],
        correctIndex: 1,
        successMessage:
          'A’lo! 4 × 2.5 = 10 kvadrat metr devor uchun har biri 5 m² bo‘lgan 2 ta rulon yetishini aniq topdingiz.',
        funFact:
          'Uy ustalarining oltin qoidasi: devor yuzasini hisoblagach, kesishda chiqadigan qoldiqlar va naqsh moslash uchun doim kamida 10% zaxira qo‘shib olish tavsiya etiladi.',
        steps: [
          {
            title: '1-bosqich: Devorning umumiy yuzasini topamiz',
            text: 'Eni 4 metr, balandligi 2.5 metr. 2.5 + 2.5 + 2.5 + 2.5 = 10 kvadrat metr.'
          },
          {
            title: '2-bosqich: Bitta rulon qancha joyga yetishini eslaymiz',
            text: 'Do‘kondagi bitta oboy ruloni 5 kvadrat metr devorni qoplashga yetadi.'
          },
          {
            title: '3-bosqich: Rulonlar sonini bo‘lib topamiz',
            text: '10 kvadrat metr joyni 5 kvadrat metrdan taqsimlaymiz: 10 ÷ 5 = 2 ta rulon olish kerak!'
          }
        ]
      },
      {
        id: 'math-avto-fuel',
        subject: 'math',
        env: 'avto',
        envLabel: 'Avto va Yo‘l',
        shortLabel: 'Yoqilg‘i',
        emoji: '⛽',
        npcName: 'Aziz usta',
        npcRole: 'Bosh mexanik',
        npcEmoji: '👨‍🔧',
        place: 'Avto va Yo‘l · Uzoq safar',
        title: 'Safarga chiqishda benzin xarajati',
        scenario:
          'Oilangiz bilan 300 km uzoqlikdagi shaharga mashinada ketyapsiz. Avtomobilingiz har 100 km yo‘lda 8 litr benzin sarflaydi. 1 litr benzin narxi 11 000 so‘m.',
        question: 'Borish (bir tomon) uchun yoqilg‘iga necha so‘m sarflaysiz?',
        options: ['220 000 so‘m', '240 000 so‘m', '264 000 so‘m', '288 000 so‘m'],
        correctIndex: 2,
        successMessage:
          'To‘g‘ri! 300 km uchun 24 litr benzin ketadi, uning puli esa 264 000 so‘m bo‘ladi. Safar byudjetingiz aniq!',
        funFact:
          'Borib-qaytishni oldindan hisoblasangiz, yarim yo‘lda naqd pul yetmay qolishi yoki taksi/mashina o‘rtasida noto‘g‘ri tanlov qilishdan saqlanasiz.',
        steps: [
          {
            title: '1-bosqich: 300 km ichida nechta «100 km» bor?',
            text: '300 km — bu 3 marta 100 km degani. Mashina har safar 8 litr benzin yoqadi.'
          },
          {
            title: '2-bosqich: Jami necha litr benzin ketishini topamiz',
            text: '3 × 8 = 24 litr benzin kerak bo‘ladi.'
          },
          {
            title: '3-bosqich: Umumiy narxni hisoblaymiz',
            text: '24 × 11 000 so‘m: avval 24 × 10 000 = 240 000, keyin yana 24 000 qo‘shamiz = 264 000 so‘m!'
          }
        ]
      },
      {
        id: 'math-salomatlik-dose',
        subject: 'math',
        env: 'salomatlik',
        envLabel: 'Salomatlik',
        shortLabel: 'Doza',
        emoji: '💊',
        npcName: 'Dr. Malika',
        npcRole: 'Bosh shifokor',
        npcEmoji: '👩‍⚕️',
        place: 'Shifoxona · Dorixona va uy',
        title: 'Bola vazniga qarab dori dozasi',
        scenario:
          'Shifokor 20 kg vaznli bolaga har 1 kg tana vazni uchun 15 mg dan dori buyurdi. Sirop qutisida esa «5 ml ichida 150 mg dori bor» deb yozilgan.',
        question: 'Bolaga bir martada necha ml sirop berish to‘g‘ri bo‘ladi?',
        options: [
          '5 ml (1 choy qoshiq)',
          '7.5 ml (1.5 choy qoshiq)',
          '10 ml (2 choy qoshiq)',
          '15 ml (3 choy qoshiq)'
        ],
        correctIndex: 2,
        successMessage:
          'Barakalla! Jami 300 mg dori kerak, 5 ml da 150 mg bo‘lgani uchun aynan 10 ml berish xavfsiz va to‘g‘ri.',
        funFact:
          'Tibbiyotda dorilar odatda yoshga emas, tana vazniga qarab belgilanadi. Shuning uchun bir xil yoshdagi ikki bolaning dozasi farq qilishi mumkin!',
        steps: [
          {
            title: '1-bosqich: Bolaga jami necha mg dori kerak?',
            text: 'Har 1 kg uchun 15 mg, vazn esa 20 kg. 20 × 15 = 300 mg dori kerak bo‘ladi.'
          },
          {
            title: '2-bosqich: 1 choy qoshiqda (5 ml) qancha bor?',
            text: 'Quti yorlig‘iga ko‘ra, bitta 5 ml qoshiqda 150 mg dori mavjud.'
          },
          {
            title: '3-bosqich: Nechta qoshiq kerakligini topamiz',
            text: '300 mg bu 150 mg ning teng 2 baravari. Demak, 2 × 5 ml = 10 ml sirop berish kerak!'
          }
        ]
      },
      {
        id: 'math-moliya-credit',
        subject: 'math',
        env: 'moliya',
        envLabel: 'Moliya',
        shortLabel: 'Kredit',
        emoji: '💳',
        npcName: 'Sardor aka',
        npcRole: 'Moliyaviy maslahatchi',
        npcEmoji: '🧑‍💻',
        place: 'Bank va Biznes markazi',
        title: 'Muddatli to‘lovdagi haqiqiy ustama',
        scenario:
          'Narxi 6 000 000 so‘m bo‘lgan smartfonni do‘kon «Foizsiz muddatli to‘lov! Oyiga atigi 650 000 so‘mdan, 12 oyga» deb reklama qilmoqda.',
        question: 'Siz aslida telefon ustiga necha so‘m va necha foiz ortiqcha to‘laysiz?',
        options: [
          '1 200 000 so‘m (20%)',
          '1 500 000 so‘m (25%)',
          '1 800 000 so‘m (30%)',
          'Ortiqcha to‘lov yo‘q (0%)'
        ],
        correctIndex: 2,
        successMessage:
          'Ajoyib hushyorlik! «Foizsiz» degan yozuv ostida 1.8 mln so‘m (30%) yashirin ustama borligini darhol fosh qildingiz.',
        funFact:
          '«Oyiga atigi...» deb yozilgan takliflarni doim «oylik to‘lov × oylar soni» qilib ko‘paytirib ko‘ring. Ko‘pincha real ustama kutilganidan ancha katta chiqadi!',
        steps: [
          {
            title: '1-bosqich: 12 oyda jami qancha pul berishni topamiz',
            text: '650 000 × 12 oy: avval 650 000 × 10 = 6 500 000, keyin yana 2 oy (1 300 000) qo‘shamiz = 7 800 000 so‘m.'
          },
          {
            title: '2-bosqich: Ortiqcha to‘langan summani ayiramiz',
            text: '7 800 000 − 6 000 000 = 1 800 000 so‘m ortiqcha to‘layapsiz.'
          },
          {
            title: '3-bosqich: Foizda qancha ekanini ko‘ramiz',
            text: '6 000 000 ning 10% i — 600 000 so‘m. 1 800 000 esa 600 000 dan 3 baravar ko‘p. Demak, ustama roppa-rosa 30%!'
          }
        ]
      }
    ],

    /* ======================== 2. FIZIKA (6 TA) ======================== */
    physics: [
      {
        id: 'phys-bozor-led',
        subject: 'physics',
        env: 'bozor',
        envLabel: 'Bozor',
        shortLabel: 'Lampa',
        emoji: '💡',
        npcName: 'Dilshod aka',
        npcRole: 'Sotuvchi va kassir',
        npcEmoji: '🧑‍💼',
        place: 'Bozor · Xo‘jalik mollari rastasi',
        title: 'LED lampa nega arzonroq tushadi?',
        scenario:
          'Bozorda bir xil yorug‘lik beradigan ikki xil lampa turibdi: oddiy cho‘g‘lanma lampa — 100 Vatt (5 000 so‘m) va LED lampa — 10 Vatt (20 000 so‘m).',
        question: 'Ikkala lampa teng vaqt yonsa, LED lampa oddiy lampadan necha baravar kam elektr sarflaydi?',
        options: ['2 baravar kam', '5 baravar kam', '10 baravar kam', 'Bir xil sarflaydi'],
        correctIndex: 2,
        successMessage:
          'Ofarin! 100 Vatt o‘rniga 10 Vatt — ya’ni naqd 10 baravar kam elektr! LED lampa o‘z narxini bir necha oyda oqlab beradi.',
        funFact:
          'Oddiy cho‘g‘lanma lampa elektrning qariyb 90% ini yorug‘likka emas, issiqlikka aylantirib isrof qiladi. Shuning uchun unga qo‘l tekkizib bo‘lmaydi!',
        steps: [
          {
            title: '1-bosqich: Lampalarning quvvatini solishtiramiz',
            text: 'Oddiy lampa 100 Vatt elektr yeydi, LED lampa esa bor-yo‘g‘i 10 Vatt.'
          },
          {
            title: '2-bosqich: Katta sonni kichigiga bo‘lamiz',
            text: '100 ÷ 10 = 10. Ya’ni bitta oddiy lampa yongan elektr bilan 10 ta LED lampani yoqish mumkin!'
          },
          {
            title: '3-bosqich: Hayotiy xulosa',
            text: 'Xaridda LED qimmatroq ko‘rinsa ham, svet pulida har oy sizga katta foyda keltiradi.'
          }
        ]
      },
      {
        id: 'phys-oshxona-lid',
        subject: 'physics',
        env: 'oshxona',
        envLabel: 'Oshxona',
        shortLabel: 'Qozon',
        emoji: '🍲',
        npcName: 'Shahnoza opa',
        npcRole: 'Bosh oshpaz',
        npcEmoji: '👩‍🍳',
        place: 'Oshxona · Taom pishirish',
        title: 'Qozon qopqog‘i nega tezroq qaynatadi?',
        scenario:
          'Sho‘rva qaynatayotganda qozon ustiga qopqoq yopsangiz, suv ochiq qozondagiga qaraganda ancha tez qaynaydi va gaz kamroq ketadi.',
        question: 'Buning asosiy fizik sababi nimada?',
        options: [
          'Qopqoq olovni kuchaytirib yuboradi',
          'Issiq bug‘ chiqib ketmaydi va ichki issiqlik hamda bosim saqlanadi',
          'Qopqoq suvning og‘irligini kamaytiradi',
          'Qozon metali magnitga aylanadi'
        ],
        correctIndex: 1,
        successMessage:
          'To‘g‘ri! Qopqoq issiq bug‘ni ichkarida ushlab qoladi, issiqlik havoga uchib ketmaydi — natijada ham vaqt, ham gaz tejaladi.',
        funFact:
          'Bosimli qozonda (skorovarka) bug‘ umuman chiqmaydi, bosim oshgani uchun suv 100°C da emas, 120°C gacha qiziy oladi. Shu sababli go‘sht 3 baravar tez pishadi!',
        steps: [
          {
            title: '1-bosqich: Ochiq qozonda nima bo‘ladi?',
            text: 'Suv isiganda eng issiq zarrachalar bug‘ bo‘lib havoga uchib ketadi va o‘zi bilan issiqlikni ham olib chiqadi.'
          },
          {
            title: '2-bosqich: Qopqoq yopilganda-chi?',
            text: 'Bug‘ qopqoqqa urilib qozon ichida qoladi va yana suvga qaytib, uning tezroq qizishiga yordam beradi.'
          },
          {
            title: '3-bosqich: Tejash siri',
            text: 'Shunchaki qopqoqni yopib pishirish orqali gaz yoki elektr xarajatini 20–30% gacha kamaytirish mumkin!'
          }
        ]
      },
      {
        id: 'phys-tamir-socket',
        subject: 'physics',
        env: 'tamir',
        envLabel: 'Ta’mir',
        shortLabel: 'Rozetka',
        emoji: '🔌',
        npcName: 'Rustam usta',
        npcRole: 'Muhandis-usta',
        npcEmoji: '👷',
        place: 'Qurilish va Ta’mir · Elektr tarmog‘i',
        title: 'Bitta uzaytirgichda kuchli texnikalar',
        scenario:
          'Bitta oddiy uzaytirgichga (maksimal quvvati 3 500 Vatt) bir vaqtning o‘zida 2 000 Vattli elektr isitkich va 2 000 Vattli elektr choynakni uladingiz.',
        question: 'Bu holatda qanday xavf yuz beradi?',
        options: [
          'Choynak tezroq, isitkich sekinroq ishlaydi',
          'Hech narsa bo‘lmaydi, elektr tejab qolinadi',
          'Umumiy quvvat 4 000 Vattga chiqib, sim qiziydi va avtomat o‘chadi yoki yong‘in chiqishi mumkin',
          'Faqat televizor ekranida chiziqlar paydo bo‘ladi'
        ],
        correctIndex: 2,
        successMessage:
          'A’lo! Quvvatlar qo‘shiladi: 2 000 + 2 000 = 4 000 Vatt. Bu 3 500 Vattlik chegaradan oshgani uchun xavfli qizish boshlanadi!',
        funFact:
          'Uy elektr simlari qiziganda dastlab hidi chiqadi. Sifatli avtomat aynan yong‘in oldini olish uchun tokni darhol uzib qo‘yishga mo‘ljallangan.',
        steps: [
          {
            title: '1-bosqich: Birga ishlayotgan quvvatni qo‘shamiz',
            text: 'Isitkich 2 000 Vatt + choynak 2 000 Vatt = jami 4 000 Vatt elektr tortmoqda.'
          },
          {
            title: '2-bosqich: Uzaytirgich chidami bilan solishtiramiz',
            text: 'Uzaytirgich ko‘pi bilan 3 500 Vattga chidaydi. Demak, unga 500 Vatt ortiqcha yuklama tushmoqda.'
          },
          {
            title: '3-bosqich: Xavfsiz qoida',
            text: 'Kuchli texnikalarni (isitkich, dazmol, choynak, kir mashina) hech qachon bitta arzon uzaytirgichga birga ulamang!'
          }
        ]
      },
      {
        id: 'phys-avto-brake',
        subject: 'physics',
        env: 'avto',
        envLabel: 'Avto va Yo‘l',
        shortLabel: 'Tormoz',
        emoji: '🚗',
        npcName: 'Aziz usta',
        npcRole: 'Bosh mexanik',
        npcEmoji: '👨‍🔧',
        place: 'Avto-servis · Xavfsiz tezlik',
        title: 'Tezlik 2 baravar oshsa, tormoz masofasi-chi?',
        scenario:
          'Mashina tekis yo‘lda 40 km/soat tezlikda tormoz bosilsa, 10 metrda to‘xtaydi. Endi haydovchi tezlikni 2 baravar oshirib, 80 km/soat bilan ketmoqda.',
        question: '80 km/soat tezlikdan to‘xtash uchun taxminan necha metr tormoz masofasi kerak?',
        options: ['15 metr', '20 metr (2 baravar)', '30 metr', '40 metr (4 baravar)'],
        correctIndex: 3,
        successMessage:
          'Barakalla! Fizikada tormoz masofasi tezlik kvadratiga (2 × 2 = 4) ko‘payadi!',
        funFact:
          'Shahar ichida 60 km/soat o‘rniga 80 km/soat haydash atigi 1–2 daqiqa yutib beradi, lekin to‘xtash masofasini deyarli ikki baravar oshiradi!',
        steps: [
          {
            title: '1-bosqich: Harakat energiyasi tezlikka qanday bog‘liq?',
            text: 'Mashinani to‘xtatish uchun uning harakat energiyasini yo‘qotish kerak. Bu energiya tezlik kvadratiga bog‘liq.'
          },
          {
            title: '2-bosqich: Tezlik 2 baravar oshganda',
            text: '2 ni o‘ziga ko‘paytiramiz: 2 × 2 = 4. Demak, tormoz masofasi 4 baravar kattalashadi.'
          },
          {
            title: '3-bosqich: Masofani chiqaramiz',
            text: '10 metr × 4 = 40 metr! Yomg‘irli yoki muzlagan yo‘lda bu masofa yana ham uzayadi.'
          }
        ]
      },
      {
        id: 'phys-salomatlik-sweat',
        subject: 'physics',
        env: 'salomatlik',
        envLabel: 'Salomatlik',
        shortLabel: 'Terlash',
        emoji: '🌡️',
        npcName: 'Dr. Malika',
        npcRole: 'Bosh shifokor',
        npcEmoji: '👩‍⚕️',
        place: 'Shifoxona · Tana harorati',
        title: 'Yozda shamol esganda nega salqin bo‘ladi?',
        scenario:
          'Jazirama yozda yugurib kelgach terlagan tanaga yelpig‘ich tegsa, birdan salqinlik seziladi. Isitma chiqqanda ham shifokorlar peshonaga iliq ho‘l sochiq qo‘yishni tavsiya qilishadi.',
        question: 'Suv va shamol tanani aslida qanday qilib sovitadi?',
        options: [
          'Teri yuzasidagi suv bug‘lanayotganda tanadan issiqlikni o‘zi bilan olib ketadi',
          'Shamol havoning kimyoviy tarkibini o‘zgartiradi',
          'Ter tomchilari tanaga sovuq elektr toki beradi',
          'Qon aylanishi butunlay to‘xtab qoladi'
        ],
        correctIndex: 0,
        successMessage:
          'Ajoyib! Bug‘lanish — tabiiy konditsionerdir. Suv gazga aylanishi uchun tanadagi ortiqcha issiqlikni yutib havoga olib chiqadi.',
        funFact:
          'Xuddi shu prinsip tufayli sopol ko‘zadagi suv ham jaziramada muzdek turadi: ko‘zadan sizgan suv bug‘lanib, ichkarini sovitadi!',
        steps: [
          {
            title: '1-bosqich: Suv bug‘lanishi uchun energiya kerak',
            text: 'Suyuqlik bug‘ga aylanishida atrofdan issiqlikni «so‘rib oladi».'
          },
          {
            title: '2-bosqich: Issiqlik qayerdan olinadi?',
            text: 'Teri yuzasidagi ter yoki ho‘l sochiq sizning issiq tanangizdan energiya olib bug‘lanadi — natijada tana soviydi.'
          },
          {
            title: '3-bosqich: Shamolning roli',
            text: 'Shamol nam havoni haydab yuboradi va bug‘lanishni tezlashtiradi, shuning uchun darhol salqinlik his qilasiz.'
          }
        ]
      },
      {
        id: 'phys-moliya-fridge',
        subject: 'physics',
        env: 'moliya',
        envLabel: 'Moliya',
        shortLabel: 'Tejam',
        emoji: '❄️',
        npcName: 'Sardor aka',
        npcRole: 'Moliyaviy maslahatchi',
        npcEmoji: '🧑‍💻',
        place: 'Bank va Biznes markazi · Texnika xaridi',
        title: 'Tejamkor muzlatkich o‘zini qachon oqlaydi?',
        scenario:
          'A+++ sinfli tejamkor muzlatkich oddiy muzlatkichdan 360 000 so‘m qimmatroq. Lekin u oyiga 50 kVt·soat kam elektr sarflaydi (1 kVt·soat = 600 so‘m).',
        question: 'Tejamkor muzlatkich narx farqini necha oyda to‘liq qoplaydi?',
        options: ['6 oyda', '12 oyda (1 yilda)', '24 oyda (2 yilda)', '36 oyda (3 yilda)'],
        correctIndex: 1,
        successMessage:
          'Super! Har oy 30 000 so‘m svet puli tejaladi, demak 360 000 so‘mlik farq roppa-rosa 12 oyda qoplanadi!',
        funFact:
          'Muzlatkich o‘rtacha 10–12 yil ishlaydi. Birinchi yilda farqni qoplagan tejamkor texnika qolgan yillarda millionlab so‘m tejab beradi.',
        steps: [
          {
            title: '1-bosqich: Bir oylik tejalgan pulni topamiz',
            text: '50 kVt·soat × 600 so‘m = oyiga 30 000 so‘m kamroq to‘laysiz.'
          },
          {
            title: '2-bosqich: Narx farqini oylik tejamga bo‘lamiz',
            text: 'Tejamkor muzlatkich 360 000 so‘m qimmatroq: 360 000 ÷ 30 000 = 12 oy.'
          },
          {
            title: '3-bosqich: Oqilona qaror',
            text: '1 yildan keyin har oylik 30 000 so‘m tejam to‘g‘ridan-to‘g‘ri cho‘ntagingizda qoladi!'
          }
        ]
      }
    ],

    /* ======================== 3. KIMYO (6 TA) ======================== */
    chemistry: [
      {
        id: 'chem-bozor-soap',
        subject: 'chemistry',
        env: 'bozor',
        envLabel: 'Bozor',
        shortLabel: 'Sovun',
        emoji: '🧼',
        npcName: 'Dilshod aka',
        npcRole: 'Sotuvchi va kassir',
        npcEmoji: '🧑‍💼',
        place: 'Bozor · Kir yuvish vositalari',
        title: 'Qattiq suvda sovun nega ko‘piklanmaydi?',
        scenario:
          'Ba’zi hududlarda quvur suvi «qattiq» (ohakli) bo‘ladi. Choynakda tez quyqa qoldiradi, kir yuvganda esa oddiy sovun yaxshi ko‘piklanmaydi.',
        question: 'Suvning «qattiqligi» nimadan kelib chiqadi va nega sovun ishlamay qoladi?',
        options: [
          'Suvda kislorod juda ko‘p bo‘ladi',
          'Suvdagi kalsiy va magniy tuzlari sovun bilan birikib erimaydigan cho‘kma hosil qiladi',
          'Sovun faqat muzdek suvda eriydi',
          'Suv juda toza bo‘lgani uchun ko‘pik hosil qilmaydi'
        ],
        correctIndex: 1,
        successMessage:
          'To‘g‘ri! Qattiq suvdagi kalsiy va magniy tuzlari sovunni «yeb qo‘yadi». Shuning uchun suvni yumshatuvchi kukunlar ancha samarali.',
        funFact:
          'Kir yuvish kukunlaridagi «suv yumshatuvchi» moddalar kir yuvish mashinasi isitkichini ham ohak qatlamidan asraydi!',
        steps: [
          {
            title: '1-bosqich: Qattiq suv nima?',
            text: 'Bunday suvda tabiiy mineral tuzlar — ayniqsa kalsiy va magniy tuzlari ko‘proq bo‘ladi.'
          },
          {
            title: '2-bosqich: Sovun bilan uchrashganda nima bo‘ladi?',
            text: 'Sovun kirni tozalash o‘rniga avval shu tuzlar bilan reaksiyaga kirishib, oqish cho‘kmaga aylanib ketadi.'
          },
          {
            title: '3-bosqich: Amaliy yechim',
            text: 'Yumshatuvchi qo‘shimchasi bor kukun yoki ozgina ichimlik sodasi ishlatsangiz, ham kukun tejaladi, ham kir toza chiqadi!'
          }
        ]
      },
      {
        id: 'chem-oshxona-kettle',
        subject: 'chemistry',
        env: 'oshxona',
        envLabel: 'Oshxona',
        shortLabel: 'Quyqa',
        emoji: '🫖',
        npcName: 'Shahnoza opa',
        npcRole: 'Bosh oshpaz',
        npcEmoji: '👩‍🍳',
        place: 'Oshxona · Choynak tozalash',
        title: 'Choynakdagi oq quyqani nima ketkazadi?',
        scenario:
          'Elektr choynak tagida qalin oq qatlam (nakip/ohak) yig‘ilib qoldi. Shu sababli suv sekin qaynayapti va choyda oq zarrachalar suzyapti.',
        question: 'Quyqani qirib tirnamasdan tozalash uchun qaysi uy vositasi eng to‘g‘ri?',
        options: [
          'O‘simlik yog‘i',
          'Osh tuzi',
          'Limon kislotasi yoki sirka eritmasi bilan qaynatish',
          'Shakarli sovuq suv'
        ],
        correctIndex: 2,
        successMessage:
          'Barakalla! Oq quyqa — bu asosiy tabiatli kalsiy karbonat. Uni kuchsiz kislota (limon kislotasi yoki sirka) darhol eritib yuboradi!',
        funFact:
          'Choynakdagi 2–3 mm qalinlikdagi quyqa issiqlik o‘tkazishni yomonlashtirib, elektr sarfini 15–20% ga oshirib yuboradi.',
        steps: [
          {
            title: '1-bosqich: Quyqa nima ekanini bilib olamiz',
            text: 'Suv qaynaganda undagi ohak (kalsiy karbonat) idish devoriga qattiq toshdek yopishib qoladi.'
          },
          {
            title: '2-bosqich: Qaysi modda toshni eritadi?',
            text: 'Oshxonadagi xavfsiz limon kislotasi yoki sirka quyqa bilan reaksiyaga kirishib pufakcha chiqaradi.'
          },
          {
            title: '3-bosqich: Natija',
            text: 'Bir qoshiq limon kislotasi solib qaynatasiz va 15 daqiqa kutasiz — choynak ichi yangidek yaltiraydi! So‘ng yaxshilab chaying.'
          }
        ]
      },
      {
        id: 'chem-tamir-rust',
        subject: 'chemistry',
        env: 'tamir',
        envLabel: 'Ta’mir',
        shortLabel: 'Zang',
        emoji: '🚪',
        npcName: 'Rustam usta',
        npcRole: 'Muhandis-usta',
        npcEmoji: '👷',
        place: 'Qurilish va Ta’mir · Temir darvoza',
        title: 'Darvoza nega gruntovkasiz zanglaydi?',
        scenario:
          'Hovlidagi temir darvozani bo‘yamoqchisiz. Usta «Avval zangni tozalab, gruntovka surtamiz, keyin bo‘yaymiz» dedi.',
        question: 'Temir zanglashining oldini olish uchun bo‘yoq aslida nimani to‘sishi kerak?',
        options: [
          'Quyosh nurini',
          'Kislorod (havo) va namlikni (suvni)',
          'Shamolning ovozini',
          'Elektr energiyasini'
        ],
        correctIndex: 1,
        successMessage:
          'Ofarin! Zang — bu temirning kislorod va suv bilan reaksiyaga kirishishi. Gruntovka va bo‘yoq ularni to‘sadi!',
        funFact:
          'Zang ustidan to‘g‘ridan-to‘g‘ri bo‘yoq surtsangiz, ichkarida qolgan namlik temirni yeyishda davom etadi va 1 mavsumda bo‘yoq ko‘chib tushadi.',
        steps: [
          {
            title: '1-bosqich: Zang qanday paydo bo‘ladi?',
            text: 'Temir ochiq havoda kislorod va namlik bilan uchrashganda oksidlanib, mo‘rt zangga aylanadi.'
          },
          {
            title: '2-bosqich: Zangni tozalash nega shart?',
            text: 'Zang qatlami ichida havo va namlik qamalib qoladi. Uni olib tashlamasangiz, yangi bo‘yoq yaxshi yopishmaydi.'
          },
          {
            title: '3-bosqich: Himoya qalqoni',
            text: 'Gruntovka + bo‘yoq temir ustida havo va suv o‘tmaydigan qalqon hosil qilib, darvozaning umrini yillarga uzaytiradi.'
          }
        ]
      },
      {
        id: 'chem-avto-antifreeze',
        subject: 'chemistry',
        env: 'avto',
        envLabel: 'Avto va Yo‘l',
        shortLabel: 'Antifriz',
        emoji: '🧊',
        npcName: 'Aziz usta',
        npcRole: 'Bosh mexanik',
        npcEmoji: '👨‍🔧',
        place: 'Avto-servis · Qishki mavsum',
        title: 'Qishda nega suv o‘rniga antifriz quyiladi?',
        scenario:
          'Qattiq qishda −15°C sovuq tushdi. Agar avtomobil sovutish tizimida oddiy suv qolsa, u muzlab dvigatel blokini yorib yuborishi mumkin.',
        question: 'Antifriz va yo‘lga sepiladigan tuzning umumiy kimyoviy vazifasi nimada?',
        options: [
          'Suyuqlikning muzlash haroratini pasaytirish (oson muzlamasligini ta’minlash)',
          'Mashina tezligini ikki baravar oshirish',
          'Yo‘ldagi asfalt rangini qoraytirish',
          'Suvni muzga aylantirib ko‘paytirish'
        ],
        correctIndex: 0,
        successMessage:
          'Zo‘r! Suvga tuz yoki maxsus antifriz moddasi qo‘shilganda u 0°C da emas, ancha past haroratda muzlaydi.',
        funFact:
          'Suv muzlaganda hajmi taxminan 9% ga kengayadi. Shu kuchli kengayish radiatorni ham, uy quvurlarini ham yorishi mumkin!',
        steps: [
          {
            title: '1-bosqich: Oddiy suvning zaif tomoni',
            text: 'Toza suv 0°C da muzga aylanadi va hajmi kengayib, qattiq metal idishni ham yorishi mumkin.'
          },
          {
            title: '2-bosqich: Eritma qanday yordam beradi?',
            text: 'Suvga tuz yoki etilenglikol (antifriz) aralashtirilganda zarrachalar muz kristallari hosil bo‘lishiga xalaqit beradi.'
          },
          {
            title: '3-bosqich: Hayotiy foydasi',
            text: 'Sifatli antifriz −35°C gacha muzlamaydi, tuz esa muzning erishini tezlashtirib, sirpanishni kamaytiradi.'
          }
        ]
      },
      {
        id: 'chem-salomatlik-chlorine',
        subject: 'chemistry',
        env: 'salomatlik',
        envLabel: 'Salomatlik',
        shortLabel: 'Xlor xavfi',
        emoji: '⚠️',
        npcName: 'Dr. Malika',
        npcRole: 'Bosh shifokor',
        npcEmoji: '👩‍⚕️',
        place: 'Shifoxona · Uy xavfsizligi',
        title: 'Hech qachon aralashtirmang!',
        scenario:
          'Hammomni kuchliroq tozalash maqsadida kimdir xlorli oqartiruvchi (Belizna) ustiga sirka yoki kislotali gel qo‘shmoqchi bo‘ldi.',
        question: 'Nega bunday aralashma hayot uchun juda xavfli?',
        options: [
          'Kafellarning rangi o‘zgarib chiroyli bo‘lib qoladi',
          'O‘ta zaharli xlor gazi ajralib chiqadi va o‘pkani kuydirishi mumkin',
          'Tozalash vositalari shunchaki suvga aylanib qoladi',
          'Suv quvuri ichida muz hosil bo‘ladi'
        ],
        correctIndex: 1,
        successMessage:
          'Hayotni asrovchi bilim! Xlorli oqartiruvchi + kislota aralashganda keskin hidli zaharli xlor gazi chiqadi!',
        funFact:
          'Yorliqda «boshqa vositalar bilan aralashtirmang» deb yozilgan ogohlantirish — marketing emas, jiddiy kimyoviy xavfsizlik qoidasidir.',
        steps: [
          {
            title: '1-bosqich: Oqartiruvchi tarkibida nima bor?',
            text: 'Belizna va shu kabi vositalar tarkibida xlor birikmasi (natriy gipoxlorit) bo‘ladi.'
          },
          {
            title: '2-bosqich: Kislota qo‘shilganda nima yuz beradi?',
            text: 'Sirka yoki kislotali gel tezkor reaksiyaga kirishib, sarg‘ish-yashil zaharli xlor gazini ajratib chiqaradi.'
          },
          {
            title: '3-bosqich: Xavfsiz qoida',
            text: 'Har bir vositani alohida ishlating, orasida ko‘p suv bilan chaying va ventilyatsiyani ochiq tuting!'
          }
        ]
      },
      {
        id: 'chem-moliya-descaler',
        subject: 'chemistry',
        env: 'moliya',
        envLabel: 'Moliya',
        shortLabel: 'Tarkib',
        emoji: '💰',
        npcName: 'Sardor aka',
        npcRole: 'Moliyaviy maslahatchi',
        npcEmoji: '🧑‍💻',
        place: 'Bank va Biznes markazi · Aqlli xarid',
        title: 'Brend uchun 10 baravar ortiqcha to‘lamang',
        scenario:
          'Chiroyli qutili «Quyqa tozalagich» 25 000 so‘m (5 martaga). Tarkibini o‘qisangiz — oddiy limon kislotasi. Yonida oddiy paket 2 500 so‘m.',
        question: 'Yiliga 10 ta qadoq ishlatsangiz, tarkibni o‘qish qancha pul tejaydi?',
        options: ['125 000 so‘m', '180 000 so‘m', '225 000 so‘m', '250 000 so‘m'],
        correctIndex: 2,
        successMessage:
          'Barakalla! Bir xil kimyoviy ta’sir uchun 250 000 emas, 25 000 so‘m sarflab, yiliga 225 000 so‘m tejaysiz!',
        funFact:
          'Bu qoida dorixonalarda ham ishlaydi: qimmat brend dorilarning ko‘pincha xuddi shu faol moddali arzonroq (jenerik) muqobili bor.',
        steps: [
          {
            title: '1-bosqich: Bir yillik qimmat brend xarajatini topamiz',
            text: '10 × 25 000 = 250 000 so‘m.'
          },
          {
            title: '2-bosqich: Oddiy limon kislotasi xarajatini topamiz',
            text: '10 × 2 500 = 25 000 so‘m.'
          },
          {
            title: '3-bosqich: Yillik foydani ayiramiz',
            text: '250 000 − 25 000 = 225 000 so‘m sof tejam! Reklamaga emas, tarkibiga qarang.'
          }
        ]
      }
    ],

    /* ======================== 4. BIOLOGIYA (6 TA) ======================== */
    biology: [
      {
        id: 'bio-bozor-fruit',
        subject: 'biology',
        env: 'bozor',
        envLabel: 'Bozor',
        shortLabel: 'Sharbat',
        emoji: '🍎',
        npcName: 'Dilshod aka',
        npcRole: 'Sotuvchi va kassir',
        npcEmoji: '🧑‍💼',
        place: 'Bozor · Oziq-ovqat tanlash',
        title: 'Qadoqlangan sharbatmi yoki butun meva?',
        scenario:
          'Supermarketda «100% tabiiy olma sharbati» turibdi. Yonida esa yangi uzilgan olma. Ikkalasining tarkibida tabiiy shakar deyarli bir xil.',
        question: 'Sog‘liq uchun nega butun olma yeyish sharbat ichishdan ancha foydaliroq?',
        options: [
          'Butun olmada umuman shakar bo‘lmaydi',
          'Olma tarkibidagi kletchatka (tolalar) qonga shakar so‘rilishini sekinlashtiradi va uzoqroq to‘q tutadi',
          'Sharbat tarkibida suv bo‘lmaydi',
          'Butun olma tishlarni bo‘yab qo‘yadi'
        ],
        correctIndex: 1,
        successMessage:
          'To‘g‘ri! Kletchatka qondagi shakarni sakratib yubormaydi va ichak mikroflorasini oziqlantiradi!',
        funFact:
          'O‘rta kattalikdagi 1 ta olma sizni bemalol to‘ydiradi, lekin 1 stakan sharbat uchun 3–4 ta olma siqiladi va siz uni 10 soniyada ichib qo‘yasiz.',
        steps: [
          {
            title: '1-bosqich: Sharbat siqilganda nima yo‘qoladi?',
            text: 'Meva siqilganda uning foydali po‘sti va yumshoq tolalari (kletchatka) chiqindiga chiqib ketadi.'
          },
          {
            title: '2-bosqich: Tanadagi farq',
            text: 'Kletchatkasiz suyuq shakar qonga juda tez so‘riladi va tez orada odam yana och qoladi.'
          },
          {
            title: '3-bosqich: Oqilona tanlov',
            text: 'Chanqaganda oddiy toza suv iching, shirinlik va vitamin kerak bo‘lganda esa butun mevani tanlang!'
          }
        ]
      },
      {
        id: 'bio-oshxona-vitamin',
        subject: 'biology',
        env: 'oshxona',
        envLabel: 'Oshxona',
        shortLabel: 'Vitamin C',
        emoji: '🥦',
        npcName: 'Shahnoza opa',
        npcRole: 'Bosh oshpaz',
        npcEmoji: '👩‍🍳',
        place: 'Oshxona · Sog‘lom pishirish',
        title: 'Vitamin C ni qozonda yo‘qotmang!',
        scenario:
          'Qishda immunitet uchun bulg‘or qalampiri, brokkoli yoki ko‘katlardan taom tayyorlayapsiz.',
        question: 'Qaysi usulda Vitamin C va foydali moddalar eng ko‘p saqlanib qoladi?',
        options: [
          'Katta olovda 40 daqiqa qaynatish',
          'Mayda to‘g‘rab, 3 soat issiq suvda ivitib qo‘yish',
          'Qopqog‘i yopiq holda bug‘da yoki qisqa vaqt pishirish, ko‘katni oxirida solish',
          'Qaynatgan suvni darhol to‘kib yuborish'
        ],
        correctIndex: 2,
        successMessage:
          'A’lo! Vitamin C issiqlik, yorug‘lik va suvda uzoq qaynatishdan qo‘rqadi. Bug‘da qisqa pishirish uni eng yaxshi asraydi!',
        funFact:
          'Sabzavot uzoq qaynatilsa, Vitamin C ning 50% dan ortig‘i parchalanib ketadi yoki qaynatilgan suvga o‘tib ketadi.',
        steps: [
          {
            title: '1-bosqich: Vitamin C qanday xususiyatga ega?',
            text: 'U suvda eriydigan va yuqori haroratda tez buziladigan nozik vitamindir.'
          },
          {
            title: '2-bosqich: Nega uzoq qaynatish zararli?',
            text: 'Uzoq qaynatilganda vitamin issiqdan parchalanadi, qolgan qismi esa suvga o‘tib yo‘qoladi.'
          },
          {
            title: '3-bosqich: Oshxona qoidasi',
            text: 'Ko‘katlarni ovqat tayyor bo‘lgach eng oxirida soling, sabzavotlarni esa bug‘da qisqa pishiring!'
          }
        ]
      },
      {
        id: 'bio-tamir-mold',
        subject: 'biology',
        env: 'tamir',
        envLabel: 'Ta’mir',
        shortLabel: 'Mog‘or',
        emoji: '🦠',
        npcName: 'Rustam usta',
        npcRole: 'Muhandis-usta',
        npcEmoji: '👷',
        place: 'Qurilish va Ta’mir · Xona havosi',
        title: 'Devordagi qora mog‘orni bo‘yab yashirmang!',
        scenario:
          'Vannaxona burchagida qora mog‘or paydo bo‘ldi. Kimdir «Ustidan oq bo‘yoq surtib qo‘yaqolaylik, ko‘rinmaydi» dedi.',
        question: 'Nega bu yechim oilangiz sog‘lig‘i uchun xavfli va samarasiz?',
        options: [
          'Mog‘or bo‘yoqni rangli qilib qo‘yadi',
          'Mog‘or — bu tirik zamburug‘; u namlik bor joyda bo‘yoq ostida ham o‘sib, havoga zararli sporalar tarqatadi',
          'Bo‘yoq xonani juda sovitib yuboradi',
          'Qora mog‘or aslida xona uchun foydali kislorod chiqaradi'
        ],
        correctIndex: 1,
        successMessage:
          'Zo‘r tushundingiz! Mog‘or — tirik zamburug‘. Uni yo‘qotish uchun namlik sababini to‘xtatib, ventilyatsiyani yo‘lga qo‘yish kerak.',
        funFact:
          'Mog‘or sporalari ko‘zga ko‘rinmaydi, ammo havoda uchib allergiya, yo‘tal hamda astma qo‘zg‘alishiga sabab bo‘lishi mumkin.',
        steps: [
          {
            title: '1-bosqich: Qora dog‘ — oddiy kir emas',
            text: 'Mog‘or nam va havo aylanmaydigan joyda ko‘payadigan mikroskopik zamburug‘lardir.'
          },
          {
            title: '2-bosqich: Bo‘yoq nega yordam bermaydi?',
            text: 'Namlik qolsa, zamburug‘ ildizlari devor ichida yashayveradi va ko‘p o‘tmay bo‘yoqni yorib yana chiqadi.'
          },
          {
            title: '3-bosqich: To‘g‘ri ta’mir tartibi',
            text: 'Avval namlik sababini to‘xtating, sirtni maxsus vosita bilan tozalab quriting va shamollatishni yo‘lga qo‘ying!'
          }
        ]
      },
      {
        id: 'bio-avto-caffeine',
        subject: 'biology',
        env: 'avto',
        envLabel: 'Avto va Yo‘l',
        shortLabel: 'Kofein',
        emoji: '☕',
        npcName: 'Aziz usta',
        npcRole: 'Bosh mexanik',
        npcEmoji: '👨‍🔧',
        place: 'Avto-servis · Tungi haydovchilik',
        title: 'Kofe charchoqni yo‘qotadimi yoki yashiradimi?',
        scenario:
          'Tungi uzoq safarda haydovchi juda charchagan bo‘lsa ham, 3 chashka qattiq qahva ichib rulga o‘tirdi.',
        question: 'Biologiya nuqtayi nazaridan kofein miyada aslida nima qiladi?',
        options: [
          'Organizmga 8 soatlik uyqu o‘rnini bosuvchi yangi energiya yaratadi',
          'Charchoq signalini (adenozin retseptorlarini) vaqtincha bloklab qo‘yadi, lekin charchoq saqlanib qoladi',
          'Ko‘z qorachiqlarini butunlay yopib qo‘yadi',
          'Qondagi kislorodni nolga tushiradi'
        ],
        correctIndex: 1,
        successMessage:
          'To‘g‘ri! Kofein qarzga olgan hushyorlikka o‘xshaydi: ta’siri tugaganda charchoq ikki baravar kuchli bosib keladi.',
        funFact:
          '80 km/soat tezlikda 3 soniyalik mikro-uyqu paytida mashina 66 metrni nazoratsiz bosib o‘tadi!',
        steps: [
          {
            title: '1-bosqich: Miya charchoqni qanday sezadi?',
            text: 'Kun davomida miyada «adenozin» moddasi yig‘iladi — u «uxlash vaqti keldi» deb signal beradi.'
          },
          {
            title: '2-bosqich: Kofein qanday aldaydi?',
            text: 'Kofein shu signal eshigini vaqtincha to‘sib qo‘yadi, ammo miya charchoqdan xalos bo‘lmaydi.'
          },
          {
            title: '3-bosqich: Xavfsiz yo‘l qoidasi',
            text: 'Uyqu bossa, xavfsiz joyda to‘xtab 20 daqiqa mizg‘ib olish hayotingizni saqlaydi!'
          }
        ]
      },
      {
        id: 'bio-salomatlik-antibiotic',
        subject: 'biology',
        env: 'salomatlik',
        envLabel: 'Salomatlik',
        shortLabel: 'Antibiotik',
        emoji: '🩺',
        npcName: 'Dr. Malika',
        npcRole: 'Bosh shifokor',
        npcEmoji: '👩‍⚕️',
        place: 'Shifoxona · Dori qabul qilish',
        title: 'Antibiotikni nega oxirigacha ichish shart?',
        scenario:
          'Shifokor 7 kunlik antibiotik kursini yozdi. 3-kuni o‘zingizni yaxshi his qilib, «Ortiqcha dori ichmayman» deb to‘xtatmoqchisiz.',
        question: 'Kursni yarmida to‘xtatish qanday xavfli oqibatga olib keladi?',
        options: [
          'Hech qanday farqi yo‘q, dori tejaladi',
          'Eng chidamli bakteriyalar tirik qolib ko‘payadi va keyingi safar shu antibiotik ta’sir qilmay qoladi',
          'Tana harorati darhol 30°C ga tushadi',
          'Dori vitaminga aylanib qoladi'
        ],
        correctIndex: 1,
        successMessage:
          'Ajoyib bilim! Yarim qolgan kurs — eng kuchli bakteriyalarga «mashq» bo‘ladi!',
        funFact:
          'Antibiotiklar faqat bakteriyalarni o‘ldiradi. Oddiy shamollash va grippni chaqiruvchi viruslarga ular ta’sir qilmaydi!',
        steps: [
          {
            title: '1-bosqich: Dastlabki 3 kunda nima sodir bo‘ladi?',
            text: 'Antibiotik avval kuchsiz bakteriyalarni yo‘q qiladi, shuning uchun o‘zingizni yaxshiroq his qilasiz.'
          },
          {
            title: '2-bosqich: Eng chidamlilari qayerda?',
            text: 'Tanada oz sonli eng kuchli va chidamli bakteriyalar hali tirik qolgan bo‘ladi.'
          },
          {
            title: '3-bosqich: To‘liq kursning ahamiyati',
            text: 'Muddat oxirigacha ichilmasa, o‘sha kuchli bakteriyalar yana ko‘payib, kasallik og‘irroq qaytadi.'
          }
        ]
      },
      {
        id: 'bio-moliya-detox',
        subject: 'biology',
        env: 'moliya',
        envLabel: 'Moliya',
        shortLabel: 'Detoks',
        emoji: '🌿',
        npcName: 'Sardor aka',
        npcRole: 'Moliyaviy maslahatchi',
        npcEmoji: '🧑‍💻',
        place: 'Bank va Biznes markazi · Sog‘liq marketingi',
        title: '«Detoks choy» ga oyiga 400 000 so‘m kerakmi?',
        scenario:
          'Blogger «Mo‘jizaviy detoks choy — oyiga 400 000 so‘m» deb reklama qilmoqda (yiliga 4.8 mln so‘m).',
        question: 'Sog‘lom insonda organizmni tozalash vazifasini qaysi organlar bepul bajaradi?',
        options: [
          'Faqat teri va sochlar',
          'Jigar va buyraklar (yetarli suv, uyqu va sog‘lom ovqatlanish yordamida)',
          'Faqat qimmat chet el choylari',
          'Hech qaysi organ tozalamaydi'
        ],
        correctIndex: 1,
        successMessage:
          'Barakalla! Jigar va buyraklaringiz kunu tun mukammal filtr bo‘lib ishlaydi — yiliga 4.8 mln so‘m tejaldi!',
        funFact:
          '«Detoks choy»larning ko‘pchiligi faqat vaqtincha suv yo‘qotish hisobiga vazn kamaygandek ko‘rsatadi.',
        steps: [
          {
            title: '1-bosqich: Tabiiy filtrlar qanday ishlaydi?',
            text: 'Jigar zararli moddalarni zararsizlantiradi, buyraklar esa ularni suv yordamida tashqariga chiqaradi.'
          },
          {
            title: '2-bosqich: Reklama nima uchun ishlaydi?',
            text: '«Detoks» so‘zi chiroyli eshitiladi, lekin sog‘lom odamga buning uchun qimmat choy ichish ilmiy isbotlanmagan.'
          },
          {
            title: '3-bosqich: Hamyon va tana uchun eng yaxshi yo‘l',
            text: '4.8 mln so‘mni sifatli meva-sabzavot, toza suv va yaxshi uyquga yo‘naltiring!'
          }
        ]
      }
    ],

    /* ======================== 5. INFORMATIKA VA AI (6 TA) ======================== */
    cs_ai: [
      {
        id: 'cs-bozor-recommend',
        subject: 'cs_ai',
        env: 'bozor',
        envLabel: 'Bozor',
        shortLabel: 'AI Tavsiya',
        emoji: '🛍️',
        npcName: 'Dilshod aka',
        npcRole: 'Sotuvchi va kassir',
        npcEmoji: '🧑‍💼',
        place: 'Bozor · Onlayn marketpleys',
        title: '«Sizga ham yoqishi mumkin» — AI qanday ishlaydi?',
        scenario:
          'Do‘kon ilovasidan sport krossovkasi qidirdingiz. Bir daqiqadan keyin bosh sahifada sizga paypoq, sport sumka va suv idishi chiqib qoldi.',
        question: 'Tavsiya algoritmi buni qanday qilib «topib» oldi?',
        options: [
          'Do‘kon sotuvchisi sizga yashirin kamera orqali qarab o‘tiribdi',
          'Algoritm sizga o‘xshash xaridorlarning oldingi xaridlari va qiziqishlarini tahlil qilib ehtimollik hisoblaydi',
          'Telefon tasodifiy rasm chiqarib qo‘yadi',
          'Krossovka narxi tushishi bilan paypoq avtomatik sovg‘aga qo‘shiladi'
        ],
        correctIndex: 1,
        successMessage:
          'Ajoyib! Tavsiya tizimlari (Recommendation Systems) millionlab odamlarning xarid naqshlarini solishtirib ishlaydi.',
        funFact:
          'Dunyo bo‘yicha yirik onlayn do‘konlardagi savdoning qariyb 30–35 foizi aynan AI tavsiyalari orqali amalga oshadi!',
        steps: [
          {
            title: '1-bosqich: Ma’lumot yig‘iladi',
            text: 'Ilova siz qaysi mahsulotni bosganingiz, qaysi so‘zni qidirganingiz va savatga nima solganingizni eslab qoladi.'
          },
          {
            title: '2-bosqich: O‘xshash xaridorlar topiladi',
            text: 'AI bazadan «krossovka olgan yana 100 000 kishi»ni ko‘radi va ular keyin eng ko‘p paypoq hamda sumka olganini aniqlaydi.'
          },
          {
            title: '3-bosqich: Aqlli xarid qoidasi',
            text: 'Algoritm sizga qulaylik beradi, ammo keraksiz narsa olib qo‘ymaslik uchun har safar «Bu menga rostdan kerakmi?» deb o‘ylang!'
          }
        ]
      },
      {
        id: 'cs-oshxona-smart',
        subject: 'cs_ai',
        env: 'oshxona',
        envLabel: 'Oshxona',
        shortLabel: 'Aqlli oshxona',
        emoji: '⏱️',
        npcName: 'Shahnoza opa',
        npcRole: 'Bosh oshpaz',
        npcEmoji: '👩‍🍳',
        place: 'Oshxona · Avtomatlashtirish',
        title: 'Aqlli multivarka nega taomni kuydirmaydi?',
        scenario:
          'Oshpaz guruch pishirish uchun multivarkani yoqib boshqa ishga ketdi. Suv tugagach, qurilma hech kim bosmasdan o‘zi «Isitib turish» rejimiga o‘tdi.',
        question: 'Qurilmaning ichidagi dastur (algoritm) qaysi oddiy qoida bilan qaror qabul qildi?',
        options: [
          'Sensor harorati 100°C dan keskin oshganini ko‘rib, «AGAR T > 102°C → quvvatni pasaytir» shartini bajardi',
          'Multivarka guruchning hidini sezib eslatdi',
          'Faqat internetdan kelgan buyruqqa qaradi',
          'Tasodifiy vaqtda o‘chib qoldi'
        ],
        correctIndex: 0,
        successMessage:
          'Barakalla! Har bir «aqlli» texnikaning yuragi — bu sensor + oddiy «AGAR ... UNDA ...» mantiqiy qoidasi!',
        funFact:
          'Suv bor ekan, qozon tubi 100°C dan oshmaydi. Suv to‘liq bug‘lanishi bilan harorat sakrab oshadi — dasturchilar aynan shu fizik belgini algoritmga ulashgan!',
        steps: [
          {
            title: '1-bosqich: Sensor o‘lchaydi',
            text: 'Idish tagidagi kichik harorat datchigi har soniyada issiqlikni o‘lchab mikrokontrollerga yuboradi.'
          },
          {
            title: '2-bosqich: Suv tugagani qanday bilinadi?',
            text: 'Guruchda suv bo‘lsa, harorat 100°C atrofida turadi. Suv tugagach, harorat birdan 103–105°C ga chiqadi.'
          },
          {
            title: '3-bosqich: Shartli buyruq ishlaydi',
            text: 'Dastur: «AGAR harorat > 102°C bo‘lsa, qizdirishni to‘xtat!» degan kodni bajaradi va ovqat kuymaydi.'
          }
        ]
      },
      {
        id: 'cs-tamir-prompt',
        subject: 'cs_ai',
        env: 'tamir',
        envLabel: 'Ta’mir',
        shortLabel: 'AI Prompt',
        emoji: '🤖',
        npcName: 'Rustam usta',
        npcRole: 'Muhandis-usta',
        npcEmoji: '👷',
        place: 'Qurilish va Ta’mir · AI yordamchi',
        title: 'AI dan ta’mir rejasi so‘rashda xato',
        scenario:
          'Usta AI chatbotga qisqa qilib «Ta’mir qancha tushadi?» deb yozdi. AI esa umumiy javob berib, notog‘ri smeta chiqardi.',
        question: 'AI dan aniq va foydali javob olish uchun qaysi so‘rov (prompt) eng to‘g‘ri?',
        options: [
          '«Tezroq aniq narxni ayt!» deb katta harfda yozish',
          'Xona maydoni, shift balandligi, material turi va shahar/narx doirasini aniq kontekst bilan yozish',
          'Xuddi shu qisqa savolni 5 marta qayta yuborish',
          'Savolga kulgili stikerlar qo‘shib yuborish'
        ],
        correctIndex: 1,
        successMessage:
          'Ofarin! AI ning kuchi — aniq kontekstda. Qancha batafsil va tuzilmali ma’lumot bersangiz, natija shuncha aniq bo‘ladi!',
        funFact:
          'Sun’iy intellekt javoblari ham ba’zan «gallyutsinatsiya» (ishonchli ohangda noto‘g‘ri fakt aytish) qiladi — muhim hisob va elektr xavfsizligini doim mutaxassis bilan tekshiring!',
        steps: [
          {
            title: '1-bosqich: AI fikringizni o‘qiy olmaydi',
            text: 'U sizning uyingiz 10 m² mi yoki 120 m² mi, qaysi shaharda va qanday material kerakligini bilmaydi.'
          },
          {
            title: '2-bosqich: 4 ta oltin qismni bering',
            text: 'Rol + Vazifa + Aniq raqamlar (o‘lcham, byudjet) + Kerakli format (jadval yoki ro‘yxat).'
          },
          {
            title: '3-bosqich: Tekshirish odati',
            text: 'AI smetasi — zo‘r boshlang‘ich qoralama, ammo yakuniy bozor narxlarini real do‘konda solishtiring!'
          }
        ]
      },
      {
        id: 'cs-avto-gps',
        subject: 'cs_ai',
        env: 'avto',
        envLabel: 'Avto va Yo‘l',
        shortLabel: 'Navigator',
        emoji: '🗺️',
        npcName: 'Aziz usta',
        npcRole: 'Bosh mexanik',
        npcEmoji: '👨‍🔧',
        place: 'Avto-servis · Aqlli yo‘l',
        title: 'Navigator qisqa yo‘lni emas, boshqa yo‘lni tanladi',
        scenario:
          'To‘g‘ri ko‘cha 4 km, aylanma yo‘l esa 6 km. Lekin navigator sizga 6 km lik aylanma yo‘lni ko‘rsatmoqda.',
        question: 'Navigator algoritmi bu qarorga qanday keldi?',
        options: [
          'Dasturchilar tasodifiy ko‘chalarni tanlashni yoqtiradi',
          'Yo‘ldagi minglab telefonlar tezligini tahlil qilib, to‘g‘ri ko‘chada tirbandlik borligini va vaqt bo‘yicha aylanma yo‘l tezroq ekanini hisobladi',
          'Aylanma yo‘l doim tekisroq asfaltdan bo‘ladi',
          'GPS sun’iy yo‘ldoshlari faqat uzun yo‘llarni ko‘ra oladi'
        ],
        correctIndex: 1,
        successMessage:
          'To‘g‘ri! Navigator kilometrni emas, «vaznli graf» orqali eng kam VAQT ketadigan marshrutni qidiradi!',
        funFact:
          'Mashhur Dijkstra va A* graf algoritmlari tufayli navigator millionlab ko‘cha kombinatsiyalarini bir soniyadan kam vaqtda solishtiradi.',
        steps: [
          {
            title: '1-bosqich: Shahar xaritasi — nuqtalar va chiziqlar',
            text: 'Chorrahalar nuqta (tugun), ko‘chalar esa chiziq (qirra) sifatida saqlanadi. Har bir chiziqda «ketadigan daqiqa» yoziladi.'
          },
          {
            title: '2-bosqich: Jonli tirbandlik qanday aniqlanadi?',
            text: 'Agar bir ko‘chadagi ko‘plab haydovchilarning telefonlari sekin siljiyotgan bo‘lsa, tizim uni «qizil tirband» deb belgilaydi.'
          },
          {
            title: '3-bosqich: Optimal tanlov',
            text: '4 km tirband yo‘l = 25 daqiqa, 6 km ochiq yo‘l = 12 daqiqa. Algoritm sizga 13 daqiqa tejab berdi!'
          }
        ]
      },
      {
        id: 'cs-salomatlik-ai',
        subject: 'cs_ai',
        env: 'salomatlik',
        envLabel: 'Salomatlik',
        shortLabel: 'Tibbiy AI',
        emoji: '🩻',
        npcName: 'Dr. Malika',
        npcRole: 'Bosh shifokor',
        npcEmoji: '👩‍⚕️',
        place: 'Shifoxona · Bio-Laboratoriya',
        title: 'AI simptom tekshirgichga 100% ishonish mumkinmi?',
        scenario:
          'Bemor telefon ilovasida AI ga belgilarini yozdi. AI esa «Bu oddiy shamollash» deb yozdi, ammo bemorda 3 kundan beri yuqori isitma va nafas qisishi bor.',
        question: 'Tibbiyotda AI dan qanday foydalanish eng to‘g‘ri?',
        options: [
          'Shifokorga umuman bormasdan, faqat AI yozgan dorini ichish',
          'AI ni faqat dastlabki ma’lumot va savollar tayyorlash uchun ishlatib, tashxis va davolashni haqiqiy shifokorga topshirish',
          'AI ga bir xil savolni boshqa tilda berish kifoya',
          'Internetdagi birinchi maqolaga ko‘r-ko‘rona ergashish'
        ],
        correctIndex: 1,
        successMessage:
          'Hayotiy to‘g‘ri yondashuv! AI — kuchli yordamchi (masalan, rentgen tasviridagi dog‘ni tez ilg‘aydi), lekin yakuniy javobgarlik shifokorda!',
        funFact:
          'Zamonaviy klinikalarda «Shifokor + AI» tandemi yolg‘iz shifokordan ham, yolg‘iz AI dan ham yuqori aniqlik ko‘rsatmoqda.',
        steps: [
          {
            title: '1-bosqich: AI nimalarni ko‘ra olmaydi?',
            text: 'Matnli AI sizni eshita olmaydi, o‘pkangizni stetoskop bilan tekshirmaydi va qon tahlilingizni sezmaydi.'
          },
          {
            title: '2-bosqich: Xavfli belgilar (Red flags)',
            text: 'Yuqori isitma, nafas qisishi, ko‘krak og‘rig‘i kabi hollarda darhol shifokor ko‘rigiga borish shart.'
          },
          {
            title: '3-bosqich: Eng foydali usul',
            text: 'AI dan «Shifokorga qaysi savollarni bersam bo‘ladi?» deb yordam oling — qabulga tayyor holda borasiz!'
          }
        ]
      },
      {
        id: 'cs-moliya-phishing',
        subject: 'cs_ai',
        env: 'moliya',
        envLabel: 'Moliya',
        shortLabel: 'Fishing',
        emoji: '🔐',
        npcName: 'Sardor aka',
        npcRole: 'Moliyaviy maslahatchi',
        npcEmoji: '🧑‍💻',
        place: 'Bank va Biznes markazi · Kiberxavfsizlik',
        title: '«Kartangiz bloklandi» — soxta SMS tuzog‘i',
        scenario:
          'Telegramdan «Bank xodimi» yozdi: «Kartangizdan shubhali yechish bo‘ldi, bekor qilish uchun telefoningizga kelgan 6 xonali SMS kodni tez yuboring!»',
        question: 'Qanday yo‘l tutish 100% to‘g‘ri?',
        options: [
          'SMS kodni tezda yuborish, bo‘lmasa pul ketadi',
          'Kod va karta CVV raqamini HECH KIMGA bermaslik, suhbatni to‘xtatib bankning rasmiy raqamiga o‘zingiz qo‘ng‘iroq qilish',
          'Avval yarim kodni berib sinab ko‘rish',
          'O‘sha xabarni barcha do‘stlarga tarqatish'
        ],
        correctIndex: 1,
        successMessage:
          'Barakalla! Haqiqiy bank xodimi HECH QACHON SMS-kod, parol yoki karta PIN-kodini so‘ramaydi!',
        funFact:
          'Kiberhujumlarning 80% dan ortig‘i murakkab xakerlik emas, balki «ijtimoiy muhandislik» — insonni shoshiltirib yoki qo‘rqitib aldash orqali sodir bo‘ladi.',
        steps: [
          {
            title: '1-bosqich: SMS kod aslida nima?',
            text: '6 xonali kod — bu «Ha, pulni yechib olishga ruxsat beraman» degan raqamli imzoingizdir!'
          },
          {
            title: '2-bosqich: Firibgar qaysi tuyg‘udan foydalanadi?',
            text: '«Tez bo‘ling, 2 daqiqada pulingiz ketadi!» deb vahima uyg‘otadi, shunda mantiqiy o‘ylashga vaqt qolmaydi.'
          },
          {
            title: '3-bosqich: Oltin qalqon',
            text: 'Qo‘ng‘iroqni uzing, hech qanday havolani bosmang va kartangiz orqasida yozilgan rasmiy raqamga o‘zingiz qo‘ng‘iroq qiling!'
          }
        ]
      }
    ],

    /* ======================== 6. IQTISOD VA MOLIYA (6 TA) ======================== */
    economics: [
      {
        id: 'econ-bozor-shrink',
        subject: 'economics',
        env: 'bozor',
        envLabel: 'Bozor',
        shortLabel: 'Shrinkflyatsiya',
        emoji: '⚖️',
        npcName: 'Dilshod aka',
        npcRole: 'Sotuvchi va kassir',
        npcEmoji: '🧑‍💼',
        place: 'Bozor · Oziq-ovqat rastasi',
        title: 'Narxi o‘zgarmadi, lekin ichidagi mahsulot kamaydi!',
        scenario:
          'Ilgari 1 litr o‘simlik yog‘i 20 000 so‘m edi. Hozir ham yorlig‘ida «20 000 so‘m» turibdi, lekin idishning hajmi yashirincha 800 ml ga tushirilgan.',
        question: 'Aslida 1 litr yog‘ning haqiqiy narxi necha foizga oshgan?',
        options: ['O‘zgarmagan (0%)', '10% ga oshgan', '20% ga oshgan', '25% ga oshgan'],
        correctIndex: 3,
        successMessage:
          'Zo‘r! 800 ml = 20 000 so‘m bo‘lsa, 1 000 ml (1 L) = 25 000 so‘m. Ya’ni narx naqd 25% ga yashirincha oshgan!',
        funFact:
          'Bu hodisa iqtisodda «shrinkflyatsiya» (qisqaruvchi inflyatsiya) deyiladi: xaridor narx oshganini darhol sezmasligi uchun qadoq vazni kichraytiriladi.',
        steps: [
          {
            title: '1-bosqich: 100 ml narxini topamiz',
            text: '800 ml ichida 8 ta 100 ml bor. 20 000 ÷ 8 = 2 500 so‘m (har 100 ml uchun).'
          },
          {
            title: '2-bosqich: 1 litr (1000 ml) qancha bo‘ladi?',
            text: '10 × 2 500 = 25 000 so‘m! Qadoq 20 000 ko‘rinsa-da, 1 litri 25 000 so‘mga chiqqan.'
          },
          {
            title: '3-bosqich: Yashirin o‘sish foizi',
            text: '25 000 − 20 000 = 5 000 so‘m farq. 5 000 ÷ 20 000 = 25% qimmatlashgan!'
          }
        ]
      },
      {
        id: 'econ-oshxona-margin',
        subject: 'economics',
        env: 'oshxona',
        envLabel: 'Oshxona',
        shortLabel: 'Tannarx',
        emoji: '🍛',
        npcName: 'Shahnoza opa',
        npcRole: 'Bosh oshpaz',
        npcEmoji: '👩‍🍳',
        place: 'Oshxona · Mini-kafe biznesi',
        title: '«30 000 ga sotdim, 15 000 foyda qoldi» — rostmi?',
        scenario:
          'Oshpaz 1 porsiya ovqat masallig‘iga 15 000 so‘m sarflab, 30 000 so‘mga sotyapti va «Har biridan 15 000 sof foyda!» deb quvonyapti.',
        question: 'U qaysi muhim iqtisodiy xarajatlarni hisobga olishni unutdi?',
        options: [
          'Hech qanday xarajat qolmadi, hamma pul sof foyda',
          'Ijara, gaz/elektr, ishchilar maoshi, qadoq va soliqlar (doimiy xarajatlar)',
          'Faqat qoshiqlarning rangini',
          'Mijozlarning telefon modelini'
        ],
        correctIndex: 1,
        successMessage:
          'Ofarin! Masalliqni ayirgandan qolgan pul — bu sof foyda emas, «yalpi marja»dir. Undan hali ijara, kommunal va maosh to‘lanadi!',
        funFact:
          'Yangi ochilgan kichik kafelarning ko‘pchiligi mazali ovqat pishira olmagani uchun emas, balki doimiy xarajatlarni hisoblamagani uchun yopiladi.',
        steps: [
          {
            title: '1-bosqich: Ikki xil xarajat bo‘ladi',
            text: 'O‘zgaruvchan (masalliq, qadoq) va doimiy (ijara, svet-gaz, maosh, soliq).'
          },
          {
            title: '2-bosqich: Sof foyda formulasi',
            text: 'Sof foyda = Tushum − Masalliq − Doimiy xarajatlar.'
          },
          {
            title: '3-bosqich: Biznes saboq',
            text: 'Kafeda oyiga 1 000 porsiya sotib, 9 mln so‘m doimiy xarajat bo‘lsa, har bir porsiyada 9 000 so‘m shularni yopishga ketadi — sof foyda 6 000 so‘m qoladi!'
          }
        ]
      },
      {
        id: 'econ-tamir-diy',
        subject: 'economics',
        env: 'tamir',
        envLabel: 'Ta’mir',
        shortLabel: 'Muqobil qiymat',
        emoji: '⏳',
        npcName: 'Rustam usta',
        npcRole: 'Muhandis-usta',
        npcEmoji: '👷',
        place: 'Qurilish va Ta’mir · Vaqt va pul',
        title: 'O‘zim qilsam rostdan tejaladimi?',
        scenario:
          'Dasturchi soatiga 100 000 so‘m daromad topadi. U devor bo‘yashni ustaga topshirsa 400 000 so‘m ketadi; o‘zi esa 10 soat vaqtini sarflab, yana 100 000 so‘mlik asbob oladi.',
        question: 'Iqtisodiyotdagi «muqobil xarajat» nuqtayi nazaridan qaysi qaror foydaliroq?',
        options: [
          '10 soatini sarflab o‘zi bo‘yash, chunki «naqd kamroq chiqdi»',
          'Ustani yollash — chunki 10 soat ichida o‘z kasbida 1 000 000 so‘m ishlab, 400 000 to‘lab ham 600 000 so‘m yutadi',
          'Xonani umuman bo‘yamaslik',
          'Qimmatroq asbob sotib olib 20 soat sarflash'
        ],
        correctIndex: 1,
        successMessage:
          'Zo‘r fikrlash! Vaqtingizning ham narxi bor. Bunga iqtisodiyotda «muqobil xarajat» (Opportunity Cost) deyiladi!',
        funFact:
          'Albatta, agar ta’mir sizga hordiq va zavq bersa, uni o‘zingiz qilish ruhiy foyda keltiradi — ammo pul hisobida vaqt qiymatini doim qo‘shing!',
        steps: [
          {
            title: '1-bosqich: O‘zi bo‘yashning yashirin narxi',
            text: '10 soat × 100 000 (yo‘qotilgan daromad) + 100 000 (asbob) = 1 100 000 so‘m!'
          },
          {
            title: '2-bosqich: Ustani yollash narxi',
            text: 'Faqat 400 000 so‘m (sifat kafolati ham bor).'
          },
          {
            title: '3-bosqich: Xulosa',
            text: 'Faqat «qancha naqd chiqdi?» emas, «qancha vaqt va imkoniyat sarfladim?» deb o‘ylash sizni boyitadi!'
          }
        ]
      },
      {
        id: 'econ-avto-tco',
        subject: 'economics',
        env: 'avto',
        envLabel: 'Avto va Yo‘l',
        shortLabel: 'TCO xarajat',
        emoji: '🚘',
        npcName: 'Aziz usta',
        npcRole: 'Bosh mexanik',
        npcEmoji: '👨‍🔧',
        place: 'Avto-servis · Egalik qiymati',
        title: 'Mashina xarajati faqat benzindan iboratmi?',
        scenario:
          'Bir yigit mashina olib «Oyiga atigi 400 000 so‘m benzinga ketyapti, taksidan arzon!» dedi. Biroq bir yilda moy almashtirish, shina, sug‘urta va qiymat tushishi (amortizatsiya) ham bor.',
        question: 'Iqtisodchilar bularning barchasini qo‘shib hisoblaydigan ko‘rsatkich nima?',
        options: [
          'Faqat salon hajmi',
          'To‘liq egalik qiymati (TCO — Total Cost of Ownership)',
          'Mashina rangi indeksi',
          'Haftalik tezlik rekordi'
        ],
        correctIndex: 1,
        successMessage:
          'Barakalla! TCO (To‘liq egalik qiymati) sizga mashina, texnika yoki biznes aslida oyiga necha so‘m turishini ko‘rsatib beradi!',
        funFact:
          'Ko‘pchilik shahar ichida kuniga kam yuradigan haydovchilar uchun TCO hisoblanganda, shaxsiy avtomobil oylik xarajatda taksidan 2–3 baravar qimmatroq chiqadi.',
        steps: [
          {
            title: '1-bosqich: Ko‘rinadigan xarajat',
            text: 'Odamlar ko‘pincha faqat yoqilg‘i pulini eslab qolishadi.'
          },
          {
            title: '2-bosqich: Ko‘rinmas xarajatlar',
            text: 'Moy/filtr, yuvish, jarima, sug‘urta, shina, ta’mir va 1 yilda mashina narxining eskirib tushishi.'
          },
          {
            title: '3-bosqich: Aqlli qaror',
            text: 'Har qanday katta xarid oldidan yillik barcha xarajatlarni 12 oyga bo‘lib solishtiring!'
          }
        ]
      },
      {
        id: 'econ-salomatlik-prevent',
        subject: 'economics',
        env: 'salomatlik',
        envLabel: 'Salomatlik',
        shortLabel: 'Profilaktika',
        emoji: '🛡️',
        npcName: 'Dr. Malika',
        npcRole: 'Bosh shifokor',
        npcEmoji: '👩‍⚕️',
        place: 'Shifoxona · Sog‘liq iqtisodiyoti',
        title: 'Yilda 1 marta ko‘rikka borish nega arzonroq?',
        scenario:
          'Stomatologga yilda 1 marta tekshiruv va kichik davolash uchun 200 000 so‘m ketadi. Ammo 3 yil bormay tish asabiga o‘tib ketsa, davolash va implant 6 000 000 so‘m bo‘ladi.',
        question: 'Iqtisodiy va hayotiy jihatdan bu qaysi tamoyilni isbotlaydi?',
        options: [
          'Bormay turish doim pul tejaydi',
          'Profilaktika — eng yuqori daromadli sarmoya: kichik xarajat katta yo‘qotish va ish qobiliyatini yo‘qotishning oldini oladi',
          'Qimmat davolash tezroq va yaxshiroq',
          'Sog‘liqni pul bilan umuman bog‘lab bo‘lmaydi'
        ],
        correctIndex: 1,
        successMessage:
          'To‘g‘ri! 200 ming so‘m 6 million so‘mdan 30 baravar arzon — bundan tashqari og‘riqsiz va vaqt yo‘qotmasdan!',
        funFact:
          'Jahon Sog‘liqni Saqlash Tashkiloti hisobicha, profilaktikaga sarflangan har 1 dollar kelajakda o‘rtacha 4–10 dollar davolash xarajatini tejaydi!',
        steps: [
          {
            title: '1-bosqich: 3 yillik profilaktika',
            text: '3 × 200 000 = 600 000 so‘m.'
          },
          {
            title: '2-bosqich: Kechiktirilgan davolash',
            text: 'Bitta tishning asorati 6 000 000 so‘mga + bir necha kunlik ishdan qolishga olib keladi.'
          },
          {
            title: '3-bosqich: Oltin qoida',
            text: 'Sog‘liq, mashina moyi va uy tomi — barchasini kichik muammoligida hal qilish 10 baravar arzon!'
          }
        ]
      },
      {
        id: 'econ-moliya-compound',
        subject: 'economics',
        env: 'moliya',
        envLabel: 'Moliya',
        shortLabel: '72 qoidasi',
        emoji: '📈',
        npcName: 'Sardor aka',
        npcRole: 'Moliyaviy maslahatchi',
        npcEmoji: '🧑‍💻',
        place: 'Bank va Biznes markazi · Investitsiya',
        title: '«72 qoidasi» — pulingiz qachon 2 baravar bo‘ladi?',
        scenario:
          'Omonat yoki sarmoya yiliga 18% murakkab foiz (foiz ustiga foiz) daromad keltirmoqda. Buni kalkulyatorsiz tez hisoblash mumkin!',
        question: '«72 qoidasi» ga ko‘ra, yiliga 18% daromad bilan pulingiz taxminan necha yilda 2 baravar oshadi?',
        options: ['2 yilda', '4 yilda', '6 yilda', '10 yilda'],
        correctIndex: 1,
        successMessage:
          'A’lo! 72 ÷ 18 = 4 yil! «72 qoidasi» moliyachilarning eng sevimli tezkor formulasidir.',
        funFact:
          'Bu qoida inflyatsiyaga ham ishlaydi: agar narxlar yiliga 12% oshsa, yostiq tagidagi naqd pulning xarid quvvati 72 ÷ 12 = 6 yilda teng yarmiga tushadi!',
        steps: [
          {
            title: '1-bosqich: Sehrli son — 72',
            text: '72 sonini yillik foiz stavkasiga bo‘lsangiz, kapital 2 baravar bo‘ladigan yillar soni chiqadi.'
          },
          {
            title: '2-bosqich: Bo‘lamiz',
            text: '72 ÷ 18 = 4 yil. Masalan, 10 mln so‘m 4 yilda ~20 mln, 8 yilda ~40 mln bo‘ladi!'
          },
          {
            title: '3-bosqich: Inflyatsiyaga ham qo‘llang',
            text: 'Pulni ishlatmay saqlasangiz, inflyatsiya xuddi shu qoida bilan uni «yemirib» boradi.'
          }
        ]
      }
    ],

    /* ======================== 7. GEOGRAFIYA VA EKOLOGIYA (6 TA) ======================== */
    geography: [
      {
        id: 'geo-bozor-local',
        subject: 'geography',
        env: 'bozor',
        envLabel: 'Bozor',
        shortLabel: 'Mahalliy',
        emoji: '🌍',
        npcName: 'Dilshod aka',
        npcRole: 'Sotuvchi va kassir',
        npcEmoji: '🧑‍💼',
        place: 'Bozor · Sabzavot va meva rastasi',
        title: 'Mahalliy olmami yoki 6 000 km uzoqdan kelgani?',
        scenario:
          'Rastada ikkita bir xil olma turibdi: biri Farg‘ona vodiysidan kelgan (mavsumiy), ikkinchisi esa samolyot/muzlatgichda 6 000 km uzoqdan keltirilgan.',
        question: 'Nega mahalliy va mavsumiy mahsulot hamyon uchun ham, ekologiya uchun ham yaxshiroq?',
        options: [
          'Ular plastik idishda ko‘proq o‘raladi',
          'Logistika va muzlatgich xarajati kam, uglerod izi (CO₂) ancha kichik va mahsulot yangi bo‘ladi',
          'Uzoqdan kelgan meva doim kam vitaminli bo‘lishi uchun maxsus yetishtiriladi',
          'Mahalliy mahsulotda umuman suv bo‘lmaydi'
        ],
        correctIndex: 1,
        successMessage:
          'Ofarin! Qisqa logistika ham transport pulini, ham atmosferaga chiqadigan CO₂ gazini keskin kamaytiradi!',
        funFact:
          'Samolyotda olib kelingan 1 kg import meva mahalliy mevaga qaraganda 10 baravar ko‘proq uglerod izi qoldirishi mumkin.',
        steps: [
          {
            title: '1-bosqich: «Oziq-ovqat mili» nima?',
            text: 'Mahsulot daladan dasturxoningizgacha bosib o‘tgan masofa. U qancha uzoq bo‘lsa, yoqilg‘i shuncha ko‘p ketadi.'
          },
          {
            title: '2-bosqich: Narx va sifat',
            text: 'Mavsumiy mahsulot uzoq saqlanmagani uchun yangiroq, mazaliroq va arzonroq bo‘ladi.'
          },
          {
            title: '3-bosqich: Ekologik hissa',
            text: 'Bozorda mahalliy dehqonni qo‘llab-quvvatlash — ham o‘z iqtisodiyotimiz, ham toza havo uchun foyda!'
          }
        ]
      },
      {
        id: 'geo-oshxona-water',
        subject: 'geography',
        env: 'oshxona',
        envLabel: 'Oshxona',
        shortLabel: 'Virtual suv',
        emoji: '💧',
        npcName: 'Shahnoza opa',
        npcRole: 'Bosh oshpaz',
        npcEmoji: '👩‍🍳',
        place: 'Oshxona · Suv izi',
        title: '1 kg go‘sht uchun 15 000 litr suv?!',
        scenario:
          'Oshxonada ovqat qoldiqlari tez-tez chiqindiga ketadi. Geograflar bitta mahsulotni yetishtirishga sarflangan jami suvni «virtual suv» deb atashadi.',
        question: 'Qaysi harakat Markaziy Osiyo sharoitida eng ko‘p suvni tejaydi?',
        options: [
          'Ovqatni ko‘p pishirib, ortganini tashlab yuborish',
          'Isrof qilmaslik, mahsulotni me’yorida pishirish va haftada bir-ikki kun o‘simlik oqsillarini (loviya, mosh) qo‘shish',
          'Idishlarni oqib turgan issiq suvda 20 daqiqa yuvish',
          'Har kuni bir martalik plastik idish ishlatish'
        ],
        correctIndex: 1,
        successMessage:
          'A’lo! 1 kg mol go‘shti ~15 000 litr, 1 kg mosh/loviya esa ~3 000–4 000 litr suv talab qiladi. Isrofni to‘xtatish — eng katta suv tejamkorligi!',
        funFact:
          'Dunyoda yetishtirilgan oziq-ovqatning qariyb uchdan bir qismi iste’mol qilinmay isrof bo‘ladi!',
        steps: [
          {
            title: '1-bosqich: «Ko‘rinmas suv»ni tasavvur qiling',
            text: 'Bitta pomidor yoki bir bo‘lak non ortida dalani sug‘orish uchun ketgan yuzlab litr suv yashiringan.'
          },
          {
            title: '2-bosqich: Isrof = suv yo‘qotish',
            text: 'Tashlab yuborilgan 1 porsiya ovqat bilan birga butun bir vannani to‘ldiradigan suv ham havoga uchadi.'
          },
          {
            title: '3-bosqich: Oddiy odat',
            text: 'Bozorga ro‘yxat bilan boring, ovqatni aniq o‘lchab pishiring va idish yuvganda kranni bekorga ochiq qoldirmang!'
          }
        ]
      },
      {
        id: 'geo-tamir-insulation',
        subject: 'geography',
        env: 'tamir',
        envLabel: 'Ta’mir',
        shortLabel: 'Izolyatsiya',
        emoji: '🏠',
        npcName: 'Rustam usta',
        npcRole: 'Muhandis-usta',
        npcEmoji: '👷',
        place: 'Qurilish va Ta’mir · Iqlimiy qurilish',
        title: 'Uyni nega quyosh va shamolga qarab qurishadi?',
        scenario:
          'O‘zbekistonda yoz +42°C gacha isib, qish −10°C gacha soviydi. Ikki xil qo‘shni uy: birinchisi issiqlik izolyatsiyasiz, ikkinchisi qalin devor va ikki qavatli oyna + soya beruvchi daraxtli.',
        question: 'Ikkinchi uy qishda ham, yozda ham qanday katta foyda beradi?',
        options: [
          'Hech qanday farq yo‘q, barcha uylar bir xil issiq bo‘ladi',
          'Isitish va konditsioner energiya sarfini 30–50% ga kamaytiradi — ham pul, ham tabiat tejaladi',
          'Uyni tezroq eskirishiga sabab bo‘ladi',
          'Faqat uyning tashqi ko‘rinishini o‘zgartiradi'
        ],
        correctIndex: 1,
        successMessage:
          'Barakalla! Issiqlik izolyatsiyasi — qishda issiqni ichkarida, yozda esa tashqarida ushlab qoladigan eng aqlli geografik yechim!',
        funFact:
          'Janubiy deraza oldiga ekilgan barg tashlovchi daraxt yozda tabiiy konditsionerdek soya beradi, qishda esa barglari tushib quyosh nurini ichkariga kiritadi!',
        steps: [
          {
            title: '1-bosqich: Issiqlik qayerdan qochadi?',
            text: 'Izolyatsiyasiz uyda issiqlikning 30–40% i tom va yupqa derazalardan chiqib ketadi.'
          },
          {
            title: '2-bosqich: Yozgi «issiqxona» effekti',
            text: 'G‘arb va janubga qaragan soyasiz katta derazalar uyni qizdirib yuboradi, konditsioner tinmay ishlaydi.'
          },
          {
            title: '3-bosqich: Aqlli ta’mir',
            text: 'Sifatli oyna, tom izolyatsiyasi va ko‘kalamzorlashtirish bir necha yilda o‘zini to‘liq oqlaydi!'
          }
        ]
      },
      {
        id: 'geo-avto-ecodrive',
        subject: 'geography',
        env: 'avto',
        envLabel: 'Avto va Yo‘l',
        shortLabel: 'Eko-haydash',
        emoji: '🌿',
        npcName: 'Aziz usta',
        npcRole: 'Bosh mexanik',
        npcEmoji: '👨‍🔧',
        place: 'Avto-servis · Shahar ekologiyasi',
        title: 'Shahar havosini qaysi odat eng ko‘p ifloslantiradi?',
        scenario:
          'Toshkent yoki boshqa katta shaharlarda erta tongda minglab odamlar atigi 2–3 km masofaga ham yolg‘iz mashinada borishadi va tirbandlikda turishadi.',
        question: 'Qisqa masofalar uchun qaysi yechim havoni ham, sog‘liqni ham eng ko‘p asraydi?',
        options: [
          'Mashinani doim baland gaz bilan qizdirish',
          'Piyoda yurish, velosiped/jamoat transporti yoki bir yo‘ldagilar bilan birga borish (carpooling)',
          'Shinalar bosimini tushirib yurish',
          'Tirbandlikda konditsionerni maksimal yoqish'
        ],
        correctIndex: 1,
        successMessage:
          'Zo‘r! Qisqa masofalarda mashina dvigateli hali sovuq bo‘lgani uchun yoqilg‘ini ham, zararli gazni ham eng ko‘p chiqaradi.',
        funFact:
          'Bitta shahar avtobusi o‘rtacha 35–40 ta yengil mashinaning yo‘lovchisini tashiydi va yo‘ldagi tirbandlikni ham keskin kamaytiradi!',
        steps: [
          {
            title: '1-bosqich: Sovuq dvigatel qoidasi',
            text: 'Dastlabki 3 km da katalizator hali qizimagan bo‘ladi va zararli tutun 2–3 baravar ko‘p ajraladi.'
          },
          {
            title: '2-bosqich: Havo + sog‘liq',
            text: 'Kuniga 20–30 daqiqa piyoda yurish ham yurakni chiniqtiradi, ham benzin pulini tejaydi.'
          },
          {
            title: '3-bosqich: Shinalar maslahati',
            text: 'Mashinada yurganingizda esa shina bosimini me’yorda saqlasangiz, yoqilg‘i sarfi 3–5% kamayadi!'
          }
        ]
      },
      {
        id: 'geo-salomatlik-aqi',
        subject: 'geography',
        env: 'salomatlik',
        envLabel: 'Salomatlik',
        shortLabel: 'PM2.5 havo',
        emoji: '😷',
        npcName: 'Dr. Malika',
        npcRole: 'Bosh shifokor',
        npcEmoji: '👩‍⚕️',
        place: 'Shifoxona · Atrof-muhit va sog‘liq',
        title: 'Chang-bo‘ron paytida AQI 180 bo‘ldi!',
        scenario:
          'Telefoningizdagi ob-havo ilovasida havo sifati indeksi AQI = 180 (PM2.5 yuqori) deb qizil ogohlantirish chiqdi. Ertalabki yugurishni rejalashtirgandingiz.',
        question: 'Sog‘liqni asrash uchun qaysi qaror eng to‘g‘ri?',
        options: [
          'Kuchliroq nafas olish uchun katta yo‘l bo‘yida yugurish',
          'Ochiq havoda og‘ir mashqni kechiktirish, derazalarni yopib, ko‘chaga chiqqanda filtrli niqob (N95/KN95) taqish',
          'Uydagi barcha derazalarni changga qarshi lang ochib qo‘yish',
          'PM2.5 ni oddiy ko‘zoynak to‘liq to‘sadi deb o‘ylash'
        ],
        correctIndex: 1,
        successMessage:
          'To‘g‘ri! PM2.5 — odam sochidan 30 baravar ingichka chang zarrachasi. Yugurganda nafas chuqurlashib, o‘pkaga ko‘proq chang kiradi!',
        funFact:
          'Yashil daraxtlar va butazorlar changni ushlab qoluvchi tabiiy filtr bo‘lib, shahar haroratini ham yozda 3–5°C ga pasaytiradi.',
        steps: [
          {
            title: '1-bosqich: AQI nimani bildiradi?',
            text: '0–50 — toza havo (yashil), 51–100 — o‘rtacha, 150 dan yuqori — sog‘liq uchun zararli (qizil).'
          },
          {
            title: '2-bosqich: Oddiy niqob yetarlimi?',
            text: 'Mayda PM2.5 zarrachalarini faqat yuzga zich yopishadigan filtrli niqob (KN95/FFP2) yaxshi ushlab qoladi.'
          },
          {
            title: '3-bosqich: Toza havo odati',
            text: 'Xonani chang bosilganda yoki yomg‘irdan keyin shamollating va ko‘proq suv iching!'
          }
        ]
      },
      {
        id: 'geo-moliya-recycle',
        subject: 'geography',
        env: 'moliya',
        envLabel: 'Moliya',
        shortLabel: 'Qayta ishlash',
        emoji: '♻️',
        npcName: 'Sardor aka',
        npcRole: 'Moliyaviy maslahatchi',
        npcEmoji: '🧑‍💻',
        place: 'Bank va Biznes markazi · Yashil iqtisodiyot',
        title: 'Plastik shishadan 100 baravar arzon yechim',
        scenario:
          'Bir oila har kuni 2 ta kichik plastik butilka suv oladi (har biri 3 000 so‘m). Yiliga 730 ta plastik idish chiqindiga ketadi.',
        question: 'Qayta ishlatiladigan shisha/termos + uy filtri oila byudjetiga bir yilda taxminan qancha pul tejaydi?',
        options: [
          'Hech narsa tejmaydi',
          '~1.8–2 million so‘m tejaydi va 730 ta plastik chiqindining oldini oladi',
          'Atigi 50 000 so‘m tejaydi',
          'Faqat 100 000 so‘m zarar keltiradi'
        ],
        correctIndex: 1,
        successMessage:
          'Barakalla! Kichik ko‘ringan kundalik plastik odat yiliga 2 190 000 so‘m xarajatga va ulkan chiqindiga aylanar ekan!',
        funFact:
          'Bitta plastik butilka tabiatda 400–450 yilgacha chirimaydi. Qayta ishlatiladigan idish esa o‘z narxini atigi 2 haftada oqlaydi!',
        steps: [
          {
            title: '1-bosqich: Yillik plastik suv xarajatini topamiz',
            text: '2 × 3 000 = kuniga 6 000 so‘m. 365 kunga ko‘paytirsak = 2 190 000 so‘m!'
          },
          {
            title: '2-bosqich: Bir martalik qulay yechim',
            text: 'Yaxshi sifatli ko‘p martalik idish + uy filtri ~200–350 ming so‘mga tushadi.'
          },
          {
            title: '3-bosqich: Ikki tomonlama g‘alaba',
            text: 'Birinchi yilning o‘zidayoq ~1.8 mln so‘m cho‘ntagingizda qoladi, tabiat esa 730 ta plastikdan xalos bo‘ladi!'
          }
        ]
      }
    ],

    /* ======================== 8. MANTIQ VA PSIXOLOGIYA (6 TA) ======================== */
    logic: [
      {
        id: 'logic-bozor-anchor',
        subject: 'logic',
        env: 'bozor',
        envLabel: 'Bozor',
        shortLabel: 'Langar effekti',
        emoji: '🏷️',
        npcName: 'Dilshod aka',
        npcRole: 'Sotuvchi va kassir',
        npcEmoji: '🧑‍💼',
        place: 'Bozor · Narx psixologiyasi',
        title: '«1 000 000 so‘m edi → 499 000!» tuzog‘i',
        scenario:
          'Do‘konda bir sumkaning eski narxi «1 000 000 so‘m» deb chizib qo‘yilgan, yonida esa «Faqat bugun 499 000 so‘m!». Xaridor «500 ming tejadim!» deb quvonib oldi.',
        question: 'Sotuvchi xaridorning ongida qaysi psixologik usuldan foydalandi?',
        options: [
          'Langar effekti (Anchoring) va «99» narx hiylasi — miya birinchi katta raqamga qarab arzon deb baholaydi',
          'Matematik isbotlash usuli',
          'Biologik refleks',
          'Kimyoviy ta’sir'
        ],
        correctIndex: 0,
        successMessage:
          'Super! Siz aslida 500 000 so‘m «tejamadingiz» — balki rejalashtirilmagan 499 000 so‘m sarfladingiz!',
        funFact:
          'Tadqiqotlarda ko‘rinishicha, odamlar «499 000» ni ong ostida «500 ming» emas, «400 minglar atrofi» deb qabul qiladi — bunga «chap raqam effekti» deyiladi.',
        steps: [
          {
            title: '1-bosqich: Birinchi raqam miyani «bog‘lab qo‘yadi»',
            text: 'Chizilgan 1 000 000 so‘m — langar. Uning yonida 499 000 so‘m juda arzondek ko‘rinadi.'
          },
          {
            title: '2-bosqich: Asl savolni bering',
            text: '«Agar eski narx yozilmaganida, men bu sumkaga 499 000 so‘m to‘lagan bo‘larmidim?»'
          },
          {
            title: '3-bosqich: 24 soat qoidasi',
            text: 'Shoshilinch aksiyani ko‘rsangiz, bir kecha kuting. Ertasi kuni ham kerak bo‘lsa — oling!'
          }
        ]
      },
      {
        id: 'logic-oshxona-survivor',
        subject: 'logic',
        env: 'oshxona',
        envLabel: 'Oshxona',
        shortLabel: 'Omon qolish',
        emoji: '🍜',
        npcName: 'Shahnoza opa',
        npcRole: 'Bosh oshpaz',
        npcEmoji: '👩‍🍳',
        place: 'Oshxona · Tanqidiy fikrlash',
        title: '«Qo‘shnim kafe ochib boyidi, men ham ochaman!»',
        scenario:
          'Bir odam shahardagi 3 ta gavjum kafeni ko‘rib «Restoran ochish juda oson va foydali!» deb hamma pulini tikmoqchi.',
        question: 'U qaysi mashhur mantiqiy xatoga yo‘l qo‘ymoqda?',
        options: [
          'Kafeda ovqat narxi arzonligi xatosi',
          'Omon qolish xatosi (Survivorship bias) — faqat muvaffaqiyatli 3 tani ko‘rib, yopilib ketgan 30 ta kafeni sezmaslik',
          'Oshpazlik proporsiyasi xatosi',
          'Matematik bo‘lish xatosi'
        ],
        correctIndex: 1,
        successMessage:
          'A’lo! Biz har doim g‘oliblarni ko‘ramiz, lekin jim yopilib ketgan ko‘plab loyihalarni ko‘rmaymiz.',
        funFact:
          'Ikkinchi jahon urushida muhandislar qaytib kelgan samolyotlardagi o‘q izlariga emas, balki O‘Q TEGMAGAN joylariga (motor va kabina) zirh qo‘yish kerakligini tushunishgan — chunki o‘sha joyga o‘q tekkanlar qaytib kelmagan!',
        steps: [
          {
            title: '1-bosqich: Nega faqat muvaffaqiyat ko‘rinadi?',
            text: 'Ochilgan va gullagan kafelar ko‘z oldingizda, yopilganlari esa peshtaxtasini yig‘ishtirib ketgan!'
          },
          {
            title: '2-bosqich: Mantiqiy savol',
            text: '«Shu ko‘chada oxirgi 2 yilda nechta kafe yopildi va nima sababdan?»'
          },
          {
            title: '3-bosqich: To‘g‘ri startap yondashuvi',
            text: 'Hamma pulni tikishdan oldin kichik test (MVP) qiling va yopilgan bizneslar sababini o‘rganing!'
          }
        ]
      },
      {
        id: 'logic-tamir-sunk',
        subject: 'logic',
        env: 'tamir',
        envLabel: 'Ta’mir',
        shortLabel: 'Sarflangan pul',
        emoji: '🔧',
        npcName: 'Rustam usta',
        npcRole: 'Muhandis-usta',
        npcEmoji: '👷',
        place: 'Qurilish va Ta’mir · Qaror qabul qilish',
        title: '«Allaqachon ko‘p pul ketdi, endi to‘xtatolmayman»',
        scenario:
          'Eski konditsionerni ta’mirlashga allaqachon 900 000 so‘m sarfladingiz. Endi usta «Yana 1 200 000 so‘m kerak» dedi. Yangi tejamkor konditsioner esa 2 500 000 so‘m.',
        question: 'Qaysi mantiqiy tuzoq odamlarni eski buyumga tinmay pul tikishga majbur qiladi?',
        options: [
          'Sarflangan xarajat xatosi (Sunk cost fallacy) — qaytarib bo‘lmaydigan eski pulni deb yana zararli qaror qilish',
          'Yorug‘lik sinishi qonuni',
          'Gravitatsiya effekti',
          'Arifmetik o‘rtacha qoidasi'
        ],
        correctIndex: 0,
        successMessage:
          'Barakalla! Ketgan 900 000 so‘m baribir qaytmaydi. Bugungi qarorni faqat KELAJAKDAGI xarajat va foydaga qarab qabul qilish kerak!',
        funFact:
          '«Sunk cost» tuzog‘i nafaqat ta’mirda, balki yomon kinoni oxirigacha ko‘rish, foydasiz loyihani davom ettirish va noto‘g‘ri investitsiyani ushlab turishda ham uchraydi.',
        steps: [
          {
            title: '1-bosqich: Eski 900 mingni unuting',
            text: 'U pul allaqachon sarflangan — qaysi tanlovni qilsangiz ham qaytib kelmaydi.'
          },
          {
            title: '2-bosqich: Faqat bugundan oldinga qarang',
            text: 'Variant A: 1.2 mln to‘lab kafolatsiz eski texnika. Variant B: 2.5 mln to‘lab yangi, tejamkor va kafolatli texnika.'
          },
          {
            title: '3-bosqich: Mantiqiy yechim',
            text: 'O‘тмишga emas, kelajakda qancha foyda yoki xavf borligiga qarab qaror qiling!'
          }
        ]
      },
      {
        id: 'logic-avto-dunning',
        subject: 'logic',
        env: 'avto',
        envLabel: 'Avto va Yo‘l',
        shortLabel: 'Haddan ishonch',
        emoji: '🚦',
        npcName: 'Aziz usta',
        npcRole: 'Bosh mexanik',
        npcEmoji: '👨‍🔧',
        place: 'Avto-servis · Haydovchi psixologiyasi',
        title: '«Men zo‘r haydayman, xato boshqalardan bo‘ladi»',
        scenario:
          'So‘rovnomada 10 ta haydovchidan 9 tasi o‘zini «o‘rtachadan ancha yaxshi haydovchi» deb baholadi, lekin matematik jihatdan 90% odam o‘rtachadan yuqori bo‘la olmaydi!',
        question: 'Bu psixologik hodisa yo‘lda nima uchun xavfli?',
        options: [
          'Haddan tashqari o‘ziga ishonch (Overconfidence bias) masofani qisqartirish va xavfni past baholashga olib keladi',
          'Bu faqat avtomobil oynasining shakliga bog‘liq',
          'Tez yurgan mashina ko‘proq xavfsiz bo‘ladi',
          'Tormozlar faqat yangi haydovchiga kerak'
        ],
        correctIndex: 0,
        successMessage:
          'Zo‘r kuzatuv! Yo‘lda eng katta xavf — «Menga hech narsa bo‘lmaydi» deb o‘ylashdir.',
        funFact:
          'Yangi o‘rgangan odam ba’zan xatolarini ko‘rmay o‘ziga haddan tashqari ishonib yuboradi — psixologiyada bu «Danning-Kryuger effekti» bilan bog‘lanadi.',
        steps: [
          {
            title: '1-bosqich: Matematika faktini eslaymiz',
            text: 'Bir guruhda ko‘pchilik bir vaqtda o‘rtachadan yuqori bo‘lishi mantiqan mumkin emas.'
          },
          {
            title: '2-bosqich: Yo‘lda bu qanday ta’sir qiladi?',
            text: 'Haydovchi oraliq masofani qisqartiradi, telefonga qaraydi yoki sariq chiroqdan o‘tishga urinadi.'
          },
          {
            title: '3-bosqich: Himoyaviy haydash',
            text: 'O‘zingizga ham, boshqalarga ham «xato qilishi mumkin» deb ehtiyotkorlik bilan masofa saqlash — chinakam mahorat!'
          }
        ]
      },
      {
        id: 'logic-salomatlik-corr',
        subject: 'logic',
        env: 'salomatlik',
        envLabel: 'Salomatlik',
        shortLabel: 'Sabab vs Bog‘liq',
        emoji: '📊',
        npcName: 'Dr. Malika',
        npcRole: 'Bosh shifokor',
        npcEmoji: '👩‍⚕️',
        place: 'Shifoxona · Ilmiy savodxonlik',
        title: 'Muzqaymoq ko‘p yeyilganda suvga cho‘kish ham oshadi?!',
        scenario:
          'Statistikaga ko‘ra, qaysi oyda muzqaymoq savdosi oshsa, o‘sha oyda cho‘milish havzalarida suvga cho‘kish ham ko‘payadi. Kimdir «Muzqaymoqni taqiqlaylik!» dedi.',
        question: 'Bu xulosadagi mantiqiy xato nima?',
        options: [
          'Muzqaymoq rostdan ham odamni suzishdan to‘xtatadi',
          'Korrelyatsiya — sababiyat degani emas! Ikkalasining ham umumiy uchinchi sababi bor: YOZGI ISSIQ',
          'Statistik raqamlar doim yolg‘on bo‘ladi',
          'Havzada suv sovuqroq bo‘ladi'
        ],
        correctIndex: 1,
        successMessage:
          'Brilliant! Ikkita hodisaning birga o‘zgarishi (korrelyatsiya) biri ikkinchisini keltirib chiqardi degani emas!',
        funFact:
          'Xuddi shu mantiq bilan internetda «Bu damlamani ichdim va 5 kunda shamollashim o‘tdi!» degan fikrga ehtiyot bo‘ling — ko‘pincha oddiy shamollash damlamasiz ham 5 kunda o‘zi tuzaladi!',
        steps: [
          {
            title: '1-bosqich: Ikki voqea bir vaqtda ro‘y berdi',
            text: 'Muzqaymoq savdosi ↑ va cho‘milish hodisalari ↑ — bu shunchaki birgalikdagi bog‘liqlik (korrelyatsiya).'
          },
          {
            title: '2-bosqich: Yashirin uchinchi omilni qidiring',
            text: 'Yozgi issiqda odamlar ham muzqaymoqni ko‘proq yeydi, ham daryo/hovuzga ko‘proq boradi!'
          },
          {
            title: '3-bosqich: Tanqidiy savol',
            text: 'Har qanday «mo‘jizaviy retsept» yoki yangilikni ko‘rganda: «Bunga boshqa tabiiy sabab yo‘qmi?» deb so‘rang.'
          }
        ]
      },
      {
        id: 'logic-moliya-fomo',
        subject: 'logic',
        env: 'moliya',
        envLabel: 'Moliya',
        shortLabel: 'FOMO tuzog‘i',
        emoji: '🚨',
        npcName: 'Sardor aka',
        npcRole: 'Moliyaviy maslahatchi',
        npcEmoji: '🧑‍💻',
        place: 'Bank va Biznes markazi · Moliya psixologiyasi',
        title: '«Hamma boyib ketyapti, oxirgi imkoniyat!»',
        scenario:
          'Ijtimoiy tarmoqda bir guruh «Faqat bugun kirsangiz, oyiga 50% kafolatlangan foyda! Hamma do‘stlaringiz kirdi, kech qolasiz!» deb chorlamoqda.',
        question: 'Moliyaviy psixologiyada bu holat nima deb ataladi va qanday javob berish kerak?',
        options: [
          'FOMO (qolib ketish qo‘rquvi) + moliyaviy piramida belgisi — «kafolatlangan ulkan foyda» bo‘lmaydi, darhol rad etish kerak',
          'Eng ishonchli bank omonati — bor pulni tikish kerak',
          'Kichik qarz olib sinab ko‘rish kerak',
          'Do‘stlarga ham tezroq ulashish kerak'
        ],
        correctIndex: 0,
        successMessage:
          'Barakalla! Qonuniy bozorda «oyiga 50% kafolatlangan foyda» mavjud emas. Hissiyot emas, sovuq mantiq sizning pulingizni asradi!',
        funFact:
          'Dunyodagi eng kuchli investitsiya fondlari ham yiliga o‘rtacha 10–15% barqaror daromadni ulkan yutuq deb bilishadi — oyiga 50% esa faqat piramida va’dasi!',
        steps: [
          {
            title: '1-bosqich: FOMO nima?',
            text: 'Fear Of Missing Out — «boshqalar foyda qilyapti, men qolib ketaman» degan shoshilinch psixologik bosim.'
          },
          {
            title: '2-bosqich: 3 ta qizil bayroq',
            text: '1) Ulkan «kafolatlangan» foiz; 2) «Tezroq kiring, joy tugadi»; 3) «Yangi odam olib kelsangiz bonus».'
          },
          {
            title: '3-bosqich: Temir qoida',
            text: 'Agar daromad manbai sizga 2 jumlada sodda qilib tushuntirib berilmasa — bir so‘m ham tikmang!'
          }
        ]
      }
    ]
  }
});
