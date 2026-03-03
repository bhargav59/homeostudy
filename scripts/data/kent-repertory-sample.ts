/**
 * Kent's Repertory sample seed data.
 * 
 * This provides representative sample rubrics from several chapters
 * to demonstrate hierarchical navigation, graded remedies, and FTS5 search.
 * A full dataset (~80K rubrics) would come from parsing the complete repertory text.
 */

export interface KentChapter {
  name: string;
  rubrics: KentRubric[];
}

export interface KentRubric {
  name: string;
  full_path: string;
  children?: KentRubric[];
  remedies?: { abbr: string; grade: 1 | 2 | 3 }[];
}

export const kentChapters: KentChapter[] = [
  {
    name: 'Mind',
    rubrics: [
      {
        name: 'Anxiety',
        full_path: 'Mind > Anxiety',
        remedies: [
          { abbr: 'Acon.', grade: 3 }, { abbr: 'Ars.', grade: 3 },
          { abbr: 'Calc.', grade: 2 }, { abbr: 'Phos.', grade: 2 },
          { abbr: 'Lyc.', grade: 2 }, { abbr: 'Puls.', grade: 1 },
          { abbr: 'Nux-v.', grade: 1 }, { abbr: 'Sep.', grade: 1 },
        ],
        children: [
          {
            name: 'morning',
            full_path: 'Mind > Anxiety > morning',
            remedies: [
              { abbr: 'Ars.', grade: 2 }, { abbr: 'Calc.', grade: 2 },
              { abbr: 'Lyc.', grade: 1 }, { abbr: 'Nux-v.', grade: 1 },
            ],
          },
          {
            name: 'evening',
            full_path: 'Mind > Anxiety > evening',
            remedies: [
              { abbr: 'Acon.', grade: 2 }, { abbr: 'Puls.', grade: 2 },
              { abbr: 'Calc.', grade: 1 }, { abbr: 'Sep.', grade: 1 },
            ],
          },
          {
            name: 'night',
            full_path: 'Mind > Anxiety > night',
            remedies: [
              { abbr: 'Acon.', grade: 3 }, { abbr: 'Ars.', grade: 3 },
              { abbr: 'Phos.', grade: 2 }, { abbr: 'Calc.', grade: 1 },
            ],
          },
          {
            name: 'health, about',
            full_path: 'Mind > Anxiety > health, about',
            remedies: [
              { abbr: 'Acon.', grade: 2 }, { abbr: 'Ars.', grade: 2 },
              { abbr: 'Calc.', grade: 2 }, { abbr: 'Phos.', grade: 2 },
              { abbr: 'Nux-v.', grade: 1 },
            ],
          },
          {
            name: 'future, about',
            full_path: 'Mind > Anxiety > future, about',
            remedies: [
              { abbr: 'Acon.', grade: 2 }, { abbr: 'Bry.', grade: 1 },
              { abbr: 'Calc.', grade: 2 }, { abbr: 'Lyc.', grade: 1 },
              { abbr: 'Phos.', grade: 1 },
            ],
          },
        ],
      },
      {
        name: 'Fear',
        full_path: 'Mind > Fear',
        remedies: [
          { abbr: 'Acon.', grade: 3 }, { abbr: 'Bell.', grade: 2 },
          { abbr: 'Calc.', grade: 2 }, { abbr: 'Phos.', grade: 2 },
          { abbr: 'Lyc.', grade: 2 }, { abbr: 'Ars.', grade: 1 },
        ],
        children: [
          {
            name: 'death, of',
            full_path: 'Mind > Fear > death, of',
            remedies: [
              { abbr: 'Acon.', grade: 3 }, { abbr: 'Ars.', grade: 3 },
              { abbr: 'Calc.', grade: 2 }, { abbr: 'Phos.', grade: 2 },
              { abbr: 'Gels.', grade: 1 },
            ],
          },
          {
            name: 'alone, of being',
            full_path: 'Mind > Fear > alone, of being',
            remedies: [
              { abbr: 'Ars.', grade: 3 }, { abbr: 'Phos.', grade: 3 },
              { abbr: 'Lyc.', grade: 2 }, { abbr: 'Puls.', grade: 2 },
              { abbr: 'Sep.', grade: 1 },
            ],
          },
          {
            name: 'dark, of the',
            full_path: 'Mind > Fear > dark, of the',
            remedies: [
              { abbr: 'Phos.', grade: 3 }, { abbr: 'Calc.', grade: 2 },
              { abbr: 'Puls.', grade: 2 }, { abbr: 'Stram.', grade: 2 },
            ],
          },
        ],
      },
      {
        name: 'Irritability',
        full_path: 'Mind > Irritability',
        remedies: [
          { abbr: 'Nux-v.', grade: 3 }, { abbr: 'Cham.', grade: 3 },
          { abbr: 'Bry.', grade: 2 }, { abbr: 'Sulph.', grade: 2 },
          { abbr: 'Sep.', grade: 2 }, { abbr: 'Lyc.', grade: 1 },
        ],
        children: [
          {
            name: 'morning',
            full_path: 'Mind > Irritability > morning',
            remedies: [
              { abbr: 'Nux-v.', grade: 2 }, { abbr: 'Sulph.', grade: 1 },
            ],
          },
          {
            name: 'children, in',
            full_path: 'Mind > Irritability > children, in',
            remedies: [
              { abbr: 'Cham.', grade: 3 }, { abbr: 'Cina', grade: 3 },
              { abbr: 'Ant-c.', grade: 2 },
            ],
          },
        ],
      },
      {
        name: 'Weeping',
        full_path: 'Mind > Weeping',
        remedies: [
          { abbr: 'Puls.', grade: 3 }, { abbr: 'Ign.', grade: 3 },
          { abbr: 'Sep.', grade: 2 }, { abbr: 'Nat-m.', grade: 2 },
          { abbr: 'Lyc.', grade: 1 },
        ],
      },
      {
        name: 'Restlessness',
        full_path: 'Mind > Restlessness',
        remedies: [
          { abbr: 'Ars.', grade: 3 }, { abbr: 'Rhus-t.', grade: 3 },
          { abbr: 'Acon.', grade: 2 }, { abbr: 'Cham.', grade: 2 },
          { abbr: 'Sulph.', grade: 1 },
        ],
      },
      {
        name: 'Indifference',
        full_path: 'Mind > Indifference',
        remedies: [
          { abbr: 'Sep.', grade: 3 }, { abbr: 'Phos.', grade: 2 },
          { abbr: 'Nat-m.', grade: 2 }, { abbr: 'Sulph.', grade: 1 },
        ],
      },
    ],
  },
  {
    name: 'Head',
    rubrics: [
      {
        name: 'Pain, headache',
        full_path: 'Head > Pain, headache',
        remedies: [
          { abbr: 'Bell.', grade: 3 }, { abbr: 'Bry.', grade: 3 },
          { abbr: 'Gels.', grade: 2 }, { abbr: 'Nux-v.', grade: 2 },
          { abbr: 'Nat-m.', grade: 2 }, { abbr: 'Sil.', grade: 1 },
        ],
        children: [
          {
            name: 'morning',
            full_path: 'Head > Pain, headache > morning',
            remedies: [
              { abbr: 'Nux-v.', grade: 3 }, { abbr: 'Bry.', grade: 2 },
              { abbr: 'Nat-m.', grade: 2 }, { abbr: 'Sulph.', grade: 1 },
            ],
          },
          {
            name: 'pressing',
            full_path: 'Head > Pain, headache > pressing',
            remedies: [
              { abbr: 'Bry.', grade: 2 }, { abbr: 'Nat-m.', grade: 2 },
              { abbr: 'Puls.', grade: 1 },
            ],
          },
          {
            name: 'throbbing',
            full_path: 'Head > Pain, headache > throbbing',
            remedies: [
              { abbr: 'Bell.', grade: 3 }, { abbr: 'Gels.', grade: 2 },
              { abbr: 'Nat-m.', grade: 1 },
            ],
          },
        ],
      },
      {
        name: 'Vertigo',
        full_path: 'Head > Vertigo',
        remedies: [
          { abbr: 'Bell.', grade: 2 }, { abbr: 'Bry.', grade: 2 },
          { abbr: 'Gels.', grade: 2 }, { abbr: 'Phos.', grade: 1 },
          { abbr: 'Sil.', grade: 1 },
        ],
      },
    ],
  },
  {
    name: 'Stomach',
    rubrics: [
      {
        name: 'Nausea',
        full_path: 'Stomach > Nausea',
        remedies: [
          { abbr: 'Ip.', grade: 3 }, { abbr: 'Nux-v.', grade: 3 },
          { abbr: 'Ant-t.', grade: 2 }, { abbr: 'Puls.', grade: 2 },
          { abbr: 'Sep.', grade: 2 }, { abbr: 'Ars.', grade: 1 },
        ],
        children: [
          {
            name: 'morning',
            full_path: 'Stomach > Nausea > morning',
            remedies: [
              { abbr: 'Nux-v.', grade: 3 }, { abbr: 'Sep.', grade: 2 },
              { abbr: 'Puls.', grade: 1 },
            ],
          },
          {
            name: 'pregnancy, during',
            full_path: 'Stomach > Nausea > pregnancy, during',
            remedies: [
              { abbr: 'Sep.', grade: 3 }, { abbr: 'Ip.', grade: 2 },
              { abbr: 'Nux-v.', grade: 2 }, { abbr: 'Puls.', grade: 1 },
            ],
          },
        ],
      },
      {
        name: 'Thirst',
        full_path: 'Stomach > Thirst',
        remedies: [
          { abbr: 'Acon.', grade: 2 }, { abbr: 'Ars.', grade: 2 },
          { abbr: 'Bry.', grade: 3 }, { abbr: 'Phos.', grade: 2 },
          { abbr: 'Nat-m.', grade: 2 },
        ],
      },
      {
        name: 'Thirstless',
        full_path: 'Stomach > Thirstless',
        remedies: [
          { abbr: 'Puls.', grade: 3 }, { abbr: 'Apis', grade: 2 },
          { abbr: 'Gels.', grade: 2 },
        ],
      },
    ],
  },
  {
    name: 'Abdomen',
    rubrics: [
      {
        name: 'Pain',
        full_path: 'Abdomen > Pain',
        remedies: [
          { abbr: 'Coloc.', grade: 3 }, { abbr: 'Mag-p.', grade: 3 },
          { abbr: 'Bell.', grade: 2 }, { abbr: 'Bry.', grade: 2 },
          { abbr: 'Nux-v.', grade: 1 },
        ],
        children: [
          {
            name: 'cramping',
            full_path: 'Abdomen > Pain > cramping',
            remedies: [
              { abbr: 'Coloc.', grade: 3 }, { abbr: 'Mag-p.', grade: 3 },
              { abbr: 'Cham.', grade: 2 },
            ],
          },
          {
            name: 'doubling up ameliorates',
            full_path: 'Abdomen > Pain > doubling up ameliorates',
            remedies: [
              { abbr: 'Coloc.', grade: 3 }, { abbr: 'Mag-p.', grade: 2 },
            ],
          },
        ],
      },
    ],
  },
  {
    name: 'Rectum',
    rubrics: [
      {
        name: 'Diarrhea',
        full_path: 'Rectum > Diarrhea',
        remedies: [
          { abbr: 'Ars.', grade: 3 }, { abbr: 'Podo.', grade: 3 },
          { abbr: 'Sulph.', grade: 2 }, { abbr: 'Phos.', grade: 2 },
          { abbr: 'Chin.', grade: 1 },
        ],
        children: [
          {
            name: 'morning',
            full_path: 'Rectum > Diarrhea > morning',
            remedies: [
              { abbr: 'Sulph.', grade: 3 }, { abbr: 'Podo.', grade: 2 },
              { abbr: 'Nat-m.', grade: 1 },
            ],
          },
        ],
      },
      {
        name: 'Constipation',
        full_path: 'Rectum > Constipation',
        remedies: [
          { abbr: 'Nux-v.', grade: 3 }, { abbr: 'Sulph.', grade: 3 },
          { abbr: 'Bry.', grade: 2 }, { abbr: 'Lyc.', grade: 2 },
          { abbr: 'Sep.', grade: 2 }, { abbr: 'Sil.', grade: 1 },
        ],
      },
    ],
  },
  {
    name: 'Respiratory',
    rubrics: [
      {
        name: 'Cough',
        full_path: 'Respiratory > Cough',
        remedies: [
          { abbr: 'Dros.', grade: 3 }, { abbr: 'Spong.', grade: 3 },
          { abbr: 'Bell.', grade: 2 }, { abbr: 'Bry.', grade: 2 },
          { abbr: 'Phos.', grade: 2 }, { abbr: 'Ip.', grade: 1 },
        ],
        children: [
          {
            name: 'dry',
            full_path: 'Respiratory > Cough > dry',
            remedies: [
              { abbr: 'Acon.', grade: 2 }, { abbr: 'Bell.', grade: 2 },
              { abbr: 'Bry.', grade: 3 }, { abbr: 'Phos.', grade: 2 },
              { abbr: 'Spong.', grade: 2 },
            ],
          },
          {
            name: 'croupy',
            full_path: 'Respiratory > Cough > croupy',
            remedies: [
              { abbr: 'Spong.', grade: 3 }, { abbr: 'Acon.', grade: 2 },
              { abbr: 'Hep.', grade: 2 }, { abbr: 'Dros.', grade: 2 },
            ],
          },
          {
            name: 'night',
            full_path: 'Respiratory > Cough > night',
            remedies: [
              { abbr: 'Dros.', grade: 3 }, { abbr: 'Bell.', grade: 2 },
              { abbr: 'Hyper.', grade: 1 },
            ],
          },
        ],
      },
    ],
  },
  {
    name: 'Extremities',
    rubrics: [
      {
        name: 'Pain, rheumatic',
        full_path: 'Extremities > Pain, rheumatic',
        remedies: [
          { abbr: 'Rhus-t.', grade: 3 }, { abbr: 'Bry.', grade: 3 },
          { abbr: 'Led.', grade: 2 }, { abbr: 'Calc.', grade: 2 },
          { abbr: 'Sulph.', grade: 1 },
        ],
        children: [
          {
            name: 'worse first motion',
            full_path: 'Extremities > Pain, rheumatic > worse first motion',
            remedies: [
              { abbr: 'Rhus-t.', grade: 3 },
            ],
          },
          {
            name: 'worse rest',
            full_path: 'Extremities > Pain, rheumatic > worse rest',
            remedies: [
              { abbr: 'Rhus-t.', grade: 3 }, { abbr: 'Puls.', grade: 1 },
            ],
          },
          {
            name: 'worse motion',
            full_path: 'Extremities > Pain, rheumatic > worse motion',
            remedies: [
              { abbr: 'Bry.', grade: 3 }, { abbr: 'Led.', grade: 2 },
            ],
          },
        ],
      },
      {
        name: 'Stiffness',
        full_path: 'Extremities > Stiffness',
        remedies: [
          { abbr: 'Rhus-t.', grade: 3 }, { abbr: 'Bry.', grade: 2 },
          { abbr: 'Ruta', grade: 2 },
        ],
      },
    ],
  },
  {
    name: 'Skin',
    rubrics: [
      {
        name: 'Eruptions',
        full_path: 'Skin > Eruptions',
        remedies: [
          { abbr: 'Sulph.', grade: 3 }, { abbr: 'Graph.', grade: 3 },
          { abbr: 'Rhus-t.', grade: 2 }, { abbr: 'Sep.', grade: 2 },
          { abbr: 'Sil.', grade: 1 },
        ],
        children: [
          {
            name: 'itching',
            full_path: 'Skin > Eruptions > itching',
            remedies: [
              { abbr: 'Sulph.', grade: 3 }, { abbr: 'Rhus-t.', grade: 2 },
              { abbr: 'Ars.', grade: 1 },
            ],
          },
          {
            name: 'vesicular',
            full_path: 'Skin > Eruptions > vesicular',
            remedies: [
              { abbr: 'Rhus-t.', grade: 3 }, { abbr: 'Graph.', grade: 2 },
              { abbr: 'Canth.', grade: 2 },
            ],
          },
        ],
      },
      {
        name: 'Warts',
        full_path: 'Skin > Warts',
        remedies: [
          { abbr: 'Thuj.', grade: 3 }, { abbr: 'Calc.', grade: 2 },
          { abbr: 'Dulc.', grade: 2 }, { abbr: 'Sulph.', grade: 1 },
        ],
      },
    ],
  },
  {
    name: 'Generalities',
    rubrics: [
      {
        name: 'Weakness',
        full_path: 'Generalities > Weakness',
        remedies: [
          { abbr: 'Ars.', grade: 3 }, { abbr: 'Chin.', grade: 3 },
          { abbr: 'Phos.', grade: 2 }, { abbr: 'Gels.', grade: 2 },
          { abbr: 'Calc.', grade: 2 }, { abbr: 'Sep.', grade: 1 },
        ],
      },
      {
        name: 'Cold, aggravates',
        full_path: 'Generalities > Cold, aggravates',
        remedies: [
          { abbr: 'Ars.', grade: 3 }, { abbr: 'Calc.', grade: 3 },
          { abbr: 'Sil.', grade: 3 }, { abbr: 'Hep.', grade: 2 },
          { abbr: 'Nux-v.', grade: 2 }, { abbr: 'Rhus-t.', grade: 2 },
        ],
      },
      {
        name: 'Heat, aggravates',
        full_path: 'Generalities > Heat, aggravates',
        remedies: [
          { abbr: 'Apis', grade: 3 }, { abbr: 'Puls.', grade: 3 },
          { abbr: 'Sulph.', grade: 3 }, { abbr: 'Lach.', grade: 2 },
          { abbr: 'Lyc.', grade: 1 },
        ],
      },
      {
        name: 'Food and drink, desires cold drinks',
        full_path: 'Generalities > Food and drink, desires cold drinks',
        remedies: [
          { abbr: 'Phos.', grade: 3 }, { abbr: 'Bry.', grade: 2 },
          { abbr: 'Acon.', grade: 1 },
        ],
      },
    ],
  },
];
