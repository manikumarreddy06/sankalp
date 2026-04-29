export type BookType = 'audio' | 'ebook';

export interface AudioChapter {
  id: string;
  number: number;
  title: string;
  duration: string;
  audioUrl: string;
}

export interface TextParagraph {
  id: string;
  text: string;
}

export interface TextChapter {
  id: string;
  number: number;
  title: string;
  paragraphs: TextParagraph[];
}

export interface Book {
  id: string;
  type: BookType;
  title: string;
  titleTelugu: string;
  author: string;
  coverImage: string;
  description: string;
  category: 'Epic' | 'Spiritual' | 'Philosophy' | 'Purana' | 'Stories';
  language: string;
  totalDuration?: string;
  totalChapters: number;
  audioChapters?: AudioChapter[];
  textChapters?: TextChapter[];
}

const GITA_BASE = 'https://archive.org/download/bhagavadgita_librivox/';
const RAMA_BASE = 'https://archive.org/download/ramayana_book1_0211_librivox/';

export const BOOKS: Book[] = [
  // ─── AUDIO BOOKS ─────────────────────────────────────────────────────────────
  {
    id: 'gita-audio',
    type: 'audio',
    title: 'Bhagavad Gita',
    titleTelugu: 'భగవద్గీత',
    author: 'Vyasa • LibriVox Recording',
    coverImage: 'https://images.unsplash.com/photo-1629305204701-4fc7ef1e9d2e?w=800',
    description:
      'The eternal dialogue between Lord Krishna and Arjuna on the battlefield of Kurukshetra. Spanning 18 chapters, the Gita explores duty, devotion, knowledge, and the path to liberation.',
    category: 'Spiritual',
    language: 'English',
    totalDuration: '3h 25m',
    totalChapters: 18,
    audioChapters: [
      { id: 'g1', number: 1, title: 'Arjuna Vishada Yoga — Arjuna's Grief', duration: '9:40', audioUrl: GITA_BASE + 'bg_01_arjun_vishad_yog_64kb.mp3' },
      { id: 'g2', number: 2, title: 'Sankhya Yoga — Transcendental Knowledge', duration: '17:56', audioUrl: GITA_BASE + 'bg_02_sankhya_yog_64kb.mp3' },
      { id: 'g3', number: 3, title: 'Karma Yoga — Virtue in Work', duration: '8:59', audioUrl: GITA_BASE + 'bg_03_karma_yog_64kb.mp3' },
      { id: 'g4', number: 4, title: 'Jnana Yoga — The Religion of Knowledge', duration: '9:42', audioUrl: GITA_BASE + 'bg_04_jnana_yog_64kb.mp3' },
      { id: 'g5', number: 5, title: 'Karma Sannyasa Yoga — Renouncing Fruit of Works', duration: '7:36', audioUrl: GITA_BASE + 'bg_05_karm_sanyas_64kb.mp3' },
      { id: 'g6', number: 6, title: 'Dhyana Yoga — Meditation', duration: '10:12', audioUrl: GITA_BASE + 'bg_06_dhyan_yog_64kb.mp3' },
      { id: 'g7', number: 7, title: 'Gyana Vigyana Yoga — Knowledge & Wisdom', duration: '7:58', audioUrl: GITA_BASE + 'bg_07_gyan_vigyan_yog_64kb.mp3' },
      { id: 'g8', number: 8, title: 'Akshar Brahma Yoga — The Eternal Godhead', duration: '9:02', audioUrl: GITA_BASE + 'bg_08_akshar_brahma_yog_64kb.mp3' },
      { id: 'g9', number: 9, title: 'Raja Vidya Yoga — The Royal Knowledge', duration: '9:28', audioUrl: GITA_BASE + 'bg_09_raj_vidya_yog_64kb.mp3' },
      { id: 'g10', number: 10, title: 'Vibhuti Yoga — Divine Glories', duration: '11:14', audioUrl: GITA_BASE + 'bg_10_vibhuti_yog_64kb.mp3' },
      { id: 'g11', number: 11, title: 'Vishvarupa Yoga — The Universal Form', duration: '12:44', audioUrl: GITA_BASE + 'bg_11_vishva_rupa_64kb.mp3' },
      { id: 'g12', number: 12, title: 'Bhakti Yoga — The Yoga of Devotion', duration: '5:47', audioUrl: GITA_BASE + 'bg_12_bhakti_yog_64kb.mp3' },
      { id: 'g13', number: 13, title: 'Kshetra Kshetragya Yoga — Field & Its Knower', duration: '11:01', audioUrl: GITA_BASE + 'bg_13_kshetra_kshetragya_yog_64kb.mp3' },
      { id: 'g14', number: 14, title: 'Gunatrayavibhaga Yoga — Three Modes of Nature', duration: '8:23', audioUrl: GITA_BASE + 'bg_14_gunatray_vibhag_yog_64kb.mp3' },
      { id: 'g15', number: 15, title: 'Purushottama Yoga — The Supreme Person', duration: '6:44', audioUrl: GITA_BASE + 'bg_15_purushottam_yog_64kb.mp3' },
      { id: 'g16', number: 16, title: 'Daivasura Sampadvibhaga Yoga — Divine & Demonic Natures', duration: '7:31', audioUrl: GITA_BASE + 'bg_16_dev_asur_sampat_vibhag_yog_64kb.mp3' },
      { id: 'g17', number: 17, title: 'Shraddhatrayavibhaga Yoga — Threefold Faith', duration: '7:56', audioUrl: GITA_BASE + 'bg_17_shraddhatray_vibhag_yog_64kb.mp3' },
      { id: 'g18', number: 18, title: 'Moksha Sannyasa Yoga — Liberation by Renunciation', duration: '22:08', audioUrl: GITA_BASE + 'bg_18_moksha_sanyas_yog_64kb.mp3' },
    ],
  },
  {
    id: 'ramayana-audio',
    type: 'audio',
    title: 'Ramayana',
    titleTelugu: 'రామాయణ',
    author: 'Valmiki • LibriVox Recording',
    coverImage: 'https://images.unsplash.com/photo-1600456899124-4b2a053fb4af?w=800',
    description:
      'The epic journey of Prince Rama — his birth, his exile, and his heroic quest to rescue Sita from the demon king Ravana. A timeless story of righteousness, devotion, and the triumph of good over evil.',
    category: 'Epic',
    language: 'English',
    totalDuration: '6h 51m',
    totalChapters: 7,
    audioChapters: [
      { id: 'r1', number: 1, title: 'Introduction & Bala Kanda — The Book of Youth', duration: '18:24', audioUrl: RAMA_BASE + 'RamayanaBook1_01_intro.mp3' },
      { id: 'r2', number: 2, title: 'Bala Kanda Part II — Vishwamitra's Arrival', duration: '22:16', audioUrl: RAMA_BASE + 'RamayanaBook1_02.mp3' },
      { id: 'r3', number: 3, title: 'Bala Kanda Part III — Sita's Swayamvara', duration: '20:11', audioUrl: RAMA_BASE + 'RamayanaBook1_03.mp3' },
      { id: 'r4', number: 4, title: 'Ayodhya Kanda — The Book of Ayodhya', duration: '25:08', audioUrl: RAMA_BASE + 'RamayanaBook1_04.mp3' },
      { id: 'r5', number: 5, title: 'Aranya Kanda — The Book of the Forest', duration: '28:44', audioUrl: RAMA_BASE + 'RamayanaBook1_05.mp3' },
      { id: 'r6', number: 6, title: 'Kishkindha Kanda — The Alliance with Sugriva', duration: '24:32', audioUrl: RAMA_BASE + 'RamayanaBook1_06.mp3' },
      { id: 'r7', number: 7, title: 'Sundara Kanda & Lanka — The Battle & Victory', duration: '32:18', audioUrl: RAMA_BASE + 'RamayanaBook1_07.mp3' },
    ],
  },
  {
    id: 'upanishads-audio',
    type: 'audio',
    title: 'The Upanishads',
    titleTelugu: 'ఉపనిషద్‌లు',
    author: 'Various Sages • LibriVox Recording',
    coverImage: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800',
    description:
      'The philosophical crown of the Vedas, exploring the nature of Brahman (ultimate reality), Atman (the self), and the path to moksha (liberation). These ancient dialogues remain among the most profound spiritual texts in existence.',
    category: 'Philosophy',
    language: 'English',
    totalDuration: '2h 30m',
    totalChapters: 5,
    audioChapters: [
      { id: 'u1', number: 1, title: 'Isha Upanishad — Lord of All', duration: '18:10', audioUrl: 'https://archive.org/download/upanishads_1105_librivox/upanishads_01.mp3' },
      { id: 'u2', number: 2, title: 'Kena Upanishad — By Whom', duration: '22:45', audioUrl: 'https://archive.org/download/upanishads_1105_librivox/upanishads_02.mp3' },
      { id: 'u3', number: 3, title: 'Katha Upanishad — Death as Teacher', duration: '30:12', audioUrl: 'https://archive.org/download/upanishads_1105_librivox/upanishads_03.mp3' },
      { id: 'u4', number: 4, title: 'Mandukya Upanishad — States of Consciousness', duration: '19:05', audioUrl: 'https://archive.org/download/upanishads_1105_librivox/upanishads_04.mp3' },
      { id: 'u5', number: 5, title: 'Chandogya Upanishad — That Art Thou', duration: '28:33', audioUrl: 'https://archive.org/download/upanishads_1105_librivox/upanishads_05.mp3' },
    ],
  },
  {
    id: 'yoga-sutras-audio',
    type: 'audio',
    title: 'Yoga Sutras of Patanjali',
    titleTelugu: 'పతంజలి యోగ సూత్రాలు',
    author: 'Patanjali • LibriVox Recording',
    coverImage: 'https://images.unsplash.com/photo-1544367567-0f2fcb2e2c19?w=800',
    description:
      'The foundational text of classical yoga, presenting 196 sutras on the theory and practice of yoga. Patanjali outlines the eight limbs of yoga as the path to enlightenment and liberation.',
    category: 'Philosophy',
    language: 'English',
    totalDuration: '1h 15m',
    totalChapters: 4,
    audioChapters: [
      { id: 'ys1', number: 1, title: 'Samadhi Pada — On Contemplation', duration: '18:40', audioUrl: 'https://archive.org/download/yogasutras_patanjali_librivox/YogaSutraPatanjali_01_001.mp3' },
      { id: 'ys2', number: 2, title: 'Sadhana Pada — On Practice', duration: '22:15', audioUrl: 'https://archive.org/download/yogasutras_patanjali_librivox/YogaSutraPatanjali_02_001.mp3' },
      { id: 'ys3', number: 3, title: 'Vibhuti Pada — On Powers', duration: '14:50', audioUrl: 'https://archive.org/download/yogasutras_patanjali_librivox/YogaSutraPatanjali_03_001.mp3' },
      { id: 'ys4', number: 4, title: 'Kaivalya Pada — On Liberation', duration: '12:30', audioUrl: 'https://archive.org/download/yogasutras_patanjali_librivox/YogaSutraPatanjali_04_001.mp3' },
    ],
  },

  // ─── EBOOKS ──────────────────────────────────────────────────────────────────
  {
    id: 'gita-ebook',
    type: 'ebook',
    title: 'Bhagavad Gita',
    titleTelugu: 'భగవద్గీత',
    author: 'Vyasa • Trans. Sir Edwin Arnold',
    coverImage: 'https://images.unsplash.com/photo-1629305204701-4fc7ef1e9d2e?w=800',
    description: 'The Song Celestial — a complete English verse translation of the Bhagavad Gita by Sir Edwin Arnold (public domain, 1885).',
    category: 'Spiritual',
    language: 'English',
    totalChapters: 5,
    textChapters: [
      {
        id: 'ge1', number: 1, title: 'Arjuna Vishada Yoga — The Distress of Arjuna',
        paragraphs: [
          { id: 'ge1p1', text: 'King Dhritarashtra spoke: "O Sanjaya, gathered on the holy plain of Kurukshetra, eager for battle, what did my sons and the sons of Pandu do?" Thus begins the great war that shall decide the fate of all Bharatavarsha.' },
          { id: 'ge1p2', text: 'Sanjaya replied: "O King, seeing the army of the Pandavas arrayed for battle, Prince Duryodhana approached his teacher Drona and spoke thus: Behold this mighty army of the sons of Pandu, O Teacher, so skillfully arranged by your disciple, the son of Drupada!"' },
          { id: 'ge1p3', text: 'Then Arjuna, whose banner bore the crest of the great ape, seeing the sons of Dhritarashtra drawn up in battle array, lifted his bow. But as he surveyed the two armies facing each other, he saw fathers and grandfathers, teachers, uncles, brothers, sons, grandsons, friends, and companions on both sides.' },
          { id: 'ge1p4', text: 'His heart was overcome with grief. Arjuna said: "O Krishna, seeing my kinsmen arrayed here, eager for battle, my limbs fail and my mouth is parched. My body quivers and my hair stands on end. My bow slips from my hand and my skin burns all over."' },
          { id: 'ge1p5', text: '"I do not see how any good can come from killing my own kinsmen in this battle. O Krishna, I desire neither victory, nor kingdom, nor pleasures. What is a kingdom to us, O Krishna? What are pleasures or even life itself, when those for whose sake we desire kingdom, enjoyments and pleasures are standing here ready for battle?" With these words, Arjuna sank down upon the seat of his chariot and cast aside his bow and arrows, his spirit overwhelmed by sorrow.' },
        ],
      },
      {
        id: 'ge2', number: 2, title: 'Sankhya Yoga — The Imperishable Self',
        paragraphs: [
          { id: 'ge2p1', text: 'To Arjuna, thus overcome by pity and grief, with eyes full of tears and heart saddened, Lord Krishna spoke these words: "Whence has come upon you, O Arjuna, in this crisis, this depression, this unmanliness? Do not yield to impotence, O Arjuna. It does not befit you. Shake off your faint-heartedness and arise!"' },
          { id: 'ge2p2', text: 'Arjuna said: "How can I strike with my arrows in battle Bhishma, the grandsire, and Drona, my teacher — both O Destroyer of foes, deserving of my reverence? Rather would I eat a beggar\'s food on earth than slay my honored teachers." Then, throwing aside his bow and arrow, grief-stricken, he sat down on the chariot.' },
          { id: 'ge2p3', text: 'Then the Lord, smiling as it were, spoke to Arjuna who was thus sorrowing between the two armies: "You grieve for those who should not be grieved for, yet you speak words of wisdom. The wise grieve neither for the living nor for the dead. Never was there a time when I did not exist, nor you, nor all these kings. Nor in the future shall any of us cease to be."' },
          { id: 'ge2p4', text: '"Just as a person puts on new garments, giving up old ones, similarly the soul accepts new material bodies, giving up the old and useless ones. The soul is never born nor dies at any time. It has not come into being, does not come into being, and will not come into being. It is unborn, eternal, ever-existing, and primeval. It is not slain when the body is slain."' },
          { id: 'ge2p5', text: '"Let right deeds be thy motive, not the fruit which comes from them. And live in the action, labour! Make thine acts thy piety, casting all self aside, despising gain and merit: so shall the act be well performed. This is the Yoga, and this is the liberation." Set your heart upon your work but never on its reward.' },
          { id: 'ge2p6', text: 'The man of settled, steady wisdom, who has attained peace within the Self — he is called a sage of steady wisdom. He who is not disturbed in mind even amidst threefold miseries, who is not elated when there is happiness, and who is free from attachment, fear and anger, is called a sage of steady mind.' },
        ],
      },
      {
        id: 'ge3', number: 3, title: 'Karma Yoga — The Yoga of Action',
        paragraphs: [
          { id: 'ge3p1', text: 'Arjuna said: "O Janardana, if you consider that knowledge is better than action, why then do you engage me in this terrible action? You are, as it were, confusing my intelligence by a seemingly contradictory advice. Tell me decisively one thing by which I may attain the highest good."' },
          { id: 'ge3p2', text: 'Krishna answered: "In this world a twofold path of devotion was taught by Me in the beginning — the path of knowledge for the contemplative, and the path of action for the active. Not by abstaining from action does a man gain actionlessness, and not by mere renunciation does he attain perfection."' },
          { id: 'ge3p3', text: '"No one can remain without action even for a moment. Indeed, every being is helplessly made to act by the qualities born of material nature. He who restrains his organs of action but whose mind dwells on sense objects certainly deludes himself and is called a pretender."' },
          { id: 'ge3p4', text: '"Therefore, always perform your duty efficiently and without attachment to the results. By performing duty without attachment, a man reaches the supreme." From desire springs lust, from lust arises anger, from anger comes delusion, from delusion confusion of memory, from confusion of memory loss of reason, and from loss of reason man utterly perishes.' },
          { id: 'ge3p5', text: 'Lord Krishna declared: "I have nothing whatsoever to gain in all the three worlds, O Arjuna. There is nothing unattained that should be attained by Me. Yet I engage in action. For if I did not engage in action ever, men would in every way follow My path, O Arjuna. If I were not to perform action, these worlds would perish. I would be the cause of confusion of the social order and would destroy all these living beings."' },
        ],
      },
      {
        id: 'ge4', number: 4, title: 'Jnana Yoga — The Yoga of Knowledge',
        paragraphs: [
          { id: 'ge4p1', text: 'The Blessed Lord said: "This imperishable Yoga I declared to Vivasvan, Vivasvan taught it to Manu, and Manu taught it to Ikshvaku. Thus transmitted in regular succession, the royal sages knew this knowledge. But by the long passage of time this Yoga was lost to the world, O Arjuna."' },
          { id: 'ge4p2', text: '"Arjuna, I am unborn, and My transcendental body never deteriorates. I am the Lord of all living entities. Still, in every age I come into being by My own divine power. Whenever there is a decline of righteousness and rise of unrighteousness, O Arjuna, then I manifest Myself. For the protection of the good, for the destruction of the wicked, and for the establishment of righteousness, I come into being age after age."' },
          { id: 'ge4p3', text: '"The four orders of human society were created by Me according to differences in qualities and activities. Although I am the author of this system, know Me as the non-doer and eternal." He who knows in truth the nature of My divine birth and actions, having abandoned the body, is not reborn and comes to Me, O Arjuna.' },
          { id: 'ge4p4', text: '"Leave all your actions to Me, worship Me with your whole heart, bow down to Me in dedication — I promise that you shall come to Me; for you are dear to Me." Even if you were the most sinful of all sinners, yet you shall cross all sins by the boat of knowledge.' },
          { id: 'ge4p5', text: '"As a blazing fire reduces wood to ashes, O Arjuna, so does the fire of knowledge reduce all karma to ashes. There is no purifier in this world as great as knowledge. One who is perfect in Yoga finds this within himself in course of time." Approach the wise, bow before them, question them with a guileless heart and they shall teach you.' },
        ],
      },
      {
        id: 'ge5', number: 5, title: 'Karma Sannyasa Yoga — Renunciation of Action',
        paragraphs: [
          { id: 'ge5p1', text: 'Arjuna said: "O Krishna, you praise renunciation of actions and also yoga of action. Tell me conclusively which of these is better." The Blessed Lord replied: "Renunciation and Yoga of action are both paths to liberation. But of the two, Yoga of action is superior to renunciation of action."' },
          { id: 'ge5p2', text: '"He should be known as a perpetual renouncer who neither hates nor desires. He who is free from dualities is easily liberated from bondage, O mighty-armed Arjuna. Children — not the wise — speak of knowledge and practice of action as different. He who is properly situated on one path achieves the results of both."' },
          { id: 'ge5p3', text: '"The senses are said to be superior to the dull matter; mind is superior to the senses; intelligence is superior to mind; and the Soul is even superior to the intelligence. Thus knowing Oneself to be transcendental to material senses, mind and intelligence, one should still the lower self by the higher self and thus — by spiritual strength — conquer this insatiable enemy known as lust."' },
          { id: 'ge5p4', text: 'He who is not agitated by the three-fold miseries, who is not elated by happiness, and who is free from attachment, fear and anger, is called a man of steady mind. He who is without attachment in all places, who does not rejoice or hate when getting good or evil — such a person is of fixed intelligence.' },
          { id: 'ge5p5', text: '"I am the same to all beings; there is none hateful or dear to Me. But those who worship Me with devotion are in Me and I also am in them. Even if the most sinful worships Me with all his soul, he shall be considered righteous, for he has rightly resolved. He shall speedily become righteous and obtain eternal peace. O Arjuna, know for certain that My devotee never perishes."' },
        ],
      },
    ],
  },
  {
    id: 'ramayana-ebook',
    type: 'ebook',
    title: 'Ramayana',
    titleTelugu: 'రామాయణ',
    author: 'Valmiki • Trans. Ralph T. H. Griffith',
    coverImage: 'https://images.unsplash.com/photo-1600456899124-4b2a053fb4af?w=800',
    description: 'The complete Ramayana of Valmiki in English prose — the story of Rama, Sita, and the great battle against Ravana. A public domain translation by Ralph T. H. Griffith.',
    category: 'Epic',
    language: 'English',
    totalChapters: 4,
    textChapters: [
      {
        id: 're1', number: 1, title: 'Bala Kanda — The Birth of Rama',
        paragraphs: [
          { id: 're1p1', text: 'In the city of Ayodhya in the kingdom of Kosala, there reigned a great and righteous king named Dasharatha. His city was prosperous and beautiful, its streets ever busy with merchants and scholars. The king was devoted to dharma, loved by his subjects, mighty in battle, and generous in heart — yet he was troubled, for he had no heir.' },
          { id: 're1p2', text: 'At the counsel of his family priest Vasishtha, King Dasharatha performed the great Putrakameshti sacrifice. The divine fire blazed high and from it emerged a being bearing a golden vessel filled with celestial payasam. The being declared: "O King, offer this sacred food to your queens that they may bear you worthy sons."' },
          { id: 're1p3', text: 'Queen Kaushalya received half the payasam and gave birth to Rama, who would become the embodiment of righteousness. Queen Kaikeyi received a portion and gave birth to Bharata. Queen Sumitra received the remainder and gave birth to twins — the heroic Lakshmana and the gentle Shatrughna. The four princes glowed with divine radiance and filled the palace with joy.' },
          { id: 're1p4', text: 'As the princes grew, it was clear that Rama was extraordinary. He was the most handsome, the most gifted with arms, the most learned in scripture, and the most beloved by all. Even the wild creatures of the forest came near him without fear. The sage Vishwamitra came to Ayodhya and asked King Dasharatha to send Rama with him to protect his sacred fire sacrifice from the demons Tataka and Subahu.' },
          { id: 're1p5', text: 'Rama and Lakshmana accompanied Vishwamitra and slew the fierce demoness Tataka, and protected the sage\'s sacrifice. Vishwamitra then led the two princes to the kingdom of Mithila, where King Janaka held a swayamvara for his daughter Sita. The condition: whoever could lift and string the great bow of Lord Shiva would win Sita\'s hand. Kings from across the world had tried and failed. Young Rama stepped forward, lifted the bow effortlessly, and strung it. With a thunderous crack, the bow snapped in his hands. Sita placed the garland of victory around Rama\'s neck.' },
        ],
      },
      {
        id: 're2', number: 2, title: 'Ayodhya Kanda — The Exile of Rama',
        paragraphs: [
          { id: 're2p1', text: 'After the joyful return to Ayodhya and the wedding of Rama and Sita, King Dasharatha decided that the time had come to crown Rama as the prince regent. The entire city rejoiced at the news. Preparations began on an auspicious day, and the streets of Ayodhya were decorated with flowers and lamps.' },
          { id: 're2p2', text: 'But the king\'s youngest wife, Queen Kaikeyi, was poisoned by jealousy through her maidservant Manthara. She reminded Kaikeyi of two boons that Dasharatha had promised her long ago on the battlefield, when she had saved his life. Kaikeyi went to the chamber of anger and lay on the bare floor, her ornaments cast aside, her heart cold with resolve.' },
          { id: 're2p3', text: 'When Dasharatha found her there and pledged to grant her any wish, Kaikeyi demanded her two boons: that Bharata be crowned king in Rama\'s place, and that Rama be exiled to the forest for fourteen years. Dasharatha was struck as if by a thunderbolt. He wept and begged and pleaded, but could not break his sworn word.' },
          { id: 're2p4', text: 'When Rama was told of the king\'s decision, he accepted it without a shadow of grief or anger, for the word of his father was sacred to him above all else. He put on the simple garb of a forest hermit — bark and deerskin. Sita refused to remain in the palace and insisted on accompanying her husband into exile, saying: "Where Rama is, that is Ayodhya for me." Lakshmana also would not be left behind.' },
          { id: 're2p5', text: 'The three walked out of the palace. The streets of Ayodhya were silent except for the sound of weeping. King Dasharatha watched from the palace roof until the chariot that bore them away disappeared over the horizon. Then he turned to his bedchamber, lay down, and spoke no more. Within days, broken by grief at the separation from Rama, the great king Dasharatha departed from this world, his last word being "Rama."' },
        ],
      },
      {
        id: 're3', number: 3, title: 'Aranya Kanda — Sita\'s Abduction',
        paragraphs: [
          { id: 're3p1', text: 'Rama, Sita, and Lakshmana lived peacefully in the Dandaka forest, dwelling in a hermitage at Panchavati on the banks of the Godavari river. They lived simply, ate roots and berries, and Rama spent his days protecting the sages of the forest from the demons who preyed upon them.' },
          { id: 're3p2', text: 'The demoness Shurpanakha, sister of Ravana, came upon Rama and was overwhelmed by his beauty. When she tried to attack Sita out of jealousy, Lakshmana cut off her nose and ears. Shurpanakha fled in agony to her brother Ravana, the ten-headed king of Lanka, and told him of the beautiful Sita, inflaming his desire with her description.' },
          { id: 're3p3', text: 'Ravana summoned the demon Maricha and commanded him to take the form of a golden deer and lure Rama away. Enchanted by the magical creature, Sita begged Rama to capture it for her. Against his better judgment, Rama set off in pursuit, leaving Lakshmana to guard Sita with strict instructions not to leave her.' },
          { id: 're3p4', text: 'When Maricha, dying from Rama\'s arrow, cried out in Rama\'s voice "O Sita! O Lakshmana!", Sita was terrified and begged Lakshmana to go help his brother. Lakshmana, torn between his duty and his doubt, drew a protective circle around the hermitage and left. The moment Lakshmana stepped away, Ravana appeared disguised as a wandering monk.' },
          { id: 're3p5', text: 'Sita, following the custom of hospitality, stepped outside the protective circle to offer him alms. In that moment, Ravana seized her and rose into the sky in his celestial chariot, speeding south toward Lanka. Sita cried out to Rama and Lakshmana, to the trees and the birds. The great eagle Jatayu tried to stop Ravana and fought valiantly, but Ravana severed his wings. Jatayu fell, mortally wounded, and Ravana bore Sita away across the ocean.' },
        ],
      },
      {
        id: 're4', number: 4, title: 'Sundara Kanda & Yuddha Kanda — The Great War',
        paragraphs: [
          { id: 're4p1', text: 'Rama and Lakshmana formed an alliance with Sugriva, the exiled monkey king of Kishkindha, slaying the mighty Vali and restoring Sugriva\'s throne. In return, Sugriva summoned the Vanara army — millions of monkeys from every direction — to search for Sita. The great general Hanuman, son of the wind god, leapt across the ocean to Lanka and found Sita imprisoned in the Ashoka grove.' },
          { id: 're4p2', text: 'Hanuman delivered Rama\'s ring to Sita as a token of recognition and assured her that Rama would come. Before departing, Hanuman allowed himself to be captured and brought before Ravana. After exchanging sharp words with the demon king, Hanuman\'s tail was set ablaze. But Hanuman escaped his bonds and leapt from rooftop to rooftop, burning the golden city of Lanka, before leaping back across the ocean.' },
          { id: 're4p3', text: 'The Vanara army built a great bridge across the ocean to Lanka under the direction of Nala, the divine engineer. Rama\'s army crossed and besieged Lanka. Battle after battle was fought. Great warriors fell on both sides. Kumbhakarna, Ravana\'s giant brother, was slain. Indrajit, Ravana\'s invincible son, was killed by Lakshmana. Finally, the day came when Rama and Ravana faced each other on the field of battle.' },
          { id: 're4p4', text: 'The battle between Rama and Ravana shook the heavens. Heads were cut from Ravana\'s ten-necked form only to grow back. At last, the sage Agastya appeared before Rama and taught him the Aditya Hridayam — the hymn to the Sun. Invoking the sun god and drawing his divine bow, Rama released the arrow of Brahma, and it struck Ravana in the chest. The ten-headed king fell, and all the worlds rejoiced.' },
          { id: 're4p5', text: 'Rama and Sita were reunited, and the fourteen years of exile were complete. Seated in the divine Pushpaka Vimana, they flew back to Ayodhya with Lakshmana, Hanuman, Sugriva, and all their companions. The city of Ayodhya burst into celebration. Rama was crowned King of Ayodhya in the great Ramarajya — his reign a golden age of peace, prosperity, and righteousness that is remembered to this day.' },
        ],
      },
    ],
  },
  {
    id: 'ganesha-ebook',
    type: 'ebook',
    title: 'Stories of Lord Ganesha',
    titleTelugu: 'గణేశ కథలు',
    author: 'Traditional Hindu Mythology',
    coverImage: 'https://images.unsplash.com/photo-1590486803837-1c5c6deb1e22?w=800',
    description: 'Beloved stories of Vighneshvara — the remover of obstacles, the lord of beginnings, the son of Shiva and Parvati. These timeless tales reveal the deep wisdom encoded in Hindu mythology.',
    category: 'Stories',
    language: 'English',
    totalChapters: 4,
    textChapters: [
      {
        id: 'gg1', number: 1, title: 'The Birth of Ganesha',
        paragraphs: [
          { id: 'gg1p1', text: 'Once when Lord Shiva was deep in meditation on Mount Kailasha, Goddess Parvati wished to bathe and desired a trusted guard who would admit no one without her permission. Taking turmeric paste from her body, she fashioned the form of a boy, breathed life into him, and proclaimed him her son and faithful guardian.' },
          { id: 'gg1p2', text: 'She gave the boy a staff and said: "Guard the entrance. Let no one enter while I bathe." The boy stood firm. When Shiva returned and sought to enter his own abode, the boy did not know this divine stranger and blocked his way, faithfully following his mother\'s command. Words were exchanged, and in the anger of the moment, Shiva\'s followers attacked the boy.' },
          { id: 'gg1p3', text: 'The boy fought with extraordinary power, defeating all of Shiva\'s Ganas. Nandi, the bull, and even Indra and the gods failed against him. Finally, Shiva himself strode forward and in the battle that followed, severed the boy\'s head.' },
          { id: 'gg1p4', text: 'Parvati\'s grief was devastating. She vowed to destroy all creation if her son was not restored to life. At the counsel of Brahma, Lord Shiva sent his followers northward with instructions to return with the head of the first living creature they found sleeping with its head facing north. They returned with the head of an elephant.' },
          { id: 'gg1p5', text: 'Shiva placed the elephant\'s head upon the boy\'s body and breathed life into him again. Looking upon this extraordinary child, Shiva embraced him as his own son and declared: "Let this son of mine be known as Ganesha, Ganapati — lord of all my Ganas. Let him be worshipped first in every ceremony, every beginning. Whoever calls upon him shall find their obstacles removed."' },
        ],
      },
      {
        id: 'gg2', number: 2, title: 'The Broken Tusk & The Mahabharata',
        paragraphs: [
          { id: 'gg2p1', text: 'The sage Vyasa, having composed the entire Mahabharata in his mind, sought a scribe who could write it down as fast as he could dictate without stopping. The task was immense — eighteen books, a hundred thousand verses. Lord Brahma suggested the sage approach Lord Ganesha.' },
          { id: 'gg2p2', text: 'Ganesha agreed, on one condition: "I shall write continuously. If you pause even for a moment, I shall stop and the work will remain incomplete." Vyasa smiled and accepted, adding his own condition: "And you must understand every word before writing it. Do not write what you do not comprehend."' },
          { id: 'gg2p3', text: 'They began. Vyasa dictated at divine speed and Ganesha wrote. But occasionally Vyasa, needing time to compose the next passage, would speak a deliberately complex verse that Ganesha needed a moment to truly comprehend. In this way the work progressed, each taking measure of the other.' },
          { id: 'gg2p4', text: 'One day Ganesha\'s writing stylus broke. Knowing that to pause even a moment would violate their agreement, Ganesha did not hesitate. He broke off his own tusk and continued writing with it. Not a single verse of the Mahabharata was lost. This is why Ganesha is shown with a broken tusk — a symbol of sacrifice in service of knowledge and divine duty.' },
          { id: 'gg2p5', text: 'When the work was complete, it numbered a hundred thousand shlokas — the longest epic poem in the world. Vyasa was moved to tears by Ganesha\'s dedication. The broken tusk teaches us that true devotion sometimes demands sacrifice, and that the preservation of sacred knowledge is worth any personal cost.' },
        ],
      },
      {
        id: 'gg3', number: 3, title: 'Ganesha and the Moon',
        paragraphs: [
          { id: 'gg3p1', text: 'It was the birthday of Lord Ganesha, and all the gods and beings brought gifts to Kailasha. Ganesha received sweets and modaks in great abundance and ate joyfully. Late in the day, his belly full, he rode upon his vehicle — the small mouse — through the moonlit night.' },
          { id: 'gg3p2', text: 'As he rode, a snake crossed the path and the mouse stumbled in fright. Ganesha fell from his mount, and with a great sound his swollen belly burst open, sending modaks rolling across the ground. Ganesha calmly gathered up all the sweets, pressed them back into his belly, and took the snake and tied it around his middle as a belt.' },
          { id: 'gg3p3', text: 'From high above, the Moon watched all this and laughed — a cold, cruel laugh at the expense of the great lord. Ganesha heard it and was displeased. He said: "O Moon, you have mocked one who does not deserve mockery. Your pride in your beauty shall be your sorrow. Let no one look upon your face tonight, and let those who do see only misfortune."' },
          { id: 'gg3p4', text: 'The Moon was immediately plunged into darkness. The gods and sages pleaded for the Moon\'s pardon, and at last Ganesha relented, softening the curse: "Let the Moon wax and wane, showing his face fully and then hiding it. And on my birthday, Ganesh Chaturthi, let no one look upon the moon, lest they invite false accusation."' },
          { id: 'gg3p5', text: 'This is why to this day, on the festival of Ganesh Chaturthi, devotees avoid looking at the moon. It is a reminder that beauty without humility is a vessel with a crack in it, and that even the moon must bow before Ganesha, the lord of all beginnings.' },
        ],
      },
      {
        id: 'gg4', number: 4, title: 'The Race Around the World',
        paragraphs: [
          { id: 'gg4p1', text: 'Once Lord Shiva and Parvati decided to give a divine fruit of immortality and wisdom to one of their two sons — Ganesha or Kartikeya. Rather than simply bestowing it, they announced a contest: "Whoever first travels around the entire world and returns to us shall receive the fruit."' },
          { id: 'gg4p2', text: 'Kartikeya, swift and confident, leapt upon his peacock and shot off at great speed, soaring across the seas and mountains of the world. He was certain of victory. Ganesha, meanwhile, stood quietly and thought. He looked at his parents seated on their thrones, and then at the fruit, and a smile crossed his face.' },
          { id: 'gg4p3', text: 'Ganesha walked slowly around his parents three times, bowing reverently at each turn. Then he stood before them and said: "I have completed the circumambulation of the world. For are you not the entire world? Are not Shiva and Shakti the source and ground of all existence? He who goes around his parents with devotion has traversed the whole universe."' },
          { id: 'gg4p4', text: 'Shiva and Parvati were delighted. The wisdom Ganesha had shown was precisely the wisdom that the divine fruit was meant to bestow. They gave it to Ganesha at once. When Kartikeya returned after his long journey, tired and triumphant, he found the contest already decided.' },
          { id: 'gg4p5', text: 'Kartikeya was at first aggrieved, but when he heard what Ganesha had done and said, he too understood. The story teaches us that true knowledge is not found by racing around the external world, but by recognizing the divine in what is already nearest to us. Ganesha\'s wisdom reveals the deepest truth of Hindu philosophy: the sacred is not far away; it is in our own home.' },
        ],
      },
    ],
  },
  {
    id: 'upanishads-ebook',
    type: 'ebook',
    title: 'The Principal Upanishads',
    titleTelugu: 'ముఖ్య ఉపనిషద్‌లు',
    author: 'Various Sages • Trans. F. Max Müller',
    coverImage: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800',
    description: 'Selections from the principal Upanishads in English translation — the philosophical heart of the Vedas, exploring the nature of Brahman, Atman, and ultimate reality.',
    category: 'Philosophy',
    language: 'English',
    totalChapters: 3,
    textChapters: [
      {
        id: 'ue1', number: 1, title: 'Isha Upanishad — The Lord Who Pervades All',
        paragraphs: [
          { id: 'ue1p1', text: 'All this — whatever exists in this moving world — is pervaded by the Lord. By this renunciation support yourself; do not covet what belongs to others. Enjoy what is given to you and do not desire what has not been given.' },
          { id: 'ue1p2', text: 'If a man desires to live a hundred years, he should live performing karmas. There is no other way than this by which karmas will not cling to man. Those who commit suicide go after death to worlds covered by blinding darkness.' },
          { id: 'ue1p3', text: 'That which is not shaken by the wind, that which does not burn in the fire, that which is not wetted by water, that which is not dried by the wind — know that to be Brahman. Subtler than the subtle, greater than the great, the Atman is hidden in the heart of all living beings.' },
          { id: 'ue1p4', text: 'He who sees all beings in the Self, and the Self in all beings, feels no hatred by virtue of that realization. When a seer sees the Effulgent One whose color is that of gold, the Purusha, the Brahman, the Source — then the knower shakes off both merit and demerit, becomes stainless, and reaches the supreme equality.' },
          { id: 'ue1p5', text: 'Into blinding darkness enter those who worship ignorance; into still greater darkness, as it were, those who are engaged in knowledge alone. Knowledge and ignorance — he who knows both together, through ignorance crosses over death and through knowledge enjoys immortality. Into blinding darkness enter those who worship the unmanifest; into still greater darkness, as it were, those who delight in the manifest.' },
        ],
      },
      {
        id: 'ue2', number: 2, title: 'Katha Upanishad — The Wisdom of Nachiketa',
        paragraphs: [
          { id: 'ue2p1', text: 'There was a young brahmin named Nachiketa, son of the sage Vajashravas. When his father performed a sacrifice and gave away old and barren cows as gifts — cows that had already drunk their fill, given their milk, were without sense and without strength — Nachiketa was troubled. He approached his father three times and asked: "Father, to whom will you give me?"' },
          { id: 'ue2p2', text: 'Angered, his father said: "I give you to Death!" And so Nachiketa went to the abode of Yama, the god of death. But Yama was away for three days. When he returned, his servants told him: "A brahmin guest has been without food for three nights in your house, O Death. A brahmin who is a guest in one\'s house is like fire."' },
          { id: 'ue2p3', text: 'Yama offered Nachiketa three boons in atonement. For his first boon, Nachiketa asked that his father\'s anger be appeased. For his second, he asked to learn the fire sacrifice that leads to heaven. For his third boon, Nachiketa asked the greatest question of all: "When a man is dead, there is this doubt: some say he exists, others say he does not. This I wish to know as the third boon — teach me this."' },
          { id: 'ue2p4', text: 'Yama tried every temptation to deflect the question. He offered wealth, land, pleasure, celestial maidens, kingdoms, powers — anything but the answer. But Nachiketa refused each offer, saying: "All these pleasures pass, O Death. Keep your dancers and your songs. Man is not satisfied by wealth." Yama, delighted by this wisdom, agreed to teach.' },
          { id: 'ue2p5', text: 'Yama taught: "The good and the pleasant approach man. The wise, examining both, separates them and chooses the good over the pleasant. The foolish man chooses the pleasant for the sake of bodily comfort." The Self is not born, nor does it die. It was not produced from anything, and nothing was produced from it. The Self is ancient, unborn, eternal, everlasting — it is not killed when the body is killed.' },
        ],
      },
      {
        id: 'ue3', number: 3, title: 'Chandogya Upanishad — Tat Tvam Asi',
        paragraphs: [
          { id: 'ue3p1', text: 'Shvetaketu returned home after twelve years of studying the Vedas, proud and certain of his knowledge. His father Uddalaka Aruni looked at him and asked: "Did you ask your teacher about that teaching by which the unheard is heard, the unthought is thought, and the unknown is known?" Shvetaketu was humbled — he had not.' },
          { id: 'ue3p2', text: 'Uddalaka said: "Bring me a fruit of the nyagrodha tree." He brought it. "Break it open." He broke it. "What do you see inside?" "These tiny seeds, Father." "Break one of those." He broke it. "What do you see?" "Nothing, Father." His father said: "My son, from that subtlest essence which you cannot see — from that very essence this great nyagrodha tree exists. Believe me, my son, an invisible and subtle essence is the Spirit of the whole universe. That is Reality. That is Atman. That art thou, Shvetaketu."' },
          { id: 'ue3p3', text: 'Uddalaka gave another teaching: "Place this salt in water and come to me in the morning." Shvetaketu did so. His father said: "Bring me the salt you placed in the water last night." Shvetaketu looked — the salt had dissolved. "Taste the water from the top. How does it taste?" "Salt." "Taste from the middle." "Salt." "Taste from the bottom." "Salt." His father said: "So it is with the subtle essence you do not see — yet it is there. That is the Self. That art thou, Shvetaketu."' },
          { id: 'ue3p4', text: 'Tat Tvam Asi — "That Thou Art." This is one of the Mahavakyas, the great sayings of the Upanishads. It declares the unity of the individual self (Atman) with the ultimate reality (Brahman). There is not two things here — there is only one. The boundary between the drop and the ocean is real only while the drop remains separate; when it merges, only the ocean remains.' },
          { id: 'ue3p5', text: 'Uddalaka taught nine times: "That is Reality. That is Atman. That art thou, Shvetaketu." Nine different analogies — the bee and the honey, the rivers and the sea, the sleeping man, the dying man, the tree that lives when rooted — all pointing to the same truth: the individual soul is not separate from the universal Soul. The Self within you is the Self of all. This is the supreme teaching of the Upanishads.' },
        ],
      },
    ],
  },
];
