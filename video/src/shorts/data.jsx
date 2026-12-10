import React from 'react';
import {Card, F, M, O, Hi, Box, R, Between, C} from './Short.jsx';

const est = 'Estimasi terdekat dari ... adalah';

// Langkah "cari pembagian mudah" yang sama untuk soal estimasi a×b/c
const cariBagi = (sub, kali, hasil) => ({
  title: 'Langkah 1: Cari pembagian mudah', sub,
  items: [
    {at: 1, el: <Card label="Kelipatan pembagi">{kali}</Card>},
    {at: 2, el: <Card border={C.gold}>{hasil}</Card>},
  ],
});
const pilih = (lo, val, hi, dlo, dhi, pick, pickAt = 2) => ({
  title: 'Langkah 3: Pilih yang terdekat', sub: 'Bandingkan hasil dengan pilihan jawaban',
  items: [{at: 1, el: <Between lo={lo} val={val} hi={hi} dlo={dlo} dhi={dhi} pick={pick} diffAt={2} pickAt={pickAt} />}],
});

export const SOAL = [
  {
    id: 'S06-038', paket: 6, no: 38, topik: 'Soal Pecahan', key: 'B', answer: '546',
    tanya: 'Nilai dari ... adalah', problem: <>455 <O>×</O> <F n="42" d="35" /></>, problemSize: 72,
    options: ['536', '546', '556', '566', '576'],
    scenes: [
      {type: 'intro'},
      {
        title: 'Langkah 1: Sederhanakan dulu', sub: '455 dan 35 sama-sama habis dibagi 35',
        items: [
          {at: 0, el: <Card center size={68}><Box>455</Box><O>×</O><F n="42" d={<Box>35</Box>} /></Card>},
          {at: 1, el: <Card label="Bagi dengan 35">455 <O>÷</O> 35 <O>=</O> <Hi>13</Hi></Card>},
          {at: 2, el: <Card border={C.gold} label="Soal menjadi">13 <O>×</O> 42</Card>},
        ],
      },
      {
        title: 'Langkah 2: Kalikan', sub: 'Pecah 42 menjadi 40 + 2',
        items: [
          {at: 1, el: <Card>13 <O>×</O> 40 <O>=</O> <Hi>520</Hi></Card>},
          {at: 2, el: <Card>13 <O>×</O> 2 <O>=</O> <Hi>26</Hi></Card>},
          {at: 3, el: <Card border={C.green}>520 <O>+</O> 26 <O>=</O> <Hi color={C.green}>546</Hi></Card>},
        ],
      },
      {type: 'recap', rowsAt: [[1, 0], [1, 0.4]], answerAt: 2, closingAt: 3, rows: [
        ['Sederhanakan', <>455 <O>÷</O> 35 <O>=</O> <Hi>13</Hi></>],
        ['Kalikan', <>13 <O>×</O> 42 <O>=</O> <Hi color={C.green}>546</Hi></>],
      ]},
    ],
  },
  {
    id: 'S07-038', paket: 7, no: 38, topik: 'Estimasi Pecahan', key: 'B', answer: '700',
    tanya: 'Nilainya paling mendekati ...', problem: <><F n="287" d="31" /> <O>×</O> 73</>, problemSize: 72,
    options: ['600', '700', '800', '900', '1000'],
    scenes: [
      {type: 'intro'},
      {
        title: 'Langkah 1: Taksir pembagian', sub: 'Cari kelipatan 31 yang dekat dengan 287',
        items: [
          {at: 1, el: <Card label="Kelipatan 31">31 <O>×</O> 9 <O>=</O> <Hi>279</Hi></Card>},
          {at: 2, el: <Card border={C.gold}><F n="287" d="31" /> <O>≈</O> <Hi>9,26</Hi></Card>},
        ],
      },
      {
        title: 'Langkah 2: Kalikan dengan 73',
        items: [{at: 1, el: <Card border={C.green}>9,26 <O>×</O> 73 <O>≈</O> <Hi color={C.green}>676</Hi></Card>}],
      },
      pilih('600', '676', '700', '76', '24', 'hi', 3),
      {type: 'recap', rows: [
        ['Taksir pembagian', <><F n="287" d="31" /> <O>≈</O> <Hi>9,26</Hi></>],
        ['Kalikan', <>9,26 <O>×</O> 73 <O>≈</O> <Hi>676</Hi></>],
        ['Pilih terdekat', <>676 <O>→</O> <Hi color={C.green}>700</Hi></>],
      ]},
    ],
  },
  {
    id: 'S08-037', paket: 8, no: 37, topik: 'Estimasi Pecahan', key: 'C', answer: '1.200',
    tanya: est, problem: <F n="557 × 66" d="31" />, problemSize: 70,
    options: ['800', '1.000', '1.200', '1.400', '1.600'],
    scenes: [
      {type: 'intro'},
      cariBagi('Kelipatan 31 yang dekat dengan 557', <>31 <O>×</O> 18 <O>=</O> <Hi>558</Hi></>, <><F n="557" d="31" /> <O>≈</O> <Hi>18</Hi></>),
      {
        title: 'Langkah 2: Kalikan', sub: 'Pecah 66 menjadi 60 + 6',
        items: [
          {at: 1, el: <Card>18 <O>×</O> 60 <O>=</O> <Hi>1.080</Hi></Card>},
          {at: 2, el: <Card>18 <O>×</O> 6 <O>=</O> <Hi>108</Hi></Card>},
          {at: 3, el: <Card border={C.green}>1.080 <O>+</O> 108 <O>=</O> <Hi color={C.green}>1.188</Hi></Card>},
        ],
      },
      pilih('1.000', '1.188', '1.200', '188', '12', 'hi'),
      {type: 'recap', rows: [
        ['Cari pembagian mudah', <><F n="557" d="31" /> <O>≈</O> <Hi>18</Hi></>],
        ['Kalikan', <>18 <O>×</O> 66 <O>=</O> <Hi>1.188</Hi></>],
        ['Pilih terdekat', <>1.188 <O>→</O> <Hi color={C.green}>1.200</Hi></>],
      ]},
    ],
  },
  {
    id: 'S09-037', paket: 9, no: 37, topik: 'Estimasi Pecahan', key: 'B', answer: '1.700',
    tanya: est, problem: <F n="703 × 72" d="29" />, problemSize: 70,
    options: ['1.500', '1.700', '1.900', '2.100', '2.300'],
    scenes: [
      {type: 'intro'},
      cariBagi('Kelipatan 29 yang dekat dengan 703', <>29 <O>×</O> 24 <O>=</O> <Hi>696</Hi></>, <><F n="703" d="29" /> <O>≈</O> <Hi>24</Hi></>),
      {
        title: 'Langkah 2: Kalikan',
        items: [
          {at: 1, el: <Card>24 <O>×</O> 72 <O>=</O> <Hi>1.728</Hi></Card>},
          {at: 2, el: <Card label="Nilai sebenarnya" border={C.green}><F n="703 × 72" d="29" size={0.8} /> <O>≈</O> <Hi color={C.green}>1.745</Hi></Card>},
        ],
      },
      pilih('1.700', '1.745', '1.900', '45', '155', 'lo'),
      {type: 'recap', rows: [
        ['Cari pembagian mudah', <><F n="703" d="29" /> <O>≈</O> <Hi>24</Hi></>],
        ['Kalikan', <>24 <O>×</O> 72 <O>=</O> <Hi>1.728</Hi></>],
        ['Pilih terdekat', <>1.745 <O>→</O> <Hi color={C.green}>1.700</Hi></>],
      ]},
    ],
  },
  {
    id: 'S10-037', paket: 10, no: 37, topik: 'Soal Pecahan', key: 'C', answer: '8',
    tanya: 'Hasil dari ... adalah', problem: <><M w="4" n="1" d="3" /><O>+</O><M w="6" n="10" d="15" /><O>−</O>18<O>×</O><F n="1" d="6" size={0.75} /></>, problemSize: 54,
    options: ['5', '7', '8', '9', '11'],
    scenes: [
      {type: 'intro'},
      {
        title: 'Langkah 1: Kerjakan perkalian', sub: 'Urutan operasi menentukan yang dikerjakan lebih dulu',
        items: [
          {at: 0, el: <Card center size={46}><M w="4" n="1" d="3" /><O>+</O><M w="6" n="10" d="15" /><O>−</O><Box>18<O color={C.text}>×</O><F n="1" d="6" size={0.75} /></Box></Card>},
          {at: 1, el: <Card border={C.gold} label="Urutan operasi"><Hi>× ÷</Hi>&nbsp;dulu, baru&nbsp;<Hi color={C.sky}>+ −</Hi></Card>},
          {at: 2, el: <Card>18 <O>×</O> <F n="1" d="6" /><R at={3}><O>=</O><F n="18" d="6" /></R><R at={4}><O>=</O><Hi color={C.green}>3</Hi></R></Card>},
        ],
      },
      {
        title: 'Langkah 2: Sederhanakan', sub: 'Pecahan 10/15 dibagi bilangan yang sama',
        items: [
          {at: 1, el: <Card border={C.gold}><F n="10" d="15" /><O>=</O><F n={<Hi>10 ÷ 5</Hi>} d={<Hi>15 ÷ 5</Hi>} size={0.8} /><R at={2}><O>=</O><F n="2" d="3" color={C.green} /></R></Card>},
        ],
      },
      {
        title: 'Langkah 3: Jumlahkan', sub: 'Bilangan bulat dan pecahan dihitung terpisah',
        items: [
          {at: 0, el: <Card center size={54}><M w="4" n="1" d="3" /><O>+</O><M w="6" n="2" d="3" /></Card>},
          {at: 1, el: <Card label="Bilangan bulat" size={54}>4 <O>+</O> 6 <R at={2}><O>=</O><Hi>10</Hi></R></Card>},
          {at: 3, el: <Card label="Pecahan" size={54}><F n="1" d="3" size={0.8} /><O>+</O><F n="2" d="3" size={0.8} /><R at={4}><O>=</O><F n="3" d="3" size={0.8} /><O>=</O><Hi>1</Hi></R></Card>},
          {at: 5, el: <Card label="Gabungkan" border={C.green} size={54}>10 <O>+</O> 1 <O>=</O> <Hi color={C.green}>11</Hi></Card>},
        ],
      },
      {
        title: 'Langkah 4: Kurangi', sub: 'Pakai hasil perkalian dari langkah 1',
        items: [
          {at: 1, el: <Card border={C.green} size={110} center>11 <O color={C.red}>−</O> <Hi color={C.red}>3</Hi> <O>=</O> <Hi color={C.green}>8</Hi></Card>},
          {at: [1, 0.4], el: <div style={{fontSize: 34, color: C.soft, textAlign: 'center'}}>3 berasal dari <Hi>18 × 1/6</Hi></div>},
        ],
      },
      {type: 'recap', rowsAt: [1, 2, 3, 4], answerAt: 5, closingAt: 6, rows: [
        ['Kerjakan perkalian', <>18 <O>×</O> <F n="1" d="6" size={0.7} /> <O>=</O> <Hi>3</Hi></>],
        ['Sederhanakan', <><F n="10" d="15" size={0.7} /> <O>=</O> <F n="2" d="3" size={0.7} color={C.gold} /></>],
        ['Jumlahkan', <><M w="4" n="1" d="3" /> <O>+</O> <M w="6" n="2" d="3" /> <O>=</O> <Hi>11</Hi></>],
        ['Kurangi', <>11 <O>−</O> 3 <O>=</O> <Hi color={C.green}>8</Hi></>],
      ]},
    ],
  },
  {
    id: 'S10-038', paket: 10, no: 38, topik: 'Estimasi Pecahan', key: 'D', answer: '1.600',
    tanya: est, problem: <F n="683 × 54" d="23" />, problemSize: 70,
    options: ['1.000', '1.200', '1.400', '1.600', '1.800'],
    scenes: [
      {type: 'intro'},
      cariBagi('Kelipatan 23 yang dekat dengan 683', <>23 <O>×</O> 30 <O>=</O> <Hi>690</Hi></>, <><F n="683" d="23" /> <O>≈</O> <Hi>30</Hi></>),
      {
        title: 'Langkah 2: Kalikan',
        items: [
          {at: 1, el: <Card>30 <O>×</O> 54 <O>=</O> <Hi>1.620</Hi></Card>},
          {at: 2, el: <Card label="Dihitung teliti" border={C.green} size={52}>36.882 <O>÷</O> 23 <O>≈</O> <Hi color={C.green}>1.603,6</Hi></Card>},
        ],
      },
      pilih('1.600', '1.603,6', '1.800', '3,6', '196,4', 'lo'),
      {type: 'recap', rows: [
        ['Cari pembagian mudah', <><F n="683" d="23" /> <O>≈</O> <Hi>30</Hi></>],
        ['Kalikan', <>30 <O>×</O> 54 <O>=</O> <Hi>1.620</Hi></>],
        ['Pilih terdekat', <>1.603,6 <O>→</O> <Hi color={C.green}>1.600</Hi></>],
      ]},
    ],
  },
  {
    id: 'S11-038', paket: 11, no: 38, topik: 'Estimasi Pecahan', key: 'D', answer: '650',
    tanya: est, problem: <F n="735 × 218" d="245" />, problemSize: 70,
    options: ['500', '550', '600', '650', '700'],
    scenes: [
      {type: 'intro'},
      {
        title: 'Langkah 1: Sederhanakan pembagian', sub: '735 ternyata kelipatan 245',
        items: [
          {at: 1, el: <Card label="Perhatikan">735 <O>=</O> 3 <O>×</O> 245</Card>},
          {at: 2, el: <Card border={C.gold}><F n="735" d="245" /> <O>=</O> <Hi>3</Hi></Card>},
        ],
      },
      {title: 'Langkah 2: Kalikan', items: [{at: 1, el: <Card border={C.green}>3 <O>×</O> 218 <O>=</O> <Hi color={C.green}>654</Hi></Card>}]},
      pilih('650', '654', '700', '4', '46', 'lo'),
      {type: 'recap', rows: [
        ['Sederhanakan', <><F n="735" d="245" /> <O>=</O> <Hi>3</Hi></>],
        ['Kalikan', <>3 <O>×</O> 218 <O>=</O> <Hi>654</Hi></>],
        ['Pilih terdekat', <>654 <O>→</O> <Hi color={C.green}>650</Hi></>],
      ]},
    ],
  },
  {
    id: 'S11-039', paket: 11, no: 39, topik: 'Estimasi Pecahan', key: 'C', answer: '1.700',
    tanya: est, problem: <F n="837 × 64" d="31" />, problemSize: 70,
    options: ['1.400', '1.550', '1.700', '1.850', '2.000'],
    scenes: [
      {type: 'intro'},
      {
        title: 'Langkah 1: Sederhanakan pembagian', sub: '837 ternyata kelipatan 31',
        items: [
          {at: 1, el: <Card label="Perhatikan">31 <O>×</O> 27 <O>=</O> <Hi>837</Hi></Card>},
          {at: 2, el: <Card border={C.gold}><F n="837" d="31" /> <O>=</O> <Hi>27</Hi></Card>},
        ],
      },
      {title: 'Langkah 2: Kalikan', items: [{at: 1, el: <Card border={C.green}>27 <O>×</O> 64 <O>=</O> <Hi color={C.green}>1.728</Hi></Card>}]},
      pilih('1.700', '1.728', '1.850', '28', '122', 'lo'),
      {type: 'recap', rows: [
        ['Sederhanakan', <><F n="837" d="31" /> <O>=</O> <Hi>27</Hi></>],
        ['Kalikan', <>27 <O>×</O> 64 <O>=</O> <Hi>1.728</Hi></>],
        ['Pilih terdekat', <>1.728 <O>→</O> <Hi color={C.green}>1.700</Hi></>],
      ]},
    ],
  },
  {
    id: 'S11-040', paket: 11, no: 40, topik: 'Estimasi Pecahan', key: 'D', answer: '2.400',
    tanya: est, problem: <F n="803 × 69" d="23" />, problemSize: 70,
    options: ['1.800', '2.000', '2.200', '2.400', '2.600'],
    scenes: [
      {type: 'intro'},
      {
        title: 'Langkah 1: Sederhanakan pembagian', sub: '69 habis dibagi 23',
        items: [
          {at: 1, el: <Card label="Perhatikan">69 <O>÷</O> 23 <O>=</O> <Hi>3</Hi></Card>},
          {at: 2, el: <Card border={C.gold} label="Soal menjadi"><F n="803 × 69" d="23" size={0.8} /> <O>=</O> 803 <O>×</O> <Hi>3</Hi></Card>},
        ],
      },
      {title: 'Langkah 2: Kalikan', items: [{at: 1, el: <Card border={C.green}>803 <O>×</O> 3 <O>=</O> <Hi color={C.green}>2.409</Hi></Card>}]},
      pilih('2.400', '2.409', '2.600', '9', '191', 'lo'),
      {type: 'recap', rows: [
        ['Sederhanakan', <>69 <O>÷</O> 23 <O>=</O> <Hi>3</Hi></>],
        ['Kalikan', <>803 <O>×</O> 3 <O>=</O> <Hi>2.409</Hi></>],
        ['Pilih terdekat', <>2.409 <O>→</O> <Hi color={C.green}>2.400</Hi></>],
      ]},
    ],
  },
];
