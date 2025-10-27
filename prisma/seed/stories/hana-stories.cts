// prisma/seed/stories/hana-stories.ts
import { PrismaClient, CEFRLevel, Difficulty} from '../../../lib/generated/prisma';

const prisma = new PrismaClient();

async function seedHanaStories() {
  console.log('Seeding Hana (Flower) themed stories...');
  
  // Bahasa Indonesia (languageId: 1) - sesuaikan dengan ID bahasa Anda
  const languageId = 1;
  
  // Cerita 1: "Musim Semi di Jepang" - Level A1
  const story1 = await prisma.story.create({
    data: {
      slug: 'musim-semi-di-jepang',
      title: 'Musim Semi di Jepang',
      description: 'Kisah tentang keindahan musim semi di Jepang dengan bunga sakura yang mekar.',
      content: `<p>Musim semi di Jepang adalah waktu yang paling dinanti-nanti oleh banyak orang. Saat itulah bunga <strong>sakura</strong> mulai mekar dengan warna merah muda yang indah.</p>
                <p>Keluarga Tanaka biasa melakukan <em>hanami</em> setiap akhir pekan. Hanami artinya menonton bunga sakura bersama keluarga dan teman-teman.</p>
                <p>Mereka membawa tikar dan makanan ringan ke taman ketika sakura sedang mekar. Anak-anak bermain di bawah pohon sementara orang tua duduk bersantai.</p>`,
      level: CEFRLevel.A1,
      difficulty: Difficulty.EASY,
      tags: ['musim-semi', 'sakura', 'jepang', 'keluarga', 'tradisi'],
      languageId,
    }
  });
  
  // Cerita 2: "Rahasia Bunga Melati" - Level A2
  const story2 = await prisma.story.create({
    data: {
      slug: 'rahasia-bunga-melati',
      title: 'Rahasia Bunga Melati',
      description: 'Sebuah cerita fantasi tentang kekuatan ajaib bunga melati di sebuah desa kecil.',
      content: `<p>Di sebuah desa kecil bernama Sukamaju, hiduplah seorang gadis bernama Sari. Ia memiliki kebiasaan unik yaitu merawat bunga melati setiap pagi.</p>
                <p>Suatu hari, neneknya mewariskan sebuah rahasia bahwa bunga melati memiliki kekuatan magis jika dirawat dengan sepenuh hati. Kekuatan itu bisa menyembuhkan penyakit dan membawa keberuntungan.</p>
                <p>Sari pun mulai memahami bahwa setiap kelopak bunga yang gugur meninggalkan pesan penting tentang kehidupan. Ia belajar menjadi lebih sabar dan bijaksana.</p>`,
      level: CEFRLevel.A2,
      difficulty: Difficulty.MEDIUM,
      tags: ['fantasi', 'melati', 'desa', 'kebijaksanaan', 'warisan'],
      languageId,
    }
  });
  
  // Cerita 3: "Taman Bunga Nasional" - Level B1
  const story3 = await prisma.story.create({
    data: {
      slug: 'taman-bunga-nasional',
      title: 'Taman Bunga Nasional',
      description: 'Perjalanan edukatif ke Taman Bunga Nasional Indonesia yang mempesona.',
      content: `<p>Taman Bunga Nasional Indonesia terletak di kaki Gunung Gede Pangrango. Tempat ini merupakan konservasi berbagai jenis flora endemik Nusantara.</p>
                <p>Para pengunjung dapat menikmati keindahan berbagai spesies bunga seperti anggrek bulan, bunga bangkai, dan rafflesia Arnoldii yang merupakan bunga terbesar di dunia.</p>
                <p>Selain sebagai tempat wisata, taman ini juga berfungsi sebagai pusat penelitian dan pelestarian tanaman langka. Para ilmuwan melakukan berbagai studi untuk menjaga keberlangsungan spesies-spesies tersebut.</p>`,
      level: CEFRLevel.B1,
      difficulty: Difficulty.MEDIUM,
      tags: ['wisata', 'konservasi', 'flora', 'penelitian', 'pendidikan'],
      languageId,
    }
  });
  
  // Cerita 4: "Simbolisme Bunga dalam Budaya" - Level B2
  const story4 = await prisma.story.create({
    data: {
      slug: 'simbolisme-bunga-dalam-budaya',
      title: 'Simbolisme Bunga dalam Budaya',
      description: 'Eksplorasi makna simbolis bunga dalam berbagai budaya di seluruh dunia.',
      content: `<p>Bunga tidak hanya dipandang sebagai objek keindahan semata, tetapi juga memiliki kedalaman makna simbolis dalam berbagai budaya.</p>
                <p>Di Jepang, sakura melambangkan sifat sementara kehidupan dan keindahan yang cepat berlalu. Di Eropa, mawar sering diasosiasikan dengan cinta dan passion.</p>
                <p>Dalam konteks seni dan sastra, bunga sering digunakan sebagai metafora untuk menyampaikan pesan yang kompleks. Pemahaman terhadap simbolisme ini memperkaya interpretasi karya-karya budaya.</p>`,
      level: CEFRLevel.B2,
      difficulty: Difficulty.HARD,
      tags: ['budaya', 'simbolisme', 'seni', 'sastra', 'antropologi'],
      languageId,
    }
  });
  
  // Cerita 5: "Penyerbukan dan Ekosistem" - Level C1
  const story5 = await prisma.story.create({
    data: {
      slug: 'penyerbukan-dan-ekosistem',
      title: 'Penyerbukan dan Ekosistem',
      description: 'Analisis ilmiah tentang proses penyerbukan dan perannya dalam ekosistem global.',
      content: `<p>Penyerbukan merupakan proses biologis fundamental yang tidak hanya vital bagi reproduksi tumbuhan tetapi juga mempertahankan keseimbangan ekosistem secara keseluruhan.</p>
                <p>Interaksi antara penyerbuk seperti lebah, kupu-kupu, dan burung dengan bunga menciptakan jaringan kompleks saling ketergantungan. Gangguan pada satu elemen dapat memicu efek domino yang luas.</p>
                <p>Penelitian terkini menunjukkan bahwa perubahan iklim dan aktivitas manusia telah mengganggu pola migrasi penyerbuk tradisional, yang berimplikasi signifikan terhadap produksi pangan global.</p>`,
      level: CEFRLevel.C1,
      difficulty: Difficulty.HARD,
      tags: ['biologi', 'ekologi', 'penelitian', 'iklim', 'pertanian'],
      languageId,
    }
  });
  
  // Membuat kuis untuk setiap cerita
  const quizzes = [
    // Quiz untuk cerita 1
    await prisma.storyQuiz.createMany({
      data: [
        {
          storyId: story1.id,
          question: 'Apa arti hanami?',
          options: [
            'Menanam bunga',
            'Menonton bunga sakura',
            'Memetik bunga',
            'Menjual bunga'
          ],
          answer: 'Menonton bunga sakura',
          explanation: 'Hanami adalah tradisi Jepang menonton bunga sakura bersama keluarga.'
        },
        {
          storyId: story1.id,
          question: 'Kapan musim semi di Jepang biasanya terjadi?',
          options: [
            'Februari-Maret',
            'Maret-April',
            'April-Juni',
            'Mei-Juli'
          ],
          answer: 'Maret-April',
          explanation: 'Musim semi di Jepang biasanya terjadi pada bulan Maret-April.'
        }
      ]
    }),
    
    // Quiz untuk cerita 2
    await prisma.storyQuiz.createMany({
      data: [
        {
          storyId: story2.id,
          question: 'Apa nama tokoh utama dalam cerita?',
          options: [
            'Sinta',
            'Sari',
            'Sariya',
            'Sinta'
          ],
          answer: 'Sari',
          explanation: 'Tokoh utama dalam cerita bernama Sari.'
        },
        {
          storyId: story2.id,
          question: 'Apa kekuatan ajaib dari bunga melati?',
          options: [
            'Mengubah cuaca',
            'Menyembuhkan penyakit',
            'Membawa hoki',
            'Semua benar'
          ],
          answer: 'Semua benar',
          explanation: 'Menurut cerita, bunga melati memiliki kekuatan magis untuk menyembuhkan penyakit dan membawa keberuntungan.'
        }
      ]
    }),
    
    // Quiz untuk cerita 3
    await prisma.storyQuiz.createMany({
      data: [
        {
          storyId: story3.id,
          question: 'Di mana lokasi Taman Bunga Nasional?',
          options: [
            'Gunung Merapi',
            'Gunung Gede Pangrango',
            'Gunung Bromo',
            'Gunung Rinjani'
          ],
          answer: 'Gunung Gede Pangrango',
          explanation: 'Taman Bunga Nasional terletak di kaki Gunung Gede Pangrango.'
        },
        {
          storyId: story3.id,
          question: 'Apa fungsi utama taman ini selain wisata?',
          options: [
            'Pusat perbelanjaan',
            'Pusat penelitian dan pelestarian',
            'Pusat pendidikan',
            'Pusat olahraga'
          ],
          answer: 'Pusat penelitian dan pelestarian',
          explanation: 'Selain sebagai tempat wisata, taman ini juga berfungsi sebagai pusat penelitian dan pelestarian tanaman langka.'
        }
      ]
    }),
    
    // Quiz untuk cerita 4
    await prisma.storyQuiz.createMany({
      data: [
        {
          storyId: story4.id,
          question: 'Apa lambang dari bunga sakura di Jepang?',
          options: [
            'Kekuatan',
            'Kekayaan',
            'Sifat sementara kehidupan',
            'Kebahagiaan'
          ],
          answer: 'Sifat sementara kehidupan',
          explanation: 'Di Jepang, sakura melambangkan sifat sementara kehidupan dan keindahan yang cepat berlalu.'
        },
        {
          storyId: story4.id,
          question: 'Apa fungsi simbolisme bunga dalam seni?',
          options: [
            'Hanya untuk dekorasi',
            'Menyampaikan pesan kompleks',
            'Menarik perhatian',
            'Meningkatkan nilai jual'
          ],
          answer: 'Menyampaikan pesan kompleks',
          explanation: 'Dalam konteks seni dan sastra, bunga sering digunakan sebagai metafora untuk menyampaikan pesan yang kompleks.'
        }
      ]
    }),
    
    // Quiz untuk cerita 5
    await prisma.storyQuiz.createMany({
      data: [
        {
          storyId: story5.id,
          question: 'Apa peran penyerbukan dalam ekosistem?',
          options: [
            'Hanya untuk keindahan',
            'Reproduksi tumbuhan dan keseimbangan ekosistem',
            'Menghasilkan oksigen',
            'Mengatur suhu'
          ],
          answer: 'Reproduksi tumbuhan dan keseimbangan ekosistem',
          explanation: 'Penyerbukan merupakan proses biologis fundamental yang vital bagi reproduksi tumbuhan dan mempertahankan keseimbangan ekosistem.'
        },
        {
          storyId: story5.id,
          question: 'Apa dampak dari gangguan pola migrasi penyerbuk?',
          options: [
            'Tidak ada dampak',
            'Meningkatkan produksi pangan',
            'Berimplikasi signifikan terhadap produksi pangan global',
            'Mengurangi keindahan alam'
          ],
          answer: 'Berimplikasi signifikan terhadap produksi pangan global',
          explanation: 'Gangguan pada pola migrasi penyerbuk dapat berimplikasi signifikan terhadap produksi pangan global.'
        }
      ]
    })
  ];
  
  // Membuat beberapa kata kunci vocab untuk setiap cerita
  const vocabularies = [
    // Vocab untuk cerita 1
    await prisma.vocabWord.createMany({
      data: [
        {
          slug: 'sakura',
          term: 'sakura',
          translation: 'cherry blossom',
          phonetic: 'sa-ku-ra',
          partOfSpeech: 'noun',
          level: CEFRLevel.A1,
          difficulty: Difficulty.EASY,
          tags: ['bunga', 'jepang', 'musim-semi'],
          languageId,
        },
        {
          slug: 'hanami',
          term: 'hanami',
          translation: 'flower viewing',
          phonetic: 'ha-na-mi',
          partOfSpeech: 'noun',
          level: CEFRLevel.A2,
          difficulty: Difficulty.MEDIUM,
          tags: ['tradisi', 'jepang', 'aktivitas'],
          languageId,
        }
      ]
    }),
    
    // Vocab untuk cerita 2
    await prisma.vocabWord.createMany({
      data: [
        {
          slug: 'melati',
          term: 'melati',
          translation: 'jasmine',
          phonetic: 'me-la-ti',
          partOfSpeech: 'noun',
          level: CEFRLevel.A1,
          difficulty: Difficulty.EASY,
          tags: ['bunga', 'indonesia', 'harum'],
          languageId,
        },
        {
          slug: 'magis',
          term: 'magis',
          translation: 'magical',
          phonetic: 'ma-gis',
          partOfSpeech: 'adjective',
          level: CEFRLevel.A2,
          difficulty: Difficulty.MEDIUM,
          tags: ['sifat', 'ajaib', 'kekuatan'],
          languageId,
        }
      ]
    }),
    
    // Vocab untuk cerita 3
    await prisma.vocabWord.createMany({
      data: [
        {
          slug: 'konservasi',
          term: 'konservasi',
          translation: 'conservation',
          phonetic: 'kon-ser-va-si',
          partOfSpeech: 'noun',
          level: CEFRLevel.B1,
          difficulty: Difficulty.MEDIUM,
          tags: ['lingkungan', 'pelestarian', 'penelitian'],
          languageId,
        },
        {
          slug: 'flora',
          term: 'flora',
          translation: 'flora',
          phonetic: 'flo-ra',
          partOfSpeech: 'noun',
          level: CEFRLevel.B1,
          difficulty: Difficulty.MEDIUM,
          tags: ['tanaman', 'biologi', 'ekosistem'],
          languageId,
        }
      ]
    }),
    
    // Vocab untuk cerita 4
    await prisma.vocabWord.createMany({
      data: [
        {
          slug: 'simbolisme',
          term: 'simbolisme',
          translation: 'symbolism',
          phonetic: 'sim-bo-lis-me',
          partOfSpeech: 'noun',
          level: CEFRLevel.B2,
          difficulty: Difficulty.HARD,
          tags: ['seni', 'budaya', 'makna'],
          languageId,
        },
        {
          slug: 'metafora',
          term: 'metafora',
          translation: 'metaphor',
          phonetic: 'me-ta-fo-ra',
          partOfSpeech: 'noun',
          level: CEFRLevel.B2,
          difficulty: Difficulty.HARD,
          tags: ['sastra', 'komunikasi', 'seni'],
          languageId,
        }
      ]
    }),
    
    // Vocab untuk cerita 5
    await prisma.vocabWord.createMany({
      data: [
        {
          slug: 'penyerbukan',
          term: 'penyerbukan',
          translation: 'pollination',
          phonetic: 'pen-yer-bu-kan',
          partOfSpeech: 'noun',
          level: CEFRLevel.C1,
          difficulty: Difficulty.HARD,
          tags: ['biologi', 'ekologi', 'proses'],
          languageId,
        },
        {
          slug: 'ekosistem',
          term: 'ekosistem',
          translation: 'ecosystem',
          phonetic: 'e-ko-sis-tem',
          partOfSpeech: 'noun',
          level: CEFRLevel.C1,
          difficulty: Difficulty.HARD,
          tags: ['lingkungan', 'biologi', 'interaksi'],
          languageId,
        }
      ]
    })
  ];
  
  // Menghubungkan vocab dengan stories
  const storyVocabLinks = [
    // Link untuk cerita 1
    await prisma.storyVocabLink.createMany({
      data: [
        { storyId: story1.id, vocabId: (await prisma.vocabWord.findUnique({ where: { slug: 'sakura' } }))!.id },
        { storyId: story1.id, vocabId: (await prisma.vocabWord.findUnique({ where: { slug: 'hanami' } }))!.id }
      ]
    }),
    
    // Link untuk cerita 2
    await prisma.storyVocabLink.createMany({
      data: [
        { storyId: story2.id, vocabId: (await prisma.vocabWord.findUnique({ where: { slug: 'melati' } }))!.id },
        { storyId: story2.id, vocabId: (await prisma.vocabWord.findUnique({ where: { slug: 'magis' } }))!.id }
      ]
    }),
    
    // Link untuk cerita 3
    await prisma.storyVocabLink.createMany({
      data: [
        { storyId: story3.id, vocabId: (await prisma.vocabWord.findUnique({ where: { slug: 'konservasi' } }))!.id },
        { storyId: story3.id, vocabId: (await prisma.vocabWord.findUnique({ where: { slug: 'flora' } }))!.id }
      ]
    }),
    
    // Link untuk cerita 4
    await prisma.storyVocabLink.createMany({
      data: [
        { storyId: story4.id, vocabId: (await prisma.vocabWord.findUnique({ where: { slug: 'simbolisme' } }))!.id },
        { storyId: story4.id, vocabId: (await prisma.vocabWord.findUnique({ where: { slug: 'metafora' } }))!.id }
      ]
    }),
    
    // Link untuk cerita 5
    await prisma.storyVocabLink.createMany({
      data: [
        { storyId: story5.id, vocabId: (await prisma.vocabWord.findUnique({ where: { slug: 'penyerbukan' } }))!.id },
        { storyId: story5.id, vocabId: (await prisma.vocabWord.findUnique({ where: { slug: 'ekosistem' } }))!.id }
      ]
    })
  ];
  
  // Membuat beberapa topik grammar untuk setiap cerita
  const grammars = [
    // Grammar untuk cerita 1
    await prisma.grammarTopic.create({
      data: {
        slug: 'penggunaan-passive-voice',
        title: 'Penggunaan Passive Voice',
        shortDesc: 'Struktur kalimat pasif dalam bahasa Indonesia',
        fullDesc: 'Passive voice digunakan ketika subjek kalimat lebih penting daripada pelaku tindakan.',
        level: CEFRLevel.A2,
        difficulty: Difficulty.MEDIUM,
        category: 'Syntax',
        tags: ['struktur-kalimat', 'tata-bahasa'],
        languageId,
      }
    }),
    
    // Grammar untuk cerita 2
    await prisma.grammarTopic.create({
      data: {
        slug: 'penggunaan-adjective-clause',
        title: 'Penggunaan Adjective Clause',
        shortDesc: 'Klausa sifat untuk memberikan informasi tambahan tentang noun',
        fullDesc: 'Adjective clause digunakan untuk menjelaskan atau memberikan informasi tambahan tentang noun.',
        level: CEFRLevel.B1,
        difficulty: Difficulty.MEDIUM,
        category: 'Syntax',
        tags: ['klausa', 'deskripsi', 'tata-bahasa'],
        languageId,
      }
    }),
    
    // Grammar untuk cerita 3
    await prisma.grammarTopic.create({
      data: {
        slug: 'penggunaan-complex-sentences',
        title: 'Penggunaan Complex Sentences',
        shortDesc: 'Kalimat kompleks dengan klausa independen dan dependen',
        fullDesc: 'Complex sentences menggabungkan klausa independen dan dependen untuk menyampaikan ide yang lebih kompleks.',
        level: CEFRLevel.B1,
        difficulty: Difficulty.HARD,
        category: 'Syntax',
        tags: ['struktur-kalimat', 'kompleksitas', 'tata-bahasa'],
        languageId,
      }
    }),
    
    // Grammar untuk cerita 4
    await prisma.grammarTopic.create({
      data: {
        slug: 'penggunaan-subjunctive-mood',
        title: 'Penggunaan Subjunctive Mood',
        shortDesc: 'Cara menyatakan kemungkinan, harapan, atau kondisi hipotesis',
        fullDesc: 'Subjunctive mood digunakan untuk menyatakan kemungkinan, harapan, atau kondisi hipotesis.',
        level: CEFRLevel.B2,
        difficulty: Difficulty.HARD,
        category: 'Syntax',
        tags: ['mood', 'hipotesis', 'tata-bahasa'],
        languageId,
      }
    }),
    
    // Grammar untuk cerita 5
    await prisma.grammarTopic.create({
      data: {
        slug: 'penggunaan-conditional-sentences',
        title: 'Penggunaan Conditional Sentences',
        shortDesc: 'Struktur kalimat pengandaian dalam berbagai tipe',
        fullDesc: 'Conditional sentences digunakan untuk menyatakan situasi hipotesis dan konsekuensinya.',
        level: CEFRLevel.C1,
        difficulty: Difficulty.HARD,
        category: 'Syntax',
        tags: ['pengandaian', 'kondisi', 'tata-bahasa'],
        languageId,
      }
    })
  ];
  
  // Menghubungkan grammar dengan stories
  const storyGrammarLinks = [
    // Link untuk cerita 1
    await prisma.storyGrammarLink.createMany({
      data: [
        { 
          storyId: story1.id, 
          grammarId: (await prisma.grammarTopic.findUnique({ where: { slug: 'penggunaan-passive-voice' } }))!.id 
        }
      ]
    }),
    
    // Link untuk cerita 2
    await prisma.storyGrammarLink.createMany({
      data: [
        { 
          storyId: story2.id, 
          grammarId: (await prisma.grammarTopic.findUnique({ where: { slug: 'penggunaan-adjective-clause' } }))!.id 
        }
      ]
    }),
    
    // Link untuk cerita 3
    await prisma.storyGrammarLink.createMany({
      data: [
        { 
          storyId: story3.id, 
          grammarId: (await prisma.grammarTopic.findUnique({ where: { slug: 'penggunaan-complex-sentences' } }))!.id 
        }
      ]
    }),
    
    // Link untuk cerita 4
    await prisma.storyGrammarLink.createMany({
      data: [
        { 
          storyId: story4.id, 
          grammarId: (await prisma.grammarTopic.findUnique({ where: { slug: 'penggunaan-subjunctive-mood' } }))!.id 
        }
      ]
    }),
    
    // Link untuk cerita 5
    await prisma.storyGrammarLink.createMany({
      data: [
        { 
          storyId: story5.id, 
          grammarId: (await prisma.grammarTopic.findUnique({ where: { slug: 'penggunaan-conditional-sentences' } }))!.id 
        }
      ]
    })
  ];
  
  console.log('Successfully seeded Hana (Flower) themed stories!');
  console.log(`Created ${[story1, story2, story3, story4, story5].length} stories`);
  console.log(`Created ${quizzes.flat().length} quiz questions`);
  console.log(`Created ${vocabularies.flat().length} vocabulary words`);
  console.log(`Created ${grammars.length} grammar topics`);
}

export default seedHanaStories;