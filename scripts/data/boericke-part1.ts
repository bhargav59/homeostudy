export interface BoerickeRemedy {
  abbr: string;
  name: string;
  commonName: string;
  kingdom: string;
  sections: { name: string; content: string; }[];
}

export const boerickeRemediesPart1: BoerickeRemedy[] = [
  {
    abbr: 'Acon.',
    name: 'Aconitum Napellus',
    commonName: 'Monkshood',
    kingdom: 'Plant',
    sections: [
      { name: 'Generalities', content: 'A state of fear, anxiety; anguish of mind and body. Physical and mental restlessness, fright, is the most characteristic expression of Aconitum. Tension of arteries; pressure on nerve centres. Acts on both sensory and motor nerves. Complaints and tension caused by exposure to dry, cold weather, draught of cold air, checked perspiration, surgical operations, fear, fright. Great remedy for acute, sudden, and violent onset of complaints with fever.' },
      { name: 'Mind', content: 'Great fear, anxiety, and worry accompany every ailment, however trivial. Delirium is characterized by unhappiness, worry, fear, raving, rarely unconsciousness. Forebodings and fears. Fears death but believes that he will soon die; predicts the day. Fears the future, a crowd, crossing the street. Restlessness, tossing about. Tendency to start. Imagination acute, clairvoyance. Pains are intolerable; they drive him crazy.' },
      { name: 'Head', content: 'Fullness; heavy, pulsating, hot, bursting, burning undulating sensation. Intercranial pressure. Burning headache, as if brain were moved by boiling water. Vertigo, worse on rising. Sensation as if hair were pulled or stood on end.' },
      { name: 'Eyes', content: 'Red, inflamed. Feel dry and hot, as if sand in them. Lids swollen, hard, and red. Aversion to light. Profuse watering after exposure to dry, cold winds, reflection from snow, after extraction of cinders from eye.' },
      { name: 'Nose', content: 'Smell acutely sensitive. Pain at root of nose. Coryza much sneezing; fluent, with heated feeling. Hemorrhage of bright red blood. Mucous membrane dry, nose stopped up; dry.' },
      { name: 'Throat', content: 'Red, dry, constricted, numb, prickling, burning, stinging. Tonsils swollen and dry.' },
      { name: 'Stomach', content: 'Vomiting, with fear, heat, profuse sweat and increased urination. Thirst for cold water. Bitter taste of everything except water. Intense thirst. Vomits bile and blood.' },
      { name: 'Respiratory', content: 'Constant pressure in left chest; oppressed breathing on least motion. Hoarse, dry, croupy cough; loud, labored breathing. Child grasps at throat every time he coughs. Very sensitive to inspired air. Shortness of breath. Larynx sensitive. Stitches through chest. Cough, dry, short, hacking; worse at night and after midnight. Hot feeling of lungs.' },
      { name: 'Heart', content: 'Tachycardia. Affections of the heart with pain in left shoulder. Stitching pain in chest. Palpitation, with anxiety, fainting, and tingling in fingers. Pulse full, hard; tense and bounding; sometimes intermits. Temporal and carotid arteries felt when sitting.' },
      { name: 'Skin', content: 'Red, hot, swollen, dry, burning. Measles-like eruptions. Formication and numbness. Chilliness and formication down the back. Pruritus relieved by stimulants.' },
      { name: 'Sleep', content: 'Nightmare. Nightly ravings. Sleeplessness, with restlessness and tossing about. Starts up in sleep. Long dreams, vivid. Insomnia of the aged.' },
      { name: 'Fever', content: 'Cold stage most marked. Chilliness and formication down the back. Cold waves pass through him. Thirst and restlessness always present. Dry heat, red face. Most valuable acute fever remedy with mental anguish, restlessness; everything is done in haste. Sweat drenching, on parts lain on; relieving all symptoms.' },
      { name: 'Modalities', content: 'Worse: in warm room, in evening and night, lying on affected side, from music, tobacco smoke, dry cold winds. Better: in open air, from rest.' },
      { name: 'Relationship', content: 'Complementary: Coffea; Sulphur. Compare: Belladonna (differs in having no anxiety); Chamomilla (in pain and feverish conditions).' },
      { name: 'Dose', content: 'Sixth potency for nervous and congestive symptoms; first to third for inflammatory states.' }
    ]
  },
  {
    abbr: 'All-c.',
    name: 'Allium Cepa',
    commonName: 'Red Onion',
    kingdom: 'Plant',
    sections: [
      { name: 'Generalities', content: 'A picture of coryza, with acrid nasal discharge and bland lachrymation; the opposite of Euphrasia. Catarrhal dull headache with coryza. Spring coryza and hay fever with profuse, watery, acrid nasal discharge. Pains like a long thread. Neuralgia, following amputation or injury to nerves. Traumatic chronic neuritis.' },
      { name: 'Mind', content: 'Fear that pains will become unbearable. Dull, with coryza.' },
      { name: 'Head', content: 'Catarrhal headache, mostly in forehead; worse in warm room towards evening. Thread-like pains in face.' },
      { name: 'Eyes', content: 'Burning, biting, smarting as from smoke. Profuse, bland lachrymation. Sensitive to light.' },
      { name: 'Nose', content: 'Sneezing, especially on entering a warm room. Copious, watery, acrid discharge. Feeling of a lump at root of nose. Hay fever. Polypus. Fluent coryza with headache, cough, and hoarseness.' },
      { name: 'Throat', content: 'Hoarseness. Hacking cough from inhaling cold air. Tickling in larynx. Sensation of laryngeal splitting.' },
      { name: 'Stomach', content: 'Canine hunger. Pain in pyloric region. Thirst. Nausea.' },
      { name: 'Abdomen', content: 'Rumbling, offensive flatus. Pains in left hypogastrium. Colic sitting, better moving about.' },
      { name: 'Respiratory', content: 'Hoarseness. Hacking cough on inspiring cold air. Tickling in larynx. Oppressed breathing from pressure in middle of chest. Cough produces a raw, splitting sensation in larynx.' },
      { name: 'Modalities', content: 'Worse: in warm room, towards evening. Better: in open air, in cold room.' },
      { name: 'Relationship', content: 'Compare: Euphrasia (bland nasal discharge, acrid tears); Arum triphyllum; Cepa is complementary to Phosphorus and Thuja.' },
      { name: 'Dose', content: 'Third potency.' }
    ]
  },
  {
    abbr: 'Ant-c.',
    name: 'Antimonium Crudum',
    commonName: 'Black Sulphide of Antimony',
    kingdom: 'Mineral',
    sections: [
      { name: 'Generalities', content: 'For children and young people inclined to grow fat. The principal feature is a thick milky-white coating on the tongue. Excessive irritability and fretfulness. Gastric and intestinal affections, disordered digestion, with great depression of spirits. All the conditions are worse from heat and sun.' },
      { name: 'Mind', content: 'Much concerned about his fate. Cross and contradictory; whatever is done fails to give satisfaction. Sulky; does not wish to speak or be spoken to. Angry at every little attention. Sentimental mood in moonlight. Child cannot bear to be touched or looked at.' },
      { name: 'Stomach', content: 'Loss of appetite. Desire for acids and pickles. Thirst in evening and at night. Eructations tasting of ingesta. Bloated after eating. Nausea, vomiting, and diarrhea after eating. Gastric complaints from over-eating, especially fat food, acids, sour wine. Constant belching. Tongue coated thick white, as if whitewashed.' },
      { name: 'Skin', content: 'Eczema with gastric derangement. Pimples, vesicles, and pustules. Thick, hard, honey-colored scabs. Urticaria; measles-like eruption. Itching when warm in bed. Dry skin. Warts. Horny excrescences. Nails grow in splits, brittle, distorted. Corns and callosities on soles of feet.' },
      { name: 'Modalities', content: 'Worse: heat of sun, from cold bathing, acids or sour wine, after eating, evening, from touch. Better: in open air, during rest, moist warmth.' },
      { name: 'Relationship', content: 'Complementary: Squilla. Compare: Pulsatilla, Ipecac, Bryonia.' },
      { name: 'Dose', content: 'Third to sixth potency.' }
    ]
  },
  {
    abbr: 'Ant-t.',
    name: 'Antimonium Tartaricum',
    commonName: 'Tartar Emetic',
    kingdom: 'Mineral',
    sections: [
      { name: 'Generalities', content: 'Has many symptoms in common with Antimonium Crudum, but also some very characteristic differences. Produces great accumulation of mucus with coarse rattling in chest but little expectoration. Drowsiness, debility, and sweat characterize the action. Great remedy for children and old people. Rapid prostration.' },
      { name: 'Mind', content: 'Great despondency. Fear of being alone. Peevish. Child will not be touched without whining.' },
      { name: 'Respiratory', content: 'Great rattling of mucus, but very little is expectorated. Velvety feeling in chest. Burning sensation in chest ascending to throat. Rapid, short, difficult breathing; seems as if he would suffocate; must sit up. Emphysema. Cough and dyspnea worse lying down. Coughing and gaping consecutively. Bronchial tubes overloaded with mucus. Cough excited by eating.' },
      { name: 'Stomach', content: 'Nausea, retching, and vomiting, especially after food, with deathly faintness and prostration. Thirst for cold water, little and often, and desire for apples, fruits and acids generally. Nausea produces much anxiety.' },
      { name: 'Skin', content: 'Pustular eruptions leaving bluish-red marks. Variola. Pox-like eruptions. Itching of skin. Warts.' },
      { name: 'Fever', content: 'Intense heat. Copious perspiration. Cold, clammy sweat, with great faintness. Intermittent fever with lethargic condition.' },
      { name: 'Modalities', content: 'Worse: in evening, from lying down at night, from warmth, in damp cold weather, from all sour things and milk. Better: from sitting erect, from eructation and expectoration.' },
      { name: 'Dose', content: 'Second and sixth potency.' }
    ]
  },
  {
    abbr: 'Apis',
    name: 'Apis Mellifica',
    commonName: 'Honey Bee',
    kingdom: 'Animal',
    sections: [
      { name: 'Generalities', content: 'Acts on cellular tissues producing oedema of skin and mucous membranes. Stinging pains, soreness, intolerance of heat, and touch. Thirstlessness. Constriction and suffocation. Inflammation of serous membranes. Swelling or puffing up of various parts, oedema, red rosy hue, stinging pains, soreness, intolerance of heat and slightest touch, and afternoon aggravation are strong characteristics.' },
      { name: 'Mind', content: 'Apathetic, indifferent. Unconscious; confused. Jealous, fidgety, hard to please. Sudden shrill, piercing screams from children. Whining. Tearfulness. Cannot concentrate mind. Listless. Stupor alternating with erethism.' },
      { name: 'Head', content: 'Whole brain feels very tired. Vertigo with sneezing, worse on lying or closing eyes. Heat, throbbing, distensive pains; better on pressure and worse on motion.' },
      { name: 'Eyes', content: 'Lids swollen, red, oedematous, everted, inflamed; burn and sting. Conjunctiva bright red, puffy. Lachrymation hot. Photophobia. Sudden piercing pains. Staphyloma. Keratitis. Styes.' },
      { name: 'Throat', content: 'Constricted; stinging pains. Uvula swollen, sac-like. Throat swollen, inside and out; tonsils swollen, puffy, fiery red. Ulcers on tonsils. External throat puffy, swollen. Cannot swallow solid food.' },
      { name: 'Urinary', content: 'Burning and soreness when urinating. Suppressed, loaded with casts; frequent and involuntary. Stinging pain and strangury. Scanty, high-colored. Incontinence. Last drops burn and smart.' },
      { name: 'Skin', content: 'Swelling after bites; sore, stinging. Erysipelas, with sensitiveness and swelling, rosy hue. Carbuncles. Urticaria, from warmth, exercise. Oedematous. Stinging pains. Waxy, pale, transparent.' },
      { name: 'Modalities', content: 'Worse: heat in any form, touch, pressure, right side, late afternoon, after sleeping, in closed and heated rooms. Better: in open air, uncovering, cold bathing.' },
      { name: 'Relationship', content: 'Complementary: Natrum muriaticum. Compare: Apium virus (cardiac depression, low blood pressure).' },
      { name: 'Dose', content: 'Tincture to thirtieth potency. In oedematous conditions the lower potencies.' }
    ]
  },
  {
    abbr: 'Arg-n.',
    name: 'Argentum Nitricum',
    commonName: 'Nitrate of Silver',
    kingdom: 'Mineral',
    sections: [
      { name: 'Generalities', content: 'Acts on mucous membranes, producing violent inflammation. Upon the nerves, causing neuralgic pains. Impaired coordination. Emaciation, withered and dried up by disease. Progressive emaciation with great debility. Sensation of splinter in various parts. Anticipation produces diarrhea. Time seems to pass slowly.' },
      { name: 'Mind', content: 'Thinks his understanding will and must fail. Fearful and nervous; impulse to jump. Peculiar mental impulses. Fears and anxieties and hidden irrational motives for actions. Time passes slowly. Memory weak. Errors of perception. Apprehension when ready for church or opera. Stage fright.' },
      { name: 'Head', content: 'Headache with coldness and trembling. Boring pain, better on tight bandaging and pressure. Head feels much enlarged. Itching of scalp. Hemicrania; bones of head feel separated.' },
      { name: 'Eyes', content: 'Inner canthi swollen and red. Conjunctivitis. Great swelling of conjunctiva; discharge abundant, purulent. Ophthalmia neonatorum. Chronic ulceration of margin of lids; sore, thick, swollen.' },
      { name: 'Stomach', content: 'Belching accompanies most gastric ailments. Nausea, retching; vomiting of glairy mucus. Flatulence; painful swelling of pit. Gnawing, ulcerating pain; burning and constriction. Pain in spots radiating to various directions. Desires sugar and sweet things, which make symptoms worse.' },
      { name: 'Abdomen', content: 'Distended with gas. Stitching, ulcerative pains in left side of abdomen. Colic, with much flatulent distension. Diarrhea immediately after eating or drinking. Diarrhea as soon as he drinks.' },
      { name: 'Modalities', content: 'Worse: warmth in any form, at night, from cold food, sweets, after eating, at menstrual period, from emotions, left side. Better: from eructation, fresh air, cold, pressure.' },
      { name: 'Dose', content: 'Sixth potency. Higher potencies often very effective.' }
    ]
  },
  {
    abbr: 'Arn.',
    name: 'Arnica Montana',
    commonName: "Leopard's Bane",
    kingdom: 'Plant',
    sections: [
      { name: 'Generalities', content: 'Produces conditions upon the system quite similar to those resulting from injuries, falls, blows, contusions. Sore, lame, bruised feeling all through the body, as if beaten. Traumatism of grief, remorse or sudden realization of financial loss. Limbs and body ache as if beaten; joints as if sprained. Bed feels too hard. Everything on which he lies seems too hard. Injuries from blunt instruments. Marked effect on the blood; affects the venous system inducing stasis.' },
      { name: 'Mind', content: 'Wants to be let alone. Does not want to be approached or touched. Uncon­scious; when spoken to answers correctly, but unconsciousness and delirium at once return. Says there is nothing the matter with him. Fears instant death. Fearful, easily startled. Morose, wants to be alone.' },
      { name: 'Head', content: 'Hot, with cold body. Confused; sensitiveness of brain, with sharp, pinching pains. Scalp feels contracted. Cold spot on forehead. Chronic vertigo; objects whirl about especially on walking.' },
      { name: 'Stomach', content: 'Longing for vinegar. Distaste for meat and broth. Vomiting of blood. Offensive eructations. Stitches under left short ribs.' },
      { name: 'Extremities', content: 'Soreness after overexertion. Everything on which he lies seems too hard. Deathly coldness of forearm. Cannot walk erect on account of bruised pain in pelvic region. Gout. Great fear of being touched or approached. Pain in back and limbs, as if bruised or beaten.' },
      { name: 'Skin', content: 'Black and blue. Itching, burning, eruption of small pimples. Crops of small boils. Ecchymoses. Bed-sores. Acne indurata.' },
      { name: 'Modalities', content: 'Worse: least touch, motion, rest, wine, damp cold. Better: lying down, or with head low.' },
      { name: 'Relationship', content: 'Complementary: Aconite; Hypericum; Rhus tox. Compare: Bellis perennis, Traumaticin.' },
      { name: 'Dose', content: 'Third to thirtieth potency. Locally, in form of tincture, for bruises, sprains, etc.' }
    ]
  },
  {
    abbr: 'Ars.',
    name: 'Arsenicum Album',
    commonName: 'Arsenic Trioxide',
    kingdom: 'Mineral',
    sections: [
      { name: 'Generalities', content: 'A profoundly acting remedy on every organ and tissue. Its clear-cut characteristic symptoms and correspondence to many severe types of disease make it invaluable. Debility, exhaustion, and restlessness, with nightly aggravation, are most important. Great exhaustion after the slightest exertion. Burning pains; the parts burn like fire, relieved by heat. Seaside complaints. Anaemia. Great anguish and restlessness. Changes place continually.' },
      { name: 'Mind', content: 'Great anguish and restlessness. Changes place continually. Fears, of death, of being left alone. Great fear, with cold sweat. Thinks it useless to take medicine. Suicidal. Hallucinations of smell and sight. Despairs of recovery. Miserly, malicious, selfish, lacks courage. Oversensitive. General sensibility increased.' },
      { name: 'Head', content: 'Headaches relieved by cold, other symptoms worse. Periodical burning pains, with restlessness; with cold skin. Hemicrania. Head is in constant motion. Scalp itches intolerably, circular patches of bare spots, rough, dirty, sensitive.' },
      { name: 'Stomach', content: 'Cannot bear the sight or smell of food. Great thirst; drinks much, but little at a time. Nausea, retching, vomiting, after eating or drinking. Anxiety in pit of stomach. Burning pain. Craves acids and coffee. Heartburn; gulping up of acid and bitter substances.' },
      { name: 'Stool', content: 'Small, offensive, dark, with much prostration. Worse at night, and after eating and drinking. Burning pain in rectum. Haemorrhoids burn like fire; relieved by heat. Dysentery dark, bloody, very offensive.' },
      { name: 'Respiratory', content: 'Unable to lie down; fears suffocation. Air-passages constricted. Asthma worse midnight. Burning in chest. Suffocative catarrh. Cough worse after midnight; worse lying on back. Wheezing respiration. Darting pain through upper third of right lung.' },
      { name: 'Skin', content: 'Itching, burning, swelling; oedema. Acne. Anthrax. Ulcers with offensive discharge. Psoriasis. Burning eczema. Parchment-like, dry, rough, scaly. Cold, blue and wrinkled. Urticaria with burning and restlessness.' },
      { name: 'Fever', content: 'Periodicity marked with adynamia. Septic fevers. Intermittent. Paroxysms incomplete, with marked exhaustion. Hay fever. Cold sweats. Typhoid, not too early; patient restless, exhausted, must have air.' },
      { name: 'Modalities', content: 'Worse: wet weather, after midnight, from cold, cold drinks or food, seashore, right side. Better: from heat, from head elevated, warm drinks.' },
      { name: 'Relationship', content: 'Complementary: Allium sativa; Carbo veg; Phosphorus; Thuja. Antidotes: Opium; Carbo veg; China.' },
      { name: 'Dose', content: 'Third to thirtieth potency. The very highest potencies often yield brilliant results.' }
    ]
  },
  {
    abbr: 'Bell.',
    name: 'Belladonna',
    commonName: 'Deadly Nightshade',
    kingdom: 'Plant',
    sections: [
      { name: 'Generalities', content: 'Belladonna acts upon every part of the nervous system, producing active congestion, furious excitement, perverted special senses, twitching, convulsions, and pain. It has a marked action on the vascular system, skin, and glands. It is always associated with hot, red skin, flushed face, glaring eyes, throbbing carotids, excited mental state, hyperaesthesia of all senses, delirium, restless sleep, and convulsive movements. No thirst, anxiety, or fear.' },
      { name: 'Mind', content: 'Patient lives in a world of his own, engrossed by specters and visions and oblivious to surrounding realities. While the delirium of Aconite is characterized by fear, that of Belladonna is distinguished by fury. Furious rage. Biting, striking, tearing things. Desire to escape. Loss of consciousness. Acuteness of all senses.' },
      { name: 'Head', content: 'Vertigo with falling to left side or backwards. Sensitive to least contact. Much throbbing and heat. Pains, fullness, especially in forehead, also occiput, temples; worse from light, noise, jar, lying down and in afternoon; better by pressure and sitting position. Boring of head into pillow; drawn backward and rolling from side to side. Headache from suppresssed catarrhal flow.' },
      { name: 'Eyes', content: 'Pupils dilated. Eyes feel swollen and protruding, staring, brilliant; conjunctiva red; dry, burn; photophobia; shooting in eye. Exophthalmus. Ocular illusions; fiery appearance.' },
      { name: 'Throat', content: 'Dry, as if glazed; angry looking congestion; red, worse on right side. Tonsils enlarged. Sensation of a lump. Oesophagus dry; feels contracted. Spasms in throat. Continual inclination to swallow; scraping sensation. Muscles of deglutition very sensitive.' },
      { name: 'Stomach', content: 'Loss of appetite. Aversion to meat and milk. Spasmodic pain in epigastrium. Uncontrollable vomiting. Great thirst for cold water. Nausea and vomiting.' },
      { name: 'Skin', content: 'Dry and hot. Swollen, sensitive; burns scarlet, smooth. Eruption like scarlatina. Erythema; pustules on face. Glands swollen, tender, red. Boils. Alternate redness and paleness of the skin. Erysipelas.' },
      { name: 'Fever', content: 'A high feverish state with comparative absence of toxaemia. Burning, pungent, steaming, hot. Feet icy cold. Superficial blood-vessels distended. Perspiration dry only on head. No thirst with fever.' },
      { name: 'Modalities', content: 'Worse: touch, jar, noise, draught, after noon, lying down. Better: semi-erect position.' },
      { name: 'Relationship', content: 'Complementary: Calcarea; especially in semi-chronic and constitutional cases. Compare: Stramonium; Hyoscyamus.' },
      { name: 'Dose', content: 'First to thirtieth potency and higher.' }
    ]
  },
  {
    abbr: 'Bry.',
    name: 'Bryonia Alba',
    commonName: 'Wild Hops',
    kingdom: 'Plant',
    sections: [
      { name: 'Generalities', content: 'Acts on all serous membranes and the viscera they contain. The keynote of Bryonia is aggravation from any motion and corresponding relief from absolute rest. Stitching, tearing pains. Dryness of all mucous membranes. Great thirst for large quantities at long intervals. Complaints developed slowly.' },
      { name: 'Mind', content: 'Exceedingly irritable; everything puts him out of humor. Delirium; wants to go home; talks of business.' },
      { name: 'Head', content: 'Vertigo, nausea, faintness on rising. Bursting, splitting headache, as if everything would be pressed out; as if hit by a hammer from within. Headache settles over eyes, with shooting into eyes. Headache worse on motion, stooping, opening eyes. Better by pressure, lying on painful side.' },
      { name: 'Nose', content: 'Frequent bleeding of nose when menses should appear. Also in the morning. Coryza with shooting and aching in forehead. Swelling of tip of nose, feels as if it would ulcerate when touched.' },
      { name: 'Stomach', content: 'Nausea and faintness when rising up. Great thirst for large draughts. Stomach sensitive to touch. Pressure in stomach after eating, as from a stone. Vomiting of bile and water immediately after eating. Worse warm drinks, which are vomited.' },
      { name: 'Respiratory', content: 'Dry, hacking cough from irritation in upper trachea. Cough worse after eating, drinking, entering warm room, deep breathing. Coming into warm room excites cough. Tough mucus in larynx and trachea, loosened only after much hawking. Stitches in chest on coughing. Must press hand on sternum, it hurts so on coughing.' },
      { name: 'Extremities', content: 'Knees stiff and painful. Hot swelling of feet. Joints red, swollen, hot, with stitches and tearing; worse on least movement. Every spot is painful on pressure.' },
      { name: 'Modalities', content: 'Worse: warmth, any motion, morning, eating, hot weather, exertion, touch. Cannot sit up; gets faint and sick. Better: lying on painful side, pressure, rest, cold things.' },
      { name: 'Relationship', content: 'Complementary: Rhus tox; Alumina. Compare: Belladonna; Aconite.' },
      { name: 'Dose', content: 'First to thirtieth and higher.' }
    ]
  },
  {
    abbr: 'Calc.',
    name: 'Calcarea Carbonica',
    commonName: 'Carbonate of Lime',
    kingdom: 'Mineral',
    sections: [
      { name: 'Generalities', content: 'Impaired nutrition being the keynote of its action, theite obvious indications relate to defects in the assimilation of lime.Ite sphere of action embraces disorders of bones and glands, skin and cellular tissue. Fair, fat, flabby. Easily tired by exertion. Head sweats profusely while sleeping, wetting pillow far around. Cold, damp feet; feels as if damp stockings were worn.' },
      { name: 'Mind', content: 'Apprehensive; worse towards evening. Fears loss of reason, of misfortune, of contagious diseases. Forgetful, confused, anxiety with palpitation. Obstinate.' },
      { name: 'Head', content: 'Sense of weight on top of head. Headache, with cold hands and feet. Vertigo on ascending. Head hot, with perspiration; cold internally. Open fontanelles; head too large. Itching of scalp.' },
      { name: 'Stomach', content: 'Aversion to meat, boiled things. Craving for indigestible things: chalk, coal, pencils. Craves eggs. Milk disagrees. Frequent sour eructations; sour vomiting. Dislike of fat. Loss of appetite when overworked. Heartburn and loud belching.' },
      { name: 'Respiratory', content: 'Tickling cough troublesome at night. Painless hoarseness, worse in the morning. Shortness of breath on going upstairs. Chest sensitive to touch and on inspiration.' },
      { name: 'Back', content: 'Pain as if sprained; can scarcely rise; from overlifting. Pain between shoulder blades impeding breathing.' },
      { name: 'Extremities', content: 'Rheumatism in the joints; swelling about the joints, especially the knee. Cold, damp feet. Feet feel as if in damp stockings. Soles of feet raw. Weakness of extremities.' },
      { name: 'Skin', content: 'Unhealthy; readily ulcerating. Small wounds do not heal. Petechiae. Chilblains. Boils on buttocks.' },
      { name: 'Modalities', content: 'Worse: from exertion, mental or physical; ascending, cold in every form, water, washing, moist air, wet weather, standing. Better: dry climate and weather, lying on painful side.' },
      { name: 'Relationship', content: 'Complementary: Belladonna; Rhus; Lycopodium; Silicea.' },
      { name: 'Dose', content: 'Sixth to thirtieth potency. Should not be repeated too often in elderly people.' }
    ]
  },
  {
    abbr: 'Calc-p.',
    name: 'Calcarea Phosphorica',
    commonName: 'Phosphate of Lime',
    kingdom: 'Mineral',
    sections: [
      { name: 'Generalities', content: 'One of the most important tissue remedies. Suited to anaemic children who are peevish, flabby, have cold extremities and feeble digestion. It has a special affinity where bones form sutures or symphyses, and complaints in these regions. Non-union of fractures. Promotes callus formation. Affects nutrition of bones and glands.' },
      { name: 'Mind', content: 'Peevish and fretful. Difficulty in performing intellectual operations. Always wants to go somewhere.' },
      { name: 'Head', content: 'Headache with flatulence; better by cold applications. Fontanelles remain open too long, or close and re-open. Skull soft and thin. Headache of school girls.' },
      { name: 'Stomach', content: 'At every attempt to eat, bellyache. Infant wants to nurse all the time and vomits easily. Craves bacon, ham, salted or smoked meats. Heartburn. Easy vomiting in children.' },
      { name: 'Extremities', content: 'Stiffness and pain with cold, numb feeling, worse any change of weather. Crawling and coldness. Buttock and back ache. Growing pains. Soreness in sacro-iliac symphysis.' },
      { name: 'Modalities', content: 'Worse: exposure to damp cold weather, east wind, mental exertion, change of weather. Better: in summer, warm dry atmosphere.' },
      { name: 'Dose', content: 'Third to sixth trituration. Higher potencies when indicated by the symptoms.' }
    ]
  },
  {
    abbr: 'Canth.',
    name: 'Cantharis',
    commonName: 'Spanish Fly',
    kingdom: 'Animal',
    sections: [
      { name: 'Generalities', content: 'This powerful drug produces violent inflammation of mucous membranes, especially of the urinary and sexual organs. Burning pains are characteristic. Haemorrhages. Raw burning pains. Over-sensitiveness of all parts. Rapid sinking of vital forces.' },
      { name: 'Mind', content: 'Furious delirium. Anxious restlessness, ending in rage. Crying, barking. Constantly attempts to do something but accomplishes nothing. Acute mania. Paroxysms of rage.' },
      { name: 'Urinary', content: 'Intolerable, constant urging to urinate, before, during, and after urination. Violent burning, cutting pains in urethra. Urine scalds; passed drop by drop. Strangury. Bloody urine. Renal colic. Membranous scales from bladder. Retention of urine with screaming.' },
      { name: 'Stomach', content: 'Burning sensation from mouth to stomach. Disgust for everything: food, drink, tobacco. Burning thirst, with aversion to all fluids. Very sensitive, violent burning.' },
      { name: 'Skin', content: 'Burns, scalds, with rawness and smarting, relieved by cold applications, followed by undue inflammation. Erysipelas, vesicular type, with burning and itching. Sunburn.' },
      { name: 'Modalities', content: 'Worse: from touch, urinating, drinking cold water or coffee. Better: rubbing.' },
      { name: 'Dose', content: 'Sixth to thirtieth potency.' }
    ]
  },
  {
    abbr: 'Carb-v.',
    name: 'Carbo Vegetabilis',
    commonName: 'Vegetable Charcoal',
    kingdom: 'Plant',
    sections: [
      { name: 'Generalities', content: 'Sluggish, fat, lazy persons who have a tendency to chronicity of individual complaints. Venous stasis. Fainting easily. Cold, from knees down. Air-hunger; wants to be fanned. Haemorrhages from any mucous surface. Great weakness and coldness. Cold knees, nose, breath, tongue. Vital force nearly exhausted; complete collapse.' },
      { name: 'Mind', content: 'Aversion to darkness. Fear of ghosts. Sudden loss of memory. Anxiety and shuddering at closing eyes.' },
      { name: 'Head', content: 'Headache from any over-indulgence. Hair falls out easily. Pain as if occipital bone weighed a hundredweight. Hat presses upon head like a heavy weight.' },
      { name: 'Stomach', content: 'Eructations, heaviness, fullness, sleepiness; tense from flatulence, with pain; worse lying down. Eructations after eating and drinking. Slow digestion; food putrefies before it digests. Simplest food distresses. Eating trifles causes fullness. Rancid, sour, or putrid eructations. Waterbrash. Aversion to meat, milk, fat things.' },
      { name: 'Respiratory', content: 'Cough with itching in larynx. Spasmodic cough, bluish face. Cough, with burning in chest. Wheezing and rattling of mucus in chest. Occasional spells of long-continued coughing attacks. Breath cold; must be fanned. Oppression of breathing. Wants windows open.' },
      { name: 'Modalities', content: 'Worse: evening, night, open air, cold, from fat food, butter, coffee, milk, warm damp weather, wine. Better: from eructation, from fanning, cold.' },
      { name: 'Relationship', content: 'Complementary: Kali carb; Drosera. Compare: China; Lycopodium.' },
      { name: 'Dose', content: 'Thirtieth potency and higher. Sixth for flatulence.' }
    ]
  },
  {
    abbr: 'Cham.',
    name: 'Chamomilla',
    commonName: 'German Chamomile',
    kingdom: 'Plant',
    sections: [
      { name: 'Generalities', content: 'The chief guiding symptoms are: excitability and oversensitiveness; cross, ugly, uncivil; driven to frenzy by the pain. Numbness with the pains. Especially useful in the troubles of children, during dentition. One cheek red, the other pale.' },
      { name: 'Mind', content: 'Whining restlessness. Child wants many things which he refuses again. Piteous moaning because he cannot have what he wants. Impatient, intolerant of being spoken to or interrupted. Snappish. Complaints from anger and vexation. Mental calmness contraindicates Chamomilla.' },
      { name: 'Head', content: 'Throbbing headache in one-half of the brain; inclined to bend head backward. Hot, clammy sweat on forehead and scalp.' },
      { name: 'Ears', content: 'Ringing in ears. Earache, with soreness of parts. Stitching pains. Ears feel stopped. Swelling and heat driving patient frantic.' },
      { name: 'Stomach', content: 'Eructations foul. Nausea after coffee. Sweats after eating or drinking. Aversion to warm drinks. Tongue yellow; taste bitter. Bilious vomiting. Acid rising; regurgitation of food. Distended. Griping in region of navel, wind colic.' },
      { name: 'Stool', content: 'Hot, green, watery, fetid, slimy stool, with colic. Chopped white and yellow mucus like chopped eggs. Soreness of anus. Diarrhea during dentition. Hemorrhoids, with painful fissures.' },
      { name: 'Female', content: 'Uterine hemorrhages. Profuse discharge of clotted, dark blood with labor-like pains. Yellow, acrid leucorrhoea. Menstrual colic, following anger, with much flatulence. Labor pains spasmodic, distressing.' },
      { name: 'Modalities', content: 'Worse: by heat, anger, open air, wind, night. Better: from being carried, warm wet weather.' },
      { name: 'Relationship', content: 'Complementary: Belladonna. Compare: Coffea; Pulsatilla; Cina.' },
      { name: 'Dose', content: 'Third to twelfth potency.' }
    ]
  }
];
