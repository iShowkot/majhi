import { makeWounded } from './wounded.js?v=358';
import { hangMan } from './hang.js?v=358';
import { makeThaan } from './shrine.js?v=358';
import { mergeStatic } from './merge.js?v=358';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { makeKantha } from './share.js?v=358';
import { makeFire } from './fire.js?v=358';
import { flyCloud } from './fireflies.js?v=358';
import { makeWoodWork } from './wood.js?v=358';
import { makePatrol } from './patrol.js?v=358';
import { makeBundle } from './jetty.js?v=358';
import { makeForestCamp, makeJeleCamp } from './camps.js?v=358';
import { makeFeverNight, FEVER_SAY } from './fevernight.js?v=358';
import { makePugs11 } from './pugs11.js?v=358';
import { makeTiger13, T13_LN, T13_SAY, T13_AT } from './tiger13.js?v=358';
import { makeRace16, R16_LN, R16_AT } from './race16.js?v=358';
import { makeChar15, C15_LN, C15_SAY, C15_AT } from './char15.js?v=358';
import { makeOil20, O20_AT } from './oil20.js?v=358';
import { makeParty31 } from './party31.js?v=358';
import { makeGolden } from './goldboat.js?v=358';
import { makeSalt30 } from './salt30.js?v=358';
import { makeGazi26, G26_AT } from './gazi26.js?v=358';
import { makeBon22, B22_LN, B22_AT } from './bon22.js?v=358';
import { makeDinga25, D25_AT } from './dinga25.js?v=358';
import { makeTemple29 } from './temple29.js?v=358';
import { makeKana18, K18_AT } from './kana18.js?v=358';
import { makeDukhe23 } from './dukhe23.js?v=358';
import { makeRaft24 } from './raft24.js?v=358';
import { makeCyclone19, Y19_LN } from './cyclone19.js?v=358';
import { makeBhangon21, B21_LN } from './bhangon21.js?v=358';
import { makeHarmad28, H28_AT } from './harmad28.js?v=358';
import { makeShyamol27, K27_AT } from './shyamol27.js?v=358';
import { makeNishi17, N17_LN, N17_AT } from './nishi17.js?v=358';
import { makeDanger14, D14_LN, D14_SAY, D14_AT } from './danger14.js?v=358';
// Dec 21 (Shawon picked missions 1, 5 and 7 from the list): three more missions on the big map.
//   wood:   Mission 2 · The woodcutters' khal (bawalis to a narrow khal, a tiger scare, out before the ebb)
//   guard:  Mission 3 · Forest guard patrol (checkpoints, a deer snare, follow the poachers' boat)
//   block:  Mission 4 · Monir's blockade (carry shutki past the pirates' boats on the big river)
// Built inside createMission (mission.js), which passes its helpers in C. Map coordinates are in metres on the 1.9 km map.
export const QUESTS = {
  wood: { n: 3, title: 'মিশন ৩ · বাওয়ালির খাল', time: 'noon' },
  guard: { n: 4, title: 'মিশন ৪ · বন পাহারা', time: 'fog' },
  block: { n: 5, title: 'মিশন ৫ · জলদস্যুর অবরোধ', time: 'dusk' },
  lost: { n: 6, title: 'মিশন ৬ · হারানো জেলে', time: 'dawn' },
  shrine: { n: 7, title: 'মিশন ৭ · বনবিবির মানত', time: 'dusk' },
  feast: { n: 4, title: 'মিশন ৪ · গয়না উদ্ধার', time: 'night' },
  ransom: { n: 9, title: 'মিশন ৯ · জলদস্যুর মুক্তিপণ', time: 'night' },
  crab: { n: 10, title: 'মিশন ১০ · কাঁকড়ার জোয়ার', time: 'late' },
  ghost: { n: 11, title: 'মিশন ১১ · ভুতুড়ে নৌকা', time: 'night' },
  pugs: { n: 12, title: 'মিশন ১২ · বাঘের পায়ের ছাপ', time: 'noon' },
  fever: { n: 13, title: 'মিশন ১৩ · জ্বরের রাত', time: 'night' },
  tigervil: { n: 3, title: 'মিশন ৩ · গ্রামে বাঘ', time: 'fog' },
  signal: { n: 15, title: 'মিশন ১৫ · বিপদ সংকেত', time: 'late' },
  char: { n: 16, title: 'মিশন ১৬ · ডুবন্ত চর', time: 'noon' },
  race: { n: 5, title: 'মিশন ৫ · নৌকা বাইচ', time: 'noon' },
  nishi: { n: 6, title: 'মিশন ৬ · নিশির ডাক', time: 'night' },
  dinga: { n: 26, title: 'মিশন ২৬ · চাঁদ সওদাগরের ডিঙা', time: 'late' },
  gazi: { n: 27, title: 'মিশন ২৭ · গাজীর বাঘ', time: 'noon' },
  kana: { n: 19, title: 'মিশন ১৯ · কানাভুলা', time: 'night' },
  dukhe: { n: 24, title: 'মিশন ২৪ · দুখের চর', time: 'late' },
  raft: { n: 8, title: 'মিশন ৮ · বেহুলার ভেলা', time: 'night' },
  cyclone: { n: 7, title: 'মিশন ৭ · ঘূর্ণিঝড়ের রাত', time: 'night' },
  temple: { n: 29, title: 'মিশন ২৯ · জঙ্গলের মন্দির', time: 'late' },
  salt: { n: 30, title: 'মিশন ৩০ · নুনের নৌকা', time: 'late' },
  bhangon: { n: 22, title: 'মিশন ২২ · ভাঙন', time: 'noon' },
  harmad: { n: 28, title: 'মিশন ২৮ · হার্মাদের হানা', time: 'late' },
  fire: { n: 23, title: 'মিশন ২৩ · বনে আগুন', time: 'late' },
  ekattor: { n: 2, title: 'মিশন ২ · একাত্তরের মাঝি', time: 'noon' },
  oil: { n: 7, title: 'মিশন ৭ · কালো নদী', time: 'fog' },
  party: { n: 31, title: 'মধু বাজারের ডাক', time: 'monsoon' } // not a mission: the party after all 30 (party31.js)
};
const LN = { ...B21_LN, ...B22_LN, ...T13_LN, ...D14_LN, ...C15_LN, ...R16_LN, ...N17_LN, ...Y19_LN,
  w1: ['q_w1', 'Bawali', 'মাঝি, আইজ গোলপাতা কাটতে যামু। উত্তরের খালে নিয়া চলো।', 'Majhi, we cut golpata today. Take us up the north khal.'],
  w2: ['q_w2', 'Majhi', 'ভাটা লাগার আগে ফিরতে হইবো কিন্তু।', 'We have to be out before the ebb, mind.'],
  w3: ['q_w3', 'Bawali', 'হ, তাড়াতাড়ি কাটমু। বাঘের ভয়ও আছে।', 'Yes, we\u2019ll be quick. There\u2019s the tiger too.'],
  w4: ['q_w4', 'Bawali', 'এইখানে ভিড়াও। তুমি নৌকায় থাকো, পাহারা দিও।', 'Pull in here. Stay with the boat and keep watch.'],
  w5: ['q_w5', 'Majhi', 'সাবধানে যাইয়েন।', 'Go carefully.'],
  w6: ['q_w6', 'Bawali', 'নৌকা ভরো, তাড়াতাড়ি! পানি নামতেছে।', 'Load up, quick! The water\u2019s dropping.'],
  w7: ['q_w7', 'Bawali', 'ভালো কাম করছ মাঝি। লও তোমার ভাড়া।', 'Good work, majhi. Here\u2019s your fare.'],
  g1: ['q_g1', 'Forest guard', 'মাঝি, আজ টহলে যামু। চোরা শিকারিরা ফাঁদ পাতছে শুনলাম।', 'Majhi, we patrol today. I hear poachers have set snares.'],
  g2: ['q_g2', 'Majhi', 'কোন দিকে যামু, স্যার?', 'Which way, sir?'],
  g3: ['q_g3w', 'Forest guard', 'পশ্চিমের খাল।', 'The west khal.'],
  g8: ['q_g8', 'Forest guard', 'ভালো টহল দিছো, মাঝি। এই নাও।', 'A good patrol, majhi. Here.'],
  f1: ['q_f1', 'Jele elder', 'মাঝি, এই শুঁটকি মধু বাজারে দিতে হইবো, সকালের আগে।', 'Majhi, this shutki must reach Modhu Bazar before morning.'],
  f2: ['q_f2', 'Jele', 'বড় গাঙে মনির জলদস্যুর নৌকা পাহারা দেয়। খালের ভিতর দিয়া যাইও।', 'Monir Joldossu\u2019s boats watch the big river. Go through the khals.'],
  f3: ['q_f3', 'Majhi', 'হারিকেন নিভায় যামু, চুপচাপ।', 'I\u2019ll go with the lantern out, quietly.'],
  f4: ['q_f4', 'Jele elder', 'আল্লাহ ভরসা।', 'God keep you.'],
  c1: ['q_c1', 'Monir Joldossu', 'আবার তুই! এইবার কী, শুঁটকি?', 'You again! What is it this time, shutki?'],
  c2: ['q_c2', 'Monir Joldossu', 'সব নামা। জান নিয়া ভাগ।', 'Unload it all. Run for your life.'],
  l1: ['q_l1', 'Jele elder', 'মাঝি, কাশেম কাল জাল ফেলতে পশ্চিমের খালে গেছিল। আর ফিরে নাই।', 'Majhi, Kashem went to set nets in the west khals yesterday. He never came back.'],
  l2: ['q_l2', 'Majhi', 'চিন্তা কইরেন না চাচা, খুঁইজা আনমু।', 'Don\u2019t worry, chacha. I\u2019ll find him.'],
  l3: ['q_l3', 'Jele elder', 'জালের ফাতনা দেইখো। ওইটা ধইরা গেলে পাইবা।', 'Look for his net floats. Follow them and you\u2019ll find him.'],
  l4: ['q_l4', 'Kashem', 'মাঝি ভাই! আল্লাহ তোমারে পাঠাইছে! নৌকা ফাইটা গেছে।', 'Majhi bhai! God sent you! My boat split open.'],
  l5: ['q_l5', 'Majhi', 'উঠেন, উঠেন। বাড়ি চলেন।', 'Get in, get in. Let\u2019s get you home.'],
  l6: ['q_l6', 'Jele elder', 'কাশেম! বাঁইচা আছস! মাঝি, তোমার ঋণ শোধ হইবো না।', 'Kashem! You\u2019re alive! Majhi, we can never repay you.'],
  o1: ['q_o1', 'Grandfather', 'মাঝি, বনবিবির থানে সিন্নি দিতে যামু। নাতির জন্য মানত।', 'Majhi, we\u2019re taking an offering to Bonbibi\u2019s shrine. A vow for my grandson.'],
  o2: ['q_o2', 'Majhi', 'উঠেন সবাই। সন্ধ্যার আগে পৌঁছামু।', 'Everyone in. We\u2019ll be there by nightfall.'],
  o3: ['q_o3', 'Grandfather', 'বনবিবি, জঙ্গলের সবারে রক্ষা কইরো।', 'Bonbibi, keep everyone in the forest safe.'],
  o4: ['q_o4', 'Majhi', 'বনবিবি…', 'Bonbibi…'],
  o5: ['q_o5', 'Grandfather', 'বনবিবি খুশি হইছেন। চলো, বাড়ি যাই।', 'Bonbibi is pleased. Come, let\u2019s go home.'],
  r1: ['q_r1', 'Jele elder', 'মাঝি, মনির জলদস্যু আমার পোলা জামালরে ধইরা নিছে। পাঁচ হাজার টাকা চায়।', 'Majhi, Monir Joldossu has taken my son Jamal. He wants five thousand taka.'],
  r2: ['q_r2', 'Majhi', 'টাকা দেন চাচা, আমি নিয়া যাই।', 'Give me the money, chacha. I\u2019ll take it.'],
  r3: ['q_r3', 'Jele elder', 'হারিকেন জ্বালায় গেলে ওরা বুঝবো টাকা আনছো। নিভায় গেলে… আল্লাহ জানে।', 'Go with the lantern lit and they\u2019ll know you bring money. Go dark… God knows.'],
  r4: ['q_r4', 'Monir Joldossu', 'টাকা আনছস? দে। পোলারে নিয়া যা।', 'Brought the money? Hand it over. Take the boy.'],
  r5: ['q_r5', 'Jamal', 'মাঝি ভাই! চুপ… ওরা ঘুমাইতেছে। চলো!', 'Majhi bhai! Quiet… they\u2019re asleep. Go!'],
  r6: ['q_r6', 'Jele elder', 'জামাল! বাপ আমার!', 'Jamal! My boy!'],
  r7: ['q_r7', 'Monir Joldossu', 'চুরি কইরা নিবি? টাকাও দে, নৌকাও দে!', 'Stealing him back? Hand over the money, and the boat too!'],
  k1: ['q_k1', 'Crab catcher', 'মাঝি, চরের খালে চাঁই পাতা আছে। ভাটা থাকতে থাকতে তুলতে হইবো।', 'Majhi, my crab traps sit in the mudflat khals. They must come up while the tide is out.'],
  k2: ['q_k2', 'Majhi', 'জোয়ার আসার আগেই আইনা দিমু।', 'I\u2019ll have them back before the flood.'],
  k3: ['q_k3', 'Crab catcher', 'বাহ! কাঁকড়া ভালোই পড়ছে। এই নাও।', 'Good! A fine catch of crab. Here.'],
  d0: ['q_d0', 'Bride', 'আমার বিয়ার গয়না… মায়ের হারটাও নিয়া গেছে।', 'My wedding gold… they took my mother\u2019s necklace too.'],
  d1: ['q_d1', 'Rafiq', 'মাঝি ভাই, কাইল রাইতে মনিরের লোক বিয়ার নাও লুট করছে। আমার বইনের সব গয়না।', 'Majhi bhai, Monir\u2019s men robbed the wedding boat last night. All my sister\u2019s gold.'],
  d2: ['q_d2', 'Majhi', 'কই নিয়া গেছে?', 'Where did they take it?'],
  d3: ['q_d3', 'Rafiq', 'উত্তরের গহীন বনে আইজ রাইতে ওগো ফুর্তি। চলো, আমিও যামু।', 'Deep in the north forest, they feast tonight. Let\u2019s go, I\u2019m coming too.'],
  d4: ['q_d4', 'Rafiq', 'আমি পাহারাদাররে সরামু। তুমি মনিরের চেয়ারের পিছের বাক্সটা নিও।', 'I\u2019ll draw the lookout off. You take the box behind Monir\u2019s chair.'],
  d5: ['q_d5', 'Majhi', 'আগুনের আলোয় যামু না। চলো।', 'I\u2019ll keep out of the firelight. Come on.'],
  d7: ['q_d7', 'Monir Joldossu', 'আমার ফুর্তির রাইতে চুরি করতে আইছস? বাঁধ ওরে!', 'Came to rob me on my feast night? Tie him up!'],
  d7b: ['q_d7b', 'Monir Joldossu', 'মনিরের সোনা চুরি? এই বনেই তোর কবর!', 'Steal Monir\u2019s gold? This forest will be your grave!'],
  d8: ['q_d8', 'Bride', 'আমার মায়ের হার! মাঝি ভাই, আল্লাহ আপনের ভালো করুক।', 'My mother\u2019s necklace! Majhi bhai, God bless you.'],
  d9: ['q_d9', 'Rafiq', 'আইজকার কথা কেউ জানবো না। তয় মনির ভুলবো না।', 'Nobody will hear about tonight. But Monir won\u2019t forget.'],
  gh1: ['q_g4', 'Jele elder', 'মাঝি, তিন রাইত ধইরা একটা খালি নাও ভাইসা বেড়ায়। হারিকেন জ্বলে, মানুষ নাই। যে পিছে গেছে, ফিরে নাই।', 'Majhi, for three nights an empty boat has drifted out there. Its lantern burns, nobody aboard. Whoever followed it never came back.'],
  gh2: ['q_g5', 'Majhi', 'আমি দেখমু। হারিকেন নিভায়া পিছে পিছে যামু।', 'I’ll see for myself. I’ll follow it with my lantern out.'],
  gh3: ['q_g6', 'Jele elder', 'সাবধান মাঝি। কেউ কয় ভূত, কেউ কয় মনিরের ফাঁদ।', 'Careful, majhi. Some say it’s a ghost, some say it’s Monir’s trap.'],
  gh4: ['q_g7', 'Captive jele', 'মাঝি ভাই! খালি নাওটা ওগো ফাঁদ। বাঁধন খুইলা দাও, তাড়াতাড়ি!', 'Majhi bhai! The empty boat is their trap. Untie us, quick!'],
  gh5: ['q_g9', 'Jele elder', 'ফিরা আইছস! মাঝি, তুমি ভূতরেও হারাইলা।', 'You’re back! Majhi, you beat the ghost itself.'],
  t1: ['q_t1', 'Forest guard', 'মাঝি, শিকারিরা একটা বাঘরে গুলি করছে। জখমি বাঘ বড় বিপদ। ছাপ ধইরা দেখতে হইবো কোন দিকে গেছে।', 'Majhi, poachers shot a tiger. A wounded tiger is big trouble. We have to follow its prints and see where it went.'],
  m1: ['q_m1', 'Mother', 'মাঝি ভাই, আমার মাইয়াডার জ্বর! গা পুইড়া যাইতেছে। ডাক্তারের কাছে নিয়া চলেন!', 'Majhi bhai, my girl has a fever! She’s burning up. Please take us to the doctor!'],
  m2: ['q_m2', 'Jele elder', 'ডাক্তার মধু বাজারে। এই তুফানে বড় গাঙ ভয়ংকর, মাঝি।', 'The doctor is at Modhu Bazar. The big river is terrible in this storm, majhi.'],
  m3: ['q_m3', 'Majhi', 'উঠেন আপা। দেরি করা যাইবো না।', 'Get in, apa. There’s no time to lose.'],
  m4: ['q_m4', 'Mother', 'মাথায় পানিপট্টি দিতে হইবো, নাইলে জ্বর বাড়বো।', 'She needs a wet cloth on her forehead, or the fever will climb.'],
  m5: ['q_m5', 'Doctor', 'এইখানে শোয়াও। ঠিক সময়ে আনছো, মাঝি। সকালের আগেই জ্বর নামবো।', 'Lay her here. You brought her just in time, majhi. The fever will break before morning.'],
  m6: ['q_m6', 'Mother', 'আপনের এই ঋণ শোধ হওয়ার না, ভাই।', 'I can never repay you for this, bhai.'],
  m7: ['q_m7', 'Majhi', 'ঋণ কিসের, আপা? ও ভালো হউক, এইটাই ভাড়া।', 'What debt, apa? Let her get well, that’s fare enough.'],
  f5: ['q_f5', 'Bepari', 'শুঁটকি আইছে! মনিরের নাকের ডগা দিয়া? সাবাস!', 'The shutki made it! Right past Monir\u2019s nose? Well done!']
};
const SAY = { // in-play lines
  tiger: ['বাঘ! বাঘ! চিল্লাও মাঝি!', 'Tiger! Tiger! Shout, majhi!', 'Bawali'],
  shout: ['হেই! হেই! যা! যা!', 'Hey! Hey! Go! Go!', 'Majhi'],
  gone: ['বাঘ সইরা গেছে। কাম চলুক।', 'The tiger\u2019s gone. Back to work.', 'Bawali'],
  hurt: ['বাঘ আইছিল! সব ফালায় দৌড়াইছি!', 'The tiger came! We dropped everything and ran!', 'Bawali'],
  herd: ['হরিণগুলা ভয় পাইছে। কাছেই মানুষ আছে।', 'Something frightened those deer. Someone is near.', 'Forest guard'],
  cry: ['শোনো! হরিণ কানতেছে। আস্তে যাও।', 'Listen! A deer is crying. Go slowly.', 'Forest guard'],
  free: ['ছুইটা গেছে! এইবার জালটা গুটাই।', 'It\u2019s away! Now we roll up the net.', 'Forest guard'],
  snare: ['ওই দেখো, হরিণ ধরার ফাঁদ! খুইলা ফেলি।', 'Look, a deer snare! We\u2019ll take it down.', 'Forest guard'],
  pboat: ['ওই যে নৌকা! পিছে লাগো, নম্বর দেখতে হইবো!', 'There\u2019s their boat! Follow it, I need the number!', 'Forest guard'],
  close: ['আরেকটু কাছে যাও!', 'Get a little closer!', 'Forest guard'],
  gotit: ['নম্বর পাইছি! ক্যাম্পে ফিরো।', 'Got the number! Back to camp.', 'Forest guard'],
  seen: ['জলদস্যু! দেখে ফেলছে!', 'Pirates! They\u2019ve seen us!', 'Majhi'],
  lost: ['পিছু ছাড়ছে…', 'They\u2019ve given up…', 'Majhi'],
  float1: ['ওই যে কাশেমের ফাতনা! এই খাল দিয়া গেছে।', 'There, Kashem\u2019s net float! He came up this khal.', 'Majhi'],
  gamcha: ['শিকড়ে গামছা আটকাইয়া আছে… কাশেমের।', 'A gamcha caught on the roots… Kashem\u2019s.', 'Majhi'],
  call: ['বাঁচাও! কেউ আছো? এদিকে!', 'Help! Anyone there? Over here!', 'Kashem'],
  callFar: ['…বাঁচাও…', '…help…', 'Kashem'],
  rseen: ['কে রে ওইখানে! ধর!', 'Who\u2019s there! Get him!', 'Joldossu'],
  trap: ['একটা উঠছে।', 'One up.', 'Majhi'],
  flood: ['জোয়ার আইতাছে! ফিরতে হইবো।', 'The flood\u2019s coming! Time to go back.', 'Majhi'],
  dlamp: ['হারিকেন নিভাও! আলো দেখলে টের পাইবো।', 'Put the lantern out! They\u2019ll see the light.', 'Rafiq'],
  drums: ['শুনছো? ঢোল… ওগো ফুর্তি চলতেছে।', 'Hear that? Drums… their party\u2019s going.', 'Rafiq'],
  stone: ['আমি ঢিল মারি, তুমি পিছ দিয়া যাও!', 'I\u2019ll throw a stone, you go round behind him!', 'Rafiq'],
  look: ['কে রে? …শিয়াল নাকি?', 'Who\u2019s there? …a jackal?', 'Lookout'],
  grab: ['পাইছি! এখন চুপচাপ ফিরি…', 'Got it! Now back, quietly…', 'Majhi'],
  stop: ['গান থামা! কে রে ওইখানে? ধর ওরে!', 'Stop the music! Who\u2019s there? Get him!', 'Monir Joldossu'],
  shout2: ['কাশেম ভাই! কোথায় আপনে?', 'Kashem bhai! Where are you?', 'Majhi'],
  gsee: ['ওই যে… খালি নাও, হারিকেন জ্বলে!', 'There… an empty boat, its lantern burning!', 'Majhi'],
  gnear: ['বেশি কাছে না… আলো নিভায় দিবো।', 'Not too close… it’ll douse its light.', 'Majhi'],
  gfar: ['হারায় ফেলতেছি… কাছে যাই।', 'I’m losing it… get closer.', 'Majhi'],
  glair: ['জলদস্যুর নাও! জেলেগো বাইন্ধা রাখছে…', 'A pirate boat! They’ve got the fishermen tied up…', 'Majhi'],
  pmark: ['ছাপ… বড় বাঘ। পিছের পা টাইনা হাঁটছে।', 'Prints… a big tiger. It’s dragging a hind leg.', 'Majhi'],
  pblood: ['রক্ত… জখমটা গভীর।', 'Blood… the wound is deep.', 'Majhi'],
  mgust: ['দমকা আইতেছে! শক্ত কইরা ধরেন!', 'A gust is coming! Hold on tight!', 'Majhi'],
  mlamp: ['বাতি নিভা গেছে! মাইয়াডা ভয় পাইতেছে।', 'The lantern’s out! She’s frightened.', 'Mother'],
  mhot: ['গা আবার গরম হইতেছে! পানিপট্টি দেন!', 'She’s getting hot again! The wet cloth!', 'Mother'],
  mcool: ['একটু ঠান্ডা হইছে… আল্লাহ রহম করো।', 'She’s a little cooler… God have mercy.', 'Mother'],
  mchild: ['মা… ভয় করে…', 'Ma… I’m scared…', 'Child'],
  mcalm: ['ভয় নাই মা। ওই যে, বাজারের বাতি দেখা যায়।', 'Don’t be afraid, little one. Look, there are the bazar lights.', 'Majhi'],
  pgrowl: ['গরর্‌র্‌র্…', 'Grrrrr…', 'Tiger']
};
Object.assign(SAY, FEVER_SAY); // Mission 12: what they say on the way
for (const k in SAY) if (k !== 'pgrowl') SAY[k][3] = 's_' + k; // Dec 22: in-play lines are voiced too (voice/s_<key>.mp3)
const ESC = { // Mission 7, the way out with the gold
  wade: ['পানিতে নামছে! ধর ওরে!', 'He’s in the water! Grab him!', 'Joldossu'],
  row: ['নাও চালাও! তেল বড় গাঙের লাইগা রাখো।', 'Row! Save the oil for the big river.', 'Rafiq'],
  can: ['ওগো ঘাট থেইকা এক টিন তেল আনছি। বড় গাঙে লাগবো।', 'I took a can of oil from their landing. We’ll need it on the big river.', 'Rafiq'],
  river: ['বড় গাঙ! ইঞ্জিন ছাড়ো, নাইলে ধইরা ফেলবো!', 'The big river! Start the engine or they’ll catch us!', 'Rafiq'] };
for (const k in ESC) ESC[k][3] = 's_' + k;
const EXIT = 190; // seconds until the khal is dry (Mission 2)
export function makeQuests(C) {
  const { THREE, scene, boat, OX, OZ, MAP, bankD, bankN, ui, sfx, figure, woman, castWant, jettyAt, startMoor, getMoor, runScene, faceShot, majhiShot, headOf, faceBoat, glow, litLantern, lampPole, flame, makeMashal, makePot, save, setWeather, isScene, getB } = C;
  const S = new Proxy({}, { get: (_, k) => C.S[k], set: (_, k, v) => { C.S[k] = v; return true; } }); // the live mission state (mission.js replaces its S object)
  const N = MAP.N, cell = MAP.cell, half = MAP.half, L = (mx, mz) => [mx - OX, mz - OZ], V3 = THREE.Vector3;
  const lam = o => new THREE.MeshLambertMaterial(o);
  const wetAt = (mx, mz) => { const i = Math.floor((mx + half) / cell), j = Math.floor((mz + half) / cell); return i >= 0 && j >= 0 && i < N && j < MAP.NZ && MAP.bank[j * N + i] <= -1.0; };
  const snap = (mx, mz) => { if (wetAt(mx, mz)) return [mx, mz]; for (let r = 2; r < 90; r += 2) for (let a = 0; a < 24; a++) { const x = mx + Math.cos(a / 24 * 6.283) * r, z = mz + Math.sin(a / 24 * 6.283) * r; if (wetAt(x, z)) return [x, z]; } return [mx, mz]; };
  // a distance field by water to a map point (own copy, so several can live at once)
  const fields = new Map();
  function field(t) { const key = t.join(','); if (!fields.has(key)) fields.set(key, MAP.flood(t)); return fields.get(key); }
  // walk downhill on a field from a point: the next point along the route
  const stepOn = (F, mx, mz, r = 6) => { let best = null, bv = F(mx, mz) ?? 1e9; for (let a = 0; a < 16; a++) { const t = a / 16 * 6.283, x = mx + Math.sin(t) * r, z = mz + Math.cos(t) * r; if (!wetAt(x, z)) continue; const v = F(x, z); if (v != null && v < bv) { bv = v; best = [x, z]; } } return best; };

  // ---------- places ----------
  const P = { bawali: snap(330, 126), khal: snap(300, -318), mouth: snap(160, -190), camp: snap(-540, 420), cp1: snap(-330, 625), cp2: snap(-690, 318), herd: snap(-665, 366), trap: snap(-752, 350), pstart: snap(-780, 400), pend: snap(-760, 860), fish: snap(60, 850), bazar: [395, 119] };
  const site = (pt, len, people, extra) => { const j = jettyAt(pt[0], pt[1], len); const g = new THREE.Group(); j.g.add(g); g.position.set(0, 1.03, -len + 1.6); const fs = people.map(([cast, col, x, z, s = 1]) => { const f = (cast === 'sareew' || cast === 'mom') && woman ? woman(col[0], col[1], cast === 'mom', s) : figure(col[0], col[1], col[2], s); f.position.set(x, 0, z); g.add(f); if (cast) castWant.push([f, cast]); if (cast === 'guard') f.userData.life = { role: 'guard' }; return f; }); extra && extra(j, g); j.g.updateMatrixWorld(true); return { j, g, len, fs }; };
  // Mission 2: a small bawali ghat west of the bazar (axes, golpata bundles), and a bamboo landing at the end of the wood khal
  const sBaw = site(P.bawali, 4, [['bawali', ['#6b4a2e', '#d9cdb4', '#c0392b'], 0, -0.6], ['crew1', ['#3f6b45', '#7a4e33', null], -0.6, 0.4], ['wood2', ['#5a4a6e', '#d9772f', null], 0.6, 0.5], ['wood1', ['#3f6b45', '#7a4e33', null], -0.6, 0.4], ['crab', ['#6b4a2e', '#d9cdb4', null], 0, -0.6]], (j, g) => {
    g.add(...[[-1.12, 0.17, 1.18], [-1.1, 0.17, 1.56], [-1.12, 0.45, 1.37]].map(([x, y, z], k) => { const b = makeBundle(THREE, k + 3); b.position.set(x, y, z); b.rotation.set(k * 1.3, (k - 1) * 0.05, 0); return b; })); // three tied bundles of cut goran poles
    lampPole(j.g, 0.78, -3.2, 2.8); });
  const bawShow = (...ks) => sBaw.fs.forEach((f, i) => f.visible = ks.includes(i)), stWood = { ...sBaw, fs: [sBaw.fs[0], sBaw.fs[3], sBaw.fs[2]] }, stCrab = { ...sBaw, fs: [sBaw.fs[4]] }; bawShow(0, 2, 3);
  const sKhal = site(P.khal, 2, [], (j, g) => { const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 2.4, 6), lam({ color: '#8a7a52' })); post.position.set(0.8, 0.2, -1.6); j.g.add(post); });
  let sCampFlag = null;
  // Mission 3: a Forest Department camp: a jetty, a tin hut, a flag pole with the green flag, the guard in khaki
  const sCamp = site(P.camp, 5, [['guard', ['#4d5a32', '#8f8a5a', '#2f3d1e'], 0, -0.8, 1.02], ['guard', ['#4d5a32', '#8f8a5a', '#2f3d1e'], 0.38, 1.1, 0.98]], (j, g) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 6, 6), lam({ color: '#d8d4c8' })); pole.position.set(4.3, 3, 5.6); g.add(pole);
    const fc = document.createElement('canvas'); fc.width = 200; fc.height = 120; { const c = fc.getContext('2d'); c.fillStyle = '#006a4e'; c.fillRect(0, 0, 200, 120); c.fillStyle = '#f42a41'; c.beginPath(); c.arc(90, 60, 40, 0, 7); c.fill(); for (let k = 0; k < 200; k++) { c.fillStyle = `rgba(0,0,0,${0.09 * (0.5 + 0.5 * Math.sin(k * 0.11))})`; c.fillRect(k, 0, 1, 120); } }
    const ft = new THREE.CanvasTexture(fc); ft.colorSpace = THREE.SRGBColorSpace; const fg = new THREE.PlaneGeometry(1.3, 0.78, 18, 4).translate(0.65, 0, 0), fp = fg.attributes.position; for (let i = 0; i < fp.count; i++) { const x = fp.getX(i); fp.setZ(i, Math.sin(x * 5) * 0.09 * x); fp.setY(i, fp.getY(i) - 0.1 * x * x); } fg.computeVertexNormals();
    const fl = new THREE.Mesh(fg, lam({ map: ft, side: THREE.DoubleSide })); fl.position.set(4.33, 5.5, 5.6); fl.rotation.y = 0.5; g.add(fl); sCampFlag = fl;
    lampPole(j.g, 0.78, -2.8, 3.0); });
  sCamp.fs.forEach(f => { const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.08, 12), lam({ color: '#2f3d1e' })); cap.position.y = 1.7; f.add(cap); });
  // the deer snare on the west khal bank: stakes and a rope noose, a net hung between them
  // Mission 6: clay lamps in leaf bowls that float off behind the boat
  const diyas = [0, 1, 2].map(i => { const g = new THREE.Group(), leaf = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.2, 0.07, 9), lam({ color: '#46602c' })), cup = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.08, 0.08, 10), lam({ color: '#a3562f' })), fl = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.16, 6), new THREE.MeshBasicMaterial({ color: '#ffe2a0' }));
    cup.position.y = 0.07; fl.position.y = 0.2; g.add(leaf, cup, fl); g.visible = false; scene.add(g); return { g, gl: glow(g, 0, 0.24, 0, 1.5, 0.85, false, '#ffc46a'), ph: i * 2.1 }; });
  const floatLamp = (i, B) => { const D = diyas[i]; if (!D) return; const side = i % 2 ? -1.6 : 1.6; D.g.position.set(B.x + Math.cos(B.psi) * side, 0.03, B.z - Math.sin(B.psi) * side); D.g.visible = true; };
  // light in the air, not a solid: strongest at the torch, gone at the far end, and faint at the cone's edges and when you look along it
  const softBeam = m => { m.onBeforeCompile = s => { s.vertexShader = 'varying vec3 vBn, vBv; varying float vBl, vBy;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vBn = normalMatrix * normal; vBv = -mvPosition.xyz; vBl = uv.y; vBy = (modelMatrix * vec4(position, 1.0)).y;');
    s.fragmentShader = 'varying vec3 vBn, vBv; varying float vBl, vBy;\n' + s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n { float e = abs(dot(normalize(vBn), normalize(vBv))); diffuseColor.a *= e * e * e * vBl * vBl * smoothstep(0.0, 1.6, vBy) * smoothstep(1.0, 0.96, vBl) * smoothstep(1.5, 9.0, length(vBv)); }'); }; m.customProgramCacheKey = () => 'beam'; return m; };
  // the guard's torch: a soft cone from our bow to the boat ahead (a mesh, not a light, so no shader has to recompile)
  window.softBeam = softBeam; // also the pirates' searchlight in Mission 1 (journey.js)
  const torchG = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 40, 6, true).translate(0, -0.5, 0).rotateX(-Math.PI / 2), softBeam(new THREE.MeshBasicMaterial({ color: '#fff1c8', transparent: true, opacity: 0.24, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }))); torchG.visible = false; torchG.frustumCulled = false; scene.add(torchG);
  const torch = (on, tx, tz, B) => { torchG.visible = !!on; if (!on) return; const [wx, wz] = L(tx, tz), hx = B.x - Math.sin(B.psi) * 2.2, hz = B.z - Math.cos(B.psi) * 2.2, len = Math.hypot(wx - hx, wz - hz) + 2; torchG.position.set(hx, 1.5, hz); torchG.lookAt(wx, 0.7, wz); torchG.scale.set(len * 0.055, len * 0.055, len); };
  // Mission 3: the rope net on the bank (patrol.js) and the three deer that bolt before it
  const bankSpot = (pt, want) => { let [x, z] = L(...pt); for (let k = 0; k < 90 && bankD(x, z) < want; k++) { const [nx, nz] = bankN(x, z); x += nx * 0.4; z += nz * 0.4; } return [x, z]; };
  const trapW = bankSpot(P.trap, 3.4), trapM = [trapW[0] + OX, trapW[1] + OZ], herdW = bankSpot(P.herd, 1.3); let PW = null, herd = null;
  // Mission 4: a jele (fishing) camp on the big south river: drying racks of shutki, nets, a hut, the elder and a fisherman
  const sFish = site(P.fish, 5, [['elder', ['#3f6b45', '#e8e0cc', null], 0, -0.15], ['fishseller', ['#2e4a6e', '#e8e0cc', null], 0.42, 0.6]], (j, g) => {
    litLantern(g, 0.6, 0.15, -0.5, 1.5); /* stands on the planks (Dec 25: it hung in the air) */ lampPole(j.g, -0.78, -4.6, 3.0); });
  // Mission 5: the lost jele: clues along narrow khals at rising distance by water from the jele camp, and Kashem on his split boat
  P.kashem = snap(23, 149); // picked once with narrowAt(field(fish), 700..1000); fixed so main.js SITES can clear the forest there
  { // the clues lie on the water route from the camp to Kashem, about a third and two thirds of the way
    const FK = field(P.kashem), tot = FK(...P.fish) ?? 800; let x = P.fish[0], z = P.fish[1];
    for (let k = 0; k < 900; k++) { const n = stepOn(FK, x, z, 5); if (!n) break; x = n[0]; z = n[1]; const r = (FK(x, z) ?? 0) / tot; if (!P.clue1 && r < 0.66) P.clue1 = [x, z]; if (!P.clue2 && r < 0.3) { P.clue2 = [x, z]; break; } }
    P.clue1 = P.clue1 || snap(-120, 760); P.clue2 = P.clue2 || snap(-250, 700); }
  const floatM = new THREE.MeshLambertMaterial({ color: '#e8642a', emissive: '#5a1a08' });
  const clueG = [P.clue1, P.clue2].map((pt, k) => { const g = new THREE.Group(); const [x, z] = L(...pt); g.position.set(x, 0, z); scene.add(g);
    if (k === 0) { for (let i = 0; i < 3; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), floatM); f.position.set(i * 0.9 - 0.9, 0.05, i * 0.3); g.add(f); } glow(g, 0, 0.5, 0, 2.2, 0.6, false, '#ffb070'); }
    else { let px = x, pz = z; for (let i = 0; i < 40 && bankD(px, pz) < 0.6; i++) { const [nx, nz] = bankN(px, pz); px += nx * 0.5; pz += nz * 0.5; } g.position.set(px, 0.7, pz); const gm = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 1.1), new THREE.MeshLambertMaterial({ color: '#c0392b', side: THREE.DoubleSide })); gm.rotation.set(0.2, 0.6, 0.15); gm.position.y = 0.4; g.add(gm); }
    g.visible = false; return g; });
  // black boxes only stand in until the real wooden boat has loaded (Dec 23: up close they looked like boxes)
  const hulls = [], hullTick = () => { for (let i = hulls.length - 1; i >= 0; i--) { const H = hulls[i]; if (!H.g.visible) continue;
    if (H.foe && window.pirateBoat) { hulls.splice(i, 1); window.pirateBoat.dress(b => { b.scale.setScalar(PB); b.position.y = -0.15; for (const x of H.box) x.visible = false; H.g.add(b); H.g.userData.hullOf = b; H.wave.f = b.userData.wave; }); continue; } // Dec 24: Monir's men have their own boat (pirateboat.js)
    const m = window.boatModel && window.boatModel(); if (!m) return; m.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.color.set(H.tint); } });
    const w = new THREE.Group(); w.add(m); w.scale.set(...H.k); w.position.y = H.y; w.rotation.z = H.rz || 0; for (const b of H.box) b.visible = false; H.g.add(w); H.g.userData.hullOf = m; H.real = w; hulls.splice(i, 1); } };
  const sKash = (() => { const g = new THREE.Group(); const [x, z] = L(...P.kashem); let px = x, pz = z; for (let i = 0; i < 60 && bankD(px, pz) < -0.4; i++) { const [nx, nz] = bankN(px, pz); px += nx * 0.5; pz += nz * 0.5; }
    const [nx, nz] = bankN(px, pz); g.position.set(px, 0.15, pz); g.rotation.y = Math.atan2(nx, nz) + Math.PI / 2; scene.add(g);
    const hull = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.4, 4.6), hullM2()); hull.rotation.z = 0.28; hull.position.y = -0.05; g.add(hull); hulls.push({ g, box: [hull], tint: '#d8c4b0', k: [1, 1, 1], y: -0.1, rz: 0.2 });
    const plank = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.05, 2.4), lam({ color: '#5b4733' })); plank.position.set(0.9, 0.05, 1.2); plank.rotation.y = 0.5; g.add(plank);
    const f = figure('#2e4a6e', '#d9cdb4', '#e8e0cc', 1); f.position.set(0, 0.2, 0.6); g.add(f); castWant.push([f, 'kashem']);
    f.userData.life = { role: 'help', speak: ['plead', 'chest', 'open'] }; // stranded: he waves both arms until someone comes
    litLantern(g, 0.3, 0.3, -1.2, 1.2); g.visible = false; g.updateMatrixWorld(true); return { g, f, fs: [f] }; })();
  function hullM2() { return lam({ color: '#2a211a' }); }
  // Mission 12: the mother and her sick girl on the jele camp jetty
  // Dec 30: those whom he brings home, as they step out onto the jetty
  const comers = ['kashem', 'jamal', 'captive1', 'captive2'].map((n, k) => { const f = figure('#2e4a6e', '#d9cdb4', '#e8e0cc', 1); f.position.set([0, 0, -0.42, 0.3][k], 0, [-1.15, -1.15, -1.3, -1.2][k]); f.visible = false; sFish.g.add(f); castWant.push([f, n]); return f; });
  const mom = woman('#3a5f8a', '#d9cdb4', true, 0.97), kid = figure('#b0463a', '#e0b25a', null, 0.62); mom.position.set(-0.4, 0, -1.55); kid.position.set(0.04, 0, -1.7); mom.visible = kid.visible = false; sFish.g.add(mom, kid);
  { const eyes = new THREE.Vector3(); mom.userData.life = { role: 'mother', speak: ['plead', 'chest', 'plead'], focus: () => { const L = kid.userData.real && kid.userData.real.life; return L && L.on ? eyes.set(L.hx, L.hy, L.hz) : null; } }; kid.userData.life = { role: 'sick' }; } // life.js: she tends to the girl, who can hardly hold her head up
  castWant.push([mom, 'mom'], [kid, 'kid']);
  // Mission 6: Bonbibi's shrine (thaan) at the end of a quiet khal: a thatched hut, clay figures, lamps and marigolds
  const sThaanFig = {};
  P.thaan = snap(767, -157); // narrowAt(field(bawali), 520..800), fixed for the forest clearing
  const sThaan = site(P.thaan, 3, [], (j, g) => { const TH = makeThaan(THREE, { flame }), hut = TH.g; hut.position.set(0, 0.5, 8.0); g.add(hut); // on the flat ground behind the bank, with a plank way up from the jetty
    { const w = lam({ color: '#7d6242' }), a = new THREE.Vector3(0, 0.0, 1.2), b = new THREE.Vector3(0, 0.36, 5.0), L = a.distanceTo(b), rp = new THREE.Group(); rp.position.copy(a); rp.rotation.x = -Math.atan2(b.y - a.y, b.z - a.z); const pg = new THREE.Group(); g.add(rp, pg); for (let k = 0; k < 3; k++) { const o = new THREE.Mesh(new THREE.BoxGeometry(0.325, 0.05, L), w); o.position.set((k - 1) * 0.33, 0.015 + (k % 2) * 0.01, L / 2); o.castShadow = o.receiveShadow = true; rp.add(o); } for (let k = 0; k < 9; k++) { const o = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.03, 0.05), w); o.position.set(0, 0.055, 0.2 + k * L / 9); rp.add(o); } for (const z of [1.7, 3.2]) for (const x of [-0.45, 0.45]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 2.6, 6), lam({ color: '#8a7a52' })); p.position.set(x, -1.3, z); pg.add(p); } mergeStatic(THREE, mergeGeometries, rp); mergeStatic(THREE, mergeGeometries, pg);
      (window._decks || (window._decks = [])).push({ g, w: 0.55, z0: 1.0, z1: 5.0, y: 1.1 }); } sThaanFig.TH = TH;
    sThaanFig.g = g; sThaanFig.hut = hut; });
  // the pilgrims: grandfather (a free community model, Dec 23) and two women (community sari models)
  const pilg = [['nana', ['#3f6b45', '#e8e0cc', null]], ['sareew', ['#b0263a', '#e9c46a', null]], ['mom', ['#2f6e5a', '#e8d9b5', null]]];
  P.pilg = snap(307, 131);
  const sPilg = site(P.pilg, 5, pilg.map(([c, col], k) => [c, col, (k - 1) * 0.55, k === 0 ? -0.7 : 0.3]), (j) => lampPole(j.g, 0.78, -2.6, 2.6));
  sPilg.fs.forEach(f => { f.visible = false; f.userData.life = { get act() { return f.userData.pray ? 'pray' : undefined; }, get focus() { return f.userData.pray; } }; });
  sThaan.fs = sPilg.fs; // the same people stand at the shrine during the offering (moved there)
  const bonbibi = { g: null };
  // Mission 8: crab traps (chai) in narrow mudflat khals round the village: a bamboo stake with an orange float
  const trapPts = (() => { const F = field(P.bawali), cand = []; for (let gz = 4; gz < N - 4; gz += 3) for (let gx = 4; gx < N - 4; gx += 3) { const x = gx * cell - half + 1, z = gz * cell - half + 1; if (!wetAt(x, z) || MAP.hwAt(x, z) > 13 || Math.abs(x) > half - 60 || Math.abs(z) > half - 60) continue; const d = F(x, z); if (d != null && d > 120 && d < 800) cand.push([x, z, d]); }
    cand.sort((a, b) => MAP.hwAt(a[0], a[1]) - MAP.hwAt(b[0], b[1]) || a[2] - b[2]); const out = [], avoid = [P.thaan, P.pilg, P.khal, P.bazar]; for (const c of cand) { if (out.length >= 5) break; if (out.some(o => Math.hypot(o[0] - c[0], o[1] - c[1]) < 110) || avoid.some(o => Math.hypot(o[0] - c[0], o[1] - c[1]) < 60)) continue; out.push(c); } return out; })();
  const traps = trapPts.map(pt => { const g = new THREE.Group(); const [x, z] = L(pt[0], pt[1]); g.position.set(x, 0, z); const st = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 2.2, 5), lam({ color: '#8a7a52' })); st.position.y = 0.7; st.rotation.z = 0.12; g.add(st);
    const fl = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), floatM); fl.position.set(0.35, 0.06, 0.2); g.add(fl); const rag = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.24), new THREE.MeshLambertMaterial({ color: '#c0392b', side: THREE.DoubleSide })); rag.position.set(0.18, 1.7, 0); g.add(rag); glow(g, 0, 1.2, 0, 2.0, 0.5, false, '#ffb070'); g.visible = false; scene.add(g); return { g, pt }; });
  // Dec 31: the arrow used to lead to the trap nearest in a straight line, often the far side of a bank and a kilometre and a half by water; and six minutes were not enough for all
  // five on any order. Now it leads along the shortest round by water, and the time is just enough for a boatman who keeps rowing and saves the engine for the open river.
  const FLOOD = 600; let trapNext = null, trapAt = -9, trapN = 0;
  const nextTrap = (mx, mz, t) => { const L = traps.filter(T => !T.got); if (trapNext && !trapNext.got && trapN === L.length && t - trapAt < 5 && t >= trapAt) return trapNext; trapAt = t; trapN = L.length;
    const round = (T, x, z, left) => { const d = field(T.pt)(x, z) ?? 1e6, r = left.filter(o => o !== T); return d + (r.length ? Math.min(...r.map(o => round(o, T.pt[0], T.pt[1], r))) : 0); };
    const cost = L.map(T => round(T, mx, mz, L)), k = cost.indexOf(Math.min(...cost)), was = L.indexOf(trapNext); return trapNext = was >= 0 && cost[was] - cost[k] < 60 /* no change of mind for a few metres */ ? trapNext : L[k]; };
  P.hide = snap(P.pend[0], P.pend[1]);
  // cargo in the boat: three bawalis (squatting), golpata bundles, or shutki baskets
  const cargo = new THREE.Group(); boat.add(cargo); cargo.visible = false;
  const bawaliInBoat = [0, 1, 2].map(k => { const f = figure(['#6b4a2e', '#3f6b45', '#5a4a6e'][k], ['#d9cdb4', '#7a4e33', '#d9772f'][k], k ? null : '#c0392b', 0.95); f.scale.y = 0.62; f.position.set([-0.1, 0.2, -0.2][k], -0.42, [0.75, -0.35, -1.3][k]); f.rotation.y = [0.35, Math.PI + 0.3, Math.PI - 0.3][k]; f.visible = false; cargo.add(f); castWant.push([f, ['bawali', 'wood1', 'wood2'][k], 1]); return f; });
  const guardInBoat = (() => { const f = figure('#4d5a32', '#8f8a5a', '#2f3d1e', 1.0); f.scale.y = 0.62; f.position.set(0, -0.42, -1.2); f.rotation.y = Math.PI; f.visible = false; cargo.add(f); f.userData.life = { role: 'guard' }; castWant.push([f, 'guard', 1]); return f; })();
  const guard2InBoat = (() => { const f = figure('#4d5a32', '#8f8a5a', '#2f3d1e', 0.98); f.scale.y = 0.62; f.position.set(0.16, -0.42, 0.55); f.rotation.y = Math.PI - 0.3; f.visible = false; cargo.add(f); castWant.push([f, 'guard', 1]); return f; })(), netRoll = new THREE.Group(); netRoll.visible = false; netRoll.position.set(0.03, 0.45, -2.2); netRoll.rotation.y = 0.07; /* on the cross beam and the bow deck; lower down it stuck out through the hull */ cargo.add(netRoll);
  const wood = new THREE.Group(); wood.visible = false; cargo.add(wood);
  const baskets = new THREE.Group(); for (let k = 0; k < 4; k++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.34, 10), lam({ color: '#a08452' })); b.position.set(k % 2 ? 0.2 : -0.2, -0.3, -0.9 - Math.floor(k / 2) * 0.55); baskets.add(b); } baskets.visible = false; cargo.add(baskets);
  const [kashemInBoat, jamalInBoat] = ['kashem', 'jamal'].map(n => { const f = figure('#2e4a6e', '#d9cdb4', '#e8e0cc', 1.0); f.scale.y = 0.62; f.position.set(-0.1, -0.42, 0.75); f.rotation.y = 0.3; f.visible = false; cargo.add(f); castWant.push([f, n, 1]); return f; }); // Shawon's faces (Dec 23); they sit facing the majhi
  const capsInBoat = [0, 1].map(k => { const f = figure(k ? '#2e4a6e' : '#6b4a2e', '#d9cdb4', k ? '#e8e0cc' : null, 1.0); f.scale.y = 0.62; f.position.set(k ? 0.2 : -0.12, -0.42, k ? -0.35 : 0.75); f.rotation.y = k ? Math.PI + 0.3 : 0.3; f.visible = false; cargo.add(f); castWant.push([f, 'captive' + (k + 1), 1]); return f; });
  // Mission 12: the mother sits by the mast with her feverish girl lying across the deck under a kantha
  const feverInBoat = (() => { const g = new THREE.Group(); g.visible = false; cargo.add(g); const m = woman('#3a5f8a', '#d9cdb4', true, 0.95); m.scale.y *= 0.62; m.position.set(-0.2, -0.42, -0.75); m.rotation.y = Math.PI - 0.55; g.add(m); castWant.push([m, 'mom', 1]);
    const c = figure('#b0463a', '#e0b25a', null, 0.6); c.rotation.set(-Math.PI / 2, 0, 0); c.position.set(0.2, -0.2, -0.62); g.add(c); castWant.push([c, 'kid']);
const k = makeKantha(THREE, 0.27, 0.23, 0.42); k.position.set(0.2, -0.31, -0.96); g.add(k);
    const cloth = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.025, 0.07), lam({ color: '#f1ede2' })); cloth.position.set(0.2, -0.065, -1.6); g.add(cloth); return { g, cloth }; })();
  const pilgInBoat = pilg.map(([cast, col], k) => { const f = figure(col[0], col[1], col[2], k ? 0.93 : 1.0); f.scale.y = 0.62; f.position.set([-0.1, 0.18, -0.2][k], -0.42, [0.75, -0.35, -1.25][k]); f.rotation.y = [0.35, Math.PI + 0.3, Math.PI - 0.3][k]; f.visible = false; cargo.add(f); castWant.push([f, cast, 1]); return f; });
  // ---------- Mission 7 (Dec 22, Shawon): The pirates' feast ----------
  // Monir's gang robbed a wedding boat and feast tonight round a bonfire deep in the north-east forest. Rafiq (the Moual's assistant,
  // the one with glasses) comes along: row in dark, land, sneak past the lookout while Rafiq throws a stone, take the bride's gold from
  // the box behind Monir's chair, run when the music stops, and outrun Monir's boat home.
  P.dland = snap(700, -740); const CAMP = [740.2, -751.9], EDGE = [704.2, -741.4]; // main.js SITES/CLEAR keep the forest off the landing and the clearing
  const sDland = site(P.dland, 3, [], (j) => lampPole(j.g, 0.78, -2.4, 2.4, false));
  const bride = (() => { const f = woman ? woman('#b0263a', '#e9c46a', true, 1) : figure('#b0263a', '#e9c46a', null, 1); f.position.set(0.42, 0, 0.85); sBaw.g.add(f); castWant.push([f, 'bride']); f.visible = false; return f; })();
  const rafiqInBoat = (() => { const f = figure('#d9772f', '#6e4a2e', '#1a1a1a', 1.0); f.scale.y = 0.62; f.position.set(0, -0.42, -1.25); f.rotation.y = Math.PI; f.visible = false; cargo.add(f); castWant.push([f, 'crew1', 1]); return f; })();
  const fireLight = new THREE.PointLight('#ff8a3a', 0, 34, 1.2); scene.add(fireLight); // made once (intensity 0 away from the feast) so no shader rebuild when it lights
  const FE = { built: false };
  const gY = (x, z) => Math.max(window.deckY ? window.deckY(x, z) ?? -9 : -9, window.majhiDebug && window.majhiDebug.groundY ? window.majhiDebug.groundY(x, z) : C.groundAt ? C.groundAt(x, z) : 0); // the drawn ground (what the walking majhi stands on)
  // a dhol: a barrel of dark wood with rope laced from skin to skin, two pale skins and a red cloth strap
  let dholT = null; const mkDhol = k => { if (!dholT) { const c = document.createElement('canvas'); c.width = 512; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#6b3418'; g.fillRect(0, 0, 512, 128); for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(${i % 2 ? '30,12,4' : '150,84,44'},.18)`; g.fillRect((i * 97) % 512, 0, 2 + i % 4, 128); } g.strokeStyle = '#e2d3a8'; g.lineWidth = 4; g.beginPath(); for (let i = 0; i <= 24; i++) g.lineTo(i * 512 / 24, i % 2 ? 10 : 118); g.stroke(); g.fillStyle = '#c9b27a'; g.fillRect(0, 0, 512, 9); g.fillRect(0, 119, 512, 9); dholT = new THREE.CanvasTexture(c); dholT.colorSpace = THREE.SRGBColorSpace; }
    const o = new THREE.Group(), pts = [[0.165, -0.3], [0.2, -0.2], [0.222, 0], [0.2, 0.2], [0.165, 0.3]].map(([x, y]) => new THREE.Vector2(x, y)), b = new THREE.Mesh(new THREE.LatheGeometry(pts, 28), lam({ map: dholT })), sk = lam({ color: '#e6dcc4' }); b.castShadow = true; o.add(b);
    for (const y of [-0.3, 0.3]) { const d = new THREE.Mesh(new THREE.CircleGeometry(0.163, 28), sk); d.rotation.x = y > 0 ? -Math.PI / 2 : Math.PI / 2; d.position.y = y; o.add(d); const e = new THREE.Mesh(new THREE.CircleGeometry(0.06, 18), lam({ color: '#2a1a12' })); e.rotation.x = d.rotation.x; e.position.y = y * 1.004; o.add(e); const t = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.014, 6, 28), sk); t.rotation.x = Math.PI / 2; t.position.y = y; o.add(t); }
    o.scale.setScalar(k); o.userData.keep = true; return o; };
  function buildFeast() { if (FE.built || !window.majhiDebug) return; FE.built = true;
    const [sx, sz] = L(...EDGE), [cx, cz] = L(...CAMP); let ux = cx - sx, uz = cz - sz; const ul = Math.hypot(ux, uz); ux /= ul; uz /= ul; const px = -uz, pz = ux;
    const at = (f, s) => [cx + ux * f + px * s, cz + uz * f + pz * s]; // camp space: f along the path (+ = beyond the fire), s to the side
    const path0 = (k, s = 0) => [sx + (cx - sx) * k + px * s, sz + (cz - sz) * k + pz * s]; // from the landing to the fire
    const path = (k, s = 0) => { const dx = cx - FE.sx, dz = cz - FE.sz, l = Math.hypot(dx, dz) || 1; return [FE.sx + dx * k - dz / l * s, FE.sz + dz * k + dx / l * s]; }; // from where the majhi really stepped ashore (arrive() moves its start)
    Object.assign(FE, { sx, sz, sx0: sx, sz0: sz, cx, cz, ux, uz, px, pz, at, path, path0, len: ul });
    const g = new THREE.Group(); scene.add(g); FE.g = g;
    const put = (o, x, z, y = 0) => { o.position.set(x, gY(x, z) + y, z); g.add(o); return o; };
    const faceTo = (o, x, z) => { o.rotation.y = Math.atan2(x - o.position.x, z - o.position.z); };
    // the bonfire: crossed logs, a ring of stones, a big live fire, embers' glow on the ground
    const fire = new THREE.Group(); put(fire, cx, cz); const logM = lam({ color: '#3a2a1c' }), stoneM = lam({ color: '#6a655c' });
    for (let k = 0; k < 6; k++) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 1.5, 6), logM); l.rotation.set(Math.PI / 2 - 0.5, k / 6 * Math.PI * 2, 0, 'YXZ'); l.position.y = 0.3; fire.add(l); }
    for (let k = 0; k < 12; k++) { const s = new THREE.Mesh(new THREE.DodecahedronGeometry(0.16, 0), stoneM); const a = k / 12 * 6.283; s.position.set(Math.cos(a) * 0.95, 0.06, Math.sin(a) * 0.95); fire.add(s); }
    const F1 = makeFire(THREE, 2.6); F1.position.y = 0.15; fire.add(F1); const F2 = makeFire(THREE, 1.8); F2.position.set(0.3, 0.1, -0.2); fire.add(F2); const F3 = makeFire(THREE, 1.6); F3.position.set(-0.3, 0.1, 0.25); fire.add(F3);
    glow(fire, 0, 1.2, 0, 5.2, 0.42, false, '#ff9440'); glow(fire, 0, 0.3, 0, 3.6, 0.7, false, '#ffb060');
    fireLight.position.set(cx, gY(cx, cz) + 1.8, cz); FE.fire = fire;
    // the dancers round the fire (Monir's men), each on its own Meshy dance, and a dhol player
    const clips = ['funnydancing_01', 'joyful_dance_with_hand_sway', 'funnydancing_02', 'funnydancing_03'];
    FE.dancers = [0.9, 2.2, 4.0, 5.3].map((a, k) => { const f = figure('#202020', '#4a3a2a', '#6a2a2a', 1); put(f, cx + Math.cos(a) * ux * 4.2 + Math.sin(a) * px * 4.2, cz + Math.cos(a) * uz * 4.2 + Math.sin(a) * pz * 4.2); faceTo(f, cx, cz); f.rotation.y += (k % 2 ? 0.5 : -0.5); castWant.push([f, ['gshawl', 'gjeans', 'gbrown', 'tank'][k], 0, k === 3 ? 2.6 : 0]); return { f, clip: clips[k], on: 0, home: [f.position.x, f.position.z], ry: f.rotation.y }; });
    { const [dx, dz] = at(1.5, 5.6); const f = figure('#202020', '#4a3a2a', '#6a2a2a', 1); put(f, dx, dz); faceTo(f, cx, cz); castWant.push([f, 'gbeard']);
      const dhol = mkDhol(1); dhol.rotation.z = Math.PI / 2; dhol.position.set(0, 0.95, 0.32); f.add(dhol); FE.drummer = { f, dhol, job: window._holds.drum(dhol, { half: 0.3, long: 'y' }) }; }
    // Shawon Dec 22: "Need more people there": an outer ring of Monir's men dancing, two drinking by the mat, a second drummer (fewer on phones)
    { const COARSE = typeof matchMedia === 'function' && matchMedia('(pointer:coarse)').matches, cl = ['funnydancing_02', 'funnydancing_03', 'joyful_dance_with_hand_sway', 'funnydancing_01'];
      const ring = COARSE ? [1.45, 4.75] : [0.1, 1.5, 2.75, 3.7, 5.6]; FE.crowd = [];
      // Shawon Dec 23: "The repetitive body and faces are there": every man at the camp is somebody else, [model, clothes turned round the colour wheel]
      const MEN = [['ggrey', 0], ['batik', -2.2], ['wood2', -1.9], ['harvest', 0], ['merchant', 2.2]]; // Jan 2 (the new cast): nobody here is a villager or rower in another mission; gvest sits and drinks, his sleeve tore when he danced
      ring.forEach((a, k) => { const r = 6.2 + (k % 3) * 0.6, f = figure('#202020', '#4a3a2a', k % 2 ? '#6a2a2a' : '#2a2a6a', 0.96 + (k % 3) * 0.03); put(f, cx + Math.cos(a) * ux * r + Math.sin(a) * px * r, cz + Math.cos(a) * uz * r + Math.sin(a) * pz * r); faceTo(f, cx, cz); f.rotation.y += (k % 2 ? 0.7 : -0.6); castWant.push([f, MEN[k][0], 0, MEN[k][1]]); FE.crowd.push({ f, clip0: cl[k % 4], on: 0 }); });
      const botM = new THREE.MeshStandardMaterial({ color: '#2f5a2a', roughness: 0.2 });
      for (const [fa, sa, who, turn] of COARSE ? [[-2.2, -5.4, 'gvest', 0]] : [[-2.2, -5.4, 'gvest', 0], [-0.7, -5.7, 'turban', 0]]) { const [x, z] = at(fa, sa), f = figure('#2b2b2b', '#5a3a2a', null, 1); put(f, x, z); faceTo(f, cx, cz); castWant.push([f, who, 0, turn]);
        const b = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.24, 8), botM); b.position.set(0.28, 1.0, 0.12); f.add(b); FE.crowd.push({ f, clip0: 'talk', on: 0, keep: 1, job: window._holds.drink(b, { ph: fa * 3 }) }); }
      if (!COARSE) { const [x, z] = at(2.8, 5.2), f = figure('#202020', '#4a3a2a', '#6a2a2a', 1); put(f, x, z); faceTo(f, cx, cz); castWant.push([f, 'crew3']);
        const dh = mkDhol(0.9); dh.rotation.z = Math.PI / 2; dh.position.set(0, 0.95, 0.32); f.add(dh); FE.crowd.push({ f, clip0: 'talk', on: 0, job: window._holds.drum(dh, { half: 0.27, long: 'y', ph: 0.9 }) }); } }
    // Dec 23 (Shawon): a woman dancing in the middle of the party, on a red rug on the near side of the fire, marigolds round it and a lantern on each side
    { const [nx, nz] = at(-2.9, 0.1), rug = new THREE.Group(); put(rug, nx, nz, 0.03); const RC2 = document.createElement('canvas'); RC2.width = RC2.height = 256; { const c = RC2.getContext('2d'); c.fillStyle = '#5a1420'; c.beginPath(); c.arc(128, 128, 127, 0, 7); c.fill(); for (const [r2, col, n, w] of [[118, '#d9a441', 40, 5], [92, '#e8dcc0', 28, 7], [62, '#d9772f', 20, 8], [32, '#d9a441', 12, 7]]) { c.strokeStyle = col; c.lineWidth = 2; c.beginPath(); c.arc(128, 128, r2 - 10, 0, 7); c.stroke(); c.fillStyle = col; for (let i = 0; i < n; i++) { const a = i / n * 6.283; c.beginPath(); c.arc(128 + Math.cos(a) * r2, 128 + Math.sin(a) * r2, w * 0.7, 0, 7); c.fill(); } } }
      const T = new THREE.CanvasTexture(RC2); T.colorSpace = THREE.SRGBColorSpace; const rg = new THREE.RingGeometry(0.001, 1.55, 44, 8).rotateX(-Math.PI / 2), rp = rg.attributes.position, y0 = rug.position.y; const drape = (x, z) => gY(nx + x, nz + z) - y0; for (let i = 0; i < rp.count; i++) rp.setY(i, drape(rp.getX(i), rp.getZ(i)) + 0.055); rg.computeVertexNormals(); const rm = new THREE.Mesh(rg, lam({ map: T, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -60 /* the ground is drawn in coarser pieces than it is measured and cut its edge */ })); rm.receiveShadow = true; rug.add(rm); // laid over the uneven ground
      const mg = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.05, 0), lam({ color: '#f0932b' }), 64), o = new THREE.Object3D(); for (let i = 0; i < 64; i++) { const a = i / 64 * 6.283; o.position.set(Math.cos(a) * 1.62, drape(Math.cos(a) * 1.62, Math.sin(a) * 1.62) + 0.05, Math.sin(a) * 1.62); o.rotation.set(i, i * 2, 0); o.scale.setScalar(0.8 + (i * 7 % 5) * 0.12); o.updateMatrix(); mg.setMatrixAt(i, o.matrix); } rug.add(mg);
      for (const sd of [-1.95, 1.95]) { const [lx, lz] = at(-3.4, 0.1 + sd), lg = new THREE.Group(); put(lg, lx, lz); const can = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.24, 10), lam({ color: '#caa15a', emissive: '#ff9a3c', emissiveIntensity: 0.9 })); can.position.y = 0.13; lg.add(can); glow(lg, 0, 0.18, 0, 1.6, 0.75, false, '#ffb45e'); }
      const f = woman ? woman('#a81e2e', '#c98a2e', false, 1) : figure('#a81e2e', '#7a1424', null, 1); put(f, nx, nz, 0.03); faceTo(f, FE.sx, FE.sz); castWant.push([f, 'dancer']); FE.nach = { f, clip0: 'all_night_dance', on: 0, ry: f.rotation.y }; FE.crowd.push(FE.nach);
      // taka notes the men throw over her, only while the film runs
      const nt = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.13, 0.06), new THREE.MeshLambertMaterial({ color: '#b9c9a0', side: THREE.DoubleSide }), 40); nt.visible = false; nt.frustumCulled = false; put(nt, nx, nz); FE.notes = { m: nt, t: 0 }; }
    // Monir on his chair beyond the fire and to one side (straight behind it the flames hid him, Shawon Dec 22), a lamp beside him, clapping, with the box of loot behind him
    { const [mx2, mz2] = at(5.6, 3.4); const ch = new THREE.Group(); put(ch, mx2, mz2); const wM = lam({ color: '#5a3a22' });
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.08, 0.6), wM); seat.position.y = 0.5; ch.add(seat); const back = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.8, 0.06), wM); back.position.set(0, 0.9, 0.3); ch.add(back);
      for (const [lx, lz] of [[-0.3, -0.25], [0.3, -0.25], [-0.3, 0.25], [0.3, 0.25]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.5, 5), wM); l.position.set(lx, 0.25, lz); ch.add(l); }
      faceTo(ch, cx, cz); ch.rotation.y += Math.PI; // the back away from the fire
      const f = figure('#1a1a1a', '#3a1a1a', '#8a1a1a', 1); put(f, mx2, mz2, 0); faceTo(f, cx, cz); castWant.push([f, 'monir']); FE.monir = { f, chair: ch, on: 0 }; { const [lx, lz] = at(5.2, 4.9), pg = new THREE.Group(); put(pg, lx, lz); lampPole(pg, 0, 0, 2.2, false); } }
    { const [bx, bz] = at(8.1, 5.0); const box = new THREE.Group(); put(box, bx, bz); faceTo(box, cx, cz); const tin = new THREE.MeshStandardMaterial({ color: '#3d4a3a', metalness: 0.4, roughness: 0.6 });
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.4, 0.45), tin); b.position.y = 0.2; box.add(b); const lid = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.05, 0.47), tin); lid.position.set(0, 0.48, 0.2); lid.rotation.x = -1.1; box.add(lid);
      const gold = new THREE.MeshStandardMaterial({ color: '#e8b84a', metalness: 1, roughness: 0.25, emissive: '#5a3a08', emissiveIntensity: 0.6 }); const loot = new THREE.Group(); box.add(loot);
      for (let k = 0; k < 3; k++) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.012, 6, 20), gold); t.rotation.x = Math.PI / 2 - 0.3; t.position.set(-0.18 + k * 0.17, 0.41, (k % 2) * 0.06); loot.add(t); }
      const neck = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.018, 6, 28, Math.PI * 1.4), gold); neck.rotation.x = Math.PI / 2; neck.position.set(0, 0.42, -0.05); loot.add(neck);
      const gl = glow(box, 0, 0.55, 0, 1.4, 0.7, false, '#ffd36a'); FE.box = { g: box, loot, gl, x: bx, z: bz }; }
    // Shawon Dec 22: a chital roasting on a spit over its own small fire, and beside it the frame where the pirates hang whoever they catch
    { const [rx, rz] = at(2.2, -8.4); const sp = new THREE.Group(); put(sp, rx, rz); faceTo(sp, cx, cz); sp.rotation.y += Math.PI / 2; const stM = lam({ color: '#3a2a1c' });
      for (const sx2 of [-0.95, 0.95]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 1.25, 5), stM); p.position.set(sx2, 0.6, 0); sp.add(p);
        for (const t of [-1, 1]) { const y1 = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.32, 5), stM); y1.position.set(sx2 + t * 0.07, 1.3, 0); y1.rotation.z = -t * 0.5; sp.add(y1); } }
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 2.5, 6), lam({ color: '#6a5a44' })); rod.rotation.z = Math.PI / 2; rod.position.y = 1.2; sp.add(rod);
      const Fr = makeFire(THREE, 1.1); Fr.position.y = 0.08; sp.add(Fr); glow(sp, 0, 0.7, 0, 2.6, 0.8, false, '#ff9440');
      for (let k = 0; k < 7; k++) { const s2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.12, 0), stoneM); const a2 = k / 7 * 6.283; s2.position.set(Math.cos(a2) * 0.55, 0.05, Math.sin(a2) * 0.55); sp.add(s2); }
      const roast = new THREE.Group(); roast.position.y = 1.2; sp.add(roast); FE.roast = roast; FE.spit = sp;
      const D = window.makeChital && window.makeChital(false); if (D) { D.g.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); if (o.material.color) o.material.color.lerp(new THREE.Color('#4a2410'), 0.6); if (o.material.uniforms) o.material = lam({ color: '#5a2c12' }); } });
        D.legs.forEach((L, k) => { L.rotation.x = k < 2 ? -1.25 : 1.25; }); D.neck.rotation.x = 0.9; D.g.position.set(0, -0.78 * D.g.scale.y, 0); const hold = new THREE.Group(); hold.rotation.y = Math.PI / 2; hold.add(D.g); roast.add(hold); }
      // the hanging frame: two posts and a crossbar, ropes down to the wrists; filled only when you are caught
      const [hx, hz] = at(4.6, -9.4); const hf = new THREE.Group(); put(hf, hx, hz); faceTo(hf, cx, cz); // local +z faces the fire, the bar runs across
      for (const sx2 of [-1.3, 1.3]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 2.9, 6), stM); p.position.set(sx2, 1.45, 0); hf.add(p); }
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.9, 6), stM); bar.rotation.z = Math.PI / 2; bar.position.y = 2.8; hf.add(bar);
      const ropeM = lam({ color: '#c9b27a' }); FE.hang = { g: hf, slots: [-0.6, 0.6], ropeM, men: [] }; }
    // lanterns on poles, a mat with bottles and plates, the lookout's torch
    for (const [f, s] of [[-3, -7.5], [3, 7.2], [10.5, -4]]) { const [x, z] = at(f, s); const pg = new THREE.Group(); put(pg, x, z); lampPole(pg, 0, 0, 2.6, false); }
    { const [x, z] = at(-1.5, -6.2); const mat = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.6), lam({ color: '#7a5a3a', side: THREE.DoubleSide })); mat.rotation.x = -Math.PI / 2; put(mat, x, z, 0.03);
      for (let k = 0; k < 5; k++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.28, 8), new THREE.MeshStandardMaterial({ color: k % 2 ? '#2f5a2a' : '#5a3a1a', roughness: 0.2 })); put(b, x - 0.8 + k * 0.4, z + (k % 2) * 0.3, 0.17); } }
    { const [lx, lz] = path(0.5, 0); const f = figure('#2b2b2b', '#5a4a3a', null, 1); put(f, lx, lz); castWant.push([f, 'pcrew']); const M = makeMashal(THREE, { h: 1.3 }); M.g.position.set(0.32, 0.55, 0.15); M.g.rotation.z = -0.15; f.add(M.g); glow(M.g, 0, 1.4, 0, 2.6, 0.8);
      FE.look = { f, keep: 1, job: { o: M.g, pose: 'torch', grips: { Right: { p: [0, 0.42, 0], a: [0, 1, 0], r: 0.03 } } }, x: lx, z: lz, yaw: 0, mode: 'patrol', t: 0, leg: 1, clip: '' }; }
    // Rafiq on land (the crew1 model, glasses and all)
    { const [rx, rz] = path(0.02, 0); const f = figure('#d9772f', '#6e4a2e', '#1a1a1a', 1); put(f, rx, rz); castWant.push([f, 'crew1']); f.visible = false; FE.rafiq = { f, x: rx, z: rz, mode: 'wait', clip: '' }; }
    // the camp does not see him until the music stops; then every man turns to him, shouts and points (life.js)
    { FE.g.userData.blind = true; const at2 = new THREE.Vector3(), on = () => S.q && S.q.id === 'feast' && S.q.cut, who = { mute: true, alone: true, focus: () => { if (!on()) return null; const fp = onFoot(); return fp ? at2.set(fp.x, fp.y + 1.4, fp.z) : at2.set(boat.position.x, 1, boat.position.z); }, act: () => on() ? ['point', 'fist', 'shock'][Math.floor(Math.random() * 3)] : null }; for (const d of [...FE.dancers, ...FE.crowd, FE.monir, FE.drummer, FE.look]) d.f.userData.life = who; }
    g.traverse(o => o.userData.noGround = true); FE.g.visible = false; }
  const clipOf = (o, k, fade = 0.35) => { const R = o.f.userData.real; if (!R) return; if (o.clip !== k) { o.clip = k; R.play(k, fade); } };
  const walkTo = (o, tx, tz, spd, dt) => { const dx = tx - o.x, dz = tz - o.z, d = Math.hypot(dx, dz); if (d < 0.05) return d; const s = Math.min(d, spd * dt); const nx = o.x + dx / d * s, nz = o.z + dz / d * s; if (bankD(nx, nz) > 0.1) { o.x = nx; o.z = nz; }
    o.f.position.set(o.x, gY(o.x, o.z), o.z); const want = Math.atan2(dx, dz); let da = want - o.f.rotation.y; da = Math.atan2(Math.sin(da), Math.cos(da)); o.f.rotation.y += da * Math.min(1, dt * 6); o.yaw = o.f.rotation.y; return d; };
  // the same at a run, wading up to the waist and going round what is deeper (Mission 7's chase)
  const chaseTo = (o, tx, tz, spd, dt, tide) => { const a0 = Math.atan2(tx - o.x, tz - o.z), b0 = bankD(o.x, o.z), s = spd * dt; if (s > 0) for (const off of [0, 0.5, -0.5, 1, -1, 1.5, -1.5]) { const a = a0 + off * (o.side || 1), nx = o.x + Math.sin(a) * s, nz = o.z + Math.cos(a) * s, b = bankD(nx, nz); if (b > 0.1 || b > b0 || tide - gY(nx, nz) < 0.85) { o.x = nx; o.z = nz; if (off) o.side = Math.sign(off) * (o.side || 1); break; } }
    o.f.position.set(o.x, gY(o.x, o.z), o.z); let da = Math.atan2(tx - o.x, tz - o.z) - o.f.rotation.y; da = Math.atan2(Math.sin(da), Math.cos(da)); o.f.rotation.y += da * Math.min(1, dt * 6); o.yaw = o.f.rotation.y; return Math.hypot(tx - o.x, tz - o.z); };
  // Mission 2: the bawalis at work on the bank
  const WW = makeWoodWork({ THREE, scene, figure, castWant, j: sKhal.j, len: sKhal.len, gY, clipOf, sfx, bankD });
  // Mission 3: the net and the guards at work (built when the patrol begins)
  const mkDeer = () => { const g = new THREE.Group(); let R = null; return { g, pose(m, dt, k) { if (!R && window.chital) { R = window.chital(); if (R) g.add(R.g); } if (R) R.pose(m, dt, k); } }; };
  // Mission 3 (Dec 30): the boat comes to lie along the bank by the net, where the guards can step over the side into shallow water; it used to be held up to 13 m out, over deep water
  const LOWT = -0.35; let trapTide = 0; const berth = B => { const HP = [[3.4, 0, -0.2], [-3.4, 0, -0.2], [1.8, 0.5, -0.15], [1.8, -0.5, -0.15], [-1.8, 0.5, -0.15], [-1.8, -0.5, -0.15], [0, 0, -0.9]], u0 = Math.max(-2.5, Math.min(2.5, PW.uOf(B.x, B.z)));
    for (let d = 2.5; d < 12; d += 0.1) { const [x, z] = PW.at(u0, -d), [nx, nz] = bankN(x, z); let psi = Math.atan2(nz, -nx); if (Math.cos(psi - B.psi) < 0) psi += Math.PI; const s = Math.sin(psi), c = Math.cos(psi); if (HP.every(([a, b, lim]) => bankD(x - s * a + c * b, z - c * a - s * b) < lim - 0.05)) return [x + OX, z + OZ, psi]; } return [B.x + OX, B.z + OZ, B.psi]; };
  const patrol = () => { if (!PW) { PW = makePatrol({ THREE, scene, figure, castWant, gY: (x, z) => { const D = window.majhiDebug; return D && D.fineH ? D.fineH(x, z) : gY(x, z); } /* the fine ground, as it is drawn near by */, tide: () => trapTide, clipOf, sfx, bankN, bankD, spot: trapW, makeDeer: mkDeer }); netRoll.add(PW.makeRoll()); } return PW; };
  const herdOn = () => { if (!herd) { const g = new THREE.Group(); scene.add(g); const [nx, nz] = bankN(...herdW), D = [0, 1, 2, 3].map(i => { const u = (i - 1.5) * 2.1, d = [0, 1.6, 0.4, 2.6][i], x = herdW[0] - nz * u + nx * d, z = herdW[1] + nx * u + nz * d, R = mkDeer(); g.add(R.g); return Object.assign(R, { x, z, x0: x, z0: z, yaw: i * 1.7, spd: 0, t: 0 }); }); herd = { g, D, n: [nx, nz], st: 'graze', t: 0 }; } return herd; };
  const herdReset = () => { const H = herdOn(); H.st = 'graze'; H.t = 0; H.g.visible = true; for (const D of H.D) { D.x = D.x0; D.z = D.z0; D.spd = 0; } };
  const herdTick = dt => { const H = herd; if (!H || !H.g.visible) return; H.t += dt; H.D.forEach((D, i) => { const late = i * 0.22; if (H.st === 'run' && H.t > late) { const want = Math.atan2(H.n[0] + (i - 1.5) * 0.12 * H.n[1], H.n[1] - (i - 1.5) * 0.12 * H.n[0]); let da = want - D.yaw; da = Math.atan2(Math.sin(da), Math.cos(da)); D.yaw += da * Math.min(1, dt * 5); D.spd += (8.4 - D.spd) * Math.min(1, dt * 2.2); D.x += Math.sin(D.yaw) * D.spd * dt; D.z += Math.cos(D.yaw) * D.spd * dt; D.pose('run', dt, 1); D.g.position.set(D.x, gY(D.x, D.z) + Math.abs(Math.sin(H.t * 7.2 + i)) * 0.3, D.z); }
      else { D.pose(H.st === 'graze' && (i !== 1 || Math.sin(H.t * 0.7) < 0) ? 'graze' : 'look', dt, 1); D.g.position.set(D.x, gY(D.x, D.z), D.z); } D.g.rotation.y = D.yaw; }); if (H.st === 'run' && H.t > 6) H.g.visible = false; };
  for (let k = 0; k < 6; k++) { const b = WW.makeBundle(80 + k * 6); b.rotation.y = Math.PI / 2; b.scale.setScalar(0.92); b.position.set((k % 2 - 0.5) * 0.36, -0.28 + Math.floor(k / 2) * 0.24, -3.35); wood.add(b); }
  let ebb = 0, side = 0, gaugeEl = null;
  // Mission 2: the water left in the khal, one more painted bar with the speed meter (Shawon: "the khal ran dry, it was not visible. No clue or timer for the player")
  const gauge = (v, txt) => { if (!gaugeEl) { const o = document.getElementById('hud'); if (!o || v < 0) return; gaugeEl = document.createElement('div'); gaugeEl.className = 'bilge'; gaugeEl.innerHTML = '<div class="row"><svg viewBox="0 0 20 16"><path d="M1 5 Q3.5 2.5 6 5 T11 5 T16 5 T19 4 M1 9.5 Q3.5 7 6 9.5 T11 9.5 T16 9.5 M10 11 V15 M7.5 13 L10 15.5 L12.5 13"/></svg><div class="bar bl"><i class="t"></i><i class="f"></i><i class="mk"></i></div></div><div class="lab"><span></span></div>'; o.appendChild(gaugeEl); }
    gaugeEl.hidden = v < 0; document.body.classList.toggle('bilgeOn', v >= 0); if (v < 0) return; const p = (Math.min(1, v) * 100).toFixed(1) + '%'; gaugeEl.querySelector('.f').style.width = p; gaugeEl.querySelector('.mk').style.left = p; gaugeEl.classList.toggle('hi', v < 0.3); const l = gaugeEl.querySelector('.lab span'); if (l.textContent !== txt) l.textContent = txt; };
  function feastShow(v) { if (!FE.built) return; FE.g.visible = v; if (!v) fireLight.intensity = 0; }
  const onFoot = () => document.body.classList.contains('onfoot') && window._foot;
  const seated = () => [rafiqInBoat, guardInBoat, guard2InBoat, kashemInBoat, jamalInBoat, ...bawaliInBoat, ...pilgInBoat, ...capsInBoat];
  const showCargo = () => { const q = S.q || {}, sw = seated().map(f => f.visible); if (!(q.id === 'guard' && q.step === 4)) torchG.visible = false; if (q.id !== 'shrine') diyas.forEach(D => D.g.visible = false); feverInBoat.g.visible = q.id === 'fever' && q.step === 1; cargo.visible = S.stage === 'quest'; rafiqInBoat.visible = q.id === 'feast' && ((q.step === 1 && !(FE.rafiq && FE.rafiq.f.visible)) || q.step === 4 || (q.step === 5 && !sBaw.fs[1].visible) || (q.step === 2 && FE.rafiq && FE.rafiq.mode === 'wait' && !FE.rafiq.f.visible) || (q.step === 3 && FE.rafiq && FE.rafiq.mode === 'boat')); bawaliInBoat.forEach(f => f.visible = q.id === 'wood' && (q.step === 1 || q.step === 3 || q.step === 4 || (q.step === 2 && !!q.sat))); wood.visible = q.id === 'wood' && q.step >= 2; if (wood.visible) wood.children.forEach((b, i) => b.visible = i < (q.ld || 0)); if (!(q.id === 'wood' && (q.step === 1 || q.step === 2))) WW.hide(); { const G3 = q.id === 'guard' && q.step >= 1 && q.step <= 5 && !q.home, out = G3 && q.step === 3 && PW && PW.group.visible ? PW.men.map(m => m.st !== 'boat') : [false, false]; guardInBoat.visible = G3 && !out[0]; guard2InBoat.visible = G3 && !out[1]; guardInBoat.position.z = q.id === 'guard' ? -0.85 : -1.2; netRoll.visible = G3 && (!!q.cut || !!(PW && PW.state.laid && q.step === 3)); if (!(G3 && q.step <= 4) && PW) PW.show(false); if (!(G3 && q.step <= 2) && herd) herd.g.visible = false; } baskets.visible = (q.id === 'block' && q.step >= 1) || (q.id === 'crab' && q.n > 0); kashemInBoat.visible = q.id === 'lost' && q.step === 4; jamalInBoat.visible = q.id === 'ransom' && (q.step === 2 || q.step === 3); pilgInBoat.forEach(f => f.visible = q.id === 'shrine' && (q.step === 1 || q.step === 2)); capsInBoat.forEach(f => f.visible = q.id === 'ghost' && (q.step === 4 || q.step === 5)); 
    seated().forEach((f, i) => { if (f.userData.held) f.visible = sw[i]; else if (f.userData.left) f.visible = false; }); // someone being shown getting in or out, or who has already got out, is not switched on again
    // the net and the water pot make room when someone sits facing the majhi
    { const on = (q.id === 'tigervil' && q.step === 6) || (q.id === 'pugs' && q.step >= 1 && q.step <= 6) || [bawaliInBoat[0], pilgInBoat[0], kashemInBoat, jamalInBoat, capsInBoat[0], guard2InBoat].some(f => f.visible), n = boat.getObjectByName('netCoil'), k = boat.getObjectByName('kolshi'); if (n) { n.position.z = on ? -1.55 : 0.65; n.position.y = on ? -0.04 : -0.18; } if (k) k.position.set(on ? 0.36 : -0.3, -0.24, on ? -0.62 : 1.15); } };

  // ---------- boats that move: the poachers' dinghy (Mission 3) and Monir's blockade (Mission 4) ----------
  const hullM = lam({ color: '#1c1713' });
  const PB = 0.82; // Monir's river boats are a size smaller than the big one of Mission 1
  const mkBoat = (crew, pirate) => { const g = new THREE.Group(); const h = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.5, 6), hullM); h.position.y = 0.05; g.add(h); const bow = new THREE.Mesh(new THREE.ConeGeometry(0.65, 1.4, 4), hullM); bow.rotation.x = -Math.PI / 2; bow.position.set(0, 0.1, -3.6); bow.scale.set(1, 1, 0.4); g.add(bow);
    const fs = crew.map(([cast, col], k) => { const f = figure(col[0], col[1], col[2], 1); f.position.set(0, 0.25, -1.4 + k * 1.6); f.rotation.y = Math.PI; g.add(f); if (cast) castWant.push([f, cast]); return f; });
    const wave = {}; let beam = null; if (pirate) { fs.forEach((f, k) => f.position.set(k ? -0.3 : 0, 0.34 * PB - 0.14, k ? 0.1 : -1.95));
      const M = makeMashal(THREE, { h: 1.5 }), tx = -0.65 * PB, tz = -3.3 * PB; M.g.position.set(tx + 0.03, 0.1, tz); g.add(M.g); glow(g, tx + 0.03, 1.72, tz, 2.6, 0.9); // stands along the boat's own torch pole
      beam = new THREE.Mesh(new THREE.ConeGeometry(3.6, 36, 40, 6, true).translate(0, -18, 0), softBeam(new THREE.MeshBasicMaterial({ color: '#fff1c8', transparent: true, opacity: 0.17, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }))); beam.rotation.x = Math.PI / 2; beam.position.set(0.4 * PB, 1.4, -3.5 * PB); g.add(beam); // the tip sits in the lamp on its post, so the beam swings from there
      if (window.pirateBoat) { const lh = window.pirateBoat.lamp(); lh.position.copy(beam.position); g.add(lh); beam.userData.lamp = lh; }
      glow(g, 0.4 * PB, 1.4, -3.5 * PB - 0.08, 1.4, 1); }
    g.userData.foe = !!pirate; g.visible = false; scene.add(g); hulls.push({ g, box: [h, bow], tint: pirate ? '#b8a392' : '#d8c4b0', k: [1.05, 1, 1.22], y: -0.15, foe: pirate, wave }); return { g, fs, beam, wave, x: 0, z: 0, psi: 0, spd: 0, ph: 0 }; };
  const poach = mkBoat([['gbrown', ['#2b2b2b', '#5a4a3a', null]], ['ggrey', ['#3a2a20', '#6a6a6a', '#202020']]], false);
  const dak = [mkBoat([['monir', ['#1a1a1a', '#3a1a1a', '#8a1a1a']], ['crew3', ['#202020', '#4a3a2a', '#6a2a2a']]], true), mkBoat([['gshawl', ['#202020', '#4a3a2a', '#6a2a2a']]], true)];
  const place = (Bt, mx, mz, psi) => { Bt.x = mx; Bt.z = mz; Bt.psi = psi; const [x, z] = L(mx, mz); Bt.g.position.set(x, 0.15, z); Bt.g.rotation.y = psi; };
  const moveTo = (Bt, tx, tz, spd, dt) => { // straight at a point, sliding round the banks
    const a0 = Math.atan2(-(tx - Bt.x), -(tz - Bt.z)); for (const off of [0, 0.5, -0.5, 1.0, -1.0, 1.6, -1.6]) { const a = a0 + off, nx = Bt.x - Math.sin(a) * spd * dt, nz = Bt.z - Math.cos(a) * spd * dt; if (wetAt(nx, nz)) { let da = a - Bt.psi; da = Math.atan2(Math.sin(da), Math.cos(da)); Bt.psi += da * Math.min(1, dt * 3); place(Bt, nx, nz, Bt.psi); return true; } } return false; };

  // Monir's boats start a chase from the water, never from the bank: open water r0 to r1 m from (cx, cz), away from the player at (mx, mz)
  const wakeDak = (cx, cz, r0, r1, mx, mz, keep) => { const c = []; for (let d = r0; d <= r1; d += 4) for (let a = 0; a < 24; a++) { const x = cx + Math.cos(a / 24 * 6.283) * d, z = cz + Math.sin(a / 24 * 6.283) * d; if (wetAt(x, z) && Math.hypot(x - mx, z - mz) > keep) c.push([x, z, d]); }
    c.sort((a, b) => a[2] - b[2]); const p0 = c[0] || snap(cx, cz), p1 = c.find(q => Math.hypot(q[0] - p0[0], q[1] - p0[1]) > 8) || p0;
    [p0, p1].forEach((p, i) => { const d = dak[i]; place(d, p[0], p[1], Math.atan2(-(mx - p[0]), -(mz - p[1]))); d.ph = i * 2; }); };
  const dakShow = () => dak.forEach(d => { d.g.visible = true; d.fs.forEach(f => f.visible = true); if (d.beam) d.beam.visible = true; });
  const dakLost = () => !dak[0].x && !dak[0].z; // the map reloaded in the middle of a chase: nobody has placed them yet

  // Dec 31: he rowed in bow first, and a khal is too narrow to turn in with pirates a boat's length away: while the screen is dark the men he freed push the boat round
  const homeward = (B, p) => { const mx = B.x + OX, mz = B.z + OZ, n = stepOn(field(p), mx, mz, 10); if (!n) return; B.psi = Math.atan2(-(n[0] - mx), -(n[1] - mz)); B.vx = B.vz = 0; B.r = 0; };
  const homeNear = (p, mx, mz) => (field(p)(mx, mz) ?? 1e9) < 260; // within call of the camp the pirates turn back

  // ---------- Mission 10 (Dec 22): The ghost boat ----------
  // A lit, empty boat drifts on foggy nights and whoever follows it vanishes. Follow it lantern-out, 25-90 m behind, to Monir's
  // hidden boat in a narrow khal where the missing jeles sit tied up; cut them loose and outrun the pirates home.
  const routeTo = (F, from, step = 5, max = 900) => { const pts = [from]; let [x, z] = from; for (let k = 0; k < max; k++) { const n = stepOn(F, x, z, step); if (!n) break; [x, z] = n; pts.push(n); if ((F(x, z) ?? 0) < 6) break; } return pts; };
  { const FF = field(P.fish), avoid = [P.thaan, P.pilg, P.khal, P.bazar, P.kashem, P.bawali, P.camp, P.dland, P.cp1, P.cp2, P.mouth, P.hide]; let best = null, bs = -1;
    for (let gz = 6; gz < N - 6; gz += 4) for (let gx = 6; gx < N - 6; gx += 4) { const x = gx * cell - half + 1, z = gz * cell - half + 1; if (!wetAt(x, z) || MAP.hwAt(x, z) > 12) continue; const d = FF(x, z); if (d == null || d < 600 || d > 950) continue;
      const sep = Math.min(...avoid.map(o => Math.hypot(o[0] - x, o[1] - z))); if (sep > bs) { bs = sep; best = [x, z]; } }
    P.glair = best || snap(-200, 980); const FL = field(P.glair), tot = FL(...P.fish) ?? 700; let x = P.fish[0], z = P.fish[1];
    for (let k = 0; k < 900; k++) { const n = stepOn(FL, x, z, 5); if (!n) break; [x, z] = n; if ((FL(x, z) ?? 0) / tot < 0.72) break; } P.gstart = [x, z]; }
  const ghost = mkBoat([], false); { const lt = litLantern(ghost.g, 0.35, 0.3, -2.2, 1.4); ghost.lamp = lt; ghost.glow = glow(ghost.g, 0.35, 0.9, -2.2, 3.2, 0.85, false, '#ffcf7a'); }
  // the pirates' boat in the lair: tied to the roots, two jeles bound in it, a guard dozing in the stern, a mashal stuck in the mud
  const lair = (() => { const g = new THREE.Group(); const [x, z] = L(...P.glair); let px = x, pz = z; for (let i = 0; i < 60 && bankD(px, pz) < -1.2; i++) { const [nx, nz] = bankN(px, pz); px += nx * 0.5; pz += nz * 0.5; }
    const [nx, nz] = bankN(px, pz); g.position.set(px, 0.15, pz); g.rotation.y = Math.atan2(nx, nz) + Math.PI / 2; scene.add(g);
    const h = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.5, 6.2), hullM); h.position.y = 0.05; g.add(h); hulls.push({ g, box: [h], tint: '#b8a392', k: [1.1, 1, 1.25], y: -0.15 });
    const caps = [[-0.2, -1.4], [0.2, -0.2]].map(([cx2, cz2], k) => { const f = figure(k ? '#2e4a6e' : '#6b4a2e', '#d9cdb4', k ? '#e8e0cc' : null, 1); f.position.set(cx2, 0.25, cz2); f.scale.y = 0.66; g.add(f);
      const rope = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.025, 5, 16), lam({ color: '#c9b27a' })); rope.rotation.x = Math.PI / 2; rope.position.y = 1.05; f.add(rope); rope.userData.bound = true; castWant.push([f, 'captive' + (k + 1), 1]); return f; });
    const gd = figure('#202020', '#4a3a2a', '#6a2a2a', 1); gd.position.set(0, 0.25, 2.2); gd.rotation.y = Math.PI; gd.scale.y = 0.62; g.add(gd); gd.userData.life = { role: 'sleep' }; castWant.push([gd, 'crew3', 1]);
    const M = makeMashal(THREE, { h: 1.4 }); M.g.position.set(0.9, 0.1, 2.6); g.add(M.g); glow(g, 0.9, 1.6, 2.6, 2.6, 0.8);
    g.visible = false; g.updateMatrixWorld(true); return { g, fs: caps, gd, len: 2, j: { g } }; })();
  // ---------- Mission 11 (Dec 22): Pugmarks ----------
  // Poachers shot a tiger: its trail, prints and blood, and the tiger itself, which Mission 2 borrows. The hunt is in pugs11.js.
  { const FC = field(P.camp); let best = null, bd = 1e9;
    for (let gz = 6; gz < N - 6; gz += 3) for (let gx = 6; gx < N - 6; gx += 3) { const x = gx * cell - half + 1, z = gz * cell - half + 1; if (!wetAt(x, z)) continue; const d = FC(x, z); if (d == null || d < 240 || d > 520) continue;
      const [lx, lz] = L(x, z); let px = lx, pz = lz; for (let i = 0; i < 80 && bankD(px, pz) < 0.4; i++) { const [nx, nz] = bankN(px, pz); px += nx * 0.5; pz += nz * 0.5; } if (bankD(px, pz) < 0.4) continue;
      const [nx, nz] = bankN(px, pz); let ok = true; for (let r = 3; r <= 50; r += 3) if (bankD(px + nx * r, pz + nz * r) < 2.0) { ok = false; break; } if (!ok) continue;
      const sc = Math.abs(d - 380) + Math.min(...[P.thaan, P.khal, P.cp1, P.cp2, P.fish, P.kashem].map(o => Math.max(0, 300 - Math.hypot(o[0] - x, o[1] - z)))); if (sc < bd) { bd = sc; best = [x, z, px, pz, nx, nz]; } }
    const b = best || [P.camp[0] + 300, P.camp[1], ...L(P.camp[0] + 300, P.camp[1] + 20), 0, 1]; P.pbank = best ? [b[2] - b[4] * 3 + OX, b[3] - b[5] * 3 + OZ] : [b[0], b[1]]; /* 3 m off the bank, close enough to step ashore */ P.pshore = [b[2], b[3]]; P.pnorm = [b[4], b[5]]; }
  const WT = makeWounded(THREE, { ground: (x, z) => { const D = window.majhiDebug; return D && D.fineH ? Math.max(D.fineH(x, z), D.groundY(x, z)) : C.groundAt ? C.groundAt(x, z) : 0; } }); // the wounded tiger's pose and its blood
  const pug = (() => { const g = new THREE.Group(); scene.add(g); g.visible = false; const mk = new THREE.MeshBasicMaterial({ color: '#1c140c', transparent: true, opacity: 0.75, depthWrite: false });
    const padG = new THREE.CircleGeometry(0.075, 12), toeG = new THREE.CircleGeometry(0.03, 8);
    const print = (x, z, yaw, blood) => { const p = new THREE.Group(); const pad = new THREE.Mesh(padG, mk); pad.scale.set(1.1, 0.9, 1); pad.rotation.x = -Math.PI / 2; p.add(pad);
      for (let t = 0; t < 4; t++) { const a = -0.75 + t * 0.5, e = new THREE.Mesh(toeG, mk); e.rotation.x = -Math.PI / 2; e.position.set(Math.sin(a) * 0.12, 0, -Math.cos(a) * 0.12 - 0.02); p.add(e); }
      WT.lay(p, x, z, yaw, 0.02); if (!blood) { g.add(p); return p; }
      const o = new THREE.Group(); o.add(p, WT.blood('drip', x + Math.cos(yaw) * 0.12, z - Math.sin(yaw) * 0.12, 0.3 + Math.random() * 0.2, Math.random() * 6, Math.random() * 3 | 0)); g.add(o); return o; };
    return { g, print, marks: [], trail: [] }; })();
  function pugTrail() { if (pug.trail.length) return; const [sx, sz] = P.pshore, [nx, nz] = P.pnorm, px = -nz, pz = nx; // inland along the bank normal, wandering
    for (let k = 0; k < 9; k++) { const r = 5 + k * 5, w = Math.sin(k * Math.PI / 4) * 1.1 - 0.33 * k, /* one gentle bend, so that the tiger ahead is always in sight */ x = sx + nx * r + px * w, z = sz + nz * r + pz * w; pug.trail.push([x, z]); }
    pug.trail.forEach(([x, z], k) => { const [x2, z2] = pug.trail[Math.min(pug.trail.length - 1, k + 1)], yaw = Math.atan2(-(x2 - x), -(z2 - z)) + Math.PI;
      const grp = [-0.5, 0.5].map((o, i) => pug.print(x + Math.cos(yaw) * 0.18 * (i ? 1 : -1) + Math.sin(yaw) * o, z - Math.sin(yaw) * 0.18 * (i ? 1 : -1) + Math.cos(yaw) * o, yaw)); pug.marks.push(grp); });
    // the blood trail starts as single drops, grows heavier and ends in the pool where the tiger lies
    const [lx, lz] = pug.trail[8], P2 = [...pug.trail, pug.lair = [lx + nx * 8, lz + nz * 8]], drop = (k, kind, x, z, size, yaw, i) => { const m = WT.blood(kind, x, z, size, yaw, i); pug.g.add(m); pug.marks[k].push(m); };
    for (let k = 3; k < 9; k++) { const [ax, az] = P2[k], [bx, bz] = P2[k + 1], L = Math.hypot(bx - ax, bz - az), yw = Math.atan2(-(bz - az), bx - ax), n = Math.round(L / (1.7 - k * 0.12)); for (let i = 0; i < n; i++) { const f = (i + 0.3) / n, j = Math.sin(k * 7.1 + i * 3.7) * 0.14; if (k === 8 && f > 0.9) break; const sm = k > 4 && (i + k) % 3 === 0; drop(k, sm ? 'smear' : 'drip', ax + (bx - ax) * f - (bz - az) / L * (0.16 + j), az + (bz - az) * f + (bx - ax) / L * (0.16 + j), (sm ? 0.42 : 0.26) + k * 0.025, sm ? yw : i * 2.1 + k, i + k); } }
    { const a = Math.atan2(lx - pug.lair[0], lz - pug.lair[1]) + 0.75; drop(8, 'pool', pug.lair[0] - Math.sin(a) * 0.42 - Math.cos(a) * 0.12, pug.lair[1] - Math.cos(a) * 0.42 + Math.sin(a) * 0.12, 1.35, a, 0); } /* under the shot haunch */ }
  let pTiger = null; const pTig = () => { if (pTiger) return pTiger; const R = window.tigerClone && window.tigerClone(); if (!R) return null; R.mats.forEach(m => { m.opacity = 1; m.transparent = false; }); R.eyeM.opacity = 0.06; WT.dress(R); scene.add(R.g); R.g.visible = false; for (const k in R.A) R.A[k].setEffectiveWeight(0); pTiger = R; return R; };
  const pPose = (name, dt, ts = 1) => { const R = pTiger; if (!R) return; R.unlie(); R.uWound.value = S.q && S.q.id === 'pugs' ? 1 : 0; for (const k in R.A) R.A[k].setEffectiveWeight(k === name ? 1 : 0); if (R.A[name]) R.A[name].timeScale = ts; R.mix.update(dt); R.lie(0, 0, 1, name === 'cat_run'); };
  const guardBoat = () => guardInBoat;
  // Mission 11: the hunt for the wounded tiger with the two guards (pugs11.js)
  let P11 = null; const p11 = () => P11 || (P11 = makePugs11({ THREE, scene, boat, cargo, figure, castWant, gY, clipOf, walkTo, sfx, ui, runScene, scene2, faceShot, majhiShot, headOf, faceBoat, getMoor, bankD, OX, OZ, P, S, LN, SAY, dartLine: T13_SAY.vdart, go: st => go(st), sayNow: (l, d) => sayNow(l, d), gauge: gauge2, onFoot, pug, pugTrail, pTig, pPose, WT, sCamp, poach, place, moveTo, field, stepOn, wetAt }));
  // Mission 13: the tiger in the village (tiger13.js)
  P.vil = snap(...T13_AT.vil); P.post = snap(...T13_AT.post); P.rel = snap(...T13_AT.rel); P.dub = snap(...D14_AT.dub); P.nlan = snap(...C15_AT.land); P.race = snap(...R16_AT.start); P.oland = snap(...O20_AT.land); P.n17mouth = snap(...N17_AT.mouth); P.n17end = snap(...N17_AT.end); P.n17empty = snap(...N17_AT.empty);
  const gauge2 = (v, txt, hi, icon) => { gauge(v, txt); if (!gaugeEl || v < 0) return; gaugeEl.classList.toggle('hi', !!hi); const s = gaugeEl.querySelector('svg'); if (s.dataset.k !== icon) { s.dataset.k = icon; s.dataset.o = s.dataset.o || s.innerHTML; s.innerHTML = icon; } };
  let T13 = null; const t13 = () => T13 || (T13 = makeTiger13({ THREE, scene, boat, cargo, figure, castWant, gY, clipOf, walkTo, sfx, ui, runScene, faceShot, majhiShot, headOf, faceBoat, getMoor, bankN, bankD, OX, OZ, site, P, S, go: st => go(st), sayNow: (l, d) => sayNow(l, d), gauge: gauge2, onFoot, pug, fireLight, field, lampPole }));
  t13();
  const D14 = makeDanger14({ THREE, scene, boat, figure, castWant, gY, clipOf, walkTo, sfx, ui, runScene, faceShot, majhiShot, headOf, faceBoat, getMoor, bankN, bankD, OX, OZ, site, P, S, go: st => go(st), sayNow: (l, d) => sayNow(l, d), gauge: gauge2, onFoot, lampPole, setWeather, vdur: C.vdur });
  const R16 = makeRace16({ THREE, scene, boat, gY, sfx, ui, runScene, faceShot, majhiShot, headOf, faceBoat, getMoor, bankN, bankD, OX, OZ, site, P, S, go: st => go(st), sayNow: (l, d) => sayNow(l, d), onFoot, lampPole }); // Mission 16: the boat race
  const C15 = makeChar15({ THREE, scene, boat, cargo, figure, woman, castWant, gY, clipOf, walkTo, sfx, ui, runScene, faceShot, majhiShot, headOf, faceBoat, getMoor, bankN, bankD, OX, OZ, site, P, S, go: st => go(st), sayNow: (l, d) => sayNow(l, d), gauge: gauge2, onFoot, lampPole }); // Mission 15: the drowning char
  const O20 = makeOil20({ THREE, scene, boat, cargo, figure, woman, castWant, gY, clipOf, sfx, ui, runScene, faceShot, majhiShot, headOf, faceBoat, getMoor, bankN, bankD, OX, OZ, MAP, site, P, S, go: st => go(st), sayNow: (l, d) => sayNow(l, d), gauge: gauge2, onFoot, lampPole }); // Mission 20: the black river
  // Mission 17: the Nishi's call (nishi17.js), built the first time it is played
  let N17 = null; const n17 = () => N17 || (N17 = makeNishi17({ faceCam: C.faceCam, THREE, scene, boat, cargo, figure, woman, castWant, gY, clipOf, sfx, ui, runScene, faceShot, majhiShot, headOf, faceBoat, getMoor, bankN, bankD, OX, OZ, P, S, sFish, go: st => go(st), sayNow: (l, d) => sayNow(l, d), onFoot, field, stepOn, snap, litLantern, glow, setWeather }));
  // ---------- flow ----------
  let lineT = 0; const sayDo = ([bn, en, who, id], d = 4) => { ui.subtitle(bn, en, who); lineT = Math.max(d, id && C.vdur ? C.vdur(id) + 0.4 : 0); if (id && C.voice) C.voice(id); };
  // Jan 2 (played by hand: in five of seven missions two in-play lines were once spoken on top of each other): a line that comes while someone still speaks waits until he has finished, 4 s at most. In a talk scene the pictures keep their own order
  const sayQ = [], sayNow = (l, d = 4) => { if (l[3] && !isScene() && window._voices && window._voices.any()) { if (sayQ.length < 2) sayQ.push([l, d, 0, S.q]); return; } sayDo(l, d); };
  const sayTick = dt => { const w = sayQ[0]; if (!w) return; if (w[3] !== S.q) { sayQ.length = 0; return; } w[2] += dt; if (w[2] > 4 || !(window._voices && window._voices.any())) { sayQ.shift(); sayDo(w[0], w[1]); } };
  const kick = t => { const k = document.querySelector('#obj .kick'); if (k && k.dataset.t !== t) { k.dataset.t = t; k.innerHTML = '<i></i>' + t; } };
  const fmtT = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  const distTxt = (F, mx, mz, pt) => { const d = F(mx, mz); const m = d ?? Math.hypot(mx - pt[0], mz - pt[1]); return (m > 950 ? (m / 1000).toFixed(1) + ' km' : Math.round(m) + ' m') + (d == null ? '' : ' by water'); };
  const scene2 = (st, lines, fin, est, go2) => { const ST = window._steps; if (go2) ST.hold(true); /* go2: { land: [[who, the one who sits in the boat for him]], board: [...] } */ const s = getMoor() ? getMoor().side : 1, len = st.len;
    faceBoat(st.fs, st.g); const sp = st.fs; const who = n => sp[Math.min(sp.length - 1, n)];
    const shots = [{ dur: 4.2, cam: [[s * 11, 3.4, -len - 11], [s * 7.5, 2.6, -len - 7]], at: [[0, 1.8, -1]], start: est }];
    for (const [ln, k] of lines) shots.push(ln[1] === 'Majhi' ? majhiShot(ln, 3.2, headOf(who(0))) : faceShot(who(k || 0), ln, 3.8));
    if (go2 && go2.land) shots.splice(1, 0, ST.shot('land', go2.land, st, getMoor)); if (go2 && go2.board) shots.push(ST.shot('board', go2.board, st, getMoor));
    if (go2 && go2.dark) ST.dark(shots); // the sick girl is carried aboard in the dark
    runScene(shots, st.j.g, () => { const m = getMoor(); if (m && !m.release) m.release = true; if (go2) ST.hold(false); fin && fin(); }); };
  const go = (step) => { S.q.step = step; S.q.t = 0; save(); seated().forEach(f => { f.userData.left = false; }); showCargo(); };
  // Mission 18: the false passenger (kana18.js)
  P.k18tea = snap(...K18_AT.tea); let K18 = null; const k18 = () => K18 || (K18 = makeKana18({ THREE, scene, boat, cargo, figure, woman, castWant, gY, clipOf, sfx, ui, runScene, faceShot, majhiShot, headOf, faceBoat, getMoor, bankN, bankD, OX, OZ, P, S, site, go: st => go(st), sayNow: (l, d) => sayNow(l, d), field, stepOn, snap, litLantern, cord: C.cord, lantern: C.lantern, glow, glowsOf: C.glowsOf, glowTex: C.glowTex, flame, setWeather }));
  // Mission 19: the cyclone night (cyclone19.js)
  let Y19 = null; const y19 = () => Y19 || (Y19 = makeCyclone19({ THREE, scene, boat, cargo, figure, woman, castWant, sfx, ui, runScene, faceShot, majhiShot, headOf, getMoor, bankD, OX, OZ, P, S, snap, go: st => go(st), sayNow: (l, d) => sayNow(l, d), gauge: gauge2, litLantern, glow, lampPole }));
  // Mission 30: the salt boat, an old boatman's tale (salt30.js)
  let S30 = null; const s30 = () => S30 || (S30 = makeSalt30({ THREE, scene, boat, cargo, figure, woman, castWant, gY, clipOf, sfx, ui, runScene, faceShot, majhiShot, headOf, faceBoat, startMoor, getMoor, bankN, bankD, OX, OZ, P, S, site, go: st => go(st), sayNow: (l, d) => sayNow(l, d), field, stepOn, snap, litLantern, cord: C.cord, lampPole, glow, glowsOf: C.glowsOf, glowTex: C.glowTex, mkBoat, place, moveTo, makeLeaves: WW.makeBundle, makeFire, gauge: gauge2, fireLight, setWeather }));
  // Mission 26: Gazi's tigers (gazi26.js)
  P.g26land = snap(...G26_AT.land); let G26 = null; const g26 = () => G26 || (G26 = makeGazi26({ THREE, scene, boat, castWant, gY, sfx, ui, runScene, faceShot, majhiShot, headOf, faceBoat, getMoor, bankN, bankD, OX, OZ, P, S, site, go: st => go(st), sayNow: (l, d) => sayNow(l, d), onFoot, field, stepOn, snap, glow, WT, vdur: id => C.vdur ? C.vdur(id) : 0 }));
  // Mission 24: Behula's raft (raft24.js)
  let R24 = null; const r24 = () => R24 || (R24 = makeRaft24({ THREE, scene, boat, figure, woman, castWant, sfx, ui, runScene, faceShot, majhiShot, headOf, faceBoat, getMoor, bankD, OX, OZ, P, S, site, go: st => go(st), sayNow: (l, d) => sayNow(l, d), litLantern, glow, glowsOf: C.glowsOf, flame, fireLight, setWeather, vdur: C.vdur }));
  // Mission 21: the falling bank (bhangon21.js), built the first time it is played
  let B21 = null; const b21 = () => B21 || (B21 = makeBhangon21({ THREE, scene, boat, cargo, figure, woman, castWant, gY, clipOf, sfx, ui, runScene, faceShot, majhiShot, headOf, faceBoat, getMoor, bankN, bankD, OX, OZ, P, S, site, snap, go: st => go(st), sayNow: (l, d) => sayNow(l, d), gauge: gauge2, onFoot, lampPole, vdur: C.vdur }));
  // Mission 28: the Harmad raid, a tale of the old boatman (harmad28.js)
  P.h28boatman = snap(...H28_AT.boatman); let H28 = null; const h28 = () => H28 || (H28 = makeHarmad28({ THREE, scene, boat, figure, woman, castWant, gY, clipOf, sfx, ui, runScene, faceShot, majhiShot, headOf, getMoor, bankN, bankD, OX, OZ, P, S, site, go: st => go(st), sayNow: (l, d) => sayNow(l, d), snap, glow, glowTex: C.glowTex, makeMashal, setWeather, sFish, fireLight }));
  // Mission 22: the forest fire (bon22.js, the fire itself is blaze22.js)
  P.b22line = snap(...B22_AT.line); P.b22trap = snap(...B22_AT.trap); let B22 = null; const b22 = () => B22 || (B22 = makeBon22({ THREE, scene, boat, cargo, figure, castWant, gY, clipOf, sfx, ui, runScene, faceShot, majhiShot, headOf, faceBoat, getMoor, bankD, OX, OZ, P, S, go: st => go(st), sayNow: (l, d) => sayNow(l, d), gauge: gauge2, onFoot, mkDeer, fireLight, T13, vdur: id => C.vdur ? C.vdur(id) : 0 }));
  // Mission 25: the merchant's lost ships (dinga25.js), built the first time it is played
  P.d25land = snap(...D25_AT.land); let D25 = null; const d25 = () => D25 || (D25 = makeDinga25({ THREE, scene, boat, cargo, figure, woman, castWant, gY, clipOf, walkTo, sfx, ui, runScene, faceShot, majhiShot, headOf, faceBoat, getMoor, bankN, bankD, OX, OZ, P, S, site, go: st => go(st), sayNow: (l, d) => sayNow(l, d), gauge: gauge2, onFoot, glow, glowTex: C.glowTex, snap }));
  // Mission 27: the boatman of 1971 (ekattor27.js)
  P.ekghat = snap(...K27_AT.ghat); let K27 = null; const k27 = () => K27 || (K27 = makeShyamol27({ mkDhol, vdur: C.vdur, woman, faceBoat, THREE, scene, boat, figure, castWant, sfx, ui, runScene, faceShot, majhiShot, headOf, getMoor, isScene, bankN, bankD, OX, OZ, P, S, sFish, site, go: st => go(st), sayNow: (l, d) => sayNow(l, d), field, stepOn, snap, litLantern, cord: C.cord, lampPole, glow, glowsOf: C.glowsOf, glowTex: C.glowTex, setWeather, lit: C.lit }));
  // Mission 23: Dukhe's island (dukhe23.js)
  let K23 = null; const k23 = () => K23 || (K23 = makeDukhe23({ THREE, scene, boat, cargo, figure, woman, castWant, gY, clipOf, walkTo, sfx, ui, runScene, faceShot, majhiShot, headOf, faceBoat, getMoor, bankN, bankD, OX, OZ, P, S, site, go: st => go(st), sayNow: (l, d) => sayNow(l, d), field, stepOn, snap, glow, glowTex: C.glowTex, makePot: C.makePot, setWeather, gauge: gauge2, onFoot, pug, fireLight, WT, bb: { o: bonbibi, make: makeBb, set: setBb, div: setDiv, anim: bbAnim, flies: bbFlies } }));
  // Mission 29: the temple in the forest (temple29.js, temple.js)
  let J29 = null; const j29 = () => J29 || (J29 = makeTemple29({ THREE, scene, boat, cargo, woman, castWant, gY, sfx, ui, runScene, faceShot, majhiShot, headOf, faceBoat, getMoor, bankN, bankD, OX, OZ, P, S, site, go: st => go(st), sayNow: (l, d) => sayNow(l, d), onFoot, field, stepOn, snap, WT, pug, fireLight, flame, glow, vdur: C.vdur }));
  // After all 30 missions: the party, and what stays from it, the golden boat and the goat (party31.js, goldboat.js)
  const GOLD = makeGolden({ THREE, scene, boat, castWant, sfx, bankD }); window._golden = GOLD;
  let N31 = null, tideNow = 0; const n31 = () => N31 || (N31 = makeParty31({ THREE, scene, boat, figure, woman, castWant, clipOf, sfx, ui, runScene, faceShot, majhiShot, headOf, getMoor, P, S, field, stepOn, bankD, OX, OZ, mkDhol, golden: GOLD, bazarJ: C.bazarJ, vdur: C.vdur, gltf: window.parseGlb, tide: () => tideNow, taka: () => { const t = localStorage.getItem('majhi-taka'); return t == null ? null : +t; } }));
  // Dec 31: "Try again" in Missions 2 to 13 went back to the first jetty, up to ten minutes of rowing before the place where he had failed. As in the later missions it now begins at the
  // last safe place. Each entry looks at the mission as it stands and says what to keep, or nothing; k tells two places in one step apart. Kept while he is in his boat and nothing is happening.
  let safe = null, again = null; const far = (mx, mz, p) => Math.hypot(mx - p.x, mz - p.z);
  const SAFE = {
    wood: q => q.step === 3 && { ld: q.ld, hurt: q.hurt },
    guard: q => q.step === 4 && { cut: 1, follow: 0 },
    block: (q, mx, mz) => q.step === 1 && dak[0].g.visible && Math.min(...dak.map(d => far(mx, mz, d))) > 175 && ((field(P.bazar)(mx, mz) ?? 1e9) < field(P.bazar)(dak[0].x, dak[0].z) - 60 ? { k: 'past' } : far(mx, mz, dak[0]) < 340 && { k: 'before' }),
    feast: (q, mx, mz) => q.step === 1 ? Math.hypot(mx - CAMP[0], mz - CAMP[1]) < 330 && {} : q.step === 4 && q.t < 1 && { cut: 1 }, // he sits with the bow to the way out
    ransom: (q, mx, mz) => q.step === 1 ? dak[0].g.visible && far(mx, mz, dak[0]) < 300 && {} : q.step === 2 && q.t < 1 && {},
    ghost: q => (q.step === 2 || q.step === 3 || (q.step === 4 && q.t < 1)) && {},
    fever: (q, mx, mz) => q.step === 1 && q.d0 && q.fv < 0.8 && (field(P.bazar)(mx, mz) ?? 1e9) < q.d0 * 0.5 && { fv: Math.min(q.fv, 0.45), d0: q.d0, gu: 16 },
    tigervil: q => q.step === 3 && { an: Math.min(q.an, 0.5), dart: 1, ash: 1 } };
  const keepSafe = (q, B, mx, mz, res) => { const f = SAFE[q.id]; if (!f || onFoot()) return; const o = f(q, mx, mz), key = o && q.id + q.step + (o.k || ''); if (!o || (safe && safe.key === key)) return;
    safe = { key, id: q.id, q: { ...o, step: q.step }, x: mx, z: mz, psi: B.psi, lampOff: !!res.lampOff() }; };
  const PAY = { party: 0, temple: 2700, dukhe: 2700, dinga: 3000, gazi: 2700, salt: 3000, feast: 2000, wood: 1200, guard: 900, block: 1500, lost: 1300, shrine: 800, ransom: 1800, crab: 1250, ghost: 1600, pugs: 2200, fever: 1400, tigervil: 1700, signal: 2200, char: 1900, race: 2500, nishi: 2400, kana: 2600, raft: 2700, cyclone: 3000, oil: 2700, bhangon: 2300, harmad: 2800, fire: 2800, ekattor: 2700 };
  function start(id) { seated().forEach(f => { f.userData.left = false; }); if (N31) N31.reset(); if (J29) J29.reset(); if (K23) K23.reset(); if (P11) P11.reset(); T13.reset(); D14.reset(); C15.reset(); R16.reset(); O20.reset(); if (N17) N17.reset(); if (K18) K18.reset(); if (D25) D25.reset(); if (R24) R24.reset(); if (G26) G26.reset(); if (Y19) Y19.reset(); if (S30) S30.reset(); if (B21) B21.reset(); if (H28) H28.reset(); if (B22) B22.reset(); if (K27) K27.reset(); mom.visible = kid.visible = false; comers.forEach(f => { f.visible = false; }); window._steps.flush(); window._steps.hold(false); ghost.g.visible = false; ghost.route = null; lair.g.visible = false; lair.fs.forEach(f => f.visible = true); pug.g.visible = false; if (pTiger) pTiger.g.visible = false; dak.forEach(d => d.g.visible = false); clueG.forEach(g => g.visible = false); sKash.g.visible = false; traps.forEach(T => { T.g.visible = false; T.got = false; }); resetFeast(); bride.visible = false; sBaw.fs[1].visible = true; S.stage = 'quest'; S.q = { id, step: 0, t: 0, tg: 0, pay: PAY[id], hurt: 0, seen: 0 }; S.t = 0; save(); showCargo(); }
  function jumpFor(id, fresh) { if (fresh) { safe = again = null; jumpFor(id); /* each mission hands out its remembered place once, so it is taken here and thrown away */ }
    const st = id === 'wood' || id === 'crab' || id === 'feast' ? sBaw : id === 'guard' || id === 'pugs' ? sCamp : id === 'shrine' ? sPilg : id === 'tigervil' ? T13.sVil : id === 'signal' ? D14.sDub : id === 'char' ? C15.sLand : id === 'race' ? R16.sSt : id === 'cyclone' ? y19().sShel : id === 'oil' ? O20.sLand : sFish; st.j.g.updateMatrixWorld(true); const tip = st.j.g.localToWorld(new V3(0, 0, -st.len - 9)), at = st.j.g.localToWorld(new V3(0, 0, -st.len));
    const nq = { id, step: 0, t: 0, tg: 0, pay: PAY[id], hurt: 0, seen: 0 }, ck = again && again.id === id ? (Object.assign(nq, again.q), again) : id === 'pugs' ? p11().resume(nq) : id === 'signal' ? D14.resume(nq) : id === 'char' ? C15.resume(nq) : id === 'oil' ? O20.resume(nq) : id === 'nishi' ? n17().resume(nq) : id === 'raft' ? r24().resume(nq) : id === 'temple' ? j29().resume(nq) : id === 'kana' ? k18().resume(nq) : id === 'dukhe' ? k23().resume(nq) : id === 'dinga' ? d25().resume(nq) : id === 'gazi' ? g26().resume(nq) : id === 'cyclone' ? y19().resume(nq) : id === 'salt' ? s30().resume(nq) : id === 'party' ? n31().resume(nq) : id === 'bhangon' ? b21().resume(nq) : id === 'harmad' ? h28().resume(nq) : id === 'fire' ? b22().resume(nq) || { x: B22_AT.start[0], z: B22_AT.start[1], psi: 0 } : id === 'ekattor' ? k27().resume(nq) : null;
    return { mx: ck ? ck.x : tip.x + OX, mz: ck ? ck.z : tip.z + OZ, psi: ck ? ck.psi : Math.atan2(-(at.x - tip.x), -(at.z - tip.z)), state: { stage: 'quest', pots: 0, cracked: 0, t: 0, q: nq, ...(ck && ck === again ? { lampOff: ck.lampOff, lampDay: !!window._day } : {}) }, time: QUESTS[id].time }; }
  const FN = makeFeverNight({ THREE, scene, glowTex: C.glowTex, SAY, sayNow: (l, d) => sayNow(l, d), vdur: id => C.vdur ? C.vdur(id) : 0, ui, sfx, bankD, OX, OZ, gY, save, keep: [[-227, 305], ...Object.values(P).filter(p => Array.isArray(p) && typeof p[0] === 'number')], routeStep: (mx, mz) => stepOn(field(P.bazar), mx, mz) }); // Mission 12's rough journey
  let tgt = null, lastSay = 0, crossing = false, stormUp = false; // stormUp: Mission 12's storm sound, switched on again after a map reload
  function target() { return tgt; }
  // Long safe stretches (Shawon, Jan 1, "Shorten the long ones"): in some missions nothing happens for 2 to 9 minutes on the way. When more than 400 m could be left out, the screen goes dark for a moment after a quarter of a minute
  // of rowing and the boat is further along the same way by water. The last 500 m, and every place with pirates in reach, are still rowed by hand. LONG: the steps of a mission in which nothing can happen on the way.
  const LONG = { wood: [4], guard: [0, 5], block: [0, 1], lost: [0, 1, 2, 4], shrine: [0, 1, 2], feast: [0, 1, 5], ransom: [0, 1, 3], crab: [2] }, PAS = { key: '', t: 0, st: 0, to: null, psi: 0, m: 0 };
  function skipTo(mx, mz) { const F = field(tgt), m0 = F(mx, mz); if (m0 == null || m0 < 680) return null; let p = [mx, mz], m = m0; const seen = [], foes = [...dak, poach].filter(d => d.g.visible);
    while (m > 500) { const n = stepOn(F, p[0], p[1], 8); if (!n || foes.some(d => Math.hypot(d.x - n[0], d.z - n[1]) < 330)) break; p = n; m = F(p[0], p[1]); seen.push([p, m]); } // along the real way; stops short of anybody who could see the boat
    while (seen.length) { [p, m] = seen.pop(); if (m0 - m < 140) return null; let c = null, cv = -5; for (let a = 0; a < 16; a++) for (const r of [0, 4, 8, 12]) { const x = p[0] + Math.sin(a * 0.3927) * r, z = p[1] + Math.cos(a * 0.3927) * r, v = bankD(x - OX, z - OZ); if (v < cv && F(x, z) != null) { cv = v; c = [x, z]; } } // the middle of the river, with room to turn
      if (!c) continue; let n = c; for (let k = 0; k < 3; k++) n = stepOn(F, n[0], n[1], 9) || n; return { to: c, psi: Math.atan2(-(n[0] - c[0]), -(n[1] - c[1])), m: m0 - m }; } return null; }
  function passage(dt, B, spd) { const q = S.q, key = q ? q.id + q.step : '', dark = v => { let f = document.getElementById('night'); if (!f) { f = document.createElement('div'); f.id = 'night'; f.style.cssText = 'position:fixed;inset:0;background:#0b0906;pointer-events:none;z-index:6'; document.body.appendChild(f); } f.hidden = v <= 0; f.style.opacity = v; };
    if (PAS.st) { PAS.t += dt; if (PAS.st === 1) { dark(Math.min(1, PAS.t / 0.7)); if (PAS.t > 0.8) { const v = Math.min(3, Math.hypot(B.vx, B.vz)); B.x = PAS.to[0] - OX; B.z = PAS.to[1] - OZ; B.psi = PAS.psi; B.vx = -Math.sin(B.psi) * v; B.vz = -Math.cos(B.psi) * v; B.r = 0; window._cutCam = 1; window.majhiRowed && window.majhiRowed(PAS.m); PAS.st = 2; PAS.t = 0; } }
      else { window._cutCam = PAS.t < 0.8 ? 1 : 0; dark(Math.max(0, 1 - Math.max(0, PAS.t - 1) / 0.9)); if (PAS.t > 1.95) { dark(0); PAS.st = 0; PAS.t = -20; /* once more in the same leg only after another half minute of rowing (Mission 4: before and after the pirates) */ } } return; }
    if (key !== PAS.key) { PAS.key = key; PAS.t = 0; } if (!q || !tgt || !(LONG[q.id] || []).includes(q.step) || onFoot() || isScene() || getMoor() || window._steps.busy || lineT > 0 || sayQ.length) return;
    if (spd > 0.8) PAS.t += dt; if (PAS.t < 14) return; const s = skipTo(B.x + OX, B.z + OZ); if (!s) { PAS.t = 4; return; } Object.assign(PAS, s, { st: 1, t: 0 }); }
  function nearMoor(st, mx, mz, B) { const tip = st.j.g.localToWorld(new V3(0, 0, -st.len)); return Math.hypot(B.x - tip.x, B.z - tip.z) < 26; }
  function update(dt, B, spd, env, res) { const q = S.q; window._q = q; crossing = false; if (!q) return; q.t += dt; sayTick(dt); kick(QUESTS[q.id].title); showCargo(); side = 0; ebb = 0; if (!(q.id === 'fever' && q.step === 1)) FN.idle(); if (!(q.id === 'wood' && q.step === 3)) gauge(-1); if (sCampFlag) sCampFlag.rotation.y = Math.sin(env.t * 2) * 0.2;
    if (lineT > 0 && (lineT -= dt) <= 0) ui.subtitle(null);
    const mx = B.x + OX, mz = B.z + OZ, ST = window._steps, busy = isScene() || getMoor() || ST.busy; if (SAFE[q.id]) { if (!busy) keepSafe(q, B, mx, mz, res); const lose = res.fail; if (!res.safe) res = { ...res, safe: 1, fail: (a, b) => { again = safe && safe.id === q.id ? safe : null; lose(a, b); } }; }
    { const m = getMoor(); window._qdbg = { scn: isScene(), moor: m ? { rel: m.release, rt: m.rt, ph: m.phase, tied: m.tied } : null, step: q.step, t: q.t }; }
    const obj = (txt, pt, extra) => { tgt = pt; if (busy) return; const F = pt ? field(pt) : null; ui.objective(txt, (extra ? extra + (pt ? ' · ' : '') : '') + (pt ? distTxt(F, mx, mz, pt) : ''), null); };
    // hands-on moments: hold E (touch: the named button) for a few seconds; the boat slows while his hands are off the oars
    const hold = (key, label, secs) => { window._handsWant = label; const h = !!window._hands && !busy, p0 = q[key] || 0; if (h) { q[key] = Math.min(1, p0 + dt / secs); const k = Math.max(0, 1 - dt * 1.2); B.vx *= k; B.vz *= k; if (Math.floor(p0 * 4) !== Math.floor(q[key] * 4)) sfx.splash && sfx.splash(0.16); } else q[key] = Math.max(0, p0 - dt * 0.35); window._holdP = q[key]; return q[key]; };
    // progress the player must see (Dec 23, Shawon: the small text at the top is barely noticeable). main.js draws them, each set on every frame it applies:
    // _holdP: a hold that ends; _holdLv { v, txt, hi }: a level the hold keeps down; _holdN: how many are done; _shoutP: ring round Shout; _watch: ring by the map
    const d2 = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), watch = (label, p, txt, hi) => { window._watch = { label, p, txt, hi: !!hi }; }, chase = near => { if (!busy) watch('Lose them', near / 170, Math.round(near) + ' m', near < 40); };
    const ask = id => { window._ask = id; }; // the big instruction on the screen (prompt.js)
    const press = (label, verb) => (document.body.classList.contains('touch') ? 'hold ' + label : 'hold E to ' + verb);
    const moorAt = (st, txt, pt, then) => { obj(txt, pt); if (!busy && !onFoot() && nearMoor(st, mx, mz, B)) startMoor({ j: st.j, len: st.len, w: st.w }, then); };
    if (q.id === 'temple') { j29().update(dt, B, spd, env, res, { obj, hold, press, moorAt, busy, watch, ask, tgt: p => { tgt = p; }, dist: p => distTxt(field(p), mx, mz, p) }); return; }
    if (q.id === 'pugs') { p11().update(dt, B, spd, env, res, { obj, hold, press, moorAt, busy, watch, ask, tgt: p => { tgt = p; }, dist: p => distTxt(field(p), mx, mz, p) }); return; }
    if (q.id === 'tigervil') { T13.update(dt, B, spd, env, res, { obj, hold, press, moorAt, busy, watch, ask, tgt: p => { tgt = p; }, dist: p => distTxt(field(p), mx, mz, p) }); return; }
    if (q.id === 'signal') { D14.update(dt, B, spd, env, res, { obj, hold, press, moorAt, busy, watch, ask, tgt: p => { tgt = p; }, dist: p => distTxt(field(p), mx, mz, p) }); return; }
    if (q.id === 'char') { C15.update(dt, B, spd, env, res, { obj, hold, press, moorAt, busy, watch, ask, ebb: v => { ebb = v; }, tgt: p => { tgt = p; }, dist: p => distTxt(field(p), mx, mz, p) }); return; }
    if (q.id === 'cyclone') { y19().update(dt, B, spd, env, res, { obj, hold, press, moorAt, busy, watch, ask, ebb: v => { ebb = v; }, tgt: p => { tgt = p; }, dist: p => distTxt(field(p), mx, mz, p) }); return; }
    if (q.id === 'oil') { O20.update(dt, B, spd, env, res, { obj, hold, press, moorAt, busy, watch, ask, ebb: v => { ebb = v; }, tgt: p => { tgt = p; }, dist: p => distTxt(field(p), mx, mz, p) }); return; }
    if (q.id === 'race') { R16.update(dt, B, spd, env, res, { obj, hold, press, moorAt, busy, watch, ask, ebb: v => { ebb = v; }, tgt: p => { tgt = p; }, dist: p => distTxt(field(p), mx, mz, p) }); return; }
    if (q.id === 'party') { n31().update(dt, B, spd, env, res, { moorAt, sayNow }); return; }
    if (q.id === 'salt') { s30().update(dt, B, spd, env, res, { obj, hold, press, moorAt, busy, watch, ask, res, tgt: p => { tgt = p; }, dist: p => distTxt(field(p), mx, mz, p) }); return; }
    if (q.id === 'gazi') { g26().update(dt, B, spd, env, res, { obj, hold, press, moorAt, busy, watch, ask, tgt: p => { tgt = p; }, dist: p => distTxt(field(p), mx, mz, p) }); return; }
    if (q.id === 'dinga') { d25().update(dt, B, spd, env, res, { obj, hold, press, moorAt, busy, watch, ask, ebb: v => { ebb = v; }, tgt: p => { tgt = p; }, dist: p => distTxt(field(p), mx, mz, p) }); return; }
    if (q.id === 'dukhe') { k23().update(dt, B, spd, env, res, { obj, hold, press, moorAt, busy, watch, ask, tgt: p => { tgt = p; }, dist: p => distTxt(field(p), mx, mz, p) }); return; }
    if (q.id === 'kana') { k18().update(dt, B, spd, env, res, { obj, hold, press, moorAt, busy, watch, ask, tgt: p => { tgt = p; }, dist: p => distTxt(field(p), mx, mz, p) }); return; }
    if (q.id === 'raft') { r24().update(dt, B, spd, env, res, { hold, press, moorAt, busy, tgt: p => { tgt = p; } }); return; }
    if (q.id === 'bhangon') { b21().update(dt, B, spd, env, res, { obj, hold, press, moorAt, busy, watch, ask, ebb: v => { ebb = v; }, tgt: p => { tgt = p; }, dist: p => distTxt(field(p), mx, mz, p) }); return; }
    if (q.id === 'harmad') { h28().update(dt, B, spd, env, res, { obj, hold, press, moorAt, busy, watch, ask, ebb: v => { ebb = v; }, tgt: p => { tgt = p; }, dist: p => distTxt(field(p), mx, mz, p) }); return; }
    if (q.id === 'ekattor') { k27().update(dt, B, spd, env, res, { obj, hold, press, moorAt, busy, watch, ask, tgt: p => { tgt = p; }, dist: p => distTxt(field(p), mx, mz, p) }); return; }
    if (q.id === 'nishi') { n17().update(dt, B, spd, env, res, { obj, hold, press, moorAt, busy, watch, ask, tgt: p => { tgt = p; }, dist: p => distTxt(field(p), mx, mz, p) }); return; }
    if (q.id === 'fire') { b22().update(dt, B, spd, env, res, { obj, hold, press, moorAt, busy, watch, ask, tgt: p => { tgt = p; }, dist: p => distTxt(field(p), mx, mz, p) }); return; }
    if (gaugeEl) { const s = gaugeEl.querySelector('svg'); if (s.dataset.o) { s.innerHTML = s.dataset.o; s.dataset.o = s.dataset.k = ''; } }
    if (q.id === 'wood') {
      if (q.step === 0) { bawShow(0, 2, 3); moorAt(sBaw, 'Pick up the bawalis at their ghat', P.bawali, () => scene2(stWood, [[LN.w1, 0], [LN.w2], [LN.w3, 1]], () => go(1), () => bawShow(0, 2, 3), { board: stWood.fs.map((f, i) => [f, bawaliInBoat[i]]) })); }
      else if (q.step === 1) { if (!busy) { bawShow(); if (!q.at) WW.hide(); } WW.step(dt, {}); moorAt(sKhal, 'Take them up the north khal to the cutting ground', P.khal, () => { q.at = 1; WW.arrive(); showCargo(); const m0 = WW.men[0].f, ms = getMoor() ? getMoor().side : 1;
          runScene([ST.shot('land', WW.men.map((m, i) => [m.f, bawaliInBoat[i]]), sKhal, getMoor), faceShot(m0, LN.w4, 3.6), majhiShot(LN.w5, 2.6, headOf(m0)), { dur: 6.5, cam: [[ms * 4.6, 2.9, -7.5], [ms * 3.6, 2.7, -4.6]], at: [[0, 1.5, 0.5], [0, 1.6, 5]], start: () => WW.go() }], sKhal.j.g, () => { const m = getMoor(); if (m) { q.pin = [m.x + OX, m.z + OZ, m.psi]; if (!m.release) { m.release = true; m.rt = 9; } } go(2); }); }); }
      else if (q.step === 2) { const T = 170, NB = 6, left = T - q.t, touch = document.body.classList.contains('touch'); tgt = null; const bz = isScene(); q.ld = q.ld || 0;
        // the boat stays tied at the landing while they work
        if (q.pin && !onFoot()) { const k = Math.min(1, dt * 2); B.x += (q.pin[0] - OX - B.x) * k; B.z += (q.pin[1] - OZ - B.z) * k; B.vx = B.vz = 0; B.r = 0; let da = q.pin[2] - B.psi; da = Math.atan2(Math.sin(da), Math.cos(da)); B.psi += da * k; }
        if (!WW.men.length || !WW.group.visible) { WW.arrive(); WW.go(); } // after a reload
        const n = WW.waiting, tg = q.tg === 1, R = tg || q.tg === 2 ? pTig() : null; let tp = null;
        if (q.t > 46 && !q.tg) { q.tg = 1; q.tgT = q.t; sayNow(SAY.tiger, 6); sfx.roar ? sfx.roar() : sfx.hiss && sfx.hiss(); }
        // the tiger comes low out of the trees behind them, in the middle of the still view; a shout turns it round
        if (R) { const u = q.t - q.tgT; if (tg) q.td = Math.max(0, 1 - u * 0.115); else q.td = (q.td || 0) + dt * 0.75; const [tx, tz] = WW.at(-2.6 - q.td * 4.4, 10.6 + q.td * 9); R.g.visible = q.tg === 1 || q.td < 2.2; const f0 = WW.at(4.4, 7.4); R.g.position.set(tx, gY(tx, tz), tz); R.g.rotation.y = Math.atan2(f0[0] - tx, f0[1] - tz) + (tg ? Math.PI : 0); R.g.scale.set(1, 1, 1); pPose(tg ? (q.td > 0 ? 'cat_walk' : 'cat_idle') : 'cat_run', dt, tg ? 0.8 : 1.1); if (R.g.visible) tp = { x: tx, z: tz }; }
        if (tg && q.t - q.tgT > 11) { q.tg = 3; q.hurt = 1; sayNow(SAY.hurt, 4.5); q.fin = 1; WW.home(true); }
        if (q.tg === 3 && pTiger) { pTiger.g.visible = false; }
        const full = q.ld + n >= NB;
        WW.step(dt, { tiger: tg ? tp : null, full, room: false });
        if (n && !tg) { window._handsWant = 'Load'; if (window._hands) { const p0 = q.lp || 0; q.lp = p0 + dt / 1.3; if (Math.floor(p0 * 2) !== Math.floor(q.lp * 2)) sfx.creak && sfx.creak(0.4); if (q.lp >= 1) { q.lp = 0; WW.take(); q.ld++; save(); showCargo(); sfx.coin && sfx.coin(0.6); } } else q.lp = Math.max(0, (q.lp || 0) - dt); window._holdP = q.lp; window._holdN = q.ld + '/' + NB; }
        if (tg && !bz) window._shoutP = { p: 1 - (q.t - q.tgT) / 11, label: 'Shout!', hi: true };
        if (!q.fin && (q.ld >= NB || left <= 0)) { q.fin = 1; q.ft = 0; WW.home(false); }
        if (q.fin) { q.ft = (q.ft || 0) + dt; if (((WW.allHome && q.ft > 1.5) || q.ft > 16) && !ST.busy && !q.sat) ST.live('board', WW.men.map((m, i) => [m.f, bawaliInBoat[i]]), () => { q.sat = 1; }, { slow: q.hurt ? 1.5 : 1.15, wade: 1 }); if (q.sat && !ST.busy) { q.sat = 0; WW.hide(); WW.men.forEach(m => { m.f.visible = true; }); if (pTiger) pTiger.g.visible = false; q.pin = null; q.exit = EXIT; go(3); sayNow([LN.w6[2], LN.w6[3], LN.w6[1], LN.w6[0]], 4); return; } }
        if (q.pin && !onFoot()) { const c = WW.centre(), d = Math.atan2(q.pin[0] - OX - c.x, q.pin[1] - OZ - c.z) - q.pin[2], a = Math.atan2(Math.sin(d), Math.cos(d)); side = Math.sign(a) * Math.max(0, Math.abs(a) - 0.5) * 0.9; } // one still view of the men and the trees behind them while the boat is tied; the tiger comes inside it
        if (!bz) ui.objective(tg ? 'A tiger behind them! Shout!' : q.fin ? 'They are coming back to the boat' : 'Load the golpata they bring down', tg ? (touch ? 'tap Shout' : 'press H to shout') : q.ld + ' of ' + NB + ' bundles aboard' + (q.fin ? '' : n ? ' · ' + (q.lp > 0.02 ? 'loading ' + Math.round(q.lp * 100) + '%' : (touch ? 'hold Load' : 'hold E to load') + ' (' + n + ' waiting)') : ' · they are cutting') + (q.fin ? '' : ' · ebb starts in ' + fmtT(Math.max(0, left))), null); }
      else if (q.step === 3) { q.exit = (q.exit ?? EXIT) - dt; const k = Math.max(0, q.exit / EXIT); ebb = 1.15 * (1 - k); // the khal really empties: the water drops more than a metre and the mud shows
        obj(q.exit < 30 ? 'Hurry! The khal is nearly dry' : 'Get out of the khal before it runs dry', P.mouth, null); gauge(k, 'Water left in the khal · ' + fmtT(Math.max(0, q.exit)));
        for (const w of [75, 40, 20]) if (q.exit < w && !(q.wn < w + 1)) { q.wn = w; sfx.hiss && sfx.creak && sfx.creak(1); if (w < 75) ui.flash && ui.flash(); }
        if (Math.hypot(mx - P.mouth[0], mz - P.mouth[1]) < 30) go(4); else if (q.exit <= 0) return res.fail('The khal ran dry', 'The boat sat in the mud until the next tide. Follow the marked way on the map to the big river, and use the engine (hold Shift) if you need it.'); }
      else if (q.step === 4) moorAt(sBaw, 'Bring the bawalis and the golpata home', P.bawali, () => { bawShow(0, 2, 3); scene2(stWood, [[LN.w7, 0]], () => res.pass((q.hurt ? 700 : q.pay) + (q.ld || 0) * 60, 'Golpata brought home' + (q.ld ? ' (' + q.ld + ' bundles you loaded)' : ''), q.hurt ? 'The tiger chased the bawalis off early, so the load was light. Shout sooner next time (H).' : ''), null, { land: stWood.fs.map((f, i) => [f, bawaliInBoat[i]]) }); });
    } else if (q.id === 'guard') {
      if (q.step === 0) moorAt(sCamp, 'Report to the forest camp', P.camp, () => scene2(sCamp, [[LN.g1, 0], [LN.g2], [LN.g3, 0]], () => { sCamp.fs.forEach(f => f.visible = false); go(1); }, null, { board: [[sCamp.fs[0], guardInBoat], [sCamp.fs[1], guard2InBoat]] }));
      else if (q.step === 1) { if (!q.h0) { q.h0 = 1; herdReset(); patrol().show(false); PW.show(true); } herdTick(dt); PW.step(dt, {}); // chital grazing on the bank, until the boat comes round the bend
        obj('Row up the west khal with the guards', P.herd); const dH = Math.hypot(B.x - herdW[0], B.z - herdW[1]);
        if (dH < 34 && herd.st === 'graze') { herd.st = 'alert'; herd.t = 0; sfx.alarm && sfx.alarm(0.3, 0.9); } if (herd.st === 'alert' && herd.t > 0.9) { herd.st = 'run'; herd.t = 0; sfx.rustle && sfx.rustle(0.2, 0.9); sayNow(SAY.herd, 5); q.cry = 7; go(2); } }
      else if (q.step === 2) { window._steps.hold(true, LOWT); if (!PW || !PW.group.visible) patrol().show(true); herdTick(dt); PW.step(dt, {}); const dT = Math.hypot(mx - trapM[0], mz - trapM[1]); // the cries lead them to the net: louder and closer together as the boat comes near
        obj(q.heard ? 'Follow the crying deer' : 'Row on, slowly, and listen', P.trap); q.cry = (q.cry ?? 1) - dt; if (q.cry <= 0) { q.cry = 2.4 + Math.min(5, dT / 30); sfx.deer && sfx.deer(Math.max(0.25, 1 - dT / 170), 0); if (!q.heard) { q.heard = 1; sayNow(SAY.cry, 4.5); } }
        if (dT < 34) { sayNow(SAY.snare, 4.5); go(3); } }
      else if (q.step === 3) { tgt = null; trapTide = env.tide; window._steps.hold(true, LOWT); if (!PW || !PW.group.visible) patrol().show(true); // the guards step ashore and take the trap down; the player hauls the head rope from the boat (hold E, touch: Pull)
        const dS = Math.hypot(mx - trapM[0], mz - trapM[1]), W3 = PW.state, near = dS < 13 && spd < 2.2;
        if (!q.pin && !q.cut && near && !busy) { q.pin = berth(B); sfx.creak && sfx.creak(0.6); }
        if (q.pin) { const X = q.pin[0] - OX, Z = q.pin[1] - OZ, dx = X - B.x, dz = Z - B.z, L = Math.hypot(dx, dz), m = Math.min(L, Math.min(1.5, 0.15 + L * 1.2) * dt), dy = Math.atan2(Math.sin(q.pin[2] - B.psi), Math.cos(q.pin[2] - B.psi)), r = Math.sign(dy) * Math.min(Math.abs(dy), Math.min(0.45, 0.04 + Math.abs(dy)) * dt); if (L > 1e-4) { B.x += dx / L * m; B.z += dz / L * m; } window._turnBoat ? window._turnBoat(r) : B.psi += r; B.vx = B.vz = 0; B.r = 0; if (onFoot()) { window._foot.bx = B.x; window._foot.bz = B.z; }
          if (W3.st === 'wait' && !busy && L < 0.12 && Math.abs(dy) < 0.05 && Math.abs(env.tide - LOWT) < 0.12) { PW.land(B.x, B.z, boat.position.y + 0.25, [guardInBoat, guard2InBoat]); sfx.creak && sfx.creak(0.6); } }
        let pulling = 0; if (q.pin && W3.st === 'work' && W3.p < 1 && !['hop', 'boat'].includes(PW.men[0].st)) { window._handsWant = 'Pull'; window._holdP = W3.p; pulling = window._hands ? 1 : 0; const c = Math.floor(W3.p * 7); if (pulling && c !== q.pc) { q.pc = c; sfx.creak && sfx.creak(0.6); } }
        PW.step(dt, { pull: pulling, twins: [guardInBoat, guard2InBoat], bed: netRoll, loc: (x, z) => { const p = boat.localToWorld(new V3(x, 0, z)); return [p.x, p.z]; }, boat: k => { const p = boat.localToWorld(new V3(k ? 0.16 : 0, 0.1, k ? 0.55 : -0.85)); return [p.x, p.y, p.z]; } });
        if (W3.st === 'wait') { q.cry = (q.cry ?? 0) - dt; if (q.cry <= 0) { q.cry = 2.6; sfx.deer && sfx.deer(0.9, 0); } } if (W3.freed && !q.fr) { q.fr = 1; sfx.alarm && sfx.alarm(0, 0.5); sayNow(SAY.free, 4.5); }
        if (q.pin && !onFoot()) { const c = PW.centre(), d = Math.atan2(q.pin[0] - OX - c.x, q.pin[1] - OZ - c.z) - q.pin[2], a = Math.atan2(Math.sin(d), Math.cos(d)); side = Math.sign(a) * Math.max(0, Math.abs(a) - 0.5) * 0.9; } // Jan 1: one still view of the deer and the guards while the boat is tied (as in Mission 2): he hauled the rope and saw only the river
        const touch = document.body.classList.contains('touch'); tgt = q.pin ? null : trapM;
        if (!busy && !q.pin && dS < 13) ask('slow'); if (!busy) { if (!q.pin) ui.objective('Bring the boat up to the trap', dS < 13 ? 'slow down first' : Math.round(dS) + ' m', null); else if (W3.st === 'wait') ui.objective('Come alongside the bank', 'the guards will step ashore', null); else ui.objective(W3.p >= 1 ? 'The guards are bringing the net aboard' : W3.freed ? 'Take the rest of the net down' : 'Free the deer', W3.p >= 1 ? '' : Math.round(W3.p * 100) + '% \u00b7 ' + (pulling ? 'pulling the rope' : touch ? 'hold Pull to help the guards' : 'hold E to pull the rope and help'), null); }
        if (PW.done && !q.cut) { q.cut = 1; q.pin = null; window._steps.hold(false); q.follow = 0; sfx.coin && sfx.coin(0.5); place(poach, P.pstart[0], P.pstart[1], 0); poach.g.visible = true; sayNow(SAY.pboat, 4.5); go(4); } }
      else if (q.step === 4) { if (PW) PW.step(dt, {}); if (!poach.g.visible) { place(poach, P.pstart[0], P.pstart[1], 0); poach.g.visible = true; q.follow = q.follow || 0; } const F = field(P.pend), nxt = stepOn(F, poach.x, poach.z, 8), d = Math.hypot(mx - poach.x, mz - poach.z);
        // hold E (touch: Torch): the guard shines his torch on their boat and reads the number much faster, but they see it and row for their lives
        const lit = d < 70 && !!window._hands; if (d < 70) window._handsWant = 'Torch'; torch(lit, poach.x, poach.z, B); if (d < 70) window._holdP = q.follow / 25; else if (!busy) watch('Get closer', q.follow / 25, Math.round(d) + ' m', true);
        if (!q.away) { const w = d < 25 ? [poach.x, poach.z] : stepOn(field(P.pstart), mx, mz, 10); if (q.t > 45 || (w && Math.cos(Math.atan2(-(w[0] - mx), -(w[1] - mz)) - B.psi) > 0.5)) q.away = 1; } const want = q.away ? (d < 40 ? 5.4 : d > 110 ? 2.2 : 4.2) + (lit ? 1.1 : 0) : 1.2; /* Dec 31: they drift until the boat is turned towards them (it may lie by the bank facing the other way). v339: towards them by water; a bend lies between, and the straight line made them flee at once */ poach.spd += (want - poach.spd) * Math.min(1, dt); if (nxt) moveTo(poach, nxt[0], nxt[1], poach.spd, dt); tgt = [poach.x, poach.z];
        if (d < 70) q.follow = Math.max(q.follow, Math.min(q.away ? 99 : 8, q.follow + dt * (lit ? 2.2 : 0.7))); else if (d > 90 && q.t - lastSay > 8) { lastSay = q.t; sayNow(SAY.close, 3); }
        if (!busy) ui.objective('Follow the poachers\u2019 boat so the guard can read its number', Math.round(d) + ' m away · ' + Math.min(100, Math.round(q.follow / 25 * 100)) + '%' + (d < 70 ? (lit ? ' \u00b7 they have seen the light!' : document.body.classList.contains('touch') ? ' \u00b7 hold Torch to read faster' : ' \u00b7 hold E to shine the torch') : ''), null);
        if (q.follow >= 25) { sayNow(SAY.gotit, 4); torch(false); poach.g.visible = false; go(5); } else if (d > 220 || (!nxt && q.t > 5 && d > 60)) { torch(false); poach.g.visible = false; return res.fail('The poachers got away', 'Stay within 70 m of their boat. The engine (hold Shift) helps you catch up.'); } }
      else if (q.step === 5) moorAt(sCamp, 'Take the guards back to camp', P.camp, () => { sCamp.fs.forEach(f => f.visible = true); q.home = 1; scene2(sCamp, [[LN.g8, 0]], () => res.pass(q.pay, 'Patrol done, poachers reported', ''), null, { land: [[sCamp.fs[0], guardInBoat], [sCamp.fs[1], guard2InBoat]] }); });
    } else if (q.id === 'block') {
      if (q.step === 0) moorAt(sFish, 'Collect the shutki at the jele camp', P.fish, () => scene2(sFish, [[LN.f1, 0], [LN.f2, 1], [LN.f3], [LN.f4, 0]], () => { go(1); setupBlock(); }));
      else if (q.step >= 1 && q.step <= 2) { if (!dak[0].g.visible) setupBlock(); const lampOn = !res.lampOff(), eng = res.engine(); let near = 1e9;
        for (const D of dak) { const d = Math.hypot(mx - D.x, mz - D.z); near = Math.min(near, d); if (D.beam) D.beam.rotation.z = Math.sin(env.t * 0.6 + D.ph) * 0.5; }
        const low = q.step === 1 && near < 170 && !busy; if (low) { window._handsWant = 'Lie low'; if (window._hands) { window._lie = 1; const k = Math.max(0, 1 - dt * 0.6); B.vx *= k; B.vz *= k; } }
        if (q.step === 1) { const R = ((lampOn ? 85 : 30) + (eng ? 45 : 0)) * (low && window._hands ? 0.45 : 1); if (low) { const v = Math.max(0, Math.min(1, 1 - (near - R) / (170 - R))); window._holdLv = { v, txt: Math.round(near) + ' m', hi: v > 0.7 }; } /* full = they see him */ if (near < R) { go(2); sayNow(SAY.seen, 3); sfx.duck && sfx.duck(0.4, 2); } }
        else { for (const D of dak) { const d = Math.hypot(mx - D.x, mz - D.z); if (d < 220) moveTo(D, mx, mz, 6.4, dt); }
          if (near < 7) { go(5); setupCaught(B, res); return; } if (near > 170 && q.t > 4) { sayNow(SAY.lost, 3); for (const D of dak) place(D, D.hx, D.hz, D.psi); go(1); } }
        { const F = field(P.bazar), a = F(mx, mz); if (!q.past && a != null && dak.every(D => a < (F(D.hx, D.hz) ?? -1) - 30)) q.past = 1; }
        res.setAlarm(q.step === 2 ? { lamp: lampOn, eng: !eng } : near < 160 && lampOn ? { lamp: true } : null);
        moorAt({ j: C.bazarJ(), len: 6, fs: [] }, q.step === 2 ? 'Pirates! Lantern out, engine, lose them!' : q.past ? 'Take the shutki to Modhu Bazar' : 'Take the shutki to Modhu Bazar, past Monir\u2019s boats', P.bazar, () => { for (const D of dak) D.g.visible = false; res.setAlarm(null); C.bazarScene(LN.f5, () => res.pass(q.pay, 'Shutki delivered past the blockade', '')); });
        if (q.step === 1 && low) ui.objective('Slip past Monir\u2019s boats', Math.round(near) + ' m from them \u00b7 ' + (window._hands ? 'lying low, drifting' : press('Lie low', 'lie low')), null);
        if (q.step === 2) chase(near); if (q.step === 2 && !busy) ui.objective('Pirates! Lantern out (L), engine (hold Shift), lose them!', Math.round(near) + ' m behind you', null); }
    } else if (q.id === 'lost') {
      clueG[0].visible = q.step >= 1; clueG[1].visible = q.step >= 2; sKash.g.visible = q.step === 3; if (q.step === 3) sKash.f.visible = true;
      if (q.step === 0) moorAt(sFish, 'Go to the jele camp: a fisherman is missing', P.fish, () => scene2(sFish, [[LN.l1, 0], [LN.l2], [LN.l3, 0]], () => go(1)));
      else if (q.step === 1) { obj('Search the khals for Kashem\u2019s net floats', P.clue1, 'look for orange floats'); if (Math.hypot(mx - P.clue1[0], mz - P.clue1[1]) < 32) { sayNow(SAY.float1, 4); go(2); } }
      else if (q.step === 2) { obj('Follow the khal further in', P.clue2); if (Math.hypot(mx - P.clue2[0], mz - P.clue2[1]) < 34) { sayNow(SAY.gamcha, 4); go(3); q.callT = 3; } }
      else if (q.step === 3) { const kp = sKash.g.getWorldPosition(new V3()), d = Math.hypot(B.x - kp.x, B.z - kp.z); obj('Follow Kashem\u2019s calls', P.kashem, d < 120 ? 'he\u2019s close' : 'listen'); if (!busy && d < 80) faceBoat([sKash.f], sKash.g); /* he looks at whoever comes for him */
        // Dec 22 (more hands-on): hold E (touch: Call) to shout his name and he answers with where he is; at his side, hold E (touch: Rope) to throw him a rope
        if (!busy && d >= 24) { if ((q.cw = (q.cw || 0) - dt) <= 0 && hold('cl', 'Call', 0.5) >= 1) { q.cl = 0; q.cw = 7; q.callT = 3.2; q.callK = 0; sayNow(SAY.shout2, 2.8); }
          if (q.ans > 0) { q.ans -= dt; let a = Math.atan2(-(kp.x - B.x), -(kp.z - B.z)) - B.psi; a = Math.atan2(Math.sin(a), Math.cos(a)); ui.objective('Follow Kashem\u2019s calls', 'his voice came from ' + (Math.abs(a) < 0.5 ? 'straight ahead' : Math.abs(a) > 2.4 ? 'behind you' : a > 0 ? 'the left' : 'the right') + ' \u00b7 ' + Math.round(d) + ' m', null); } else if (q.cw <= 0) ui.objective('Find Kashem', press('Call', 'call his name'), null); }
        if (!busy && d >= 24 && (q.callT -= dt) <= 0) { if (q.callK === 0) q.ans = 7; q.callK = 1; q.callT = 16 + Math.random() * 6; sayNow(d < 260 ? SAY.call : SAY.callFar, 3); }
        if (!busy && d < 24) { const k = hold('rope', 'Rope', 2.2); ui.objective('Get Kashem aboard', k > 0.02 ? 'hauling him in ' + Math.round(k * 100) + '%' : press('Rope', 'throw him the rope'), null); }
        if (!busy && d < 24 && q.rope >= 1) { const f = sKash.f; faceBoat([f], sKash.g); sfx.scene && sfx.scene('relief');
          runScene(ST.dark([{ dur: 3.6, cam: [[7, 3.2, -9], [5, 2.4, -6.5]], at: [[0, 0.8, 0]] }, faceShot(f, LN.l4, 4.2), majhiShot(LN.l5, 2.8, headOf(f))]), sKash.g, () => { f.visible = false; go(4); }); } }
      else if (q.step === 4) moorAt(sFish, 'Bring Kashem home to the jele camp', P.fish, () => scene2(sFish, [[LN.l6, 0]], () => res.pass(q.pay, 'Kashem brought home alive', ''), null, { land: [[comers[0], kashemInBoat]] }));
    } else if (q.id === 'shrine') {
      if (q.step === 0) { if (!busy && !sPilg.fs[0].visible) sPilg.fs.forEach(f => { sPilg.g.add(f); f.visible = true; }); moorAt(sPilg, 'Pick up the pilgrims at the village ghat', P.pilg, () => scene2(sPilg, [[LN.o1, 0], [LN.o2]], () => { sPilg.fs.forEach(f => f.visible = false); go(1); }, null, { board: sPilg.fs.map((f, i) => [f, pilgInBoat[i]]) })); }
      else if (q.step === 1) { if (!bonbibi.g) makeBb();
        moorAt(sThaan, 'Row the pilgrims to Bonbibi\u2019s thaan', P.thaan, () => { sPilg.fs.forEach(f => { sThaan.g.add(f); f.visible = true; }); shrineScene(() => { sPilg.fs.forEach(f => f.visible = false); go(2); }); }); }
      else if (q.step === 2) moorAt(sPilg, 'Take the pilgrims home', P.pilg, () => { sPilg.fs.forEach(f => { sPilg.g.add(f); f.visible = true; }); scene2(sPilg, [], () => res.pass(q.pay, 'The offering is made', ''), null, { land: sPilg.fs.map((f, i) => [f, pilgInBoat[i]]) }); });
      // Dec 22 (more hands-on): near the thaan, hold E (touch: Lamp) to set three clay lamps on the water for Bonbibi
      if (q.step === 1 && !busy) { const dT = Math.hypot(mx - P.thaan[0], mz - P.thaan[1]); q.dy = q.dy || 0; if (dT < 90 && q.dy < 3) { const k = hold('lp', 'Lamp', 1.6); window._holdN = q.dy + '/3'; if (k >= 1) { q.lp = 0; floatLamp(q.dy++, B); sfx.coin && sfx.coin(0.35); save(); }
          ui.objective('Set three lamps on the water for Bonbibi', q.dy + ' of 3 \u00b7 ' + (k > 0.02 ? 'lighting ' + Math.round(k * 100) + '%' : press('Lamp', 'light one')) + ' \u00b7 the thaan is ' + Math.round(dT) + ' m on', null); } }
      for (const D of diyas) if (D.g.visible) { D.g.position.x += Math.sin(env.t * 0.2 + D.ph) * 0.03 * dt; D.g.position.y = (env.tide || 0) + 0.03 + Math.sin(env.t * 1.4 + D.ph) * 0.02; D.gl.s.material.opacity = 0.8 + 0.12 * Math.sin(env.t * 9 + D.ph * 3); }
      bbFlies.tick(dt);
      if (bonbibi.g && bonbibi.op > 0) { bonbibi.lg.material.opacity = bonbibi.op * (0.85 + 0.15 * Math.sin(env.t * 9)); if (bonbibi.fx && bonbibi.div > 0) bonbibi.fx.tick(dt, env.t); if (bonbibi.R && bonbibi.R.mix) bonbibi.R.mix.update(dt); /* her idle and walk play (she is not in the mission's cast list) */ if (bonbibi.R && bonbibi.R.g) bonbibi.R.g.position.y = bonbibi.lift + Math.sin(env.t * 1.3) * 0.04 * bonbibi.div; const dr = bonbibi.deer; if (dr) { dr.pose(bonbibi.walk ? 'walk' : 'look', dt, 0.9); dr.glow(); } bbGround(); }
    } else if (q.id === 'ransom') {
      if (q.step === 0) moorAt(sFish, 'Go to the jele camp: Monir has taken a fisherman', P.fish, () => scene2(sFish, [[LN.r1, 0], [LN.r2], [LN.r3, 0]], () => { go(1); setupRansom(); }));
      else if (q.step === 1) { if (!dak[0].g.visible) setupRansom(); const lampOn = !res.lampOff(), eng = res.engine(), D = dak[0], dG = Math.hypot(mx - D.x, mz - D.z), dC = Math.hypot(mx - poach.x, mz - poach.z);
        for (const d of dak) if (d.beam) d.beam.rotation.z = Math.sin(env.t * 0.5 + d.ph) * 0.4;
        obj(lampOn ? 'Take the ransom to Monir\u2019s boat' : 'Lantern out: slip past Monir\u2019s boat to Jamal', lampOn ? [D.x, D.z] : [poach.x, poach.z], lampOn ? 'or put the lantern out (L) and steal him back' : 'keep to the far bank, no engine');
        if (lampOn && !busy && dG < 300) ask('lampchoice');
        if (!lampOn && !busy && dG < 60 && dC > 12) watch(dG < 23 ? 'Too close to Monir' : 'Slip past Monir', 1 - (dG - 17) / 43, Math.round(dG) + ' m', dG < 23);
        if (!busy) { if (lampOn && dG < 26) runScene(ST.dark([faceShot(D.fs[0], LN.r4, 4.2), majhiShot(null, 2.2, headOf(D.fs[0]))]), D.g, () => { q.paid = 1; poach.fs[0].visible = false; go(3); });
          else if ((!lampOn && dG < (eng ? 80 : 17)) || (lampOn && dC < 14)) { sayNow(SAY.rseen, 3); go(5); ransomCaught(res); return; }
          else if (!lampOn && dC < 9 && hold('un', 'Untie', 3) < 1) ui.objective('Untie Jamal, quietly', q.un > 0.02 ? 'working the knot ' + Math.round(q.un * 100) + '%' : press('Untie', 'untie him'), null);
          else if (!lampOn && dC < 9) runScene(ST.dark([faceShot(poach.fs[0], LN.r5, 3.8)]), poach.g, () => { poach.fs[0].visible = false; homeward(B, P.fish); go(2); }); } }
      else if (q.step === 2) { if (!dak[0].g.visible) { setupRansom(); poach.fs[0].visible = false; } let near = 1e9; for (const d of dak) near = Math.min(near, Math.hypot(mx - d.x, mz - d.z));
        if (q.t < 7) obj('Slip away with Jamal before they notice', P.fish);
        else { if (!q.ch) { q.ch = 1; sayNow(SAY.rseen, 3); sfx.duck && sfx.duck(0.4, 2); } for (const d of dak) moveTo(d, mx, mz, 6.4, dt); res.setAlarm({ lamp: !res.lampOff(), eng: !res.engine() }); tgt = P.fish;
          chase(near); if (!busy) ui.objective('Pirates! Engine (hold Shift), lose them!', Math.round(near) + ' m behind you', null);
          if (near < 7) { go(5); ransomCaught(res); return; } if ((near > 170 || homeNear(P.fish, mx, mz)) && q.t > 14) { sayNow(SAY.lost, 3); for (const d of dak) d.g.visible = false; res.setAlarm(null); go(3); } } }
      else if (q.step === 3) moorAt(sFish, 'Bring Jamal home to the jele camp', P.fish, () => { for (const d of dak) d.g.visible = false; poach.g.visible = false; res.setAlarm(null); scene2(sFish, [[LN.r6, 0]], () => res.pass(q.paid ? 500 : q.pay, q.paid ? 'Jamal ransomed and home' : 'Jamal freed, the ransom saved', q.paid ? 'Monir kept the five thousand. Next time try it with the lantern out.' : ''), null, { land: [[comers[1], jamalInBoat]] }); });
    } else if (q.id === 'feast') { buildFeast(); const stB = { j: sBaw.j, g: sBaw.g, len: sBaw.len, fs: [sBaw.fs[1], bride] };
      const dCamp = Math.hypot(mx - CAMP[0], mz - CAMP[1]); if (FE.built) feastShow(((q.step >= 1 && q.step <= 4) || (q.step === 9 && isScene())) && dCamp < 700); // step 9 = caught: keep the camp up for the caught scene
      // the party: dancers on their clips, Monir clapping in his chair (until the music stops)
      if (FE.built) for (const d of [...FE.crowd || [], FE.drummer, FE.monir, FE.look]) { const R = d.f.userData.real; if (R && (d.job || d === FE.monir)) R.hands = q.cut && !d.keep ? null : d.job || (d.job = window._holds.clap(2)); } // what each one does with the hands (holds.js); they stop with the music
      if (FE.built && !q.cut) { for (const d of FE.dancers) if (d.f.userData.real && !d.on) { d.on = 1; d.clip = ''; clipOf(d, d.clip0 = d.clip0 || ['funnydancing_01', 'joyful_dance_with_hand_sway', 'funnydancing_02', 'funnydancing_03'][FE.dancers.indexOf(d)], 0); const R = d.f.userData.real; if (R.cur) R.cur.time = Math.random() * 4; }
        for (const d of FE.crowd || []) if (d.f.userData.real && !d.on) { d.on = 1; d.clip = ''; clipOf(d, d.clip0, 0); const R = d.f.userData.real; if (R.cur) R.cur.time = Math.random() * 4; }
        if (FE.monir.f.userData.real && !FE.monir.on) { FE.monir.on = 1; FE.monir.clip = ''; clipOf(FE.monir, 'sitting_clap', 0); }
        if (FE.drummer.f.userData.real && !FE.drummer.on) { FE.drummer.on = 1; FE.drummer.clip = ''; clipOf(FE.drummer, 'talk', 0); }
        if (FE.look.f.userData.real && !FE.look.clip) clipOf(FE.look, 'walking', 0);
        fireLight.intensity = FE.g.visible ? 16 + Math.sin(env.t * 13) * 1.8 + Math.sin(env.t * 7.3) * 1.2 : 0; }
      // firelight comes back from every side of the ring: a little warm fill so faces and her dress never go black against the flames
      if (FE.built && FE.g.visible) for (const d of [...FE.dancers, ...FE.crowd, FE.monir, FE.drummer, FE.look]) { const R = d.f.userData.real; if (R && !d.fill) { d.fill = 1; R.g.traverse(o => { if (o.isMesh && o.material.map) { const m = o.material; m.emissive.set('#ffa060'); m.emissiveMap = m.map; m.emissiveIntensity = d === FE.nach ? 0.45 : 0.16; m.needsUpdate = true; } }); } }
      if (FE.nach && FE.g.visible && !q.cut) { const N = FE.nach; N.f.rotation.y = N.ry + Math.sin(env.t * 0.23) * 1.1; } // she turns to every side of the ring
      if (FE.notes) { const N = FE.notes; N.m.visible = isScene() && q.step === 2 && !!q.film; if (N.m.visible) { N.t += dt; const o = FE.no || (FE.no = new THREE.Object3D()); for (let i = 0; i < 40; i++) { const h = Math.sin(i * 127.1) * 43758.5, a = (h - Math.floor(h)) * 6.283, p = (N.t * (0.16 + (i % 5) * 0.012) + i / 40) % 1; o.position.set(Math.cos(a) * (1.7 - p * 1.1) + Math.sin(N.t * 2 + i) * 0.12, 1.5 + Math.sin(Math.min(1, p * 3) * 1.57) * 1.1 - p * p * 2.6, Math.sin(a) * (1.7 - p * 1.1)); o.rotation.set(N.t * 5 + i, i, N.t * 3.1 + i * 2); o.updateMatrix(); N.m.setMatrixAt(i, o.matrix); } N.m.instanceMatrix.needsUpdate = true; } }
      if (FE.roast) FE.roast.rotation.x += dt * 0.45; // the chital turning on its spit
      if (q.step >= 1 && q.step <= 2 && dCamp < 360) { sfx.scene && sfx.scene('feast'); if ((q.mvT = (q.mvT || 0) - dt) <= 0) { q.mvT = 0.3; const fp = onFoot(), d2 = fp ? Math.hypot(fp.x - FE.cx, fp.z - FE.cz) : dCamp; sfx.musicVol && sfx.musicVol(fp ? Math.max(0.3, Math.min(1, 1.05 - d2 / 62)) : Math.max(0.05, 0.2 - d2 / 2000)); /* a faint party over the water; it only opens up once you are ashore and walking in */ } }
      if (q.step === 0) { bawShow(1); bride.visible = true; moorAt(sBaw, 'Go to the bawali ghat: the bride\u2019s family is waiting', P.bawali, () => scene2(stB, [[LN.d0, 1], [LN.d1, 0], [LN.d2], [LN.d3, 0]], () => { sBaw.fs[1].visible = false; bride.visible = false; go(1); }, null, { board: [[sBaw.fs[1], rafiqInBoat]] })); }
      else if (q.step === 1) { if (!FE.boats) { FE.boats = 1; feastBoats(); }
        const lampOn = !res.lampOff(); obj('Row to the pirates\u2019 landing deep in the north forest', P.dland, lampOn ? 'put the lantern out (L) before you get close' : 'lantern out · row quietly');
        if (!busy && !onFoot() && nearMoor(sDland, mx, mz, B)) startMoor({ j: sDland.j, len: sDland.len }, () => landScene());
        { const fp = onFoot(); if (fp && !busy && FE.built && !fp.intro && Math.hypot(fp.x - FE.cx, fp.z - FE.cz) < 130) { ashoreScene(fp); return; } } // Shawon Dec 22: he stepped ashore away from the landing and walked in: Rafiq never got out and nobody could catch him
        if (!busy && lampOn && dCamp < 240 && (q.lw = (q.lw || 0) - dt) <= 0) { q.lw = 7; sayNow(SAY.dlamp, 3.5); }
        if (!busy && lampOn && dCamp < 85) { watch('Lantern out!', (q.litT || 0) / 2.5, '', true); if ((q.litT = (q.litT || 0) + dt) > 2.5) { go(9); return feastCaught(res, 'light'); } } else q.litT = 0; // a moment's grace to put it out
        if (!busy && dCamp < 300 && !q.drum) { q.drum = 1; sayNow(SAY.drums, 4); } }
      else if (q.step === 2) { const R = FE.rafiq, K = FE.look, fp = onFoot();
        { const dFi = fp ? Math.hypot(fp.x - FE.cx, fp.z - FE.cz) : 99; if (dFi > 40) q.peek = 0; if (fp && !q.peek && !busy && dFi < 28) { q.peek = 1; q.film = 1; partyScene(fp); return; } if (!isScene()) q.film = 0; } // Shawon Dec 23: every time he comes near, the whole party plays as one film; then the sneaking goes on
        if (isScene()) return; // nothing moves on during the party scene
        if (!fp) { ask('ashore'); obj('Step ashore (F) and follow the drums', CAMP, 'Rafiq goes with you'); }
        else { tgt = CAMP; if (!busy) ui.objective('Sneak to the box behind Monir\u2019s chair', 'keep out of the firelight · let Rafiq draw the lookout off · ' + Math.round(Math.hypot(fp.x - FE.box.x, fp.z - FE.box.z)) + ' m', null); }
        // Rafiq: waits by the boat, then creeps ahead to a bush beside the lookout's beat and crouches there
        if (!fp && R.mode !== 'wait' && !busy && Math.hypot(B.x - q.bx, B.z - q.bz) > 12) { R.mode = 'wait'; R.f.visible = false; R.clip = ''; showCargo(); } // rowed off to land somewhere else: Rafiq is back in the boat
        if (R.mode === 'wait' && fp) { arrive(fp, !R.f.visible); R.mode = 'go'; showCargo(); [R.tx, R.tz] = FE.path(0.3, -4.5); R.stuck = 0; }
        if (R.mode === 'go') { clipOf(R, 'sneaky_walk'); const ox = R.x, oz = R.z, dg = walkTo(R, R.tx, R.tz, 1.25, dt); R.stuck = Math.hypot(R.x - ox, R.z - oz) < 0.2 * dt ? (R.stuck || 0) + dt : 0; if (dg < 0.3 || R.stuck > 1.5 || q.stone) { R.mode = 'hide'; clipOf(R, 'crouchlookaroundbow'); R.f.rotation.y = Math.atan2(K.x - R.x, K.z - R.z); } }
        // the lookout walks his beat across the path with the torch; a stone in the bushes draws him off for a while
        lookTick(dt);
        if (fp) { const dL = Math.hypot(fp.x - K.x, fp.z - K.z);
          if (!q.stone && ((R.mode === 'hide' && (dL < 19 || Math.hypot(fp.x - R.x, fp.z - R.z) < 6)) || (R.mode === 'go' && dL < 14))) { q.stone = 1; sayNow(SAY.stone, 3); setTimeout(() => { sfx.plop && sfx.plop(0.8); K.mode = 'noise'; [K.tx, K.tz] = FE.path(0.58, 17); K.t = 0; }, 1300); }
          // seen? the lookout's torch, the firelight, or brushing past a dancer or Monir
          const fx = -Math.sin(K.f.rotation.y + Math.PI) , fz = -Math.cos(K.f.rotation.y + Math.PI); const vx = fp.x - K.x, vz = fp.z - K.z, cosA = (vx * fx + vz * fz) / (dL || 1);
          if (!busy && (dL < 2.6 || (dL < 10 && cosA > 0.8 && K.mode !== 'noise'))) { go(9); return feastCaught(res, 'look'); }
          const dF = Math.hypot(fp.x - FE.cx, fp.z - FE.cz);
          if (!busy && !res.lampOff() && dF < 60) { watch('Lantern out!', (q.litF || 0) / 5, '', true); if (!q.litF) sayNow(SAY.dlamp, 3.5); if ((q.litF = (q.litF || 0) + dt) > 5) { go(9); return feastCaught(res, 'light'); } } else q.litF = 0; // a lantern carried up to the camp gives you away
          if (!busy && (dF < 8.2 || (FE.crowd || []).some(d => Math.hypot(fp.x - d.f.position.x, fp.z - d.f.position.z) < 2.2) || FE.dancers.some(d => Math.hypot(fp.x - d.f.position.x, fp.z - d.f.position.z) < 1.8) || Math.hypot(fp.x - FE.monir.f.position.x, fp.z - FE.monir.f.position.z) < 2.3)) { go(9); return feastCaught(res, 'camp'); }
          if (Math.hypot(fp.x - FE.box.x, fp.z - FE.box.z) < 1.8) { FE.box.loot.visible = false; FE.box.gl.s.visible = false; FE.carry = glow(fp.g, 0.3, 1.0, -0.25, 0.8, 0.8, false, '#ffd36a'); sayNow(SAY.grab, 2.5); sfx.coin && sfx.coin(1.4); q.stopT = 3.3; /* Jan 2: was 2.2, so Monir shouted over the last second of the majhi's own line */ homeward(B, P.bawali); /* Dec 31: the boat waits with its bow to the way out (it lay nose to the camp, in a khal too narrow to turn in) */ go(3); } } }
      else if (q.step === 3) { const fp = onFoot(), R = FE.rafiq; lookTick(dt);
        if (!q.cut && (q.stopT -= dt) <= 0) { q.cut = 1; q.wade = 0; q.slow = -2.4; /* time to read what to press */ sfx.scene && sfx.scene('danger'); sayNow(SAY.stop, 3.5); for (const d of FE.crowd || []) clipOf(d, 'idle'); clipOf(FE.monir, 'idle'); FE.monir.f.position.y += 0.02; clipOf(FE.drummer, 'idle');
          FE.ch = [...FE.dancers.slice(0, 3), FE.look].map(o => ({ o, x: o.f.position.x, z: o.f.position.z, f: o.f, clip: '' })); FE.ch.forEach(c => { c.f.userData.real ? c.f.userData.real.play('running', 0.3) : 0; }); FE.dancers[3].f.userData.real && FE.dancers[3].f.userData.real.play('idle', 0.4); R.mode = 'run'; }
        if (R.mode === 'run') { clipOf(R, 'running'); const ox = R.x, oz = R.z, db = walkTo(R, B.x, B.z, 3.6, dt); R.stuck = Math.hypot(R.x - ox, R.z - oz) < 0.5 * dt ? (R.stuck || 0) + dt : 0; if (db < 3 || R.stuck > 1) { R.mode = 'in'; R.clip = ''; ST.live('board', [[R.f, rafiqInBoat]], () => { if (R.mode === 'in') R.mode = 'boat'; showCargo(); }, { wade: 1, slow: 1.5 }); } }
        tgt = [mx, mz]; if (!busy) ui.objective(q.cut ? 'Run to the boat!' : 'Back to the boat, quietly…', fp ? Math.round(Math.hypot(fp.x - B.x, fp.z - B.z)) + ' m to the boat' : '', null);
        if (q.cut && fp && !busy) { const db = Math.hypot(fp.x - B.x, fp.z - B.z); q.r0 = Math.max(q.r0 || 1, db); if (db < 7.5) ask('board'); else watch('Run to the boat', 1 - db / q.r0, Math.round(db) + ' m', true); }
        // Dec 23 (Shawon: "If Maji runs, then the Monir's group will follow the Maji, but they won't catch Maji"): wading halves his speed, so a plain race was lost in the shallows.
        // While he runs they stay a few steps behind, closer in the water; if he walks or stops for longer than a moment they rush in and take him.
        if (FE.ch && fp && !busy) { const db = Math.hypot(fp.x - B.x, fp.z - B.z), wet = env.tide - fp.y > 0.08, grace = db < 7.5 ? 2.6 : 1.4;
          if (wet && !q.wade) { q.wade = 1; sayNow(ESC.wade, 2.6); }
          q.slow = fp.run ? (q.slow > 0 ? Math.max(0, q.slow - dt * 2) : q.slow || 0) : (q.slow || 0) + dt; const rush = q.slow > grace;
          for (const [i, c] of FE.ch.entries()) { const d0 = Math.hypot(fp.x - c.x, fp.z - c.z), keep = (wet ? 2.2 : 3.4) + i * 0.7, v = rush ? 3.6 : Math.max(0, Math.min(q.t < 4 ? 2.6 : 3.4, (d0 - keep) * 2)), d = chaseTo(c, fp.x, fp.z, v, dt, env.tide);
            clipOf(c, v > 0.4 ? 'running' : 'idle', 0.3); if (rush && d < 1.3) { go(9); return feastCaught(res, 'chase'); } } }
        if (!fp && q.t > 0.5) { if (R.mode === 'in') ST.flush(); R.f.visible = false; R.mode = 'boat'; q.still = q.eng = q.river = q.engT = q.gone = q.rowed = 0; q.can = 0; FE.tr = null; go(4); } }
      else if (q.step === 4) { // Dec 23, Shawon's rule: in the khal it is enough to keep the boat moving; on the big river the engine (oil) is needed, and once it has run they only follow
        if (!FE.boats || dakLost()) { FE.boats = 1; feastBoats(); }
        if (!FE.tr) { FE.tr = [[mx, mz]]; chaseBoats(mx, mz); dakShow(); sfx.scene && sfx.scene('danger'); res.setAlarm(null); }
        const T = FE.tr, tl = T[T.length - 1], fp = onFoot(); if (Math.hypot(mx - tl[0], mz - tl[1]) > 3) { T.push([mx, mz]); q.gone = (q.gone || 0) + 3; }
        const hw = MAP.hwAt(mx, mz); q.wide = hw >= 20 ? (q.wide || 0) + dt : 0; if (!q.river && ((q.gone > 60 && q.wide > 1.2) || q.gone > 260)) { q.river = 1; if (!q.eng && !busy) sayNow(ESC.river, 3.5); } // the khal is 10-18 m to each side, the river 20 and more
        if (res.engine()) q.eng = 1;
        const cans = window.majhiCans; if (!q.can && !busy) { q.can = 1; if (cans && !q.eng && cans() < 1) { cans(1); sayNow(ESC.can, 4.5); } else sayNow(ESC.row, 3.5); } // nobody is lost for want of oil
        const moving = !fp && (spd > 0.7 || window._rowing); if (!busy) q.still = moving ? Math.max(0, (q.still || 0) - dt * 3) : (q.still || 0) + dt; if (moving && spd > 1.5) q.rowed = 1;
        const grab = q.still > 5 && !q.eng, hunt = q.river && !q.eng; if (q.eng && moving && !busy) q.engT = (q.engT || 0) + dt; const tired = q.engT > 32;
        let near = 1e9; if (!busy) dak.forEach((d, i) => { const d0 = Math.hypot(mx - d.x, mz - d.z), keep = (q.eng ? 30 : 24) + i * 9; near = Math.min(near, d0);
          let v = grab ? 6.5 : hunt ? 7.4 : tired ? 0 : Math.max(0, Math.min(q.eng ? 5.2 : 6.8, (d0 - keep) * 0.5)); d.spd = (d.spd || 0) + (v - (d.spd || 0)) * Math.min(1, dt * 1.5);
for (let k = Math.min(T.length - 1, d.k + 40); k > d.k; k--) if (Math.hypot(T[k][0] - d.x, T[k][1] - d.z) < 6) { d.k = k; d.on = 1; break; } // they row in his track, so no bend or shallow stops them, and cut off his circles
          const cut = d0 < 16 && d.spd > 0, [ax, az] = cut ? [mx, mz] : T[Math.min(d.k + (d.on ? 1 : 0), T.length - 1)], da = Math.hypot(ax - d.x, az - d.z);
          if (d.spd > 0.05 && da > 0.3) { const ox = d.x, oz = d.z; if (!d.on || cut) { moveTo(d, ax, az, d.spd, dt); d.jam = Math.hypot(ax - d.x, az - d.z) > da - d.spd * dt * 0.2 ? (d.jam || 0) + dt : 0; if (d.jam > 1) { d.jam = 0.9; d.x = ox; d.z = oz; } }
            if ((d.on && !cut) || d.jam >= 0.9) { const st = Math.min(da, d.spd * dt), w = Math.atan2(-(ax - ox), -(az - oz)), e = Math.atan2(Math.sin(w - d.psi), Math.cos(w - d.psi)); place(d, ox + (ax - ox) / da * st, oz + (az - oz) / da * st, d.psi + e * Math.min(1, dt * 3)); } }
          if (d.beam) d.beam.rotation.z = Math.sin(env.t * 0.5 + d.ph) * 0.4; });
        // the men from the camp run along to the edge of the water
        let hand = 1e9; if (FE.ch && !busy) for (const c of FE.ch) { const ox = c.x, oz = c.z, d = d2(c, B), v = d < 60 && d > 1.2 ? 3 : 0; if (v) chaseTo(c, B.x, B.z, v, dt, env.tide); hand = Math.min(hand, d); clipOf(c, Math.hypot(c.x - ox, c.z - oz) > 0.4 * dt ? 'running' : 'idle', 0.3); }
        res.setAlarm(hunt ? { lamp: false, eng: !res.engine() } : null);
        tgt = P.bawali; if (!busy) { chase(near); if (hunt) window._watch.hi = true; else if (!q.eng && (!q.rowed || q.still > 1.5)) ask('rowaway');
          const back = Math.round(near) + ' m behind you'; if (hunt) ui.objective('The big river: start the engine (hold Shift) or they will catch you!', back, null);
          else if (q.eng) ui.objective('They can’t catch you now. Keep going until they give up', back, null); else ui.objective('Row out of the khal and don’t stop!', 'keep the engine for the big river · ' + back, null); }
        if (!busy && grab && hand < 7) { go(9); return feastCaught(res, 'still'); }
        if (!busy && (grab || hunt) && near < 5) { go(9); return feastBoatCaught(res, hunt); }
        if (!busy && ((near > 170 && q.river) || (tired && (near > 110 || q.engT > 45)))) { sayNow(SAY.lost, 3); for (const d of dak) d.g.visible = false; res.setAlarm(null); sfx.scene && sfx.scene('calm'); go(5); } }
      else if (q.step === 5) moorAt(sBaw, 'Take the gold home to the bride', P.bawali, () => { bawShow(1); bride.visible = true; sfx.scene && sfx.scene('relief');
        scene2(stB, [[LN.d8, 1], [LN.d9, 0]], () => res.pass(q.pay, 'The bride\u2019s gold brought home', q.t0lamp ? 'They nearly saw your light. Put the lantern out sooner (L).' : ''), null, { land: [[sBaw.fs[1], rafiqInBoat]] }); });
    } else if (q.id === 'crab') {
      for (const T of traps) T.g.visible = q.step === 1 && !T.got;
      if (q.step === 0) { bawShow(4); moorAt(sBaw, 'Meet the crab catcher at the village ghat', P.bawali, () => scene2(stCrab, [[LN.k1, 0], [LN.k2]], () => { traps.forEach(T => T.got = false); q.n = 0; q.left = FLOOD; go(1); })); }
      else if (q.step === 1) { if (q.left == null) { q.left = FLOOD; q.n = q.n || 0; } q.left -= dt; if (q.gl) traps.forEach((T, i) => { if (q.gl.includes(i)) T.got = true; }); /* lifted traps survive a map reload */ let best = null, bd = 1e9; for (const T of traps) { if (T.got) continue; const d = Math.hypot(mx - T.pt[0], mz - T.pt[1]); if (d < bd) { bd = d; best = T; } }
        if (best && bd > 30) { best = nextTrap(mx, mz, env.t); bd = Math.hypot(mx - best.pt[0], mz - best.pt[1]); }
        if (best) obj('Lift the crab traps before the flood: ' + q.n + ' of ' + traps.length, best.pt, 'flood in ' + fmtT(Math.max(0, q.left)));
        // Dec 22 (more hands-on): beside a stake, hold E (touch: Haul) about 2 s to pull the trap up hand over hand; drift off and the rope slips back
        const near = best && bd < 9 && spd < 2.2; if (near) { window._handsWant = 'Haul'; if (window._hands) { const p0 = q.pull || 0; q.pull = p0 + dt / 2.2; if (Math.floor(p0 * 3) !== Math.floor(q.pull * 3)) { sfx.splash && sfx.splash(0.3); window._water && window._water.step(best.pt[0] - OX, best.pt[1] - OZ, 0.5); } } else q.pull = Math.max(0, (q.pull || 0) - dt * 0.6); window._holdP = q.pull; window._holdN = q.n + '/' + traps.length;
          obj('Lift the crab traps before the flood: ' + q.n + ' of ' + traps.length, best.pt, (q.pull > 0.02 ? 'Hauling the rope ' + Math.round(Math.min(1, q.pull) * 100) + '%' : (document.body.classList.contains('touch') ? 'Hold Haul to pull the trap up' : 'Hold E to pull the trap up')) + ' · flood in ' + fmtT(Math.max(0, q.left))); } else { q.pull = 0; if (best && bd < 9 && !busy) ask('slow'); }
        if (near && q.pull >= 1) { q.pull = 0; best.got = true; q.n++; (q.gl = q.gl || []).push(traps.indexOf(best)); save(); sayNow(SAY.trap, 2.2); showCargo(); sfx.coin && sfx.coin(1); }
        if (!best || q.left <= 0) { if (q.left <= 0) sayNow(SAY.flood, 3.5); go(2); } }
      else if (q.step === 2) moorAt(sBaw, q.n ? 'Bring the traps back to the ghat' : 'The flood has covered the traps: go back', P.bawali, () => { bawShow(4); const n = q.n || 0, all = n === traps.length; if (!n) return res.fail('No traps lifted', 'The flood covered every trap. Slow down beside a stake and hold E (Haul on a phone) to pull each trap up.');
        scene2(stCrab, [[LN.k3, 0]], () => res.pass(n * 250, n + ' of ' + traps.length + ' crab traps brought in', all ? '' : 'The flood took ' + (traps.length - n) + ' of the ' + traps.length + ' traps. The engine (hold Shift) saves time on the open river.')); });
    } else if (q.id === 'ghost') { const gd = Math.hypot(mx - ghost.x, mz - ghost.z), lampOn = !res.lampOff(), eng = res.engine();
      const vanish = (why) => { ghost.g.visible = false; res.setAlarm(null); go(9); res.fail('The ghost boat vanished', why); };
      if (q.step === 0) moorAt(sFish, 'Go to the jele camp: fishermen are missing', P.fish, () => scene2(sFish, [[LN.gh1, 0], [LN.gh2], [LN.gh3, 0]], () => go(1)));
      else if (q.step === 1) { if (!ghost.route) { ghost.route = routeTo(field(P.glair), P.gstart); } if (!ghost.g.visible) { ghost.k = 0; place(ghost, P.gstart[0], P.gstart[1], 0); ghost.g.visible = true; ghost.lamp.visible = true; ghost.glow.s.visible = true; lair.g.visible = false; }
        obj('Find the lit boat drifting in the fog', P.gstart, 'look for a lantern on the water'); if (gd < 130) { sayNow(SAY.gsee, 3.5); go(2); } }
      else if (q.step === 2) { if (!ghost.route || !ghost.g.visible) { // after a map reload it drifts on from the point of its way about 55 m from the player
          ghost.route = routeTo(field(P.glair), P.gstart); let bk = 0, bd = 1e9; ghost.route.forEach(([x, z], i) => { const e = Math.abs(Math.hypot(x - mx, z - mz) - 55) - i * 0.05; if (e < bd) { bd = e; bk = i; } });
          ghost.k = bk; place(ghost, ghost.route[bk][0], ghost.route[bk][1], ghost.psi); ghost.g.visible = ghost.lamp.visible = ghost.glow.s.visible = true; lair.g.visible = false; return; }
        const R = ghost.route, k = Math.min(ghost.k, R.length - 1), [tx, tz] = R[k], dk = Math.hypot(tx - ghost.x, tz - ghost.z);
        if (gd < 115 && !busy) { const sp = gd < 40 ? 3.0 : 2.3; if (dk < 1.5) ghost.k++; else { const a = Math.atan2(-(tx - ghost.x), -(tz - ghost.z)); let da = a - ghost.psi; da = Math.atan2(Math.sin(da), Math.cos(da)); place(ghost, ghost.x + (tx - ghost.x) / dk * Math.min(dk, sp * dt), ghost.z + (tz - ghost.z) / dk * Math.min(dk, sp * dt), ghost.psi + da * Math.min(1, dt * 2)); } }
        tgt = [ghost.x, ghost.z]; if (!busy) ui.objective('Follow the lit boat without being seen', (lampOn ? 'put your lantern out (L) · ' : '') + 'stay 25 to 90 m behind · ' + Math.round(gd) + ' m', null);
        if (!busy) { const nr = gd < 32, fr = gd > 90, k = ghost.k / Math.max(1, R.length - 1); if (lampOn && gd < 160) watch('Lantern out!', (q.lt || 0) / 4, '', true); else watch(nr ? 'Too close' : fr ? 'Falling behind' : 'Good distance', k, Math.round(gd) + ' m', nr || fr); }
        if (lampOn && gd < 160) { if ((q.lt = (q.lt || 0) + dt) > 4) return vanish('Its light went out the moment it saw yours. Follow with your lantern out.'); } else q.lt = 0;
        if (eng && gd < 100) return vanish('It heard the engine. Row, don\u2019t motor, while you follow.');
        if (gd < 24 && (q.nw = (q.nw || 0) - dt) <= 0) { q.nw = 5; sayNow(SAY.gnear, 2.5); } if (gd < 14) return vanish('You came too close and it went dark. Keep 25 m or more behind it.');
        if (gd > 110) { q.far = (q.far || 0) + dt; if (q.far > 8 && (q.fw = (q.fw || 0) - dt) <= 0) { q.fw = 8; sayNow(SAY.gfar, 2.5); } if (gd > 260) return vanish('You lost it in the fog. Keep within 90 m.'); } else q.far = 0;
        if (ghost.k >= R.length - 1) { ghost.lamp.visible = false; ghost.glow.s.visible = false; lair.g.visible = true; sayNow(SAY.glair, 4); go(3); } }
      else if (q.step === 3) { lair.g.visible = true; lair.g.updateMatrixWorld(true); const lp = lair.g.getWorldPosition(new V3()), dl = Math.hypot(B.x - lp.x, B.z - lp.z);
        obj('Slip up to the pirates\u2019 boat and cut the jeles loose', [lp.x + OX, lp.z + OZ], lampOn ? 'lantern out (L)' : 'quietly, no engine');
        if (!busy && lampOn && dl < 160) watch('Lantern out!', 1 - (dl - 60) / 100, Math.round(dl) + ' m', true);
        if (!busy && ((lampOn && dl < 60) || (eng && dl < 90))) { sayNow(SAY.rseen, 3); go(4); q.alarm = 1; }
        else if (!busy && dl < 11 && spd < 2.2 && hold('ct', 'Cut', 3.2) < 1) ui.objective('Cut the jeles loose, quietly', q.ct > 0.02 ? 'cutting the rope ' + Math.round(q.ct * 100) + '%' : press('Cut', 'cut the rope'), null);
        else if (!busy && dl < 11 && spd < 2.2) { faceBoat(lair.fs, lair.g); runScene(ST.dark([faceShot(lair.fs[0], LN.gh4, 4.4), majhiShot(null, 2.2, headOf(lair.fs[0]))]), lair.g, () => { lair.fs.forEach(f => f.visible = false); homeward(B, P.fish); go(4); }); } }
      else if (q.step === 4) { if (q.t >= 0.3 && dakLost()) { wakeDak(mx, mz, 60, 110, mx, mz, 50); dakShow(); lair.g.visible = true; lair.fs.forEach(f => f.visible = false); }
        if (q.t < 0.3) { lair.g.updateMatrixWorld(true); const lp = lair.g.getWorldPosition(new V3()); wakeDak(lp.x + OX, lp.z + OZ, 8, 60, mx, mz, 16); dakShow(); lair.fs.forEach(f => f.visible = false); sfx.scene && sfx.scene('danger'); }
        let near = 1e9; for (const d of dak) near = Math.min(near, Math.hypot(mx - d.x, mz - d.z));
        if (q.t > 8) { for (const d of dak) { moveTo(d, mx, mz, 6.2, dt); if (d.beam) d.beam.rotation.z = Math.sin(env.t * 0.5 + d.ph) * 0.4; } res.setAlarm({ lamp: !res.lampOff(), eng: !res.engine() }); }
        tgt = P.fish; chase(near); if (!busy) ui.objective(q.t < 8 ? 'Go! Get the jeles away before the pirates wake' : 'Pirates! Engine (hold Shift), lose them!', Math.round(near) + ' m behind you', null);
        if (!busy && q.t > 8 && near < 6) { go(9); for (const d of dak) d.g.visible = false; res.setAlarm(null); return res.fail('Monir\u2019s men caught you', 'Run on the engine the moment they come, and use the narrow khals to lose them.'); }
        if ((near > 170 || homeNear(P.fish, mx, mz)) && q.t > 14) { sayNow(SAY.lost, 3); for (const d of dak) d.g.visible = false; res.setAlarm(null); sfx.scene && sfx.scene('calm'); go(5); } }
      else if (q.step === 5) moorAt(sFish, 'Bring the jeles home to the camp', P.fish, () => { ghost.g.visible = false; lair.g.visible = false; sfx.scene && sfx.scene('relief'); scene2(sFish, [[LN.gh5, 0]], () => res.pass(q.pay, 'The missing jeles brought home', ''), null, { land: [[comers[2], capsInBoat[0]], [comers[3], capsInBoat[1]]] }); });
    } else if (q.id === 'fever') { // ---------- Mission 12 (Dec 22): The fever night. Row a sick girl to the doctor through a storm ----------
      const touch = document.body.classList.contains('touch');
      if (q.step === 0) { mom.visible = kid.visible = true; const st = { j: sFish.j, g: sFish.g, len: sFish.len, fs: [mom, sFish.fs[0], kid] };
        moorAt(sFish, 'Someone is calling for help at the jele camp', P.fish, () => scene2(st, [[LN.m1, 0], [LN.m2, 1], [LN.m3], [LN.m4, 0]], () => { mom.visible = kid.visible = false; q.fv = 0.35; q.gu = 16; go(1); }, null, { dark: true })); }
      else if (q.step === 1) { if (q.fv == null) { q.fv = 0.35; q.gu = 16; } if (!q.d0) q.d0 = field(P.bazar)(mx, mz) || 2000; const left = field(P.bazar)(mx, mz) ?? 1e9; let ev = null; crossing = !busy;
        if (!busy) {
          if (!stormUp) { stormUp = true; sfx.storm && sfx.storm(true); sfx.scene && sfx.scene('storm'); }
          const dark = res.lampOff(); q.fv += dt * (dark ? 0.012 : 0.0055);
          // hold E (touch: Cloth): wet the cloth and lay it on her forehead. The oars rest while you do it, so the boat slows
          window._handsWant = 'Cloth'; window._holdLv = { v: q.fv, txt: (37 + q.fv * 5).toFixed(1) + '\u00b0', hi: q.fv > 0.68 }; feverInBoat.cloth.visible = !!window._hands || q.fv < 0.5;
          if (window._hands) { q.fv = Math.max(0.1, q.fv - dt * 0.075); const k = Math.max(0, 1 - dt * 0.7); B.vx *= k; B.vz *= k; if ((q.ws = (q.ws || 0) - dt) <= 0) { q.ws = 0.9; sfx.splash && sfx.splash(0.16); } if (q.fv < 0.3 && q.hot) { q.hot = 0; FN.tell(q, 'cool', 3); } }
          else if (q.fv > 0.68 && !q.hot && !FN.talking) { q.hot = 1; FN.tell(q, 'hot', 3.5); }
          // the rough journey: gusts that shove, spin or hold the boat (each blows the lantern out, L lights it again), crocodiles, fallen trees and the talk
          ev = FN.step(dt, { q, B, spd, env, res, left, dark }); { const sc = ev.danger ? 'danger' : 'storm'; if (q.sc !== sc) { q.sc = sc; sfx.scene && sfx.scene(sc); } }
          { const uf = -(B.vx * Math.sin(B.psi) + B.vz * Math.cos(B.psi)); if (uf > 1.5 && !window._hands && !ev.head) { B.vx -= Math.sin(B.psi) * 1.3 * dt; B.vz -= Math.cos(B.psi) * 1.3 * dt; } } // the gale is behind the boat: 2.7 km goes by faster than on a calm night
          if (q.lm > 0 && (q.lm -= dt) <= 0 && res.lampOff()) FN.tell(q, 'lamp', 3.2);
          if (!q.half && left < q.d0 * 0.45) { q.half = 1; save(); FN.line('mchild', 2.6); q.calm = 3.4; } if (q.calm > 0 && (q.calm -= dt) <= 0) FN.line('mcalm', 4);
          if ((q.sv = (q.sv || 0) - dt) <= 0) { q.sv = 4; save(); } }
        if (ev && ev.ask) ask(ev.ask); else if (res.lampOff() && q.fv < 0.68) ask('lampon'); const hot = q.fv > 0.68, tip = res.lampOff() ? 'light the lantern (' + (touch ? 'Lantern' : 'L') + ')' : (touch ? 'hold Cloth' : 'hold E') + (hot ? ': the wet cloth, now!' : ' to cool her');
        moorAt({ j: C.bazarJ(), len: 6, fs: [] }, 'Get the girl to the doctor at Modhu Bazar', P.bazar, () => { stormUp = false; sfx.storm && sfx.storm(false); go(2); C.doctorScene([LN.m5, LN.m6, LN.m7], () => res.pass(q.pay, 'The girl reached the doctor in time', '')); });
        if (!busy) { ui.objective(ev && ev.croc ? 'A crocodile! Strike the water with the oar!' : ev && ev.tree ? 'A fallen tree blocks the way: go round it on the ' + ev.tree : 'Get the girl to the doctor at Modhu Bazar', 'Fever ' + (37 + q.fv * 5).toFixed(1) + ' °C · ' + tip + ' · ' + distTxt(field(P.bazar), mx, mz, P.bazar), null);
          if (q.fv >= 1) { stormUp = false; sfx.storm && sfx.storm(false); go(9); return res.fail('The fever rose too high', 'You had to turn back to the camp. Rest the oars now and then to cool her with the wet cloth, and keep the lantern lit.'); } } }
    }
  }
  // Bonbibi for the offering: the Meshy figure (her face photo) with a warm glow, faded in at the thaan
  function makeBb() { const g = new THREE.Group(), mats = []; const R = window.castClone && window.castClone('bonbibi');
    const glowUp = (root, list) => root.traverse(o => { if (o.isMesh) { const m = o.material; m.transparent = true; m.opacity = 0; m.fog = false; m.emissive = new THREE.Color('#ffd9a0'); m.emissiveMap = m.map; m.emissiveIntensity = 0.5; m.needsUpdate = true; list.push(m); o.castShadow = false; } });
    if (R) { R.g.rotation.y = Math.PI; g.add(R.g); R.play && R.play('idle', 0); glowUp(R.g, mats); const W = window.warmObj && window.castClone('bonbibi'); if (W) { glowUp(W.g, []); window.warmObj(W.g); } } // warmObj takes a throwaway copy (it keeps it behind the camera for a few frames)
    else { const m = new THREE.MeshStandardMaterial({ color: '#f6ecd6', emissive: '#ffcf86', emissiveIntensity: 1.1, transparent: true, opacity: 0, fog: false }); mats.push(m); const b = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.5, 14), m); b.position.y = 0.75; g.add(b); const h = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 9), m); h.position.y = 1.6; g.add(h); }
    const ss = (size, col) => { const m = new THREE.SpriteMaterial({ map: C.glowTex || null, color: col, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false, opacity: 0 }); const sp = new THREE.Sprite(m); sp.scale.setScalar(size); g.add(sp); return sp; };
    const aura = ss(6, '#ffe2ad'); aura.position.y = 0.95; const lg = ss(1.4, '#ffcf80'); lg.position.set(0.3, 1.4, 0.35);
    // Dec 22 (Shawon): a deer with Bonbibi. A chital stag stands at her side, glowing with her, and lifts its head to her
    // Dec 23: the real spotted deer walks with her, in her light
    const deer = mkDeer(); deer.g.position.set(1.1, 0, 0.1); deer.g.rotation.y = Math.PI - 0.15; deer.g.scale.setScalar(0.95); g.add(deer.g); deer.glow = () => { if (deer.lit) return; let any = false; deer.g.traverse(o => { if (o.isMesh) { any = true; const m = o.material = o.material.clone(); m.transparent = true; m.opacity = bonbibi.op || 0; m.fog = false; m.emissive = new THREE.Color('#ffd9a0'); m.emissiveMap = m.map; m.emissiveIntensity = 0.22; m.needsUpdate = true; mats.push(m); o.castShadow = false; } }); if (any) deer.lit = true; }; deer.pose('look', 0.01); deer.glow();
    const fx = mkBbFx(); g.add(fx.g); if (window.warmObj) window.warmObj(mkBbFx().g); // warm the new shaders on a throwaway copy so the reveal does not stall
    g.traverse(o => o.userData.noGround = true); sThaanFig.g.add(g); g.position.set(1.5, 0, 2.2); g.visible = false;
    Object.assign(bonbibi, { g, mats, aura, lg, R, op: 0, fx, div: 0, lift: 0, deer }); }
  // Dec 22 (Shawon: "Bonbibi visible properly in a heavenly way for at least 6-7 seconds that will feel divine"):
  // a shaft of light from the canopy, a halo behind her head, a glowing ring at her feet and golden motes rising round her
  function mkBbFx() { const g = new THREE.Group(), add = m => { m.blending = THREE.AdditiveBlending; m.transparent = true; m.depthWrite = false; m.fog = false; m.opacity = 0; return m; };
    const cv = (n, draw) => { const c = document.createElement('canvas'); c.width = c.height = n; draw(c.getContext('2d'), n); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
    // a round, soft shaft: bright where the eye looks through its middle, gone at its edges; only the far half is drawn, so she stands in front of it
    const shM = add(new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { o: { value: 0 }, tm: { value: 0 } }, vertexShader: 'varying vec3 n,e; varying float h,a; void main(){ n = normalize(normalMatrix * normal); vec4 p = modelViewMatrix * vec4(position, 1.); e = normalize(p.xyz); h = uv.y; a = uv.x; gl_Position = projectionMatrix * p; }',
      fragmentShader: 'uniform float o,tm; varying vec3 n,e; varying float h,a; void main(){ float f = pow(abs(dot(normalize(n), normalize(e))), 2.6), r = .72 + .28 * sin(a * 75.4 + tm * .5) * sin(a * 31.4 - tm * .3); float v = smoothstep(1., .55, h) * smoothstep(0., .05, h) * (.45 + .55 * (1. - h)); gl_FragColor = vec4(vec3(1., .8, .47) * f * r * v * o, 1.); }' }));
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.7, 13, 48, 1, true), shM); shaft.position.y = 6.4; shaft.onBeforeRender = () => { shM.uniforms.o.value = shM.opacity * 1.5; shM.uniforms.tm.value = performance.now() / 1000; }; g.add(shaft);
    const ringT = cv(256, (x, n) => { const c = n / 2; for (let k = 0; k < 48; k++) { const a = k / 48 * 6.283, l = k % 2 ? 0.34 : 0.46; x.strokeStyle = `rgba(255,226,160,${k % 2 ? 0.35 : 0.6})`; x.lineWidth = k % 2 ? 1.5 : 2.5; x.beginPath(); x.moveTo(c + Math.cos(a) * c * 0.2, c + Math.sin(a) * c * 0.2); x.lineTo(c + Math.cos(a) * c * l * 2, c + Math.sin(a) * c * l * 2); x.stroke(); }
      const gr = x.createRadialGradient(c, c, c * 0.3, c, c, c * 0.62); gr.addColorStop(0, 'rgba(255,230,170,0)'); gr.addColorStop(0.55, 'rgba(255,236,190,.95)'); gr.addColorStop(0.7, 'rgba(255,214,140,.4)'); gr.addColorStop(1, 'rgba(255,200,120,0)'); x.fillStyle = gr; x.beginPath(); x.arc(c, c, c * 0.62, 0, 6.283); x.fill(); });
    const halo = new THREE.Sprite(add(new THREE.SpriteMaterial({ map: ringT, color: '#ffe2a8' }))); halo.scale.setScalar(1.25); halo.position.set(0, 1.5, 0.32); g.add(halo);
    const disc = new THREE.Mesh(new THREE.PlaneGeometry(3, 3).rotateX(-Math.PI / 2), add(new THREE.MeshBasicMaterial({ map: ringT, color: '#ffd98f' }))); disc.position.y = 0.03; g.add(disc);
    const N = 160, pos = new Float32Array(N * 3), sd = []; for (let i = 0; i < N; i++) { const a = Math.random() * 6.283, r = 0.3 + Math.random() * 1.3; sd.push([a, r, Math.random() * 3.2, 0.25 + Math.random() * 0.5]); }
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const motes = new THREE.Points(pg, add(new THREE.PointsMaterial({ map: C.glowTex || null, color: '#ffd889', size: 0.11, sizeAttenuation: true }))); motes.frustumCulled = false; g.add(motes);
    const tick = (dt, t) => { for (let i = 0; i < N; i++) { const s = sd[i]; s[2] = (s[2] + dt * s[3]) % 3.2; const a = s[0] + t * 0.25; pos[i * 3] = Math.cos(a) * s[1]; pos[i * 3 + 1] = s[2]; pos[i * 3 + 2] = Math.sin(a) * s[1]; } pg.attributes.position.needsUpdate = true;
      halo.material.rotation = t * 0.15; disc.rotation.y = -t * 0.2; };
    tick(0, 0); return { g, shaft, halo, disc, motes, tick }; }
  // how strongly the light is on her: d 0..1 (shaft, halo, ring, motes), plus her own glow
  const setDiv = d => { const f = bonbibi.fx; if (!f) return; bonbibi.div = d; f.shaft.material.opacity = 0.42 * d; f.halo.material.opacity = 0.95 * d; f.disc.material.opacity = 0.75 * d; f.motes.material.opacity = d; for (const m of bonbibi.mats) if (m.emissive && m.emissiveMap) m.emissiveIntensity = (m.userData.e0 ?? (m.userData.e0 = m.emissiveIntensity)) + 0.45 * d; };
  // turn her to face the boat (her model looks down her group's -z)
  const bbFaceBoat = () => { const b = getB ? getB() : null, g = bonbibi.g; if (!b || !g || !g.parent) return; g.parent.updateMatrixWorld(true); const L = g.parent.worldToLocal(new THREE.Vector3(b.x, 0, b.z)); g.rotation.y = Math.atan2(L.x - g.position.x, L.z - g.position.z) + Math.PI; };
  // Dec 22 (Shawon: "Bonbibi can come walking with the deer and go away walking and vanish"): she walks a path in her shrine's space, facing the way she goes
  const bbDir = () => { const b = getB ? getB() : null, g = bonbibi.g; g.parent.updateMatrixWorld(true); const L = g.parent.worldToLocal(new THREE.Vector3(b.x, 0, b.z)); const dx = L.x - bonbibi.home.x, dz = L.z - bonbibi.home.z, d = Math.hypot(dx, dz) || 1; return [dx / d, dz / d]; };
  const bbPath = (a, b, u) => { const g = bonbibi.g, e = u * u * (3 - 2 * u) * 0.35 + u * 0.65; g.position.set(a[0] + (b[0] - a[0]) * e, g.position.y, a[1] + (b[1] - a[1]) * e); const want = Math.atan2(b[0] - a[0], b[1] - a[1]) + Math.PI; let da = want - g.rotation.y; da = Math.atan2(Math.sin(da), Math.cos(da)); g.rotation.y += da * Math.min(1, 0.12 + u * 2); };
  const bbAnim = k => { const R = bonbibi.R; if (R && R.play) R.play(k, 0.5); bonbibi.walk = k === 'walking' ? 1 : 0; };
  const setBb = o => { bonbibi.op = o; for (const m of bonbibi.mats) m.opacity = o; bonbibi.aura.material.opacity = o * 0.5; bonbibi.lg.material.opacity = o; bonbibi.g.visible = o > 0.005; };
  const bbGround = (k = 0.2) => { const g = bonbibi.g; if (!g || !g.parent) return; const w = g.parent.localToWorld(new THREE.Vector3(g.position.x, 0, g.position.z)); g.position.y += (gY(w.x, w.z) - w.y - g.position.y) * k; };
  // Dec 23 (Shawon: "fade away as firefly inside the forest"): she and her deer come apart into fireflies that drift on between the trees, blink, and go out one by one
  const bbFlies = (() => { const N = 190, LIFE = 15, G = new THREE.BufferGeometry(), pos = new Float32Array(N * 3), col = new Float32Array(N * 3), D = []; let P = null, t = -1;
    G.setAttribute('position', new THREE.BufferAttribute(pos, 3)); G.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const start = side => { const g = bonbibi.g; if (!g || !g.parent) return; if (!P) { P = new THREE.Points(G, flyCloud(THREE)); P.frustumCulled = false; P.userData.noGround = true; }
      g.parent.add(P); g.updateMatrixWorld(true); D.length = 0; t = 0; P.visible = true;
      for (let i = 0; i < N; i++) { const deer = i % 4 === 0, a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * (deer ? 0.32 : 0.27), p = g.parent.worldToLocal(g.localToWorld(new THREE.Vector3((deer ? 1.1 : 0) + Math.cos(a) * r, deer ? 0.35 + Math.random() * 0.8 : 0.1 + Math.random() * 1.6, (deer ? 0.1 : 0) + Math.sin(a) * r * (deer ? 1.7 : 1))));
        const far = 1.5 + Math.random() * 8; D.push({ p, dx: side * far + (Math.random() - 0.5) * (2 + far * 0.8), dy: 0.2 + Math.random() * 2.6, dz: far, d: Math.random() * 1.8, s: 5 + Math.random() * 5, ph: Math.random() * 6.283, f: 1.6 + Math.random() * 2.2, end: LIFE - 5 + Math.random() * 5 }); } };
    const tick = dt => { if (t < 0) return; t += dt; if (t > LIFE) return stop(); for (let i = 0; i < N; i++) { const q = D[i], u = Math.max(0, Math.min(1, (t - q.d) / q.s)), e = 1 - (1 - u) * (1 - u), w = Math.min(1, u * 3), k = i * 3;
        pos[k] = q.p.x + q.dx * e + Math.sin(t * 0.9 + q.ph) * 0.28 * w; pos[k + 1] = q.p.y + q.dy * e + Math.sin(t * 1.3 + q.ph * 2) * 0.2 * w; pos[k + 2] = q.p.z + q.dz * e + Math.cos(t * 0.7 + q.ph) * 0.28 * w;
        const on = Math.min(1, t * 1.6) * Math.max(0, Math.min(1, (q.end - t) / 1.2)), b = on * (1 - w * 0.7 * (0.5 + 0.5 * Math.sin(t * q.f + q.ph))) * 1.1; col[k] = b * (1 - 0.2 * w); col[k + 1] = b * 0.95; col[k + 2] = b * (0.5 - 0.3 * w); } // gold as she is, then the yellow-green of real fireflies
      G.attributes.position.needsUpdate = G.attributes.color.needsUpdate = true; };
    const stop = () => { t = -1; if (P) P.visible = false; };
    return { start, tick, stop, get t() { return t; } }; })();
  function shrineScene(fin) { const st = sThaan, len = st.len, s = getMoor() ? getMoor().side : 1; faceBoat(st.fs, st.g); const gp = st.fs[0];
    // the pilgrims turn to face the shrine while they pray
    // they leave the jetty and gather at the shrine's other side: the two women kneel down, grandfather stands with them
    const pos0 = st.fs.map(f => [f.position.x, f.position.y, f.position.z]), toShrine = () => st.fs.forEach((f, k) => { const p = [[1.7, 4.7], [2.95, 5.35], [3.6, 5.75]][k]; f.position.set(p[0] * s, 0, p[1]); st.g.updateMatrixWorld(true); const w = st.g.localToWorld(new V3(f.position.x, 0, f.position.z)); f.position.y = gY(w.x, w.z) - w.y; f.rotation.y = Math.atan2(0 - f.position.x, 8.0 - f.position.z); f.userData.pray = () => st.g.localToWorld(prayAt.set(0, 1.5, 8)); /* palms together, eyes on the shrine */ const R = f.userData.real; if (k && R && R.sit) R.sit(); });
    const bbAt = () => bonbibi.g.getWorldPosition(new V3()).add(_up);
    // the eye stands on the open ground beside the path, on the pilgrims' side: z inland, x a little toward the shrine
    const bbView = (z, x) => () => { const w = st.g.localToWorld(new V3(-s * (3.3 - x), 0, z)); w.y = Math.max(w.y + 1.75, gY(w.x, w.z) + 1.5); return w; };
    const bbPt = h => () => bonbibi.g.getWorldPosition(new V3()).add(new V3(0, h + (bonbibi.lift || 0), 0));
    const shots = [{ dur: 4.4, cam: [[s * 6.5, 3.0, -len - 3.5], [s * 3.6, 2.7, -len + 0.4]], at: [[0, 2.7, 6.4]], act: () => st.fs.forEach((f, k) => { const R = f.userData.real; if (k && R && R.sit && !R.sitQ) R.sit(); }), start: () => { sfx.scene && sfx.scene('calm'); toShrine(); } },
      faceShot(gp, LN.o3, 4.2), { dur: 2.6, cam: [[-s * 0.8, 2.95, 1.9], [-s * 0.45, 2.9, 3.3]], at: [[0, 2.8, 6.6]], start: toShrine },
      // Dec 23 (Shawon: "won't come that close, will come a little closer and then a few moments later will go distance and fade away as firefly inside the forest"):
      // she forms among the trees behind the clearing and walks only to its far edge; the eye stays on the pilgrims' side the whole time
      { dur: 6.6, cam: [bbView(2.0, 0.6), bbView(2.6, 0.4)], at: [bbPt(1.0), bbPt(1.05)], start: () => { if (!bonbibi.g || (!bonbibi.R && window.castClone && window.castClone('bonbibi'))) { if (bonbibi.g) bonbibi.g.removeFromParent(); makeBb(); }
          const h = bonbibi.home = new V3(-s * 4.4, 0.5, 11.2); bonbibi.from = [h.x - s * 1.4, h.z + 4.3]; bonbibi.to = [h.x, h.z];
          const g = bonbibi.g; g.position.set(bonbibi.from[0], 0.5, bonbibi.from[1]); bbGround(1); g.rotation.y = Math.atan2(bonbibi.to[0] - bonbibi.from[0], bonbibi.to[1] - bonbibi.from[1]) + Math.PI; bonbibi.lift = 0; bbFlies.stop(); bbAnim('walking'); sfx.scene && sfx.scene('wonder'); sfx.bell && sfx.bell(0.8); },
        act: u => { setDiv(Math.min(1, u * 1.6)); setBb(Math.max(0, Math.min(1, u * 2.4))); const w = Math.min(1, u / 0.82); bbPath(bonbibi.from, bonbibi.to, w); if (u > 0.82 && bonbibi.walk) bbAnim('idle'); if (u > 0.82) { const g = bonbibi.g, r0 = g.rotation.y; bbFaceBoat(); const want = g.rotation.y; let da = want - r0; da = Math.atan2(Math.sin(da), Math.cos(da)); g.rotation.y = r0 + da * 0.08; } } },
      // she stands there for a few moments, whole and far off, in her light; the eye only leans in a little
      { dur: 6.5, cam: [bbView(3.4, 0.2), bbView(4.4, 0)], at: [bbPt(0.95), bbPt(1.05)], start: () => { setBb(1); bbAnim('idle'); bbFaceBoat(); setTimeout(() => sfx.bell && sfx.bell(1), 400); setTimeout(() => sfx.bell && sfx.bell(0.7), 3200); }, act: u => { setDiv(1); setBb(1); bonbibi.lift = 0.12 * Math.min(1, u * 1.5); } },
      majhiShot(LN.o4, 3.0, bbAt),
      // she turns and walks away between the trees; on the way she and the deer come apart into fireflies, which drift on into the forest
      { dur: 9.5, cam: [bbView(3.0, 0.3), bbView(3.8, 0.1)], at: [bbPt(1.1), () => st.g.localToWorld(new V3(-s * 6.2, 1.9, 17))], start: () => { const h = bonbibi.home; bonbibi.from = [bonbibi.g.position.x, bonbibi.g.position.z]; bonbibi.to = [h.x - s * 1.7, h.z + 5.4]; bonbibi.gone = false; bbAnim('walking'); },
        act: u => { bonbibi.lift = 0.12 * Math.max(0, 1 - u * 6); bbPath(bonbibi.from, bonbibi.to, Math.min(1, u * 1.5)); if (u > 0.42 && !bonbibi.gone) { bonbibi.gone = true; bbFlies.start(-s * 0.35); sfx.bell && sfx.bell(0.5); } setBb(1 - Math.max(0, Math.min(1, (u - 0.42) / 0.2))); setDiv(Math.max(0, 1 - Math.max(0, u - 0.2) * 2.6)); } },
      faceShot(gp, LN.o5, 3.8)];
    // Dec 30: they climb out at the thaan, and back in when it is over
    const ST = window._steps, prs = st.fs.map((f, k) => [f, pilgInBoat[k]]), up = () => st.fs.forEach((f, k) => { f.position.set(...pos0[k]); f.userData.pray = null; const R = f.userData.real; if (R && R.stand) R.stand(); }), bs = ST.shot('board', prs, st, getMoor), bst = bs.start; bs.start = () => { up(); bst(); }; shots.unshift(ST.shot('land', prs, st, getMoor)); shots.push(bs); ST.hold(true);
    runScene(shots, st.j.g, () => { ST.hold(false); st.fs.forEach((f, k) => { f.position.set(...pos0[k]); f.userData.pray = null; const R = f.userData.real; if (R && R.stand) R.stand(); }); setBb(0); setDiv(0); bonbibi.lift = 0; bbAnim('idle'); const m = getMoor(); if (m && !m.release) m.release = true; fin(); }); }
  const _up = new THREE.Vector3(0, 1.1, 0), prayAt = new THREE.Vector3();
  function setupBlock() { const F = field(P.bazar), d0 = F(...P.fish) ?? 2000; let x = P.fish[0], z = P.fish[1];
    for (let k = 0; k < 600; k++) { const n = stepOn(F, x, z, 6); if (!n) break; x = n[0]; z = n[1]; if ((F(x, z) ?? 0) < d0 * 0.5) break; }
    const n2 = stepOn(F, x, z, 30) || [x + 20, z]; const psi = Math.atan2(-(n2[0] - x), -(n2[1] - z));
    [[x, z], snap(n2[0], n2[1])].forEach(([px, pz], i) => { const D = dak[i]; place(D, px, pz, psi + Math.PI + (i ? 0.6 : -0.4)); D.hx = px; D.hz = pz; D.ph = i * 2; D.g.visible = true; }); }
  // Mission 7: Monir's boat lies against the bank on the way in, the second boat beside it, and Jamal sits tied in a dinghy at the end of the khal
  function setupRansom() { const F = field(P.fish); let x = P.hide[0], z = P.hide[1]; for (let k = 0; k < 9; k++) { const n = stepOn(F, x, z, 6); if (!n) break; x = n[0]; z = n[1]; }
    const [lx, lz] = L(x, z); let px = lx, pz = lz; for (let k = 0; k < 80 && bankD(px, pz) < -5; k++) { const [nx, nz] = bankN(px, pz); px += nx * 0.5; pz += nz * 0.5; } const gx = px + OX, gz = pz + OZ, psi = Math.atan2(-(P.fish[0] - gx), -(P.fish[1] - gz));
    place(dak[0], gx, gz, psi); const s2 = snap(gx + Math.cos(psi) * 7, gz - Math.sin(psi) * 7); place(dak[1], s2[0], s2[1], psi + 0.5); dak.forEach((D, i) => { D.hx = D.x; D.hz = D.z; D.ph = i * 2; D.g.visible = true; });
    place(poach, P.hide[0], P.hide[1], psi + 1.2); poach.g.visible = true; poach.fs[0].visible = true; if (poach.fs[1]) poach.fs[1].visible = false; }
  function ransomCaught(res) { const D = dak[0], f = D.fs[0]; res.setAlarm(null);
    runScene([faceShot(f, LN.r7, 4), majhiShot(null, 2.2, headOf(f))], D.g, () => { for (const d of dak) d.g.visible = false; poach.g.visible = false; res.fail('Monir caught you', 'He took the ransom and kept Jamal. Lantern out, no engine, and stay well clear of his boat, or simply pay.'); }); }
  function setupCaught(B, res) { const D = dak[0], f = D.fs[0]; for (const d of dak) d.spd = 0; res.setAlarm(null);
    runScene([faceShot(f, LN.c1, 3.6), majhiShot(null, 2.2, headOf(f)), faceShot(f, LN.c2, 3.6)], D.g, () => { for (const d of dak) d.g.visible = false; res.fail('Monir\u2019s men took the shutki', 'Put the lantern out early, keep to the khals, and run on the engine the moment they see you.'); }); }
  function lookTick(dt) { const K = FE.look; if (!K || !K.f.userData.real && !K.f) return;
    if (K.mode === 'patrol') { const [ax, az] = FE.path(0.5, -7), [bx, bz] = FE.path(0.5, 7), tx = K.leg > 0 ? bx : ax, tz = K.leg > 0 ? bz : az;
      if (K.pause > 0) { K.pause -= dt; clipOf(K, 'idle'); } else { clipOf(K, 'walking'); const ox = K.x, oz = K.z, dg = walkTo(K, tx, tz, 1.0, dt); K.stuck = Math.hypot(K.x - ox, K.z - oz) < 0.3 * dt ? (K.stuck || 0) + dt : 0; if (dg < 0.3 || K.stuck > 0.4) { K.leg = -K.leg; K.pause = 2.2; K.stuck = 0; } } }
    else if (K.mode === 'noise') { if (walkTo(K, K.tx, K.tz, 1.35, dt) < 0.4) { clipOf(K, 'idle'); K.t += dt; if (K.t > 0.2 && !K.said) { K.said = 1; sayNow(SAY.look, 3); } if (K.t > 16) { K.mode = 'patrol'; K.said = 0; } } else clipOf(K, 'walking'); } }
  function feastBoats() { const [x, z] = L(...P.dland); const [nx, nz] = bankN(x, z); const tx = -nz, tz = nx; // along the khal
    const F = field(P.bawali), a = snap(P.dland[0] + tx * 17, P.dland[1] + tz * 17), b = snap(P.dland[0] - tx * 17, P.dland[1] - tz * 17), up = (F(...a) ?? 0) > (F(...b) ?? 0) ? 1 : -1; // both on the inland side: never between him and the way home
    const spots = [snap(P.dland[0] + up * tx * 26, P.dland[1] + up * tz * 26), snap(P.dland[0] + up * tx * 38, P.dland[1] + up * tz * 38)];
    spots.forEach(([sx2, sz2], i) => { const D = dak[i]; place(D, sx2, sz2, Math.atan2(-tx, -tz) + (i ? Math.PI : 0)); D.hx = D.x; D.hz = D.z; D.ph = i * 2; D.g.visible = true; D.fs.forEach(f => f.visible = false); if (D.beam) D.beam.visible = false; }); }
  // the chase begins: a boat that lies ahead of him on the way home, or too far off, starts from open water behind him
  function chaseBoats(mx, mz) { const F = field(P.bawali), f0 = F(mx, mz) ?? 0, c = []; for (let r = 24; r <= 70; r += 3) for (let a = 0; a < 24; a++) { const x = mx + Math.cos(a / 24 * 6.283) * r, z = mz + Math.sin(a / 24 * 6.283) * r, f = F(x, z); if (wetAt(x, z) && f != null && f > f0 + r * 0.6) c.push([x, z, r]); }
    dak.forEach((d, i) => { d.k = 0; d.spd = 0; d.on = 0; d.jam = 0; const dd = Math.hypot(d.x - mx, d.z - mz); if ((F(d.x, d.z) ?? 0) > f0 && dd < 70) return; const o = dak[1 - i], p = c.find(q => Math.hypot(q[0] - o.x, q[1] - o.z) > 8); if (p) place(d, p[0], p[1], Math.atan2(-(mx - p[0]), -(mz - p[1]))); }); }
  function resetFeast() { FE.tr = null;  FE.boats = 0; FE.ch = null; if (!FE.built) return; FE.sx = FE.sx0; FE.sz = FE.sz0; for (const d of FE.crowd || []) d.on = 0; FE.box.loot.visible = true; FE.box.gl.s.visible = true; if (FE.carry) { FE.carry.s.removeFromParent(); FE.carry = null; }
    const K = FE.look; [K.x, K.z] = FE.path(0.5, 0); K.mode = 'patrol'; K.leg = 1; K.pause = 0; K.said = 0; K.f.position.set(K.x, gY(K.x, K.z), K.z); K.clip = '';
    const R = FE.rafiq; [R.x, R.z] = FE.path(0.02, 0); R.mode = 'wait'; R.f.visible = false; R.clip = ''; R.f.position.set(R.x, gY(R.x, R.z), R.z);
    for (const d of FE.dancers) { d.f.position.set(d.home[0], gY(d.home[0], d.home[1]), d.home[1]); d.f.rotation.y = d.ry; d.on = 0; } FE.monir.on = 0; FE.drummer.on = 0; feastShow(false); }
  // Shawon Dec 22: when you are caught, show it: Monir's verdict, then the majhi and Rafiq hung from the frame beside the roasting chital while the party goes on
  function hangUp() { const H = FE.hang; if (!H) return []; if (!H.men.length) {
      const W = window.makeWalker && window.makeWalker(), R = window.castClone && window.castClone('crew1');
      if (W) W.mix.update(0.01); if (R) R.mix.update(0.01); // the standing idle first: arms down
      [W && W.g, R && R.g].forEach((g, k) => { if (!g) return; const m = hangMan(THREE, g, { turn: k === 0 ? Math.PI : 0 /* the walker model faces the other way */, ropeM: H.ropeM, seed: k, cut: k === 0, ank: k ? [0.058, 0.078] : [0.03, 0.045], head: k ? [0.34, 0.22, -0.08] : [0.4, -0.2, 0.09] }); m.pivot.position.set(H.slots[k], 2.8, 0); H.g.add(m.pivot); H.men.push(m); }); }
    H.men.forEach(m => m.pivot.visible = true); return H.men; }
  function feastCaught(res, why) { const M = FE.monir.f; sfx.scene && sfx.scene('danger'); res.setAlarm(null);
    const H = FE.hang, fp = onFoot(), hp = (x, y, z) => () => H.g.localToWorld(new V3(x, y, z));
    const over = (back, y, side) => () => { const a = H.g.getWorldPosition(new V3()), b = FE.spit.getWorldPosition(new V3()), dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1, x = b.x + dx / l * back - dz / l * side, z = b.z + dz / l * back + dx / l * side; return new V3(x, gY(x, z) + y, z); };
    let men = []; const sway = (u, dt) => men.forEach(m => m.tick(dt));
    const setup = () => { men = hangUp(); if (fp && fp.g) fp.g.visible = false; if (FE.rafiq) FE.rafiq.f.visible = false; if (S.q) S.q.cut = 0; for (const d of [...FE.dancers, ...(FE.crowd || [])]) if (d.f.userData.real) { d.clip = ''; clipOf(d, d.clip0 || 'funnydancing_01', 0.3); } if (FE.monir.f.userData.real) { FE.monir.clip = ''; clipOf(FE.monir, 'sitting_clap', 0.3); } if (FE.drummer.f.userData.real) { FE.drummer.clip = ''; clipOf(FE.drummer, 'talk', 0.3); } sfx.scene && sfx.scene('feast'); sfx.musicVol && sfx.musicVol(1); };
    const shots = [faceShot(M, why === 'chase' ? LN.d7b : LN.d7, 4.2)];
    if (H) shots.push(
      { dur: 5.5, cam: [over(3.8, 1.6, 0.9), over(3.0, 1.7, -0.4)], at: [hp(0, 1.7, 0)], start: setup, act: sway }, // over the roasting chital to the two of them hanging
      { dur: 3.6, cam: [hp(-0.6, 1.72, 1.45), hp(-0.6, 1.78, 1.15)], at: [hp(-0.6, 1.93, 0)], act: sway },
      { dur: 3.2, cam: [hp(0.6, 1.72, 1.45), hp(0.6, 1.78, 1.15)], at: [hp(0.6, 1.93, 0)], act: sway },
      { dur: 4.5, cam: [() => { const a = H.g.getWorldPosition(new V3()); return new V3(FE.cx + (a.x - FE.cx) * 0.3, gY(FE.cx, FE.cz) + 3.4, FE.cz + (a.z - FE.cz) * 0.3); }, () => { const a = H.g.getWorldPosition(new V3()); return new V3(FE.cx + (a.x - FE.cx) * 0.4, gY(FE.cx, FE.cz) + 2.8, FE.cz + (a.z - FE.cz) * 0.4); }], at: [hp(0, 1.4, 0)], act: sway });
    runScene(shots, FE.g, () => { men.forEach(m => m.pivot.visible = false); if (fp && fp.g) fp.g.visible = true; resetFeast(); res.fail('Monir\u2019s men caught you', why === 'light' ? 'They saw your lantern from the camp. Put it out (L) well before the landing.' : why === 'look' ? 'The lookout saw you. Wait for Rafiq\u2019s stone, then slip past while the lookout searches the bushes.' : why === 'chase' ? 'They only catch you if you slow down. Hold Shift and keep running, through the shallow water too, and get into the boat with F.' : why === 'still' ? 'The boat lay still by the bank. Row off as soon as you are in it, and keep it moving.' : 'You walked into the firelight. Go round the dark edge of the camp to the box behind Monir\u2019s chair.'); }); }
  function feastBoatCaught(res, river) { const D = dak[0], f = D.fs[0]; res.setAlarm(null);
    runScene([{ ...faceShot(f, LN.d7b, 4), over: null, cam: [-3.1, -2.92].map(z => () => { const p = D.g.localToWorld(new V3(0.03, 0, z)); p.y = headOf(f)().y + 0.05; return p; }) } /* between the torch and the lamp on his bow: from anywhere else one of them filled the picture (Jan 2) */, majhiShot(null, 2.2, headOf(f))], D.g, () => { for (const d of dak) d.g.visible = false; resetFeast(); res.fail('Monir\u2019s boat caught you', river ? 'In the khal rowing is enough. On the big river they are faster: start the engine (hold Shift) as soon as you come out.' : 'The boat stopped. Keep rowing and they stay behind you.'); }); }
  // Shawon Dec 22: a long close-up look at Monir's party (filmed in the game with our own models): wide from the bushes, dancers, the dhol, Monir clapping, the drinkers, over the fire, back to the majhi
  function partyScene(fp) { const V = THREE.Vector3, F = FE, gy = (x, z) => gY(x, z);
    const W = (x, z, y) => () => new V(x, gy(x, z) + y, z);
    const fwd = f => [Math.sin(f.rotation.y), Math.cos(f.rotation.y)];
    const near = (f, d, sd, y) => () => { const [a, b] = fwd(f), x = f.position.x + a * d + b * sd, z = f.position.z + b * d - a * sd; return new V(x, gy(x, z) + y, z); };
    // a spot d m from figure f, deg degrees round from the side that faces the fire (keeps the camera out of the flames)
    const ang = (f, d, deg, y) => () => { const ox = F.cx - f.position.x, oz = F.cz - f.position.z, l = Math.hypot(ox, oz) || 1, r = deg * Math.PI / 180, c = Math.cos(r), sn = Math.sin(r), dx = (ox * c - oz * sn) / l, dz = (ox * sn + oz * c) / l, x = f.position.x + dx * d, z = f.position.z + dz * d; return new V(x, gy(x, z) + y, z); };
    const chest = (f, y) => () => new V(f.position.x, f.position.y + y, f.position.z);
    const mid = (f1, f2, y) => () => new V((f1.position.x + f2.position.x) / 2, (f1.position.y + f2.position.y) / 2 + y, (f1.position.z + f2.position.z) / 2);
    const D = F.dancers, dr = F.drummer.f, M = F.monir.f, crowd = F.crowd || [], N = F.nach.f, drink = crowd.find(c => c.clip0 === 'talk'), [ex, ez] = F.path0(0.55, 3.2), [ex2, ez2] = F.path0(0.72, 2.2);
    const [hx, hz] = F.at(-4.5, -4.5), [hx2, hz2] = F.at(3.5, -5.5);
    const C2 = (f0, s0, y) => () => { const [x, z] = F.at(f0, s0); return new V(x, gy(x, z) + y, z); }; // a point in camp space
    const orbit = (f, r0, r1, d0, d1, y0, y1) => { const st = { u: 0 }; return { st, cam: [() => { const e = st.u, a = (d0 + (d1 - d0) * e) * Math.PI / 180, l = Math.hypot(F.ux, F.uz) || 1, bx = -F.ux / l, bz = -F.uz / l, c = Math.cos(a), sn = Math.sin(a), d = r0 + (r1 - r0) * e, x = f.position.x + (bx * c - bz * sn) * d, z = f.position.z + (bx * sn + bz * c) * d; return new V(x, gy(x, z) + y0 + (y1 - y0) * e, z); }] }; }; // round a figure; 0 deg = the side away from the fire
    const orb = (dur, f, args, at) => { const o = orbit(f, ...args); return { dur, cam: [...o.cam], at, act: u => { o.st.u = u; }, start: () => { o.st.u = 0; } }; };
    const shots = [
      { dur: 6.5, cam: [W(ex, ez, 1.25), W(ex2, ez2, 1.5)], at: [C2(-2.4, 0, 1.2)], start: () => { sfx.musicVol && sfx.musicVol(1); } }, // through the trees to the light
      { dur: 3.6, cam: [ang(dr, 2.4, -34, 1.3), ang(dr, 1.95, -12, 1.35)], at: [chest(dr, 1.2)] }, // the dhol
      orb(8.5, N, [3.0, 2.6, -80, 40, 1.15, 1.35], [chest(N, 1.0)]), // she dances, the fire behind her
      { dur: 4.0, cam: [near(D[0].f, 2.3, -0.9, 1.45), near(D[0].f, 2.0, 0.9, 1.25)], at: [chest(D[0].f, 1.2)] },
      orb(3.6, N, [1.9, 1.7, 30, -10, 0.28, 0.4], [chest(N, 0.35)]), // feet and the turning hem
      { dur: 5.5, cam: [near(M, 2.4, 0.7, 1.25), near(M, 1.15, 0.2, 1.3)], at: [headOf(M)] }, // Monir, pleased with himself
      { dur: 3.4, cam: [near(F.box.g, -1.6, 0.7, 1.15), near(F.box.g, -0.95, 0.2, 0.95)], at: [chest(F.box.g, 0.42)] }, // the stolen gold behind him
      orb(6.0, N, [1.75, 1.45, -48, -12, 1.5, 1.45], [headOf(N)]), // her face
      ...(drink ? [{ dur: 3.8, cam: [near(drink.f, 1.9, 0.8, 1.5), near(drink.f, 1.6, -0.3, 1.55)], at: [chest(drink.f, 1.45)] }] : []),
      { dur: 4.2, cam: [near(D[3].f, 1.8, 0.4, 0.5), near(D[3].f, 2.4, -0.6, 0.7)], at: [chest(D[3].f, 1.3)] },
      { dur: 3.6, cam: [near(F.look.f, 2.6, 1.0, 1.3), near(F.look.f, 2.1, 0.7, 1.4)], at: [chest(F.look.f, 1.4)] }, // the lookout with his torch
      { dur: 7.0, cam: [W(hx, hz, 5.4), W(hx2, hz2, 4.4)], at: [C2(-1.2, 0, 0.8)] }, // the whole ring from above
      { dur: 3.2, cam: [() => new V(fp.g.position.x - (F.cx - fp.g.position.x) * 0.12, fp.g.position.y + 1.7, fp.g.position.z - (F.cz - fp.g.position.z) * 0.12)], at: [W(F.cx, F.cz, 1.2)] }];
    runScene(shots, F.g, () => {}); }
  // the majhi is ashore: lay the way in from here to the fire (never shorter than 32 m, so the lookout's beat stays outside the dancing), put the lookout on it, and Rafiq beside him
  function arrive(fp, place) { const q = S.q, dx = fp.x - FE.cx, dz = fp.z - FE.cz, l = Math.hypot(dx, dz) || 1, k = Math.min(48, Math.max(32, l)) / l; FE.sx = FE.cx + dx * k; FE.sz = FE.cz + dz * k; const b = getB ? getB() : null; q.bx = b ? b.x : fp.x; q.bz = b ? b.z : fp.z; q.stone = 0;
    const K = FE.look; [K.x, K.z] = FE.path(0.5, 0); if (bankD(K.x, K.z) < 0.3) [K.x, K.z] = FE.path(0.62, 0); K.mode = 'patrol'; K.leg = 1; K.pause = 0; K.said = 0; K.f.position.set(K.x, gY(K.x, K.z), K.z); K.clip = '';
    if (!place) return; const R = FE.rafiq; let best = null; for (let a = 0; a < 12; a++) { const x = fp.x + Math.cos(a / 12 * 6.283) * 1.7, z = fp.z + Math.sin(a / 12 * 6.283) * 1.7, d = bankD(x, z), v = d + ((x - fp.x) * -dx + (z - fp.z) * -dz) / l * 0.4; if (d > 0.3 && (!best || v > best[2])) best = [x, z, v]; } // the dry side nearest the camp
    [R.x, R.z] = best || [fp.x, fp.z]; R.f.position.set(R.x, gY(R.x, R.z), R.z); R.f.rotation.y = Math.atan2(fp.x - R.x, fp.z - R.z); R.f.visible = true; R.clip = ''; clipOf(R, 'idle', 0); }
  // stepped ashore somewhere other than the landing: Rafiq climbs out with him and says his piece here
  function ashoreScene(fp) { const R = FE.rafiq; arrive(fp, true); rafiqInBoat.visible = false;
    runScene([faceShot(R.f, LN.d4, 4.4)], FE.g, () => { arrive(fp, true); go(2); }); }
  function landScene() { const st = sDland, len = st.len, s = getMoor() ? getMoor().side : 1, R = FE.rafiq;
    runScene([{ dur: 4.2, cam: [[s * 9, 3.0, -len - 9], [s * 6, 2.4, -len - 6]], at: [[0, 1.6, 4]] },
      window._steps.shot('land', [[R.f, rafiqInBoat]], st, getMoor),
      faceShot(R.f, LN.d4, 4.4), majhiShot(LN.d5, 2.8, headOf(R.f))], st.j.g, () => { const m = getMoor(); if (m && !m.release) m.release = true; go(2); }); }
  // the two camps are built the first time the boat comes near (camps.js), on the ground that is really drawn there
  const camps = [[sCamp, makeForestCamp], [sFish, makeJeleCamp]].map(([s, make]) => ({ s, make, g: null, at: s.g.getWorldPosition(new THREE.Vector3()) }));
  function campsNear(B) { const D = window.majhiDebug; if (!D || !D.fineH) return; for (const c of camps) { const d = Math.hypot(B.x - c.at.x, B.z - c.at.z); if (!c.g && d < 260) { const v = new THREE.Vector3(); c.g = c.make(THREE, { gAt: (x, z) => { v.set(x, 0, z); c.s.g.localToWorld(v); return Math.max(D.groundY(v.x, v.z), D.fineH(v.x, v.z)) - c.at.y; } }).g; c.s.g.add(c.g); } if (c.g) c.g.visible = d < 300; } }
  let goldT = null; function goldStep(B, env) { tideNow = env.tide; const n = env.t, dt = Math.max(0, Math.min(0.1, n - (goldT ?? n))); goldT = n; if (S.stage === 'quest' && S.q && S.q.id === 'party') return; if (N31) N31.reset(); const on = S.stage === 'idle' || S.stage === 'done'; if (on || GOLD.on || GOLD.aboard) GOLD.free(dt, B, { ...env, night: /night|starry|cyclone|eye/.test(env.tod), rain: /rain|cyclone/.test(env.tod) }, { on, foot: !!onFoot() }); }
  function world(B, env) { goldStep(B, env); if (P11 && P11.Z.live && !(S.stage === 'quest' && S.q && S.q.id === 'pugs')) P11.reset(); if (J29 && !(S.stage === 'quest' && S.q && S.q.id === 'temple')) J29.reset(); if (K23 && !(S.stage === 'quest' && S.q && S.q.id === 'dukhe')) K23.reset(); if (D25 && !(S.stage === 'quest' && S.q && S.q.id === 'dinga')) D25.reset(); if (N17 && !(S.stage === 'quest' && S.q && S.q.id === 'nishi')) N17.reset(); if (K18 && !(S.stage === 'quest' && S.q && S.q.id === 'kana')) K18.reset(); if (R24 && !(S.stage === 'quest' && S.q && S.q.id === 'raft')) R24.reset(); if (G26 && !(S.stage === 'quest' && S.q && S.q.id === 'gazi')) G26.reset(); if (S30 && !(S.stage === 'quest' && S.q && S.q.id === 'salt')) S30.reset(); if (Y19 && !(S.stage === 'quest' && S.q && S.q.id === 'cyclone')) Y19.reset(); if (B21 && !(S.stage === 'quest' && S.q && S.q.id === 'bhangon')) B21.reset(); if (H28 && !(S.stage === 'quest' && S.q && S.q.id === 'harmad')) H28.reset(); if (B22 && !(S.stage === 'quest' && S.q && S.q.id === 'fire')) B22.reset(); if (K27 && !(S.stage === 'quest' && S.q && S.q.id === 'ekattor')) K27.reset(); if (S.stage !== 'quest' || !crossing) FN.idle(); if (hulls.length) hullTick(); for (const D of dak) if (D.g.visible && D.wave.f) { D.wave.f(env.t); D.beam.userData.lamp.rotation.y = -D.beam.rotation.z; } campsNear(B); const d = T13.near(B); if (d < 280) { T13.build(); if (!(S.stage === 'quest' && S.q && S.q.id === 'tigervil')) { if (d < 110) T13.tick(env.t); /* washing in the wind: too small to see further off */ if (!(S.stage === 'quest' && S.q && S.q.id === 'fire')) window._solids = T13.solid; window._camIn = T13.camIn; } } if (T13.V) T13.V.g.visible = d < 300;
    const e = D14.near(B), on = S.stage === 'quest' && S.q && S.q.id === 'signal'; if (e < 420) { const n = performance.now(), k = Math.min(0.1, (n - (world.t || n)) / 1000); world.t = n; if (!on) D14.idle(B, env, k); } if (D14.V) D14.V.g.visible = e < 440; }
  function shout() { const q = S.q; if (q && q.id === 'tigervil') return T13.shout(); if (q && q.id === 'pugs') return p11().shout(); if (q && q.id === 'signal') return D14.shout(); if (q && q.id === 'nishi') return n17().shout(); if (q && q.id === 'dukhe') return k23().shout(); if (q && q.id === 'gazi') return g26().shout(); if (q && q.id === 'cyclone') return y19().shout(); if (q && q.id === 'oil') return O20.shout(); if (!q || q.id !== 'wood' || q.step !== 2) return; sayNow(SAY.shout, 2.2); if (q.tg === 1) { q.tg = 2; setTimeout(() => sayNow(SAY.gone, 3.5), 2300); } }
  return { fireLight, _camps: camps.map(c => c.s.g), get J29() { return J29; }, get P11() { return P11; }, get side() { return side; }, get ebb() { return S.q ? ebb : 0; }, start, jumpFor, update, passage, world, bump: vn => { T13.bump(vn); D14.bump(vn); if (S30) S30.bump(vn); if (Y19) Y19.bump(vn); }, bail: dt => !!Y19 && S.q && S.q.id === 'cyclone' && Y19.bail(dt), get bilge() { return Y19 && S.q && S.q.id === 'cyclone' ? Y19.bilge : 0; }, get rain() { return Y19 && S.q && S.q.id === 'cyclone' ? Y19.rain : 0; }, get Y19() { return Y19; }, get canShout() { const q = S.q; return q && q.id === 'pugs' ? !!P11 && P11.canShout : q && q.id === 'signal' ? D14.canShout : q && q.id === 'oil' ? O20.canShout : q && q.id === 'nishi' ? !!N17 && N17.canShout : q && q.id === 'dukhe' ? !!K23 && K23.canShout : q && q.id === 'gazi' ? !!G26 && G26.canShout : q && q.id === 'cyclone' ? !!Y19 && Y19.canShout : T13.canShout; }, get mist() { if (R24 && S.stage === 'quest' && S.q && S.q.id === 'raft') return R24.mist; return N17 && S.stage === 'quest' && S.q && S.q.id === 'nishi' ? N17.mist : 0; }, get N17() { return N17; }, get K18() { return K18; }, get K23() { return K23; }, get D25() { return D25; }, get R24() { return R24; }, get G26() { return G26; }, get S30() { return S30; }, get N31() { return N31; }, get B21() { return B21; }, get H28() { return H28; }, get B22() { return B22; }, get K27() { return K27; }, get T13() { return T13; }, get D14() { return D14; }, get C15() { return C15; }, get R16() { return R16; }, get O20() { return O20; }, target, field, showCargo, shout, stroke: () => { if (R24) R24.stroke(); FN.stroke(); }, get FN() { return FN; }, places: P, traps, _dbg: { hulls, place, dak, poach, party: p => partyScene(p), caught: () => feastCaught({ setAlarm() {}, fail() {} }, 'fire'), hangUp, snareAt: trapM, get PW() { return PW; }, get herd() { return herd; }, torchG, diyas, setupBlock, setupRansom, FE, feastShow, resetFeast, makeBb, setDiv, bbFaceBoat, bonbibi, sThaan, sPilg, sKash, shrineScene, setBb, dak, poach, hw: (x, z) => MAP.hwAt(x, z), ghost, lair, pug, pT: () => pTiger } };
}
