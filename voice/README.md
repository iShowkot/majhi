# Voices

Dec 22: the voices of Missions 1 to 13, and the Majhi in Mission 14, are made with ElevenLabs (free plan, model Eleven v4, Bengali voices from the ElevenLabs voice library). The free plan is non-commercial, so the game credits ElevenLabs. Files are trimmed and loudness-matched (ffmpeg loudnorm I=-18); the far-away `call` is filtered with a river echo (I=-24). Raw downloads: `elevenlabs-raw/`.

Cast: Majhi = Razzak (Casual) · Moual = Dipankar (Natural, Calm Conversations) · helper without glasses = Mahmudul Hasan (Narration) · Rafiq = Rayhan (Engaging & Excitement) · Bepari = Hasan (Warm Bangla Storyteller) · Monir Joldossu = Deb (Dark Suspense Bengali Narrator, with fierce delivery tags) · joldossu = Nawwab · jele elder = Kupjoler Manush · bawali = Morsalin · forest guard and crab catcher = Binod · grandfather = Habib (Mellow and Grounded, with "[frail old man]") · jele and Jamal = Subhajit · Kashem = Dhrubo · bride = Swati S. · mother (Mission 12) = Mahika M (Natural Bengali Conversation) · sick girl = Swati S (Young Sweet) · doctor = Morsalin

Dec 24: every line of Missions 14 to 30 and the ending is made with Google Gemini 3.8 Flash TTS (Google AI Studio, free), in place of the older free MMS voices. Many lines of one or two speakers were recorded in one take, cut at the silences, and each cut was read back by a speech reader and compared with its line. Same trimming and loudness; far calls get the echo of open water. The takes, scripts and cast plan are in the project files, `game/voice/gemini-raw/`.

Cast (Gemini voices): Majhi = Finn · Old boatman = Jett · Merchant and Dhona = Algieba · Captain, Goda, Daroga, Monir, Dakshin Rai = Algenib · Chairman and Organiser = Arlo · Headman and Sareng = Cruz · old men = Neno · old women = Gacrux (pitched up a little) · Villager, Father, Farmer, Informer = Enzo · Honey collector and Fisherman = Rasalgethi · Scroll singer = Knox · Molangi = Umbriel · Passenger = Enceladus · Sona Mia = Puck and the old man of Mission 17 = Algenib since Dec 31 (they sounded like the Majhi; his calls and songs are the older takes) · the Nishi = Achernar · Behula and the wives = Rina · Selim = Riko · Badal, Crewman, Drummer = Puck (the other three men of the tanker, Jan 2: Iapetus, Enceladus, Orus) · Volunteer and young men = Iapetus · Bank manager = Zeno (pitched up) · Razakar, Raider, Guard = Fenrir · Officer of 1971 (speaks Urdu) = Charon · Mothers = Zali · children = Leda · Bonbibi and Neta = Sulafat · Tea seller = Gero · Schoolmaster = Sadaltager

Dec 24 (v248): 19 lines of Missions 1 to 13 that had only a subtitle got a voice (rows at the end of the table; the majhi’s বনবিবি… after the tiger is q_o4). ElevenLabs had no credits left, so these few are Gemini voices next to the ElevenLabs ones.

Jan 2: the crocodile warning at the jetty (j6) is Gemini’s Achird, because ElevenLabs had 2 credits left and Puck already speaks the Sardar’s last line in the same scene. Record it again with Rayhan when there are credits.

Dec 31: the Moual Sardar’s last line at the jetty (j9) is Gemini’s Puck, the nearest of the free voices to his ElevenLabs one, which had no credits left. It is another voice source, so record it again with Dipankar when there are credits.

To replace with real recordings, save a file with the same name (mp3) here. The game plays whatever is at voice/<id>.mp3 when that line comes up.

| id | who | line |
| --- | --- | --- |
| call | Moual | ও মাঝি, এই দিকে, এই দিকে! |
| j1 | Moual | কি মাঝি, কি খবর? |
| j2 | Majhi | ভালোই তো! |
| j3 | Moual | কি মিয়া, পারবা তো মধু পৌঁছায় দিতে? |
| j4 | Majhi | হ হ, পারবো না কেন! |
| j5 | Helper | মাঝি, শুনছি তল্লাটে বাঘ আসছে, নৌকা কিনারা দিয়া নিয়ে যাইও না ভুলেও। |
| j6 | Helper with glasses (Gemini, Achird) | আমিও শুনছি, মধু বাজারের পথে কুমির বাড়ছে। হুঁশিয়ার থাইকো। |
| j7 | Moual | জলদস্যু দেখলে হারিকেন নিভায় দিবা, ইঞ্জিন চালায় পালাইবা। |
| j8 | Majhi | জ্বি সর্দার, মনে থাকবো। |
| j9 | Moual (Gemini, Puck) | সাবধানে যাও। |
| b1 | Bepari | আইছো মাঝি? পথে কোনো ঝামেলা হয় নাই তো? |
| b2 | Majhi | বাঘও দেখলাম, কুমিরও। তয় মধু ঠিক আছে। |
| b2x | Majhi | বাঘ-কুমির সব দেখলাম। কয়ডা হাঁড়ি ভাঙছে। |
| b3 | Bepari | বাহ! খাঁটি সুন্দরবনের মধু। লও, তোমার পাওনা। |
| b3x | Bepari | মাত্র এই কয়ডা? যাক, জান তো বাঁচছে। লও, তোমার পাওনা। |
| b4 | Majhi | বনবিবির দয়া। |
| d1 | Monir Joldossu | থাম! নড়বি না! |
| d2 | Monir Joldossu | নৌকায় কী? মধু? সব দে। |
| d3 | Majhi | ভাই, এইটা মৌয়ালগো মধু, আমার না… |
| d4 | Dakat | চুপ! বেশি কথা কইস না। |
| d5 | Monir Joldossu | মনির জলদস্যুর গাঙে মুখ খুলিস না। নিয়া ল সব। |
| d6 | Monir Joldossu | জান নিয়া ফির, এইটাই বেশি। |
| q_w1 | Bawali | মাঝি, আইজ গোলপাতা কাটতে যামু। উত্তরের খালে নিয়া চলো। |
| q_w2 | Majhi | ভাটা লাগার আগে ফিরতে হইবো কিন্তু। |
| q_w3 | Bawali | হ, তাড়াতাড়ি কাটমু। বাঘের ভয়ও আছে। |
| q_w4 | Bawali | এইখানে ভিড়াও। তুমি নৌকায় থাকো, পাহারা দিও। |
| q_w5 | Majhi | সাবধানে যাইয়েন। |
| q_w6 | Bawali | নৌকা ভরো, তাড়াতাড়ি! পানি নামতেছে। |
| q_w7 | Bawali | ভালো কাম করছ মাঝি। লও তোমার ভাড়া। |
| q_g1 | Forest guard | মাঝি, আজ টহলে যামু। চোরা শিকারিরা ফাঁদ পাতছে শুনলাম। |
| q_g2 | Majhi | কোন দিকে যামু, স্যার? |
| q_g3 | Forest guard | আগে পুবের খাল, তারপর পশ্চিমের খাল। |
| q_g8 | Forest guard | ভালো টহল দিছো, মাঝি। এই নাও। |
| q_f1 | Jele elder | মাঝি, এই শুঁটকি মধু বাজারে দিতে হইবো, সকালের আগে। |
| q_f2 | Jele | বড় গাঙে মনির জলদস্যুর নৌকা পাহারা দেয়। খালের ভিতর দিয়া যাইও। |
| q_f3 | Majhi | হারিকেন নিভায় যামু, চুপচাপ। |
| q_f4 | Jele elder | আল্লাহ ভরসা। |
| q_c1 | Monir Joldossu | আবার তুই! এইবার কী, শুঁটকি? |
| q_c2 | Monir Joldossu | সব নামা। জান নিয়া ভাগ। |
| q_l1 | Jele elder | মাঝি, কাশেম কাল জাল ফেলতে পশ্চিমের খালে গেছিল। আর ফিরে নাই। |
| q_l2 | Majhi | চিন্তা কইরেন না চাচা, খুঁইজা আনমু। |
| q_l3 | Jele elder | জালের ফাতনা দেইখো। ওইটা ধইরা গেলে পাইবা। |
| q_l4 | Kashem | মাঝি ভাই! আল্লাহ তোমারে পাঠাইছে! নৌকা ফাইটা গেছে। |
| q_l5 | Majhi | উঠেন, উঠেন। বাড়ি চলেন। |
| q_l6 | Jele elder | কাশেম! বাঁইচা আছস! মাঝি, তোমার ঋণ শোধ হইবো না। |
| q_o1 | Grandfather | মাঝি, বনবিবির থানে সিন্নি দিতে যামু। নাতির জন্য মানত। |
| q_o2 | Majhi | উঠেন সবাই। সন্ধ্যার আগে পৌঁছামু। |
| q_o3 | Grandfather | বনবিবি, জঙ্গলের সবারে রক্ষা কইরো। |
| q_o4 | Majhi | বনবিবি… |
| q_o5 | Grandfather | বনবিবি খুশি হইছেন। চলো, বাড়ি যাই। |
| q_r1 | Jele elder | মাঝি, মনির জলদস্যু আমার পোলা জামালরে ধইরা নিছে। পাঁচ হাজার টাকা চায়। |
| q_r2 | Majhi | টাকা দেন চাচা, আমি নিয়া যাই। |
| q_r3 | Jele elder | হারিকেন জ্বালায় গেলে ওরা বুঝবো টাকা আনছো। নিভায় গেলে… আল্লাহ জানে। |
| q_r4 | Monir Joldossu | টাকা আনছস? দে। পোলারে নিয়া যা। |
| q_r5 | Jamal | মাঝি ভাই! চুপ… ওরা ঘুমাইতেছে। চলো! |
| q_r6 | Jele elder | জামাল! বাপ আমার! |
| q_r7 | Monir Joldossu | চুরি কইরা নিবি? টাকাও দে, নৌকাও দে! |
| q_k1 | Crab catcher | মাঝি, চরের খালে চাঁই পাতা আছে। ভাটা থাকতে থাকতে তুলতে হইবো। |
| q_k2 | Majhi | জোয়ার আসার আগেই আইনা দিমু। |
| q_k3 | Crab catcher | বাহ! কাঁকড়া ভালোই পড়ছে। এই নাও। |
| q_d0 | Bride | আমার বিয়ার গয়না… মায়ের হারটাও নিয়া গেছে। |
| q_d1 | Rafiq | মাঝি ভাই, কাইল রাইতে মনিরের লোক বিয়ার নাও লুট করছে। আমার বইনের সব গয়না। |
| q_d2 | Majhi | কই নিয়া গেছে? |
| q_d3 | Rafiq | উত্তরের গহীন বনে আইজ রাইতে ওগো ফুর্তি। চলো, আমিও যামু। |
| q_d4 | Rafiq | আমি পাহারাদাররে সরামু। তুমি মনিরের চেয়ারের পিছের বাক্সটা নিও। |
| q_d5 | Majhi | আগুনের আলোয় যামু না। চলো। |
| q_d7 | Monir Joldossu | আমার ফুর্তির রাইতে চুরি করতে আইছস? বাঁধ ওরে! |
| q_d7b | Monir Joldossu | মনিরের সোনা চুরি? এই বনেই তোর কবর! |
| q_d8 | Bride | আমার মায়ের হার! মাঝি ভাই, আল্লাহ আপনের ভালো করুক। |
| q_d9 | Rafiq | আইজকার কথা কেউ জানবো না। তয় মনির ভুলবো না। |
| q_f5 | Bepari | শুঁটকি আইছে! মনিরের নাকের ডগা দিয়া? সাবাস! |

## Added Dec 22 (in-play shouts, Missions 10-11, Mission 1 river lines remade in ElevenLabs)

| id | Speaker | Line |
|---|---|---|
| h4 | Jele elder (Gemini, Neno) | ও মাঝি…! কী খবর, ভালো? |
| h5 | Majhi (Gemini, Finn) | ভালো, ভালো! আপনে কেমন আছেন? |
| h6 | Jele elder (Gemini, Neno) | এই তো, আল্লাহর রহমতে ভালোই আছি। |
| h7 | Jele (Gemini, Rasalgethi) | কে যায়…? আরে, মাঝি ভাই নাকি! |
| h8 | Majhi (Gemini, Finn) | হ ভাই! মধু লইয়া বাজারে যাই। |
| h9 | Jele (Gemini, Rasalgethi) | আইচ্ছা! সাবধানে যাইও, ভাই! |
| h3 | Majhi | বাতি নিভে গেল! |
| p1 | Dakat | এই, এদিকে কেউ আছে নাকি? |
| p2 | Dakat | না রে, কিছু দেখি না। চল, সামনে যাই। |
| p3 | Dakat | ওই যে নৌকা! ধর ওরে! |
| q_g4 | Jele elder | মাঝি, তিন রাইত ধইরা একটা খালি নাও ভাইসা বেড়ায়। হারিকেন জ্বলে, মানুষ নাই। যে পিছে গেছে, ফিরে নাই। |
| q_g5 | Majhi | আমি দেখমু। হারিকেন নিভায়া পিছে পিছে যামু। |
| q_g6 | Jele elder | সাবধান মাঝি। কেউ কয় ভূত, কেউ কয় মনিরের ফাঁদ। |
| q_g7 | Captive jele | মাঝি ভাই! খালি নাওটা ওগো ফাঁদ। বাঁধন খুইলা দাও, তাড়াতাড়ি! |
| q_g9 | Jele elder | ফিরা আইছস! মাঝি, তুমি ভূতরেও হারাইলা। |
| q_t1 | Forest guard | মাঝি, শিকারিরা একটা বাঘরে গুলি করছে। জখমি বাঘ বড় বিপদ। ছাপ ধইরা দেখতে হইবো কোন দিকে গেছে। |
| s_call | Kashem | বাঁচাও! কেউ আছো? এদিকে! |
| s_callFar | Kashem | …বাঁচাও… |
| s_close | Forest guard | আরেকটু কাছে যাও! |
| s_cp1 | Forest guard | এইখানে কিছু নাই। সামনে চলো। |
| s_dlamp | Rafiq | হারিকেন নিভাও! আলো দেখলে টের পাইবো। |
| s_drums | Rafiq | শুনছো? ঢোল… ওগো ফুর্তি চলতেছে। |
| s_float1 | Majhi | ওই যে কাশেমের ফাতনা! এই খাল দিয়া গেছে। |
| s_flood | Majhi | জোয়ার আইতাছে! ফিরতে হইবো। |
| s_gamcha | Majhi | শিকড়ে গামছা আটকাইয়া আছে… কাশেমের। |
| s_gfar | Majhi | হারায় ফেলতেছি… কাছে যাই। |
| s_glair | Majhi | জলদস্যুর নাও! জেলেগো বাইন্ধা রাখছে… |
| s_gnear | Majhi | বেশি কাছে না… আলো নিভায় দিবো। |
| s_gone | Bawali | বাঘ সইরা গেছে। কাম চলুক। |
| s_gotit | Forest guard | নম্বর পাইছি! ক্যাম্পে ফিরো। |
| s_grab | Majhi | পাইছি! এখন চুপচাপ ফিরি… |
| s_gsee | Majhi | ওই যে… খালি নাও, হারিকেন জ্বলে! |
| s_hurt | Bawali | বাঘ আইছিল! সব ফালায় দৌড়াইছি! |
| s_look | Lookout | কে রে? …শিয়াল নাকি? |
| s_lost | Majhi | পিছু ছাড়ছে… |
| s_pblood | Majhi | রক্ত… জখমটা গভীর। |
| s_pboat | Forest guard | ওই যে নৌকা! পিছে লাগো, নম্বর দেখতে হইবো! |
| s_pmark | Majhi | ছাপ… বড় বাঘ। পিছের পা টাইনা হাঁটছে। |
| s_rseen | Dakait | কে রে ওইখানে! ধর! |
| s_seen | Majhi | জলদস্যু! দেখে ফেলছে! |
| s_shout | Majhi | হেই! হেই! যা! যা! |
| s_shout2 | Majhi | কাশেম ভাই! কোথায় আপনে? |
| s_snare | Forest guard | ওই দেখো, হরিণ ধরার ফাঁদ! খুইলা ফেলি। |
| s_stone | Rafiq | আমি ঢিল মারি, তুমি পিছ দিয়া যাও! |
| s_stop | Monir Joldossu | গান থামা! কে রে ওইখানে? ধর ওরে! |
| s_tiger | Bawali | বাঘ! বাঘ! চিল্লাও মাঝি! |
| s_trap | Majhi | একটা উঠছে। |
| q_m1 | Mother | মাঝি ভাই, আমার মাইয়াডার জ্বর! গা পুইড়া যাইতেছে। ডাক্তারের কাছে নিয়া চলেন! |
| q_m2 | Jele elder | ডাক্তার মধু বাজারে। এই তুফানে বড় গাঙ ভয়ংকর, মাঝি। |
| q_m3 | Majhi | উঠেন আপা। দেরি করা যাইবো না। |
| q_m4 | Mother | মাথায় পানিপট্টি দিতে হইবো, নাইলে জ্বর বাড়বো। |
| q_m5 | Doctor | এইখানে শোয়াও। ঠিক সময়ে আনছো, মাঝি। সকালের আগেই জ্বর নামবো। |
| q_m6 | Mother | আপনের এই ঋণ শোধ হওয়ার না, ভাই। |
| q_m7 | Majhi | ঋণ কিসের, আপা? ও ভালো হউক, এইটাই ভাড়া। |
| s_mgust | Majhi | দমকা আইতেছে! শক্ত কইরা ধরেন! |
| s_mlamp | Mother | বাতি নিভা গেছে! মাইয়াডা ভয় পাইতেছে। |
| s_mhot | Mother | গা আবার গরম হইতেছে! পানিপট্টি দেন! |
| s_mcool | Mother | একটু ঠান্ডা হইছে… আল্লাহ রহম করো। |
| s_ngl | Majhi | বাঁ দিক থাইকা দমকা আইতেছে! নিচু হইয়া বসেন! |
| s_ngl2 | Majhi | বাঁ পাশে পানি সাদা হইয়া গেছে! ধইরা থাকেন! |
| s_ngl3 | Majhi | বাঁ দিক দিয়া আবার আইতেছে! মাথা নামান! |
| s_ngr | Majhi | ডাইন দিক থাইকা বাতাস! নাও কাইত হইবো! |
| s_ngr2 | Majhi | ডাইনে দেখেন, গাছ নুইয়া পড়ছে! আইলো দমকা! |
| s_ngr3 | Majhi | ডাইনের বাতাসটা জোর বাড়ছে! কিনারা ধরেন! |
| s_nsp | Majhi | বাতাস ঘুরতেছে! নাওয়ের মাথা ঘুরায়া দিবো! |
| s_nsp2 | Majhi | ঘূর্ণি বাতাস! হাল শক্ত কইরা ধরছি! |
| s_nsp3 | Majhi | বাতাসের ঠিক নাই! নাও পাক খাইবো! |
| s_nhd | Majhi | উল্টা বাতাস! নাও পিছে ঠেলতেছে! |
| s_nhd2 | Majhi | সামনে থাইকা ঢেউ! মাইয়াডারে চাইপা ধরেন! |
| s_nhd3 | Majhi | বাতাস মুখের উপর! জোরে বাইতে হইবো! |
| s_nok | Majhi | পার হইছি। আবার পথে ফিরি। |
| s_nok2 | Majhi | গেছে দমকাটা। পানি উঠে নাই তো, আপা? |
| s_nok3 | Majhi | নাও ঘুইরা গেছিল। ঠিক আছে, চলতেছি। |
| s_nok4 | Majhi | কোন দিকে মুখ হইয়া গেল! আবার ঘুরাই। |
| s_nok5 | Majhi | পথ ছাইড়া সইরা গেছি। ফিরা যাইতেছি। |
| s_t1 | Majhi | কয়দিন ধইরা জ্বর, আপা? |
| s_t2 | Mother | তিন দিন। আইজ সন্ধ্যা থাইকা চোখ মেলে না। |
| s_t3 | Majhi | মাইয়ার নাম কী? |
| s_t4 | Mother | ময়না। আমার একটাই মাইয়া। |
| s_t5 | Majhi | ময়না মা, আর একটু সবুর করো। আমি আছি। |
| s_t6 | Moyna | মা… পানি খামু… |
| s_t7 | Mother | এই যে মা, একটু একটু কইরা খাও। |
| s_t8 | Mother | ওর বাপও এই গাঙে মাছ ধরতে গেছিল। আর ফিরে নাই। |
| s_t9 | Majhi | এই গাঙ আমি চিনি, আপা। আইজ কাউরে নিতে দিমু না। |
| s_nc1 | Majhi | কুমির! পানিতে দুইটা চোখ! হাত ভিতরে রাখেন! |
| s_nc2 | Majhi | আবার কুমির! নাওয়ের দিকেই আইতেছে! |
| s_nc3 | Majhi | ওই যে আরেকটা! ঝড়ে সব পাগল হইয়া গেছে! |
| s_ncm | Mother | আল্লাহ! নাওয়ের তলে কী বাড়ি মারলো? |
| s_ncm2 | Mother | আবার বাড়ি দিলো! আল্লাহ, মাইয়াডারে বাঁচাও! |
| s_nch | Mother | নাও উল্টায়া যাইবো! মাঝি ভাই! |
| s_ncg | Majhi | ভাগছে! বৈঠার বাড়ি খাইছে! |
| s_ncg2 | Majhi | গেছে। আর ভয় নাই, আপা। |
| s_ntl | Majhi | গাছ পড়ছে! পথ বন্ধ! বাঁ দিক দিয়া ঘুইরা যাই! |
| s_ntr | Majhi | গাছ পড়ছে! পথ বন্ধ! ডাইন দিক দিয়া ঘুইরা যাই! |
| s_ntg | Majhi | পার হইছি! আল্লাহ বাঁচাইছে। |
| s_mlamp2 | Mother | আন্ধার! কিছু দেখি না, মাঝি ভাই! |
| s_mlamp3 | Mother | বাতিটা আবার নিভছে! জ্বালান, ভাই! |
| s_mhot2 | Mother | কপাল পুইড়া যাইতেছে! কাপড়টা ভিজান! |
| s_mhot3 | Mother | মাইয়াডা কাঁপতেছে! জলদি পানিপট্টি দেন! |
| s_mcool2 | Mother | চোখ মেলছে… ময়না, মা আমার… |
| s_mcool3 | Mother | গা একটু নরম হইছে। আপনে মানুষ না, ফেরেশতা। |
| s_mchild | Child | মা… ভয় করে… |
| s_mcalm | Majhi | ভয় নাই মা। ওই যে, বাজারের বাতি দেখা যায়। |
| q_v1 | Chairman | মাঝি! রাইতে গাঙ সাঁতরাইয়া একটা বাঘ গ্রামে উঠছে। ওই গোয়ালঘরে ঢুইকা আছে। |
| q_v2 | Majhi | মানুষজন ঠিক আছে তো, চেয়ারম্যান সাব? |
| q_v3 | Chairman | মানুষ ঠিক আছে। তয় সবাই লাঠি নিয়া বাইর হইছে। বাঘটারে মাইরা ফেলবো! |
| q_v4 | Chairman | বন বিভাগের নাও উত্তরের বাঁকে আছে। জলদি আনো, আমি মানুষ ঠেকাই! |
| q_v5 | Forest guard | গ্রামে বাঘ? চলো! ঘুমের ওষুধের বন্দুক সাথে আছে। |
| q_v6 | Chairman | আইছেন! আর পারতেছি না, মানুষ গোয়াল ঘিরা ফালাইছে। |
| q_v7 | Chairman | এই মাইক নাও, মাঝি। তোমার কথা সবাই শুনবো। সবাইরে পিছে সরাও! |
| q_v8 | Forest guard | লাগছে! চুপ… সবাই চুপ। ঘুমাইয়া পড়তেছে। |
| q_v9 | Forest guard | আস্তে তোলো। আধা ঘণ্টার মধ্যে ওপারে নিতে হইবো। |
| q_v10 | Forest guard | কাছে যাইও না। এইবার নিজেই উঠবো। |
| q_v11 | Majhi | যাও রাজা… নিজের ঘরে যাও। |
| q_v12 | Chairman | মানুষও বাঁচলো, বাঘও বাঁচলো। সাবাস, মাঝি! |
| s_vmic1 | Majhi | ভাইসব! পিছে সরেন! সবাই পিছে সরেন! |
| s_vmic2 | Majhi | লাঠি নামান! বন বিভাগ আইসা পড়ছে! |
| s_vmob | Villager | বাইর হ! আইজ ছাড়মু না! |
| s_vdart | Forest guard | ওষুধ ভরা শেষ। একটাই সুযোগ পামু। |
| s_vgone | Forest guard | গোয়ালে নাই! পিছের বেড়া ভাইঙ্গা বাইর হইছে। ছাপ দেখো। |
| s_vlight | Forest guard | ওই যে, খড়ের ঘরে! আলো ধরো, আর কাছে যাইও না। |
| s_vsteady | Forest guard | আলো নড়াইও না… আরেকটু… |
| s_vback | Forest guard | পিছে আসো! আস্তে! |
| s_vstir | Forest guard | নড়তেছে! ভিজা গামছাটা চোখে দাও! |
| q_a1 | Headman (Gemini) | আসো মাঝি, ঠিক সময়ে আইছো। পুব আকাশটা ভালা ঠেকতেছে না। |
| q_a2 | Majhi (ElevenLabs, Razzak; one take, raw in batch-m14) | মাছ তো সব বাইরে, চাচা! |
| q_a3 | Headman (Gemini) | হ, হাত লাগাও। তিনটা ঝুড়ি গুদামে তুইলা দেও। |
| q_a4 | Volunteer (Gemini) | বিপদ সংকেত! বিপদ সংকেত! ঘূর্ণিঝড় আসতেছে! সবাই আশ্রয়কেন্দ্রে চলেন! |
| q_a5 | Headman (Gemini) | আমার পাঁচটা নাও অহনও সাগরে! ওগো কাছে রেডিও নাই! |
| q_a6 | Majhi (ElevenLabs, Razzak; one take, raw in batch-m14) | আমি যাইতেছি, চাচা। একটারেও ফালাইয়া আসমু না। |
| q_a7 | Headman (Gemini) | পাঁচটাই ফিরছে! আল্লাহ তোমার ভালা করুক! অহন সবাইরে নিয়া আশ্রয়কেন্দ্রে চলো। |
| q_a8 | Headman (Gemini) | নাও গেলে নাও পামু, মাঝি। মানুষ গেলে আর পামু না। |
| q_a9 | Majhi (ElevenLabs, Razzak; one take, raw in batch-m14) | সবাই আছে, চাচা। কেউ বাদ নাই। |
| s_dwarn1 | Majhi (ElevenLabs, Razzak; one take, raw in batch-m14) | ঝড় আসতেছে! নাও নিয়া পাড়ে যান! জলদি! |
| s_dwarn2 | Majhi (ElevenLabs, Razzak; one take, raw in batch-m14) | লাল পতাকা! ফিরা যান! |
| s_dgo | Fisherman (Gemini) | ঠিক আছে মাঝি, আমরা ফিরতেছি! |
| s_dnet | Fisherman (Gemini) | জাল ফালাইয়া যামু না! সারা বছরের কামাই! |
| s_dnet2 | Fisherman (Gemini) | জাল উঠছে! চলো, চলো! |
| s_ddoubt | Old fisherman (Gemini) | কিসের ঝড়? আকাশ তো এহনও ফর্সা! |
| s_ddoubt2 | Old fisherman (Gemini) | হায় হায়, দুই পতাকা! ঘুরাও নাও! |
| s_dfar | Fisherman (Gemini) | কী কও? শুনি না! কাছে আসো! |
| s_dlast | Majhi (ElevenLabs, Razzak; one take, raw in batch-m14) | চাইরটা গেল। আরেকটা ওই যে! |
| s_deng | Fisherman (Gemini) | ইঞ্জিন বন্ধ হইয়া গেছে! রশি দেও, মাঝি! |
| s_dsnap | Fisherman (Gemini) | রশি ছিঁড়ছে! আবার দেও! |
| s_dold | Grandfather (Gemini) | আমার পা চলে না বাবা… তোমরা যাও। |
| s_dold2 | Majhi (ElevenLabs, Razzak; one take, raw in batch-m14) | আমারে ধরেন, নানা। একলগে যামু। |
| q_b1 | Grandmother (Gemini) | মাঝি! আমার পোলা আর নাতিরা ভোরে ওই চরে নামছে। জোয়ার আইতেছে, অহনও ফিরে নাই! |
| q_b2 | Grandmother (Gemini) | ওই দেখো, কাপড় নাড়তেছে! |
| q_b3 | Majhi (Gemini) | ডরাইয়েন না, নানি। আমি আনতেছি। |
| q_b4 | Father (Gemini) | মাঝি! আমাগো নাও ভাইসা গেছে! চর ডুবতেছে! |
| q_b5 | Majhi (Gemini) | আমার নাওয়ে একবারে তিনজন। কারা আগে যাইবেন? |
| q_b6 | Grandfather (Gemini) | পোলাপান আগে নেও, বাবা। আমরা সবুর করি। |
| q_b7 | Father (Gemini) | আমাগো নাওডা ওই দক্ষিণে ভাসতেছে। কেউ যদি টাইনা আনতো! |
| q_b8 | Grandmother (Gemini) | সবাইরে ফিরাইয়া দিলা, বাবা। আল্লাহ তোমার ভালা করুক। |
| q_b9 | Child (Gemini) | আমার ছাগলডাও আইছে! |
| q_b0 | Majhi (Gemini) | চর ডুবে, চর আবার জাগে। মানুষ গেলে আর ফিরে না, নানি। |
| s_cmom | Mother (Gemini) | আয় বাবা, আস্তে আস্তে! হাত ধর! |
| s_cold | Grandfather (Gemini) | ধরো বাবা, পা পিছলায়। |
| s_cwait | Father (Gemini) | আমি শ্যাষে যামু। আগে ওগো নেও! |
| s_cknee | Father (Gemini) | পানি হাঁটু পর্যন্ত উঠছে! জলদি! |
| s_cgoat | Father (Gemini) | ছাগলডা ডরাইছে, পানিতে নামে না! |
| s_cgoat2 | Majhi (Gemini) | আয়, আয়। আমি ধরছি তোরে। |
| s_cboat | Father (Gemini) | আমাগো নাও! আমাগো নাও আনছে! |
| s_cback | Majhi (Gemini) | আবার আইতেছি! একটু সবুর করেন! |
| s_cbye | Mother (Gemini) | জলদি যাও, মাঝি! ওরা অহনও চরে! |
| q_race1 | Organiser (Gemini) | মাঝি! মধু বাজারের হালের মাঝির জ্বর। তুমি হাল ধরবা? |
| q_race2 | Majhi (Gemini) | বাইচের নাও বাতাসের লাহান ছুটে। আমি কি পারুম? |
| q_race3 | Drummer (Gemini) | আমি ঢোল বাজামু। আপনে তালে তালে বৈঠার ডাক দিবেন, ভাই! |
| q_race4 | Organiser (Gemini) | এই লাল গামছা মাথায় বান্ধো। মধু বাজারের মান তোমার হাতে! |
| q_race5 | Organiser (Gemini) | মধু বাজার জিতছে! আমাগো মাঝি জিতছে! |
| q_race6 | Drummer (Gemini) | এমন হাল ধরা আমি জীবনে দেহি নাই, ভাই! |
| q_race7 | Majhi (Gemini) | নাও একলা চলে না। চৌদ্দজনের হাত, এক তাল। |
| q_race8 | Organiser (Gemini) | হার-জিত বড় কথা না, মাঝি। দেখো, পুরা বাজার হাসতাছে! |
| q_race9 | Majhi (Gemini) | আবার আসুম। তালডা শিখা ফেলছি। |
| s_rtry | Drummer (Gemini) | ঢোল শোনেন! আওয়াজের লগে বৈঠা! |
| s_rset | Organiser (Gemini) | নাও সাজাও! এক, দুই, তিন! |
| s_rgo | Organiser (Gemini) | ছাড়ো! ছাড়ো! |
| s_rgood | Drummer (Gemini) | সাবাস! এই তালেই চলেন! |
| s_rmiss | Drummer (Gemini) | তাল কাইটা গেছে! ঢোল শোনেন! |
| s_rbend | Drummer (Gemini) | সামনে মোড়! হাল ধরেন! |
| s_rbump | Drummer (Gemini) | সাবধান! লাইগা গেল! |
| s_rlead | Drummer (Gemini) | আমরা আগে! আমরা আগে! |
| s_rback | Drummer (Gemini) | ওরা আগে যায়! জোরে মারেন! |
| s_rlast | Drummer (Gemini) | ওই যে বাজার! আর একটু! |
| q_z13 | Sona Mia’s wife (Gemini) | মাঝি, তিন রাইত আগে কে জানি সোনা মিয়ারে ডাইকা নিলো। আমার গলায়! আমি তো তহন ঘুমে। |
| q_z2 | Sona Mia’s wife (Gemini) | এই গামছাটা ওর। আর এই গানটা শুইনা রাখো, ওর নিজের গান। |
| q_z3 | Sona Mia’s wife (Gemini) | ও নদী রে, ঘাটে আমার বাত্তি জ্বলে, নাও আমার চেনে বাড়ি… |
| q_z4 | Old man (Gemini) | রাইতে কেউ ডাকলে তিন ডাকের আগে সাড়া দিও না। নিশি দুইবারের বেশি ডাকে না। |
| q_z5 | Majhi (Gemini) | তিন ডাক। মনে থাকবো, চাচা। |
| q_z14 | Majhi (Gemini) | তিন রাইত হইলো বাত্তি এহনো জলে, খাবার ও কিভাবে টাটকা রইলো? |
| q_z11 | Old man (Gemini) | আপন মানুষের গলায় ডাকে সে, মুখও ধার কইরা আনে। তার নিজের মুখ যে দেখছে, সে আর ফিরে নাই। |
| q_z12 | Sona Mia (Gemini) | আমার বউয়ের গলায় ডাকছিলো। এক ডাকেই বাইর হইয়া গেছি… |
| q_z7 | Sona Mia (Gemini) | তিনবার ডাকছি, মাঝি… তিনবার! |
| q_z8 | Majhi (Gemini) | হাত ধরো ভাই। বাড়ি চলো। |
| q_z9 | Sona Mia’s wife (Gemini) | আইছো! তুমি আইছো! |
| q_z10 | Old man (Gemini) | রাইতের ডাক আর শুইনো না, বাবা। ভোর হইছে। |
| s_zwait | Majhi (Gemini) | একবার… দুইবার… আরেকবার ডাকুক। |
| s_zno | Majhi (Gemini) | আর ডাকে না। মানুষ না ওইটা। |
| s_zans | Majhi (Gemini) | কে? কই তুমি? |
| q_z15 | Old man (Gemini) | সোনা মিয়ার খালি নাওটা খালের মুখে ভাসতাছে। আগে ওইহানে যাও। |
| s_zfar | Majhi (Gemini) | সোনা মিয়া তো বনের ভিতরে। এত দূর থাইকা ডাক শোনা যায় না। |
| s_zhere2 | Sona Mia (Gemini) | পাড়ে উঠো! আমি গাছের মধ্যে! |
| s_ztree1 | Majhi (Gemini) | এই গাছ তো একবার পার হইছি। |
| s_ztree2 | Majhi (Gemini) | এইটা তো আমার বান্ধা গামছা! |
| s_zlight | Majhi (Gemini) | আলেয়া… ওর পিছে যাইতে নাই। |
| s_zleaf | Majhi (Gemini) | পাতা ভাইসা যায়। পানি যেদিকে, পথ সেইদিকে। |
| s_ztwin | Majhi (Gemini) | ওই নাওয়ে… ওইটা কে? |
| s_ztwin2 | Majhi (Gemini) | পানিতে ওর ছায়া নাই… |
| s_zgone | Majhi (Gemini) | গেছে গা। |
| s_zlamp | Majhi (Gemini) | বাতি নিভা গেল… গানটা শুনি। |
| s_ztwo | Majhi (Gemini) | দুইজন? সোনা মিয়া তো একজন! |
| s_zask | Majhi (Gemini) | গানটা গাও দেখি। |
| s_zsong1 | Sona Mia? (Gemini) | নাও আমার চেনে বাড়ি… |
| s_zsong2 | Sona Mia? (Gemini) | নাও আমার ভোলে বাড়ি… |
| s_zcs1 | Sona Mia, calling (Gemini) | মাঝি… |
| s_zcs2 | Sona Mia, calling (Gemini) | ও মাঝি… |
| s_zcw1 | his wife, calling (Gemini) | মাঝি… |
| s_zcw2 | his wife, calling (Gemini) | ও মাঝি… |
| s_zco1 | the old man, calling (Gemini) | মাঝি… |
| s_zco2 | the old man, calling (Gemini) | ও মাঝি… |
| s_zback | The Nishi (Gemini, Achernar, whispered) | মাঝি। |
| s_zsong0 | Sona Mia, singing (Gemini) | ও নদী রে, ঘাটে আমার বাত্তি জ্বলে, নাও আমার চেনে বাড়ি (our own song) |
| q_ya1 | Volunteer (Gemini) | মাঝি! বাঁধ ভাইঙ্গা গেছে! পুরা গেরাম পানির তলে! |
| q_ya2 | Volunteer (Gemini) | মানুষ চালের উপরে উঠছে। দশজন, পাঁচ ঘরে। |
| q_ya3 | Majhi (Gemini) | আমার নাওয়ে একবারে তিনজন। কারে আগে আনমু? |
| q_ya4 | Volunteer (Gemini) | যার ঘর আগে ডুববো, তারে আগে। পানি দেইখা বুইঝো। |
| q_yb1 | Mother (Gemini) | বাতাস থামলো? ঝড় কি শ্যাষ? |
| q_yb2 | Volunteer (Gemini) | থামে নাই। এইডা ঝড়ের চোখ। একটু পরেই উল্টা দিক থেইকা আইবো। |
| q_yb3 | Mother (Gemini) | রত্না কই? আমার বড় মাইয়া রত্না কই? |
| q_yb4 | Villager (Gemini) | খড়ের চালডা ভাইসা গেছে। রত্না ওইডার উপরে আছিল! |
| q_yb5 | Majhi (Gemini) | ওই যে বাতি দেখা যায়। আমি যাইতেছি। |
| q_yc1 | Mother (Gemini) | রত্না! আমার মা! |
| q_yc2 | Ratna (Gemini) | বাতি নিভা গেছিল, মা। মাঝি চাচা আমার গলা চিনছে। |
| q_yc3 | Farmer (Gemini) | বইনের পোলা হইছে! রাইতের ঝড়ে জন্ম, নাম রাখছি তুফান। |
| q_yc4 | Volunteer (Gemini) | এগারো জন আনতে গেছিলা, বারো জন হইছে, মাঝি। |
| q_yc5 | Majhi (Gemini) | ঘর আবার উঠবো, চাচা। মানুষ আছে তো। |
| s_ynani | Grandmother (Gemini) | বাবা গো! পানি চালে উঠছে! |
| s_ymom | Mother (Gemini) | আমার পোলাপান! আগে ওগো নেও! |
| s_ysis | Farmer (Gemini) | মাঝি! আমার বইন পোয়াতি, হের ব্যথা উঠছে! |
| s_yold | Old man (Gemini) | আমার পোলা ওই টিনের ঘরে। তারে ফালাইয়া আমি যামু না! |
| s_yold2 | Old man (Gemini) | আমার পোলা আইছে? তাইলে চলো বাবা। |
| s_ymen | Villager (Gemini) | আমরা পারমু! আগে বুড়া আর পোলাপান নেও! |
| s_yfull | Majhi (Gemini) | নাও ভরা! আবার আইতেছি! |
| s_ysink | Villager (Gemini) | ডুইবা যাইতেছি! মাঝি! |
| s_ywave | Majhi (Gemini) | ঢেউ! বড় ঢেউ আইতেছে! |
| s_ymore | Volunteer (Gemini) | আরও মানুষ আছে, মাঝি! জলদি! |
| s_ybless | Grandmother (Gemini) | আল্লাহ তোমারে বাঁচাইয়া রাখুক, বাবা। |
| s_yratna | Majhi (Gemini) | রত্না! ও রত্না! |
| s_yhere | Ratna (Gemini) | এই যে! আমি এইখানে! |
| s_ydark | Ratna (Gemini) | বাতি নিভা গেছে! ডর লাগে! |
| s_yhold | Majhi (Gemini) | ধরছি তোরে! শক্ত কইরা বইসা থাক! |
| s_yback | Majhi (Gemini) | বাতাস ফিরা আইছে! ধইরা বস, রত্না! |
| q_bh1 | Old boatman (Gemini) | বেহুলার ভেলা এই গাঙ দিয়াই গেছিল, মাঝি। |
| q_bh2 | Majhi (Gemini) | একলা একটা মাইয়া, এত বড় গাঙে? |
| q_bh3 | Old boatman (Gemini) | বাসর রাইতে সাপে কাটছে তার স্বামীরে। মনসার রাগ। কলার ভেলায় মরা স্বামী লইয়া ছয় মাস ভাসছে। |
| q_bh4 | Old boatman (Gemini) | চোখ বন্ধ করো। মনে করো, তোমার নাও তার পাশে। |
| q_bh5 | Behula (Gemini) | পথ ছাড়ো, মাঝি। আমার স্বামীরে আমি ফিরায়া আনমু। |
| q_bh6 | Majhi (Gemini) | পথ আটকামু না, মা। পাশে পাশে থাকমু। |
| q_bh7 | Behula (Gemini) | তাইলে এই প্রদীপটা দেইখো। এইটা নিভলে সব শেষ। |
| q_bh8 | Goda (Gemini) | মরা মানুষ লইয়া কই যাও? আমার ঘাটে নামো। |
| q_bh9 | Behula (Gemini) | আমি বেহুলা। মরা হউক, সে আমার স্বামী। পথ ছাড়ো। |
| q_bh10 | Goda (Gemini) | রশি মারো! ভেলা টাইনা আনো! |
| q_bh11 | Goda (Gemini) | যাও, মা। আমারে মাফ কইরো। |
| q_bh12 | Neta (Gemini) | দুষ্টামি করিস না! কাপড় কাচতে দে! |
| q_bh13 | Behula (Gemini) | মরা বাচ্চাডারে পানি ছিটায়া বাঁচাইলো! |
| q_bh14 | Neta (Gemini) | আমি নেতা। দেবতাগো কাপড় ধুই। তোমার স্বামীরে মারছে মনসা, আমি বাঁচাইতে পারমু না। |
| q_bh15 | Neta (Gemini) | আমার লগে চলো। দেবতাগো সামনে নাচো। দেখি, মন গলে কি না। |
| q_bh16 | Behula (Gemini) | মাঝি, তোমার বাত্তির কথা মনে রাখমু। |
| q_bh17 | Old boatman (Gemini) | বেহুলা নাচলো। দেবতারা কানলো। মনসা লখিন্দরের জান ফিরায়া দিলো। |
| q_bh18 | Old boatman (Gemini) | চোখ খোলো, মাঝি। তোমার গলুইয়ে ওইটা কী? |
| q_bh19 | Majhi (Gemini) | গাঁদা ফুলের মালা! এখনো ভিজা! |
| s_bhsl | Majhi (Gemini) | বাঁ দিকে সাপ! |
| s_bhsr | Majhi (Gemini) | ডাইন দিকে সাপ! |
| s_bhs2 | Majhi (Gemini) | দুই দিক দিয়া আইতেছে! |
| s_bhsg | Majhi (Gemini) | আলো দেইখা পালাইছে। |
| s_bhsu | Behula (Gemini) | ভেলায় সাপ উঠছে! |
| s_bhlow | Behula (Gemini) | প্রদীপ নিভা যায়, মাঝি! |
| s_bhlit | Behula (Gemini) | আবার জ্বলছে। |
| s_bhr1 | Behula (Gemini) | রশি কাটো, মাঝি! |
| s_bhr2 | Goda (Gemini) | আবার মারো! দুইটা একলগে! |
| s_bhcut | Majhi (Gemini) | কাটছি রশি! |
| s_bhc0 | Behula (Gemini) | শরীর ক্ষয় হইয়া যায়। গন্ধে কুমির আসে। |
| s_bhc1 | Majhi (Gemini) | কুমির! আমি মাঝখানে থাকমু! |
| s_bhc2 | Majhi (Gemini) | আরেকটা আইতেছে! |
| s_bhcg | Majhi (Gemini) | ভাগছে কুমির! |
| s_bhch | Behula (Gemini) | ভেলা কামড়ায়া ধরছে! |
| s_bhw0 | Behula (Gemini) | ছয় মাস হইলো, মাঝি। আর কত দূর? |
| s_bhw1 | Majhi (Gemini) | তুফান আইতেছে। ভেলারে পাড়ে লাগতে দিমু না! |
| s_bhwr | Majhi (Gemini) | বাতাস ডাইনে ঠেলতেছে! |
| s_bhwl | Majhi (Gemini) | বাতাস বাঁয়ে ঠেলতেছে! |
| s_bhwh | Behula (Gemini) | ভেলা ভাইঙ্গা যাইবো! |
| s_bhd | Behula (Gemini) | ওই যে ঘাট। কে জানি কাপড় কাচে। |
| q_jm1 | Old boatman (Gemini) | শেখের টেকের নাম শুনছ, মাঝি? জঙ্গলের ভিতরে একখান মন্দির আছে। কে বানাইছে, কেউ ঠিক জানে না। |
| q_jm2 | Majhi (Gemini) | লোকে তো কয় রাজা প্রতাপাদিত্যের। |
| q_jm3 | Old boatman (Gemini) | কইতেও পারে। চারশো বছর আগের কথা। রাজা গেছে মোগলের শিকলে, মানুষ গেছে, রইছে খালি ইট। |
| q_jm4 | Old boatman (Gemini) | আমার দাদা একবার গেছিল। এক বুড়ি তারে কইছিল, ওই মন্দিরে একটা প্রদীপ জ্বালায়া দিতে। |
| q_jm5 | Old woman (Gemini) | আমার দিদিমার দিদিমা ওইখানে সন্ধ্যা দিত, বাবা। আমার পায়ে আর জোর নাই। |
| q_jm6 | Old woman (Gemini) | পুব পাড়ে নজর রাখো। যেইখানে পাড় ভাইঙ্গা পুরান ইট বাইর হইছে, সেই খাল। |
| q_jm7 | Old woman (Gemini) | ইটের রাস্তা মাটির তলে। বৈঠা দিয়া ঠুইকা ঠুইকা যাও। ইট কথা কয়। |
| q_jm8 | Old woman (Gemini) | দক্ষিণ দুয়ার যার, সে দুয়ার ছাড়ে না। সূর্য ডোবে যে দেয়ালে, সেই দেয়ালে হাত দিও। |
| q_jm9 | Old woman (Gemini) | আর শোনো, মামারে পিঠ দেখাইও না। |
| q_jm10 | Majhi (Gemini) | এত বড় জিনিস জঙ্গলে লুকায়া আছিল! |
| q_jm11 | Majhi (Gemini) | দক্ষিণের দুয়ার খোলা। ভিতরে দুইটা চোখ। |
| q_jm12 | Majhi (Gemini) | এই নেন মা, আপনার প্রদীপ। |
| q_jm13 | Majhi (Gemini) | বাচ্চা! এর লাইগাই সে দুয়ার ছাড়ে না। |
| q_jm14 | Majhi (Gemini) | রাজার ঘরে এখন রানি থাকে। আমি যাই, মা। |
| q_jm15 | Old woman (Gemini) | প্রদীপ জ্বলছে, বাবা? |
| q_jm16 | Majhi (Gemini) | জ্বলছে। ঘরটা খালি না, মা। ওইখানে মানুষ নাই, তবু সংসার আছে। |
| q_jm17 | Old boatman (Gemini) | দাদা কইত, রাতে দূর থেইকা একটা আলো দেখছিল। নিভা যাওয়ার আগ পর্যন্ত বাঘিনী দুয়ারেই বইসা আছিল। |
| q_jm18 | Old boatman (Gemini) | সত্য না মিছা, জানি না। মন্দিরটা কিন্তু এখনো আছে। |
| s_jbrick | Majhi (Gemini) | ইট! নদীর পাড়ে পুরান ইট! |
| s_jring | Majhi (Gemini) | টক কইরা উঠলো। এইখানেই রাস্তা। |
| s_jmud | Majhi (Gemini) | নরম কাদা। এইখানে না। |
| s_jpug | Majhi (Gemini) | টাটকা পায়ের ছাপ। মামা সামনেই গেছে। |
| s_jback | Majhi (Gemini) | পিঠ দিলেই আগায়। চোখে চোখ রাখতে হইবো। |
| s_jsolid | Majhi (Gemini) | নিরেট দেয়াল। |
| s_jhollow | Majhi (Gemini) | ফাঁপা! এই দেয়ালের পিছে দুয়ার! |
| s_jhush | Majhi (Gemini) | চুপ। মামা কান খাড়া করছে। |
| q_ag1 | Chairman (Gemini) | মাঝি! বনে আগুন লাগছে! দখিনা বাতাসে আগুন গ্রামের দিকে আইতেছে! |
| q_ag2 | Majhi (Gemini) | তিন মাস বৃষ্টি নাই, চাচা। পাতা সব শুকাইয়া খড় হইয়া আছে। |
| q_ag3 | Chairman (Gemini) | পানি দিয়া এই আগুন নিভবো না। গাঙ থিকা খাল পর্যন্ত ফাঁকা পথ কাটো, আগুন খাওনের কিছু পাইবো না। |
| q_ag4 | Chairman (Gemini) | মাঝখানে হরিণের পথ। ওই মুখটা সবার শেষে কাইটো। ওরাও তো বাঁচতে চায়। |
| q_ag5 | Honey collector (Gemini) | দোষ আমার, চেয়ারম্যান সাব। মধু কাইটা কাড়ুর আগুন ভালা কইরা নিভাই নাই। |
| q_ag6 | Chairman (Gemini) | একটা ফুলকি, আর একশো বছরের বন ছাই। |
| q_ag7 | Honey collector (Gemini) | মা বনবিবি, মাফ কইরো। এমন ভুল আর করমু না। |
| q_ag8 | Majhi (Gemini) | বৃষ্টি আইলে বন আবার জাগবো, চাচা। হরিণগুলা তো বাঁচছে। |
| q_ag9 | Majhi (Gemini) | বৃষ্টি আইলে বন আবার জাগবো। তয় ওই হরিণগুলা আর ফিরবো না। |
| q_bv1 | Schoolmaster (Gemini) | মাঝি! রাইতে গাঙ তিন ঘর খাইছে। ওই পাড়ে অহনও তিন ঘর মানুষ! |
| q_bv10 | Schoolmaster (Gemini) | ইস্কুল গাঙে গেছে, চাচা। ঘণ্টা আছে। |
| q_bv11 | Grandfather (Gemini) | কাইল বিয়ানে আবার বাজামু। এইখানেই ইস্কুল। |
| q_bv12 | Majhi (Gemini) | গাঙ পাড় খায়। মানুষের মন খাইতে পারে না। |
| q_bv2 | Schoolmaster (Gemini) | পিছনে খাল, সাঁকোও ভাইসা গেছে। নাও ছাড়া পথ নাই। |
| q_bv3 | Schoolmaster (Gemini) | ফাটল দেইখো, মাঝি। ফাটল নামতে নামতে পানি ছুঁইলেই পাড় ধসে। |
| q_bv4 | Majhi (Gemini) | যার ফাটল বেশি নামছে, তার কাছে আগে যামু। |
| q_bv5 | Child (Gemini) | নানা আসে নাই! নানা ইস্কুলে রইয়া গেছে! |
| q_bv6 | Schoolmaster (Gemini) | চল্লিশ বছর ইস্কুলের ঘণ্টা বাজাইছে। ইস্কুল ছাইড়া হে আইবো না। |
| q_bv7 | Grandfather (Gemini) | এই ইস্কুল আমি নিজের হাতে বানছি, বাবা। আমি কই যামু? |
| q_bv8 | Majhi (Gemini) | ঘর আবার উঠবো, চাচা। ঘণ্টা না বাজলে পোলাপান আইবো কার ডাকে? |
| q_bv9 | Grandfather (Gemini) | তয় ঘণ্টাডা লইলাম। চলো, জলদি! |
| q_ek1 | Old boatman (Gemini) | তখন আমার বয়স তোমার সমান। |
| q_ek10 | Razakar (Gemini) | নাওটা কার? |
| q_ek11 | Razakar (Gemini) | মাছের তলে কী? দেখি। |
| q_ek12 | Majhi (Gemini) | বড় ইলিশটা আপনের লাইগা, সাব। |
| q_ek13 | Razakar (Gemini) | ভালো। যাও, জলদি যাও। |
| q_ek14 | Badal (Gemini) | মাঝি ভাই, গামছাটা শক্ত কইরা বাইন্ধা দেন। |
| q_ek15 | Selim (Gemini) | নাও থির রাখো। একজন একজন কইরা নামমু। |
| q_ek16 | Harun (Gemini) | বাদল কই? ও তো আমার পিছনেই আছিলো! |
| q_ek17 | Badal (Gemini) | পায়ে টান ধরছিলো, ভাই। ভাবছি আর পারমু না। |
| q_ek18 | Selim (Gemini) | শুনছো, মাঝি? নদী কথা কইলো। |
| q_ek19 | Harun (Gemini) | গানবোট আইতাছে! বাও, মাঝি, বাও! |
| q_ek2 | Old boatman (Gemini) | একাত্তর সাল, শ্রাবণ মাস। রাইতে এই নদীতে বাত্তি জ্বালাইলে গুলি আইতো। |
| q_ek20 | Selim (Gemini) | তোমার ভাড়া বাকি রইলো, মাঝি। দেশ স্বাধীন হইলে দিমু। |
| q_ek21 | Badal (Gemini) | আমার গামছাটা রাখেন। ফিরা আইসা নিমু। |
| q_ek22 | Old boatman (Gemini) | ষোলোই ডিসেম্বরের পরে দুইজন ফিরা আইছিলো। বাদল আর আহে নাই। |
| q_ek23 | Majhi (Gemini) | আর তোমার ভাড়া, নানা? |
| q_ek24 | Old boatman (Gemini) | তুমি রাইতে বাত্তি জ্বালাইয়া এই নদী বাও। কেউ গুলি করে না। এইটাই আমার ভাড়া। |
| q_ek25 | Old boatman (Gemini) | না, না। এমন হয় নাই। আবার কই, শোনো। |
| q_ek26 | Old boatman (Gemini) | এমন হইলে আমি আইজ এইখানে বইসা থাকি? আবার শোনো। |
| q_ek27 | Officer, in Urdu (Gemini, Charon) | ইতনি রাত কো মছলি? পুছো ইস সে। |
| q_ek28 | Officer, in Urdu (Gemini, Charon) | মছলি কে নিচে কেয়া হ্যায়? |
| q_ek29 | Officer, in Urdu (Gemini, Charon) | ঠিক হ্যায়। জানে দো। |
| q_ek3 | Majhi (Gemini) | তুমি তখন কী করতা, নানা? |
| q_ek4 | Old boatman (Gemini) | নাও বাইতাম। বৈঠা ধরো, কইতাছি। |
| q_ek5 | Selim (Gemini) | রেডিওতে পয়লা গান বাজছে কাইল। মানে, তৈয়ার হও। দ্বিতীয় গান বাজলে, আইজ রাইতেই। |
| q_ek6 | Selim (Gemini) | বাজছে। আইজ রাইতেই। মাইনগুলা মাছের তলে রাখো। |
| q_ek7 | Selim (Gemini) | পথে ধরলে তিনটা কথা মনে রাইখো। মাছ যাইবো মোংলার আড়তে। আমরা জাল টানি। নাওয়ের মালিক গফুর মিয়া। |
| q_ek8 | Razakar (Gemini) | এত রাইতে মাছ লইয়া কই যাও? |
| q_ek9 | Razakar (Gemini) | নাওয়ে এরা কারা? |
| q_gz1 | Scroll singer (Gemini) | আসো মাঝি, বসো। এইটা গাজীর পট। আমার দাদার আমলের। |
| q_gz2 | Scroll singer (Gemini) | বনের বাঘ গাজী পীরের কথা মানতো। তাই বনে যাওয়ার আগে মানুষ তাঁর নাম লয়। |
| q_gz3 | Scroll singer (Gemini) | শেষের ঘরটা খালি। যে গল্পের ভিতরে যায়, সে-ই জানে ওইখানে কী। |
| q_gz4 | Majhi (Gemini) | আমার হাতে তো বৈঠা ছাড়া কিছু নাই, চাচা। |
| q_gz5 | Scroll singer (Gemini) | ওইটা তুলবা না। দৌড়াইবা না, চিল্লাইবা না। একটা বাঘেরও যেন কষ্ট না হয়। যাও। |
| q_gz6 | Scroll singer (Gemini) | পট তো শেষ, মাঝি। চোখ খোলো। |
| q_gz7 | Majhi (Gemini) | আমি কি ঘুমাইছিলাম, চাচা? |
| q_gz8 | Scroll singer (Gemini) | শেষের ঘরটা দেখো। |
| q_gz9 | Majhi (Gemini) | এইটা তো আমার নাও! |
| q_hm1 | Old boatman (Gemini) | এই খালের নাম জানো, মাঝি? ফিরিঙ্গি খাল। |
| q_hm10 | Elder (Gemini) | আমরা দুই পাড়ে মশাল নিয়া থাকমু। |
| q_hm11 | Captain (Gemini) | তলা ঠেকছে! দাঁড় উল্টা মার! |
| q_hm12 | Elder (Gemini) | ঢোল বাজাও! মশাল জ্বালাও! |
| q_hm13 | Raider (Gemini) | পালা! পানিতে নাম! |
| q_hm14 | Captive (Gemini) | বাঁইচা আছি… বাঁইচা আছি আমরা! |
| q_hm15 | Old boatman (Gemini) | সব গ্রাম বাঁচে নাই, মাঝি। কত ঘাট খালি হইয়া বাঘের জঙ্গল হইলো। |
| q_hm16 | Old boatman (Gemini) | কিন্তু এই ঘাট বাঁচছিল। তাই নামটা রইয়া গেছে। ফিরিঙ্গি খাল। |
| q_hm17 | Majhi (Gemini) | আর ওই মাঝির নাম? |
| q_hm18 | Old boatman (Gemini) | নাম কেউ মনে রাখে নাই। ঢোলটা মনে আছে। |
| q_hm2 | Majhi (Gemini) | ফিরিঙ্গি? এইখানে ফিরিঙ্গি আইছিল? |
| q_hm3 | Old boatman (Gemini) | সাড়ে তিনশ বছর আগের কথা। হার্মাদ আইতো সাগর থেইকা। গ্রামকে গ্রাম মানুষ ধইরা নিয়া বেচতো। |
| q_hm4 | Old boatman (Gemini) | তখনও এক মাঝি আছিল। তোমার মতোই জোয়ান। একখান ঢোল আছিল তার নৌকায়। |
| q_hm5 | Majhi (Gemini) | হার্মাদ! হার্মাদ আইতেছে! |
| q_hm6 | Elder (Gemini) | বড় জাহাজ এই খালে ঢুকতে পারবো না। ছোট নৌকা নামাইতেছে! |
| q_hm7 | Mother (Gemini) | আমার স্বামীরে নিয়া গেছে! সাগর ঘাটের বারোজন ওগো জাহাজে! |
| q_hm8 | Elder (Gemini) | জাহাজের তলা গভীর। ভাটায় দক্ষিণের খালে ঢুকলে আর বাইর হইতে পারবো না। |
| q_hm9 | Majhi (Gemini) | আমি ওগো ডাইকা আনমু। ঢোলটা দেন। |
| q_kn1 | Tea seller (Gemini) | ঘাট তো খালি, মাঝি। একলাই যাইবা? |
| q_kn10 | Majhi (Gemini) | আমি তো কাউরে নৌকায় তুলি নাই। |
| q_kn11 | Tea seller (Gemini) | চাইর গেলাস হইলো, মাঝি। বাড়ি যাও। |
| q_kn12 | Tea seller (Gemini) | আবার তুমি? চা তো ফুরায়া আইলো। |
| q_kn13 | Tea seller (Gemini) | কইছি না? বৈঠা থামাও। পানির দিকে চাও। নদী মিছা কয় না। |
| q_kn2 | Majhi (Gemini) | হ, চাচা। আর তো কেউ নাই। |
| q_kn3 | Tea seller (Gemini) | এই মুড়ি কয়টা রাখো। দিক ভুল হইলে বৈঠা থামাইও। নদী মিছা কয় না। |
| q_kn4 | Tea seller (Gemini) | আবার আইলা? এই নিয়া তিনবার। |
| q_kn5 | Majhi (Gemini) | তিনবার? আমি তো একবারই আইছি! |
| q_kn6 | Tea seller (Gemini) | দুই গেলাস চা তো খাইলা। গেলাস এখনো গরম। |
| q_kn9 | Majhi (Gemini) | ভাড়াটা দেন, চাচা। |
| q_nun1 | Old boatman (Gemini) | মাঝি, একটু বইসা যাও। পান্তা খাইবা? |
| q_nun10 | Majhi (Gemini) | গাঁয়ের মানুষ তিন মাস নুন ছাড়া ভাত খায়। আমি যামু। |
| q_nun11 | Daroga (Gemini) | কী নিয়া যাও, মাঝি? |
| q_nun12 | Majhi (Gemini) | গোলপাতা, হুজুর। ঘর ছাইতে। |
| q_nun13 | Daroga (Gemini) | নাওয়ের পানি আনো। চাইখা দেখি। |
| q_nun14 | Daroga (Gemini) | হুম। মিঠা পানি। পাতার নিচে দেখো। |
| q_nun15 | Daroga (Gemini) | নোনা! নদীর পানি মিঠা, তোমার নাওয়ের পানি নোনা ক্যান? |
| q_nun16 | Peon (Gemini) | খালি পাতা, হুজুর। |
| q_nun17 | Peon (Gemini) | আমার মায়ও নুন ছাড়া ভাত খায়, মাঝি। যাও। |
| q_nun18 | Daroga (Gemini) | নুন রাইখা যাও। আবার পাইলে নাও যাইবো। |
| q_nun19 | Grandmother (Gemini) | নুন আনছো, বাবা? সত্যি নুন? |
| q_nun2 | Majhi (Gemini) | নুনটা একটু দেন, নানা। |
| q_nun20 | Majhi (Gemini) | ভাগ কইরা নেন। সবাই পাইবো। |
| q_nun21 | Grandmother (Gemini) | আহা! ভাতের স্বাদ ফিরা আইলো। |
| q_nun22 | Majhi (Gemini) | আপনের দাদার দাদা ধরা পড়ে নাই? |
| q_nun23 | Old boatman (Gemini) | ধরা পড়লে এই গল্প কে কইতো? লও, পান্তা খাও। |
| q_nun3 | Old boatman (Gemini) | এই নুনের লাইগা মানুষ মরছে। কোম্পানির আমলে নিজের নুন বানানো আছিল অপরাধ। |
| q_nun4 | Old boatman (Gemini) | আমার দাদার দাদাও মাঝি আছিল। এক রাইতে সে নাও ভইরা নুন আনছিল। শোনো। |
| q_nun5 | Molangi (Gemini) | আস্তে কথা কও। খালে কোম্পানির পাহারা আছে। |
| q_nun6 | Majhi (Gemini) | নুন কতদূর, চাচা? |
| q_nun7 | Molangi (Gemini) | লোনা পানি ফুটতেছে। তুমি বাতাস দেও। বাত্তি দেখলে হাত থামাইও। |
| q_nun8 | Molangi (Gemini) | নুনের শত্রু দুইটা: পানি আর চৌকি। নাওয়ের তলা শুকনা রাখবা। |
| q_nun9 | Molangi (Gemini) | চৌকির দারোগা নাওয়ের পানি জিভে দিয়া দেখে। নোনা পাইলে ধরা। |
| q_oil1 | Majhi (Gemini) | ইয়া আল্লাহ! কিয়ের শব্দ? |
| q_oil10 | Fisherman (Gemini) | ইঞ্জিন চালাইও না, ডরাইবো। পিছন থিকা আস্তে আস্তে খেদাও। |
| q_oil11 | Old fisherman (Gemini) | দেখো মাঝি, সারা গ্রাম নামছে। হাত দিয়া তেল তুলতেছে। |
| q_oil12 | Child (Gemini) | শুশুকের বাচ্চাডা বাঁইচা আছে? |
| q_oil13 | Majhi (Gemini) | আছে। পরিষ্কার পানিতে গিয়া দম নিছে। |
| q_oil2 | Crewman (Gemini) | বাঁচাও! জাহাজ ডুবতেছে! বাঁচাও! |
| q_oil3 | Majhi (Gemini) | ধইরা থাকেন! আমি আইতেছি! |
| q_oil4 | Sareng (Gemini) | সাড়ে তিন লাখ লিটার তেল, মাঝি। সব নদীতে যাইতেছে। |
| q_oil5 | Old fisherman (Gemini) | ভাটা শ্যাষ। জোয়ার আইলে এই তেল খালে খালে ঢুকবো। মাছ, গাছ, সব মরবো। |
| q_oil6 | Majhi (Gemini) | জাল দেন, চাচা। খালের মুখ বান্ধুম। |
| q_oil7 | Old fisherman (Gemini) | তিনটা খাল, তিনটা জাল। তেলের আগে পৌঁছাইতে হইবো। |
| q_oil8 | Fisherman (Gemini) | জাল টিকছে, মাঝি! কিন্তু পশ্চিমের খালে একটা শুশুক আটকা পড়ছে। লগে বাচ্চা। |
| q_oil9 | Majhi (Gemini) | ওরা তো চোখে দেখে না। তেলের মধ্যে দম নিবো ক্যামনে? |
| q_sd1 | Old boatman (Gemini) | আইজ ভরা কটাল, মাঝি। এমন দিনে পানি সব থেইকা নিচে নামে। একখান কিসসা শুনবা? |
| q_sd10 | Merchant (Gemini) | বাম হাত। হ, বাম হাতেই দিমু। ডাইন হাত শিবেরই থাউক। |
| q_sd11 | Merchant (Gemini) | নেও, মনসা। আর ঝগড়া নাই। |
| q_sd12 | Merchant (Gemini) | জোয়ার ঘুরছে! দৌড়াও, মাঝি! আমি মধুকরেই থাকুম। |
| q_sd13 | Old boatman (Gemini) | মনসা ফুল পাইল, সওদাগর ডিঙা পাইল। আর মাঝি পাইল ভাড়া। |
| q_sd14 | Majhi (Gemini) | কিসসাডা কি সত্যি, চাচা? |
| q_sd15 | Old boatman (Gemini) | ভরা কটালে কান পাইতো, মাঝি। ঘণ্টা অহনও বাজে। |
| q_sd16 | Old boatman (Gemini) | একদিন সওদাগর নিজেই আইল, তোমার মতন এক মাঝির কাছে। |
| q_sd2 | Old boatman (Gemini) | চাঁদ সওদাগরের সাত ডিঙা এই কালীদহে ডুবছিল। মনসা ডুবাইছিল। |
| q_sd3 | Merchant (Gemini) | মাঝি, আমারে কালীদহে নিয়া চলো। আমার সাতখান ডিঙা ওইখানে ঘুমায়। |
| q_sd4 | Majhi (Gemini) | ওইখানে তো মনসার সাপ পাহারা দেয়, সওদাগর। |
| q_sd5 | Merchant (Gemini) | এই হেঁতালের লাঠি দেখছ? সাপ আমি ডরাই না। |
| q_sd6 | Majhi (Gemini) | আমার নাওয়ে বইসা সাপ মারা চলব না। |
| q_sd7 | Merchant (Gemini) | পথ ছাড়! নাইলে এই লাঠি! |
| q_sd8 | Majhi (Gemini) | লাঠি নামান, সওদাগর। এই ফুলডা নেন। |
| q_sd9 | Merchant (Gemini) | ফুল দিমু? কোন হাতে দিমু, মাঝি? |
| s_agboat | Honey collector (Gemini) | নাওয়ে আগুন পড়ছে! পানি মারো! |
| s_agclose | Villager (Gemini) | সব পার হইছে! এইবার মুখটা বন্ধ করো! |
| s_agcry | Honey collector (Gemini) | বাঁচাও! আমরা খালের মুখে আটকা পড়ছি! |
| s_agcut | Villager (Gemini) | হাত চালাও ভাই! আগুন আইতেছে! |
| s_agdeer | Villager (Gemini) | চুপ! হরিণ আইতেছে। সইরা খাড়াও! |
| s_agemb | Chairman (Gemini) | ফুলকি উইড়া আইছে! পানি আনো, মাঝি! |
| s_agemb2 | Villager (Gemini) | আরেকটা! ঘরের কাছে! |
| s_aggo | Majhi (Gemini) | যাও, যাও! উত্তরে যাও! |
| s_agheld | Villager (Gemini) | আগুন থামছে! আগুন থামছে! |
| s_aghere | Honey collector (Gemini) | এই দিকে, মাঝি! এই দিকে! |
| s_aglost | Villager (Gemini) | হরিণগুলা আগুনের দিকে ফিরা গেল… |
| s_agme | Majhi (Gemini) | আমি নাও নিয়া যাইতেছি! |
| s_agsafe | Honey collector (Gemini) | ধোঁয়ায় দম বন্ধ হইয়া গেছিল। আপনে না আইলে শ্যাষ হইয়া যাইতাম। |
| s_bvback | Majhi (Gemini) | ডরাইয়েন না, আবার আইতেছি! |
| s_bvclr | Majhi (Gemini) | পাড় ধসতেছে! সরো, সরো! |
| s_bvfat | Father (Gemini) | পায়ের তলে মাটি কাঁপতেছে! জলদি! |
| s_bvgo | Mother (Gemini) | এই দিকে, মাঝি! উঠান ফাইটা গেছে! |
| s_bvgot | Majhi (Gemini) | ধরছি! হাত ছাইড়েন না! |
| s_bvlast | Grandfather (Gemini) | ওই যে... ইস্কুলডা গেল। |
| s_bvrun | Grandfather (Gemini) | দৌড় দেও, বাবা! পিছনে ধসতেছে! |
| s_bvson | Son (Gemini) | আস্তে নামো, মা। আমি ধরছি। |
| s_bvwat | Mother (Gemini) | বাঁচাও! মাঝি, বাঁচাও! |
| s_ekans0 | Majhi (Gemini) | মোংলার আড়তে, সাব। |
| s_ekans1 | Majhi (Gemini) | এরা জাল টানে, সাব। |
| s_ekans2 | Majhi (Gemini) | গফুর মিয়ার নাও, সাব। |
| s_ekcall | Badal (Gemini) | মাঝি ভাই! এই দিকে! |
| s_ekfear | Old boatman (Gemini) | মাছের তলে মাইন, আর আমার বুকের তলে ভয়। |
| s_ekfirst | Old boatman (Gemini) | আগে এঞ্জিনের আওয়াজ আইতো। আলো আইতো পরে। |
| s_ekflag | Selim (Gemini) | নিশানটা বাইন্ধা দেও। দেখুক সবাই। |
| s_ekgone | Selim (Gemini) | ভোর পর্যন্ত না ফিরলে, চইলা যাইও। |
| s_ekgun | Selim (Gemini) | গানবোট! বাত্তি নিভাও, মাঝি! |
| s_ekhalt | Razakar (Gemini) | এই নাও! ঘাটে ভিড়াও! |
| s_ekkhal | Badal (Gemini) | ওই যে খাল! ওইখানে ওরা ঢুকতে পারবো না! |
| s_eklong | Old boatman (Gemini) | ওই রাইত আর শেষ হয় না। |
| s_ekplan | Selim (Gemini) | কচুরিপানার লগে ভাইসা যাও। আলো আইলে শুইয়া পড়ো। |
| s_ekshell | Harun (Gemini) | গোলা আইতাছে! ঘুরাও, ঘুরাও! |
| s_ektime | Selim (Gemini) | সময় নাই, মাঝি! মাইন ফাটবো! |
| s_gback | Scroll singer (Gemini) | খাড়াও। এই ঘরটা আবার কই। |
| s_gbow | Scroll singer (Gemini) | কেউ একটা কথাও কয় নাই। তবু সাত বাঘ মাথা নোয়াইলো। |
| s_geasy | Majhi (Gemini) | আস্তে, রাজা। আমি খুইলা দিতেছি। |
| s_geye | Scroll singer (Gemini) | বাঘ পিছন থিকা আসে। ঘুইরা চোখে চোখ রাখো, থাইমা যাইবো। |
| s_gfree | Majhi (Gemini) | যাও রাজা। কেউ আর বান্ধবো না। |
| s_ghit | Scroll singer (Gemini) | আহা! গাজীর বাঘের গায়ে লাগলো! |
| s_gland | Scroll singer (Gemini) | এই ঘরে বন। পট পিঠে লও, নিশান ধইরা হাঁটো। |
| s_gloud | Scroll singer (Gemini) | চুপ! শব্দে বাঘ ডরায়। |
| s_gold | Scroll singer (Gemini) | বুড়া বাঘটা হাঁপাইয়া গেছে। নাও স্থির রাখো, একটু জিরাউক। |
| s_griv | Scroll singer (Gemini) | এই ঘরে নদী। সাত বাঘ সাঁতরাইয়া পার হয়। |
| s_gsnare | Scroll singer (Gemini) | এই ঘরে ফান্দে পড়া বাঘ। শিকারির তার, পায়ে কাইটা বইছে। |
| s_gthan | Scroll singer (Gemini) | গাজীর থান। সাত বাঘ পাহারা দেয়। মাঝখান দিয়া যাও, আস্তে। |
| s_gthx | Majhi (Gemini) | যাও চাচা। পাড় আর বেশি দূর না। |
| s_gtwo | Scroll singer (Gemini) | এইবার দুইটা। একটারে দেখলে আরেকটা আগায়। |
| s_hback | Raider (Gemini) | চল, জাহাজে ফির। ভাটা লাগবো। |
| s_hcane | Captive (Gemini) | হাতে বেত। আস্তে, মাঝি। |
| s_hcome | Majhi (Gemini) | ওই হার্মাদ! আমারে ধর দেখি! |
| s_hget | Captain (Gemini) | ধর ওরে! দাঁড় টান! |
| s_hguin | Raider (Gemini) | কিছু না। গুইসাপ। |
| s_hgun | Majhi (Gemini) | কামান! নৌকা ঘোরাও! |
| s_hin | Majhi (Gemini) | আয়! আরেকটু ভিতরে আয়! |
| s_hkhal | Elder (Gemini) | উত্তরের খালে ঢুকো, মাঝি! বড় জাহাজ ওইখানে ঢুকতে পারবো না! |
| s_hlate | Majhi (Gemini) | দেরি হইয়া গেল। ওরা ঘাটে উইঠা পড়ছে। |
| s_hleaf | Elder (Gemini) | পাতা টাইনা ঢাকো! বাত্তি নাই, শব্দ নাই! |
| s_hmaa | Child (Gemini) | মা, ভয় করে। |
| s_hmove | Raider (Gemini) | পাতা নড়ে। কে ওইখানে? |
| s_hquit | Captain (Gemini) | ছাইড়া দে। ফিরা চল। |
| s_hrun | Majhi (Gemini) | পালাও! হার্মাদ! নৌকায় ওঠো! |
| s_hseek | Raider (Gemini) | এই দিকে গেছে। খোঁজ! |
| s_hson | Mother (Gemini) | আমার পোলারে ধরো! তাড়াতাড়ি! |
| s_ka00 | Majhi (Gemini) | আমার বউ আর মাইয়া। |
| s_ka01 | Majhi (Gemini) | আমার বুড়া মা। |
| s_ka10 | Majhi (Gemini) | লাল বাত্তি। |
| s_ka11 | Majhi (Gemini) | হলুদ বাত্তি। |
| s_ka20 | Majhi (Gemini) | মানিক কইয়া ডাকে। |
| s_ka21 | Majhi (Gemini) | খোকা কইয়া ডাকে। |
| s_kcm0 | At the ghat (Gemini) | মানিক রে! আয় বাবা, ঘাটে আয়! |
| s_kcm1 | At the ghat (Gemini) | খোকা রে! আয় বাবা, ঘাটে আয়! |
| s_kcm2 | At the ghat (Gemini) | আয় বাবা, ঘাটে আয়! |
| s_kcw0 | At the ghat (Gemini) | মানিক! ও মানিক! আইসা পড়ো! |
| s_kcw1 | At the ghat (Gemini) | খোকা! ও খোকা! আইসা পড়ো! |
| s_kcw2 | At the ghat (Gemini) | ও মাঝি! আইসা পড়ো! |
| s_khere | ? (Gemini) | এই তো বাড়ি। নামো। |
| s_khm | Passenger (Gemini) | ভালো। মনে রাখমু। |
| s_khome | ? (Gemini) | বাড়ি তো আইসা পড়ছি, মাঝি। নামবা না? |
| s_kmap | Majhi (Gemini) | নাও খাড়া, তাও বাড়ি সরে? |
| s_kpass | Passenger (Gemini) | মাঝি, এই ঘাট তো পার হইছি। |
| s_kq0 | Passenger (Gemini) | ঘাটে কে খাড়ায়া থাকে, মাঝি? |
| s_kq1 | Passenger (Gemini) | ঘাটের বাত্তির রং কী? |
| s_kq2 | Passenger (Gemini) | বাড়িতে তোমারে কী বইলা ডাকে? |
| s_krice | Majhi (Gemini) | মুড়ি তো আলোর দিকে যায় না। |
| s_kriver | Majhi (Gemini) | পানির তারা আর আসমানের তারা তো এক না! |
| s_ksil | Passenger (Gemini) | কথা কও না ক্যান? |
| s_kstar | Passenger (Gemini) | ধ্রুবতারা ধইরা যাও। বাড়ি ওই তারার নিচে। |
| s_kstop1 | Passenger (Gemini) | থামলা ক্যান? |
| s_kstop2 | Passenger (Gemini) | বৈঠা চালাও, মাঝি। |
| s_kstop3 | Passenger (Gemini) | পানিতে কী দেখো? |
| s_na0 | Majhi (Gemini) | গোলপাতা, ভাই। ঘর ছামু। |
| s_na1 | Majhi (Gemini) | ভিজা পাতা, ভাই। ভিজলে ভারী হয়। |
| s_na2 | Majhi (Gemini) | তেল ফুরাইয়া গেছে, ভাই। |
| s_nflag | Majhi (Gemini) | সাদা কাপড় বান্ধা। এইখানে নুনের মানুষরে বাঘে নিছে। |
| s_nflame | Molangi (Gemini) | বাত্তি! আগুন ঢাকো! |
| s_ngno | Guard (Gemini) | মিছা কথা! দুই ঝুড়ি নুন! কোম্পানির মাল! |
| s_ngok | Guard (Gemini) | যাও, যাও। |
| s_ninf | Informer (Gemini) | হুজুর! ওই নাওয়ে নুন! আমি নিজের চোখে দেখছি! |
| s_nlog | Peon (Gemini) | বাঁশ আটকাইয়া গেছে, হুজুর! |
| s_nmelt | Majhi (Gemini) | এক ঝুড়ি নুন গইলা গেল! |
| s_nnar | Guard (Gemini) | খাল সরু! আমাগো নাও ঢুকবো না! |
| s_npat | Majhi (Gemini) | পাহারার নাও। আন্ধারে পাড় ঘেঁইষা যাই, নাইলে বাত্তি জ্বালাইয়া সোজা যাই। |
| s_nq0 | Guard (Gemini) | কার নাও? কী নিয়া যাও? |
| s_nq1 | Guard (Gemini) | নাও এত নিচু ক্যান? |
| s_nq2 | Guard (Gemini) | বাত্তি নিভানো ক্যান? |
| s_nraid | Molangi (Gemini) | আমাগো দেইখা ফালাইছে! এক ঝুড়ি থুইয়া লুকাও! |
| s_nrin | Majhi (Gemini) | সামনে চৌকি। নাওয়ের পানি চাইখা দেখবো। তলাটা ধুইয়া লই। |
| s_nthr | Majhi (Gemini) | নাও ভারী। এক ঝুড়ি ফালাইলে জোরে যাইবো। |
| s_nwet | Majhi (Gemini) | পানি উঠতেছে! নুন গইলা যাইবো! |
| s_obreak | Fisherman (Gemini) | জাল ছুটতেছে! প্রথম খালে আসো, মাঝি! |
| s_ocalf | Majhi (Gemini) | বাচ্চাডা তেলের মধ্যে উঠছে! |
| s_oclean | Majhi (Gemini) | যা, মা। বাচ্চা নিয়া যা। |
| s_oebb | Majhi (Gemini) | ভাটা লাগছে! তেল ফিরা আইতেছে! |
| s_oeng | Majhi (Gemini) | তেলের মধ্যে ইঞ্জিন চলবো না। |
| s_ogood | Fisherman (Gemini) | খাল বাঁচলো! পরেরটায় যাও! |
| s_ohail | Majhi (Gemini) | কই আছেন? আওয়াজ দেন! |
| s_ohail2 | Majhi (Gemini) | কেউ আছেন? সাড়া দেন! |
| s_ohail3 | Majhi (Gemini) | আবার ডাকেন! আমি আইতেছি! |
| s_ohere | Crewman (Gemini) | এই যে! এই দিকে! |
| s_ohere2 | Crewman (Gemini) | মাঝি! চোখে কিছু দেখি না! |
| s_ohere3 | Crewman (Gemini) | বাঁচাও ভাই! ডুইবা যাইতাছি! |
| s_ohere4 | Crewman (Gemini) | ও মাঝি! তেলের মধ্যে! এই দিকে! |
| s_ohere5 | Crewman (Gemini) | আমি এইখানে! তাড়াতাড়ি আসো! |
| s_olost | Majhi (Gemini) | এই খাল আর নাই। তেল ঢুইকা গেছে। |
| s_oout | Majhi (Gemini) | ওই যে, বড় নদী! আর একটু! |
| s_osar | Sareng (Gemini) | আমারে পরে নেও! আগে আমার লোকগুলারে তোলো! |
| s_osar2 | Sareng (Gemini) | জাহাজ শ্যাষ। চলো, মাঝি। |
| s_oscare | Majhi (Gemini) | ডরাইছে! আস্তে, আস্তে। |
| s_othank | Crewman (Gemini) | আল্লাহ তোমারে পাঠাইছে, ভাই। |
| s_othank2 | Crewman (Gemini) | হাত দুইটা অবশ, ভাই। আর পারতেছিলাম না। |
| s_othank3 | Crewman (Gemini) | তেল... মুখের মধ্যে খালি তেল। একটু পানি দিবা, ভাই? |
| s_othank4 | Crewman (Gemini) | মায়েরে কথা দিছিলাম, বাড়ি ফিরুম। তুমি সেই কথা রাখলা। |
| s_otide | Old fisherman (Gemini) | জোয়ার লাগছে! তেল আইতেছে! |
| s_otie | Majhi (Gemini) | এক মাথা বান্ধা হইছে। এইবার ওই পাড়। |
| s_sdbad | Majhi (Gemini) | বাড়ি মারলেন ক্যান! মনসা রাগ করতেছে! |
| s_sdbell | Majhi (Gemini) | শুনছেন? পানির তলে ঘণ্টা বাজে। |
| s_sdbye | Merchant (Gemini) | মাঝি! সাত ডিঙা ভাসছে! সাত ডিঙা! |
| s_sdf1 | Merchant (Gemini) | শঙ্খচূড়! শাঁখ বোঝাই কইরা আনছিলাম সিংহল থেইকা। |
| s_sdf2 | Merchant (Gemini) | রত্নাবতী! ওর ঘণ্টাই বাজতেছিল। |
| s_sdf3 | Merchant (Gemini) | কাজলরেখা। নামডা রাখছিল আমার সনকা। |
| s_sdf4 | Merchant (Gemini) | দুর্গাবর। দেখো, খালি পাঁজর কয়খান আছে। |
| s_sdf5 | Merchant (Gemini) | উদয়তারা, মাঝখান দিয়া ভাঙ্গা। ওই ফাঁক দিয়াই পথ, মাঝি। |
| s_sdf6 | Merchant (Gemini) | গুঞ্জাছড়ি। আর একটাই বাকি। মধুকর। |
| s_sdlot | Majhi (Gemini) | পদ্মফুল। মনসার আরেক নাম তো পদ্মা। |
| s_sdmad | Merchant (Gemini) | মধুকর! আমার মধুকর! |
| s_sdmud | Majhi (Gemini) | পাঁচ হাত পানি। খালি কাদা। |
| s_sdright | Merchant (Gemini) | ডাইন হাত? ওই হাত শিবের! কোনোদিন না! |
| s_sdrise | Majhi (Gemini) | পানিতে বুদবুদ! ডিঙা উঠতেছে! |
| s_sdst1 | Merchant (Gemini) | সরো মাঝি! এই লাঠিতে অনেক সাপ মারছি! |
| s_sdst2 | Merchant (Gemini) | ছাড়ো! ঠিক আছে। যাউক। |
| s_sdway1 | Merchant (Gemini) | পোলা জান ফিরা পাইছে। বউমা আনছে। খালি ডিঙাগুলা রইছে পানির তলে। |
| s_sdway2 | Majhi (Gemini) | মনসারে একটা ফুল দিলেই তো হয়, সওদাগর। |
| s_sdway3 | Merchant (Gemini) | যেই ডাইন হাতে শিবেরে পূজি, সেই হাতে মনসারে ফুল? কোনোদিন না! |
| s_sdwood | Majhi (Gemini) | কাঠ! এইখানে কাঠ! |
| q_dk1 | Old boatman (Gemini) | অনেক আগের কথা। ধোনাই মহাজনের সাত নাও গেছিলো মধু আনতে। |
| q_dk2 | Old boatman (Gemini) | সাত নাও ভইরা মধু আইলো। তিন দিনে এক ফোঁটাও ছিলো না, এক রাইতে সব ভরলো। ক্যামনে? |
| q_dk3 | Dhona (Gemini) | দুখে রে, যা তো বাবা। রান্ধনের লাইগা শুকনা কাঠ নিয়া আয়। |
| q_dk4 | Dukhe (Gemini) | যাই, চাচা। আমারে থুইয়া যাইও না কিন্তু। |
| q_dk5 | Dhona (Gemini) | নাও ছাড়ো! জলদি! জোয়ার ধরো! |
| q_dk6 | Majhi (Gemini) | দুখে তো চরে রইয়া গেল! |
| q_dk7 | Dhona (Gemini) | দক্ষিণ রায় স্বপ্নে আইছিলো। দুখেরে দিলে সাত নাও মধু। মুখ বন্ধ রাখো, মাঝি। |
| q_dk8 | Dukhe (Gemini) | মাঝি ভাই! আমি জানতাম, কেউ একজন আইবো। |
| q_dk9 | Dakshin Rai (Gemini) | ধোনাই কথা দিছে। এই পোলা আমার। |
| q_dk10 | Majhi (Gemini) | দুখে, আমার পিছে থাক। আগুনরে বাঘে ডরায়। |
| q_dk11 | Bonbibi (Gemini) | দক্ষিণ রায়, থামো। যে আমারে ডাকে, সে আমার। |
| q_dk12 | Dakshin Rai (Gemini) | ক্ষমা দেও, বনবিবি। তোমার নামে যে আইবো, তারে আমি ছুঁমু না। |
| q_dk13 | Bonbibi (Gemini) | লোভ নিয়া বনে আইসো না। যেটুক লাগে, সেটুক নিও। |
| q_dk14 | Bonbibi (Gemini) | সেকো তোমাগো বাড়ি নিয়া যাইবো। |
| q_dk15 | Dukhe (Gemini) | মা, আমি। আমি দুখে। |
| q_dk16 | Mother (Gemini) | কে? দুখে? আমার চোখের আলো ফিরা আইলো! |
| q_dk17 | Majhi (Gemini) | এই মধু কে থুইয়া গেল? |
| q_dk18 | Old boatman (Gemini) | সেই থাইকা যে বনে যায়, সে আগে বনবিবির নাম নেয়। |
| s_dkcall0 | Dukhe (Gemini) | মাঝি ভাই! আমারে থুইয়া যাইও না! |
| s_dkcall1 | Dukhe (Gemini) | ও চাচা! নাও ফিরাও! |
| s_dkcut | Majhi (Gemini) | পোলাডারে থুইয়া আমি বাড়ি যামু না। |
| s_dkwarn | Dhona (Gemini) | কই যাও, মাঝি? বাঘে খাইবো তোমারে! |
| s_dkheavy | Majhi (Gemini) | মধুর ভারে নাও চলে না। |
| s_dksmoke | Majhi (Gemini) | ওই যে ধোঁয়া! দুখে আগুন জ্বালাইছে। |
| s_dkwood | Majhi (Gemini) | দুখের হাতের কাঠ। এই পথেই গেছে। |
| s_dkpug | Majhi (Gemini) | কাঠের উপরে বাঘের পাড়া। পিছে পিছে গেছে। |
| s_dkback | Majhi (Gemini) | পিছা! আগুন দেখছস? |
| s_dkbehind | Dukhe (Gemini) | মাঝি ভাই! ওই দিকে! |
| s_dkout | Dukhe (Gemini) | আগুন নিভা গেল! |
| s_dkma | Dukhe (Gemini) | মায় কইছে, বিপদে পড়লে বনবিবিরে ডাকিস। |
| s_dkbb1 | Dukhe (Gemini) | বনবিবি! |
| s_dkbb2 | Majhi (Gemini) | বনবিবি গো! |
| s_dkbb3 | Dukhe (Gemini) | বনবিবি! আমাগো বাঁচাও! |
| s_dkfly | Dukhe (Gemini) | আমরা তো উড়তাছি, মাঝি ভাই! |
| s_dkfleet | Dhona (Gemini) | দুখে?! তুই বাঁইচা আছস? |
| s_dkbye | Dukhe (Gemini) | ভালো থাইকো, সেকো! |
| s_dklight | Majhi (Gemini) | অহন নাও হালকা। |
| s_pt1 | Majhi (Gemini) | বাজার থেইকা খবর আইছে। যাইতে কইছে, ক্যান কইছে কয় নাই। |
| q_pt1 | Majhi (Gemini) | বাজার আইজ এত চুপ ক্যান? |
| q_pt2 | Majhi (Gemini) | কেউ নাই? ও ভাই? |
| q_pt3 | Everyone (Gemini) | মাঝি নাম্বার ওয়ান! |
| q_pt4 | Monir (Gemini) | আমি খালি পোলাও খাইতে আইছি। |
| q_pt5 | Chairman (Gemini) | ভাই ও বোনেরা! এই মাঝি কাম শেষ করছে! |
| q_pt6 | Chairman (Gemini) | আমি একটা ছোট্ট বক্তৃতা দিমু। মাত্র বাইশ পাতা। |
| q_pt7 | Chairman (Gemini) | প্রথম পাতা। আমার নিজের ছোটবেলা। |
| q_pt8 | Chairman (Gemini) | আরে! আমার বক্তৃতা! ছাগলে খাইয়া ফালাইছে! |
| q_pt9 | Majhi (Gemini) | ছাগলডা ভালো কাম করছে। |
| q_pt10 | Chairman (Gemini) | তাইলে সোজা কথা! মাঝি জিতছে এক কোটি টাকা! |
| q_pt11 | Majhi (Gemini) | এক কোটি? আমার নাওয়ের দামই তো তিন হাজার! |
| q_pt12 | Chairman (Gemini) | টাকা দিবো সুন্দরবন ব্যাংক। ম্যানেজার সাব, আসেন! |
| q_pt13 | Bank manager (Gemini) | সুন্দরবন ব্যাংক। লাইনে দাঁড়ান। |
| q_pt14 | Bank manager (Gemini) | কোন ব্যাংকে টাকা রাখবেন? |
| q_pt15 | Majhi (Gemini) | নদীর পাড়ে। ওইডাই আমার ব্যাংক। |
| q_pt16 | Majhi (Gemini) | কাদায়। একবার ঢুকলে আর কেউ তুলতে পারে না। |
| q_pt17 | Bank manager (Gemini) | সই করেন। |
| q_pt18 | Majhi (Gemini) | এই লন আমার সই। কাদা একটু বেশি হইছে। |
| q_pt19 | Bank manager (Gemini) | জামিনদার কে? |
| q_pt20 | Majhi (Gemini) | ওই ছাগলডা। বক্তৃতা খাইছে, মানুষ ভালো। |
| q_pt21 | Majhi (Gemini) | বাঘ মামা। ডাক দিমু? |
| q_pt22 | Bank manager (Gemini) | না না! ছাগলই ভালো! |
| q_pt23 | Bank manager (Gemini) | টাকা যাইতাছে। নড়বেন না। |
| q_pt24 | Chairman (Gemini) | আরে! ম্যানেজার সাব! টাকা কই নেন? |
| q_pt25 | Majhi (Gemini) | টাকা কই? সব তো কলা! |
| q_pt26 | Chairman (Gemini) | খুক খুক। আইজ ব্যাংক বন্ধ। তার বদলে এই নাওডা নেন। |
| q_pt27 | Majhi (Gemini) | এইডা তো আমারই নাও! |
| q_pt28 | Child (Gemini) | হ। তয় এখন সোনার! |
| q_pt29 | Rafiq (Gemini) | হাত দিও না! রঙ কাঁচা! |
| q_pt30 | Majhi (Gemini) | দেরি হইয়া গেছে। |
| q_pt31 | Majhi (Gemini) | এইডারে কেউ নামান! |
| q_pt32 | Chairman (Gemini) | নামবো না। হের ভাড়া দেওয়া আছে। |
| q_pt33 | Old boatman (Gemini) | সাবাশ, মাঝি। এই নদী তোমার নাম মনে রাখবো। |
| s_zstand | Majhi (Gemini) | ওই গাছের তলে কে খাড়াইয়া আছে? |
| s_zhand | Majhi (Gemini) | কে ধরছে নাওটা? ছাড়! |
| s_zrun | Sona Mia (Gemini) | দৌড় দেও, মাঝি! পিছনে চাইও না! |
| s_zlook | The Nishi (Gemini, Achernar, whispered) | ফিরা চাও, মাঝি… |
| s_zrow | Majhi (Gemini) | আর চাইও না। বাড়ি চলো। |
| s_zscream | Nishi (Gemini) | an inhuman shriek |
| s_zscream2 | Nishi | a short shriek |
| s_zscream3 | Nishi | a long shriek |
| s_zlaugh | Nishi | a giggle in the dark |
| s_zhum | Nishi | humming, faded over itself in the game |
| s_zask2 | Majhi | সোনা মিয়া, তিন রাইত আগে কে ডাকছিল তোমারে? |
| s_zans1 | Sona Mia | আমার বউয়ের গলা। কিন্তু হে তো তহন আমার পাশেই ঘুমে। |
| s_zans2 | the false Sona Mia | আমার বউ ডাকছে। চলো মাঝি, হে অহনও ডাকতাছে। |
| s_zbreath | Nishi (Gemini) | wet breathing close to the ear |
| q_g3w | Forest guard | পশ্চিমের খাল। |
| s_eyes | Majhi (Gemini, Finn) | চুপ… চুপ… |
| s_miss | Majhi (Gemini, Finn) | ইয়া আল্লাহ… |
| s_pirates | Majhi (Gemini, Finn) | জলদস্যু… বাতি নেভাও। |
| s_robbed | Majhi (Gemini, Finn) | সব নিয়ে গেল… |
| s_wade | Joldossu (Gemini, Fenrir) | পানিতে নামছে! ধর ওরে! |
| s_roar | Majhi (Gemini, Finn) | আল্লাহ! হাঁড়ি গেল! |
| s_storm | Majhi (Gemini, Finn) | ঝড়! |
| s_log | Majhi (ElevenLabs, Razzak; first word of s_nc1) | কুমির! |
| s_crocHit | Majhi (Gemini, Finn) | হাঁড়ি ফাটল! |
| s_spotted | Majhi (Gemini, Finn) | দেখে ফেলেছে! ইঞ্জিন চালাও! |
| s_crack | Majhi (Gemini, Finn) | হাঁড়ি ফেটে গেল! |
| s_spill | Majhi (Gemini, Finn) | পানিতে একটা হাঁড়ি ভাইসা গেল! |
| s_herd | Forest guard (Gemini, Orus) | হরিণগুলা ভয় পাইছে। কাছেই মানুষ আছে। |
| s_row | Rafiq (Gemini, Puck) | নাও চালাও! তেল বড় গাঙের লাইগা রাখো। |
| s_can | Rafiq (Gemini, Puck) | ওগো ঘাট থেইকা এক টিন তেল আনছি। বড় গাঙে লাগবো। |
| s_river | Rafiq (Gemini, Puck) | বড় গাঙ! ইঞ্জিন ছাড়ো, নাইলে ধইরা ফেলবো! |
| s_cry | Forest guard (Gemini, Orus) | শোনো! হরিণ কানতেছে। আস্তে যাও। |
| s_free | Forest guard (Gemini, Orus) | ছুইটা গেছে! এইবার জালটা গুটাই। |
| q_tg3 | Forest guard (Gemini, Orus) | দুইজনেই যামু। ঘুমের ওষুধ দিয়া ধরমু, ক্যাম্পে আইনা চিকিৎসা করমু। |
| q_tg4 | Forest guard (Gemini, Orus) | আস্তে তোলো। জাগার আগেই ক্যাম্পে নিতে হইবো। |
| q_tg5 | Forest guard (Gemini, Orus) | গুলি বাইর কইরা দিছি। ঘা শুকাইলে নিজের জঙ্গলে ছাইড়া দিমু। |
| s_tgsee | Forest guard (Gemini, Orus) | ওই যে! খোঁড়াইয়া যাইতেছে। দূরে থাইকো। |
| s_tglie | Forest guard (Gemini, Orus) | শুইয়া পড়ছে। আরও কাছে যাইতে হইবো। চুপচাপ আসো। |
| s_tgup | Forest guard (Gemini, Orus) | মাথা তুলছে! নইড়ো না! |
| s_tgpt | Forest guard (Gemini, Orus) | আঙুল দিয়া দেখাও, মাঝি। আমি নিশানা করি। |
| s_tghit | Forest guard (Gemini, Orus) | লাগছে! উইঠা আসতেছে! পিঠ দিও না, আস্তে পিছাও! |
| s_tgdown | Forest guard (Gemini, Orus) | ঘুমাইছে। বেশি সময় নাই। চোখ ঢাকো, জখমটা ধুইয়া দেই। |
| s_tgpoach | Forest guard (Gemini, Orus) | শিকারিরা পিছে আসতেছে! বাঘটা কাইড়া নিবো। জোরে চালাও! |
| s_tgwarn | Forest guard (Gemini, Orus) | বন বিভাগ! নৌকা থামাও! |
| s_tgsafe | Forest guard (Gemini, Orus) | ভাগছে! ক্যাম্পের কাছে আওনের সাহস নাই। |
| q_tg2 | Majhi (Gemini, Finn) | একলা যামু না। আপনেরাও সাথে চলেন। |
| q_tg6 | Majhi (Gemini, Finn) | ভালো হইয়া ওঠো, রাজা। জঙ্গল তোমার পথ চাইয়া আছে। |
| q_sc01 | Radio | খবর। দক্ষিণের নদীপথে হানাদারদের গানবোট টহল দিচ্ছে। মুক্তিবাহিনী বীরের মতো লড়ছে। |
| q_sc02 | Master | শুনছেন? গানবোট এই নদীতেই ঘুরতেছে। |
| q_sc03 | Montu | ওস্তাদ! ও ওস্তাদ! উঠেন! নাও ছাড়তে হইবো! |
| q_sc04 | Gohor | আমি নাও বামু? আগে নদীরে কও, সোজা হইয়া শুইতে। |
| q_sc05 | Montu | দেখো অবস্থা! আমগো মাঝি আইজও মদ খাইয়া টাল। |
| q_sc06 | Montu | মাঝি ভাই, নাওয়ে এতগুলা মানুষ। আমি একলা পারুম না। এই নাওটা তুমি বাও। |
| q_sc07 | Majhi | এত বড় নাও আমি কোনোদিন বাই নাই। |
| q_sc08 | Old gentleman | বাবা, পিছনের গেরামে আগুন দিছে। আইজ এইখানে থাকলে কেউ বাঁচুম না। |
| q_sc09 | Rabeya | ভাই, আপনের দুইটা হাতই এখন আমগো ভরসা। |
| q_sc10 | Blind Jamir | আমি চোখে দেখি না, মাঝি। তয় গুলির আওয়াজ কাছে আইতাছে, এইটা শুনি। |
| q_sc11 | Majhi | শক্ত হইয়া বসেন সবাই। নাও ছাড়তাছি। |
| q_sc12 | Mowlana | বিসমিল্লাহ। আল্লাহ, এই নাওয়ের সবাইরে হেফাজত কইরো। |
| q_sc13 | Montu | মাঝি ভাই, পাটাতনের তলে বড় খোল আছে। বিপদ দেখলে সবাইরে ওইখানে নামাইয়া দিও। |
| q_sc14 | Old gentleman | এই দূরবীনটা আমার পোলার। সে যুদ্ধে গেছে। আমি এইটা দিয়া নদী পাহারা দিমু। |
| q_sc15 | Blind Jamir | এই ছাগলটাই আমার চোখ। ও যেই দিকে যায়, আমিও সেই দিকে যাই। |
| q_sc16 | Master | আস্তে, আস্তে। রেডিওতে খবর কইতাছে। |
| q_sc17 | Mowlana’s wife | মুখটা এত শুকনা ক্যান, মা? দুইটা মুড়ি খাও। |
| q_sc18 | Rabeya | তিন মাস হইলো, তার কোনো চিঠি পাই নাই, চাচি। |
| q_sc19 | Mowlana’s wife | চিঠি আইতে দেরি হয়, মা। মানুষ ঠিকই ফিরা আসে। |
| q_sc20 | Amena | ও মাঝি! আমগো ফালাইয়া যাইও না! |
| q_sc21 | Montu | ওই যে, ঝোপের তলে! কোলে একটা বাচ্চা! |
| q_sc22 | Amena | ভাই, পোলাটার বয়স মোটে চাইর মাস। আগে ওরে লন। |
| q_sc23 | Majhi | দেন, বইন। এইবার আপনে আসেন। আমার হাত ধরেন। |
| q_sc24 | Amena | জলদি, মাঝি ভাই! ওরা আইসা পড়ছে! |
| q_sc25 | Rabeya | আমার কোলে দেন। আহা রে, হাত পা ঠান্ডা হইয়া গেছে। |
| q_sc26 | Amena | ওর বাপে কইছে, দৌড়াও, পিছনে চাইও না। আমি চাই নাই। |
| q_sc27 | Haripada | ও মাঝি! দুইজন মানুষ, আর একটা ময়না পাখি! |
| q_sc28 | Haripada | আমার নাম হরিপদ। ঘর পুড়ছে, দোকান পুড়ছে। খালি এই পাখিটা বাঁচাইতে পারছি। |
| q_sc29 | Malati | একটু জায়গা দিবেন, দাদা? আমরা এক কোনায় বইসা থাকুম। |
| q_sc30 | Gohor | আবার মানুষ! এইটা নাও, না গরুর হাট? |
| q_sc31 | Mowlana | জায়গা আছে। আসেন দাদা, আমার পাশে বসেন। |
| q_sc32 | Moyna | মাঝি, নাও ছাড়ো! মাঝি, নাও ছাড়ো! |
| q_sc33 | Haripada | ওরে চুপ করতে কইলে আরও বেশি কথা কয়। |
| q_sc34 | Montu | পাখিটাও দেখি মাঝি চিনে! |
| q_sc35 | Blind Jamir | চুপ করো সবাই। ইঞ্জিনের আওয়াজ শুনি। বড় ইঞ্জিন। |
| q_sc36 | Old gentleman | গানবোট! গানবোট আইতাছে! মাথায় কামান! |
| q_sc37 | Old gentleman | মাঝি, পাশের খালে ঢুকাও! জলদি ঢুকাও! |
| q_sc38 | Majhi | মন্টু, ডালপালা আনো! নাওটা ঢাইকা দেই! |
| q_sc39 | Montu | আরও ডাল দাও! নাও এখনও দেখা যায়! |
| q_sc40 | Majhi | সবাই পাটাতনের তলে নামেন। কেউ একটা আওয়াজও কইরেন না। |
| q_sc41 | Amena | কান্দিস না, বাজান। আইজ কান্দিস না। |
| q_sc42 | Malati | আমার আঙুলটা ধরতে দেন। এই যে, চুপ হইয়া গেছে। |
| q_sc43 | Haripada | চুপ, ময়না, চুপ। চুপ থাক। |
| q_sc44 | Officer | উস তরফ! জলদি! |
| q_sc45 | Mowlana | আল্লাহ, রক্ষা করো। সবাইরে রক্ষা করো। |
| q_sc46 | Officer | কুছ নেহি হ্যায়। আগে চলো। |
| q_sc47 | Old gentleman | গেছে। বাঁকের ওই পারে চইলা গেছে। |
| q_sc48 | Gohor | আমি ডরাই নাই। খালি হাত দুইটা কাঁপতাছিল। |
| q_sc49 | Majhi | ডালপালা সরাও। আবার নাও ভাসাই। |
| q_sc50 | Old gentleman | দেইখা ফেলছে, মাঝি! আমগো দেইখা ফেলছে! |
| q_sc51 | Rizvi | ও মাঝি! নাও ভিড়াও! আমরা গানের দল! |
| q_sc52 | Montu | ঢোল, হারমোনিয়াম, মন্দিরা। কে গান শুনবো? |
| q_sc53 | Master | না, না! গানের আওয়াজে গানবোট আইসা পড়বো। |
| q_sc54 | Haripada | নাওয়ে আর তিল ধরার জায়গা নাই, ভাই। |
| q_sc55 | Gohor | গানের দল! এরা তো আমার বোতলের চাইতেও বড় বিপদ! |
| q_sc56 | Borshon | সারা দিন হাঁটছি, ভাই। একটু উঠতে দেন। |
| q_sc57 | Majhi | মাফ করো, ভাই। এতগুলা মানুষের জান আমার হাতে। |
| q_sc58 | Rizvi | চাচা, আমরা গানের দল না। আমরা মুক্তিযোদ্ধা। |
| q_sc59 | Old gentleman | কী কইলা, বাবা? মুক্তিযোদ্ধা? |
| q_sc60 | Old gentleman | আসো, আসো! আগে কইবা না, বাবা! |
| q_sc61 | Mowlana | আসেন, বাবারা, আসেন! আমার জায়গায় বসেন! |
| q_sc62 | Malati | আসেন ভাই, আসেন! অনেক জায়গা আছে! |
| q_sc63 | Montu | ঢোলটা দেন, আমি ধরি। ওরে বাবা, এত ভারী ক্যান? |
| q_sc64 | Maeen | আস্তে ধরো, ভাই। এই ঢোলের ভিতরে গান নাই। মেশিনগান আছে। |
| q_sc65 | Rizvi | এই দূরবীন আপনে কই পাইলেন, চাচা? |
| q_sc66 | Old gentleman | আমার পোলার। আমার আসাদের। |
| q_sc67 | Rizvi | আসাদ ভাই? আসাদ ভাই তো আমগো কমান্ডার! তিন দিন আগেও এক লগে ভাত খাইছি। |
| q_sc68 | Rabeya | বাঁইচা আছে? মানুষটা বাঁইচা আছে? |
| q_sc69 | Rizvi | গানবোটটা এই পথেই ফিরবো। আমরা গান ধরুম, ওরা কাছে আইবো। |
| q_sc70 | Sohel | আর কাছে আইলেই, ঢোল খুলুম। |
| q_sc71 | Rizvi | মাঝি, আমি কইলেই সবাইরে তলে নামাইবা। একজনও যেন উপরে না থাকে। |
| q_sc72 | Majhi | আমার নাওয়ের একটা মানুষও মরবো না। |
| q_sc73 | Hena | খালি গান হইলে ওরা সন্দেহ করবো। আমি নাচুম। |
| q_sc74 | Lamia | আপা! তুমি নাচবা? |
| q_sc75 | Hena | নাচুম রে, লামিয়া। আইজ দেশের লাইগা নাচুম। |
| q_sc76 | Blind Jamir | আইতাছে। আগের ইঞ্জিনটাই। |
| q_sc77 | Borshon | ঢোলে বাড়ি দে, মাঈন! জোরে বাজা! |
| q_sc78 | Officer | ইয়ে গানা বাজানা কেয়া হ্যায়? কিশতি রোকো! |
| q_sc79 | Rizvi | হাসো সবাই। গান থামাইও না। |
| q_sc80 | Rizvi | এখন, মাঝি! এখন! |
| q_sc81 | Majhi | সবাই নিচে নামেন! জলদি নামেন! |
| q_sc82 | Majhi | হেনা আপা, নাচ থামান! নিচে যান! |
| q_sc83 | Mowlana | বাচ্চা আগে! বাচ্চারে আগে নামাও! |
| q_sc84 | Rabeya | জমির চাচা, আমার হাত ধরেন! |
| q_sc85 | Montu | উপরে এখনও মানুষ আছে, মাঝি ভাই! |
| q_sc86 | Majhi | সবাই নিচে! রিজভী ভাই, শুরু করো! |
| q_sc87 | Rizvi | ঢোল খোলো! গুলি চালাও! |
| q_sc88 | Officer | মুক্তি! মুক্তি আ গয়া! ফায়ার! |
| q_sc89 | Maeen | সোহেল, বাঁয়ে দেখ! বাঁয়ে! |
| q_sc90 | Sohel | ইঞ্জিনে লাগছে! আগুন ধরছে! |
| q_sc91 | Borshon | ডুবতাছে! গানবোট ডুবতাছে! |
| q_sc92 | Rizvi | দেরি হইয়া গেছে, মাঝি! দেরি হইয়া গেছে! |
| q_sc93 | Rizvi | জয় বাংলা! জয় বাংলা! |
| q_sc94 | Maeen | জয় বাংলা! জয় বাংলা! |
| q_sc95 | Borshon | জয় বাংলা! জয় বাংলা! |
| q_sc96 | Sohel | জয় বাংলা! জয় বাংলা! |
| q_sc97 | Old gentleman | উইঠা আসো সবাই। |
| q_sc98 | Moyna | জয় বাংলা! জয় বাংলা! |
| q_sc99 | Haripada | এই কথা তো আমি শিখাই নাই! |
| q_sc100 | Gohor | আইজ এক ফোঁটাও খাই নাই, মন্টু। তবু নদীটা দুলতাছে। |
| q_sc101 | Rabeya | আসাদরে কইয়েন, আমরা ভালো আছি। আমরা অপেক্ষা করতাছি। |
| q_sc102 | Rizvi | তোমার ভাড়াটা যে বাকি রইলো, মাঝি। |
| q_sc103 | Majhi | দেশ স্বাধীন হইলে এই নদীতে আবার গান গাইও। এইটাই আমার ভাড়া। |
| q_sc104 | Blind Jamir | মাঝি, সূর্য উঠছে, না? মুখে রইদ লাগতাছে। |
| q_sc106 | Gohor | মিলিটারি আইলেই ঠুস ঠুস ঠুস! |
| q_sc107 | Gohor | মিলিটারি আইলেই ঠুস ঠুস ঠুস! |
| q_sc108 | Gohor | মিলিটারি আইলেই ঠুস ঠুস ঠুস! |
| q_sc109 | Officer | কিশতি রোকো! |
| q_sc105 | Majhi | হ, চাচা। সূর্য উঠছে। |
| q_sc110 | Old gentleman | মনে চাইতাছে ওই মাতাল ডারে ঠাস কইরা একটা চটকনা দিয়া দেই! |
| q_sc112 | Old gentleman | এইটা একটা কথা! মুরগি, ছাগল, পাগল, পাখি নিয়া নৌকা ভরতি হইয়া যাইতাছে! |
| q_sc113 | Majhi | রিজভী ভাই, রেডি হন! |
| q_sc111 | Gohor | ওই ময়না পাখি, চুপ! চুপ কইতাছি! |
| q_sc114 | Moyna | ঠুস ঠুস ঠুস! |
| q_sc115 | Old gentleman | সর্বনাশ! মাতাল আছিল একটা, এখন হইছে দুইটা। |
| q_sc116 | Old gentleman | এই নাও ডুববো না তো? |
| q_sc117 | Montu | ওস্তাদ হুঁশে থাকলে ডুবে না। |
| q_sc118 | Old gentleman | হুঁশে থাকে কবে? |
| q_sc119 | Montu | এহনো দেখি নাই। |
| q_sc120 | Blind Jamir | আমার ছাগলডা বড় শান্ত। |
| q_sc121 | Haripada | শান্ত? আমার ধুতির অর্ধেক খাইয়া ফালাইছে! |
| q_sc122 | Blind Jamir | খাওনের সময় ও শান্তই থাকে। |
| q_sc123 | Master | চুপ করেন, খবর হইতাছে! |
| q_sc124 | Gohor | খবর পরে। আগে কন, এইটুক বাক্সে এত মানুষ ঢুকলো কেমনে? |
| q_sc125 | Old gentleman | তুমি তো টলতাছো! |
| q_sc126 | Gohor | আমি টলি না চাচা, নদীটাই মাতাল। |
| q_sc127 | Majhi | পালান! সবাই পালান! মিলিটারি আইছে! গুলি করতাছে! |
| q_sc128 | Old gentleman | হারামজাদা! মানুষ মরতাছে, আর তুই মদ গিলা পইড়া আছস? উঠ, মাতাল কোনহানকার! |
| q_sc131 | Majhi | নাও ছাড়েন! মিলিটারি ঘাটের দিকে আইতাছে! |
| q_sc129 | Gohor | গাইল দেন ক্যান, চাচা? নদীর ঘুম ভাইঙ্গা যাইবো। |
| q_sc130 | Rabeya | মাঝি ভাই! আমারে লইয়া যান! আমার আর কেউ নাই! |
| q_sc132 | Gohor | যাও মাঝি, নাওটা তোমার। বোতলডা আমার। |
